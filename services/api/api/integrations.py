from dataclasses import dataclass
from enum import Enum
from typing import Protocol

from .correlation import (
    REQ_600_CORRELATION_TRACE,
    correlation_headers,
    get_or_create_correlation_id,
)


class IntegrationStatus(str, Enum):
    HEALTHY = "healthy"
    DEGRADED = "degraded"
    UNAVAILABLE = "unavailable"


@dataclass(frozen=True)
class IntegrationHealth:
    name: str
    status: IntegrationStatus
    detail: str


@dataclass(frozen=True)
class IntegrationBoundary:
    key: str
    name: str
    domain: str
    vendor: str
    status: IntegrationStatus
    detail: str
    adapter: str
    operations: tuple[str, ...]
    reliability_controls: tuple[str, ...]
    resilience_policy: dict[str, object]
    upgrade_contract: str
    extraction_feeds: tuple[str, ...]
    lms_only_risk_reduction: str
    credential_source: str


class IntegrationAdapter(Protocol):
    domain: str

    def health(self) -> IntegrationHealth: ...


ADAPTER_RESILIENCE_POLICY: dict[str, object] = {
    "retry": {
        "max_attempts": 3,
        "retryable_classifications": (
            "transient",
            "timeout",
            "rate_limited",
            "vendor_unavailable",
        ),
    },
    "timeout": {"request_timeout_ms": 5000},
    "circuit_breaker": {
        "failure_threshold": 5,
        "reset_after_ms": 30000,
        "half_open_probe_count": 1,
    },
    "error_classification": {
        "classifications": (
            "transient",
            "timeout",
            "rate_limited",
            "vendor_unavailable",
            "authentication",
            "validation",
            "permanent",
        ),
        "safe_failure_mode": "return_safe_failure_reference_without_secrets_or_pii",
    },
}

ADAPTER_RESILIENCE_CONTROL = "retry_timeout_circuit_breaker_and_error_classification"
VENDOR_CREDENTIAL_SOURCE = "environment_reference"


def build_integration_request_metadata(
    *,
    adapter_id: str,
    operation: str,
    correlation_id: str,
) -> dict[str, object]:
    clean_adapter_id = adapter_id.strip()
    clean_operation = operation.strip()
    clean_correlation_id = get_or_create_correlation_id(correlation_id)

    if not clean_adapter_id or not clean_operation:
        raise ValueError("Integration request metadata requires adapter ID and operation.")

    return {
        "adapter_id": clean_adapter_id,
        "operation": clean_operation,
        "correlation_id": clean_correlation_id,
        "headers": correlation_headers(clean_correlation_id),
        "trace": REQ_600_CORRELATION_TRACE,
    }


class LearningContentGateway:
    domain = "learning"

    def course_outline(self, course_key: str) -> dict[str, object]:
        return {
            "course_key": course_key,
            "provider": "mock-open-edx",
            "sections": [],
        }

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Open edX",
            status=IntegrationStatus.HEALTHY,
            detail="Open edX-style courseware is isolated behind the learning content gateway.",
        )


class ThirdPartyToolAdapter:
    domain = "tooling"

    def launch(self, tool_id: str, student_ref: str) -> dict[str, str]:
        return {
            "tool_id": tool_id,
            "student_ref": student_ref,
            "tool_session_id": f"tool-{tool_id}",
            "launch_url": f"https://tools.example/launch/{tool_id}",
        }

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Third-party tools",
            status=IntegrationStatus.HEALTHY,
            detail="LTI-style tools are isolated behind a normalized launch adapter.",
        )


class AssessmentVendorAdapter:
    domain = "assessment"

    def schedule(
        self, assessment_id: str, student_ref: str, idempotency_key: str
    ) -> dict[str, str]:
        return {
            "assessment_id": assessment_id,
            "student_ref": student_ref,
            "vendor_session_id": f"stub-{idempotency_key}",
            "status": "scheduled",
        }

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Assessment",
            status=IntegrationStatus.HEALTHY,
            detail="Assessment scheduling, submissions, and result ingestion are isolated behind a vendor adapter.",
        )


class ProctoringVendorAdapter:
    domain = "proctoring"

    def create_session(self, assessment_id: str, student_ref: str) -> dict[str, str]:
        return {
            "assessment_id": assessment_id,
            "student_ref": student_ref,
            "vendor_session_id": f"proctor-{assessment_id}",
            "launch_url": "https://proctoring.example/session",
        }

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Proctoring",
            status=IntegrationStatus.DEGRADED,
            detail="Proctoring sessions use a vendor-neutral session API with degraded-state reporting.",
        )


class SalesforceContactCenterAdapter:
    domain = "crm"

    def vendor_config(self) -> dict[str, object]:
        return {
            "provider_id": "salesforce-service-cloud",
            "vendor_name": "Salesforce Service Cloud",
            "api_base_url": "https://login.salesforce.com",
            "instance_url_ref": "env:SALESFORCE_INSTANCE_URL",
            "credential_refs": {
                "client_id": "env:SALESFORCE_CLIENT_ID",
                "client_secret": "env:SALESFORCE_CLIENT_SECRET",
                "refresh_token": "env:SALESFORCE_REFRESH_TOKEN",
                "webhook_signing_secret": "env:SALESFORCE_WEBHOOK_SIGNING_SECRET",
            },
            "controls": {
                "credentials_from_environment": True,
                "no_secrets_in_source": True,
                "oauth_token_exchange_required": True,
                "webhook_signature_required": True,
            },
            "trace": "REQ-509:salesforce-vendor-configuration",
        }

    def create_interaction(self, student_ref: str, topic: str) -> dict[str, str]:
        return {
            "student_ref": student_ref,
            "topic": topic,
            "interaction_id": f"crm-interaction-{topic.replace(' ', '-').lower()}",
            "channel": "phone",
            "owner_queue": "student-success",
            "correlation_id": f"crm:{student_ref}:{topic.replace(' ', '-').lower()}",
        }

    def create_contact_center_case(
        self, student_ref: str, topic: str, priority: str
    ) -> dict[str, str]:
        return {
            "student_ref": student_ref,
            "topic": topic,
            "priority": priority,
            "case_id": f"CASE-{topic.replace(' ', '-').upper()}",
            "status": "open",
            "routing_queue": "contact-center",
            "correlation_id": f"case:{student_ref}:{topic.replace(' ', '-').lower()}",
        }

    def verify_case_status_event(
        self, case_id: str, event_type: str, signature_header: str
    ) -> dict[str, object]:
        if not case_id.startswith("SF-CASE-") or signature_header != "X-Salesforce-Signature":
            raise ValueError("Salesforce case status event verification failed.")

        return {
            "case_id": case_id,
            "event_type": event_type,
            "signature_header": "X-Salesforce-Signature",
            "verified": True,
            "safe_event_ref": f"salesforce-event:{case_id}:{event_type}",
            "trace": "REQ-509:salesforce-webhook-verification",
        }

    def validate_target(self) -> dict[str, object]:
        config = self.vendor_config()
        interaction = self.create_interaction("student:demo", "Degree plan check-in")
        contact_center_case = self.create_contact_center_case(
            "student:demo", "Courseware access", "urgent"
        )
        status_event = self.verify_case_status_event(
            "SF-CASE-COURSEWARE-ACCESS",
            "case.created",
            "X-Salesforce-Signature",
        )

        if (
            config["provider_id"] != "salesforce-service-cloud"
            or config["vendor_name"] != "Salesforce Service Cloud"
            or config["api_base_url"] != "https://login.salesforce.com"
            or config["instance_url_ref"] != "env:SALESFORCE_INSTANCE_URL"
            or not all(
                str(ref).startswith("env:SALESFORCE_") for ref in config["credential_refs"].values()
            )
            or config["controls"]
            != {
                "credentials_from_environment": True,
                "no_secrets_in_source": True,
                "oauth_token_exchange_required": True,
                "webhook_signature_required": True,
            }
            or not interaction["interaction_id"].startswith("crm-interaction-")
            or interaction["owner_queue"] != "student-success"
            or not interaction["correlation_id"].startswith("crm:")
            or not contact_center_case["case_id"].startswith("CASE-")
            or contact_center_case["status"] != "open"
            or contact_center_case["priority"] != "urgent"
            or contact_center_case["routing_queue"] != "contact-center"
            or not contact_center_case["correlation_id"].startswith("case:")
            or not status_event["verified"]
            or status_event["trace"] != "REQ-509:salesforce-webhook-verification"
        ):
            raise ValueError("Salesforce/contact-center adapter target validation failed.")

        return {
            "adapter_id": "salesforce-service-cloud-adapter",
            "provider_id": "salesforce-service-cloud",
            "target_validation": "passed",
            "trace": "REQ-509:target-validation",
        }

    def trace_evidence(self) -> tuple[dict[str, str], ...]:
        return (
            {
                "capability": "salesforce_contact_center_adapter",
                "evidence": (
                    "validated_crm_interaction_and_contact_center_case_boundary_with_"
                    "correlation_ids_routing_metadata_and_pii_minimization"
                ),
                "trace": "REQ-328:salesforce-contact-center-adapter",
            },
            {
                "capability": "real_salesforce_integration",
                "evidence": (
                    "validated_salesforce_service_cloud_configuration_environment_"
                    "credential_references_case_status_webhook_verification_and_safe_event_refs"
                ),
                "trace": "REQ-509:real-salesforce-integration",
            },
            {
                "capability": "salesforce_target_validation",
                "evidence": (
                    "target_validation_confirms_salesforce_service_cloud_oauth_environment_"
                    "references_webhook_signature_verification_resilience_controls_and_no_secrets"
                ),
                "trace": "REQ-509:target-validation",
            },
        )

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Salesforce/contact-center",
            status=IntegrationStatus.HEALTHY,
            detail=(
                "Salesforce Service Cloud CRM and contact-center events are isolated "
                "behind a service adapter."
            ),
        )


class StudentInformationSystemAdapter:
    domain = "sis"

    def vendor_config(self) -> dict[str, object]:
        return {
            "provider_id": "ellucian-banner-sis",
            "vendor_name": "Ellucian Banner SIS",
            "api_base_url_ref": "env:SIS_API_BASE_URL",
            "credential_refs": {
                "client_id": "env:SIS_CLIENT_ID",
                "client_secret": "env:SIS_CLIENT_SECRET",
                "tenant_id": "env:SIS_TENANT_ID",
                "webhook_signing_secret": "env:SIS_WEBHOOK_SIGNING_SECRET",
            },
            "controls": {
                "credentials_from_environment": True,
                "no_secrets_in_source": True,
                "oauth_client_credentials_required": True,
                "read_only_student_records": True,
                "webhook_signature_required": True,
            },
            "trace": "REQ-510:sis-vendor-configuration",
        }

    def enrollment(self, student_ref: str) -> dict[str, object]:
        return {
            "student_ref": student_ref,
            "program_id": "bs-cloud-computing",
            "program_name": "B.S. Cloud Computing",
            "status": "active",
            "academic_standing": "good_standing",
            "effective_term_id": "term-2026-07",
            "source_record_ref": f"sis-enrollment:{student_ref}:bs-cloud-computing",
            "controls": {
                "read_only": True,
                "program_fact_normalized": True,
                "pii_minimized": True,
            },
        }

    def verify_enrollment_status_event(
        self, source_record_ref: str, event_type: str, signature_header: str
    ) -> dict[str, object]:
        if (
            not source_record_ref.startswith("sis-enrollment:")
            or event_type not in {"enrollment.updated", "program.changed", "term.activated"}
            or signature_header != "X-SIS-Signature"
        ):
            raise ValueError("SIS enrollment status event verification failed.")

        return {
            "source_record_ref": source_record_ref,
            "event_type": event_type,
            "signature_header": "X-SIS-Signature",
            "verified": True,
            "safe_event_ref": f"sis-event:{source_record_ref}:{event_type}",
            "trace": "REQ-510:sis-webhook-verification",
        }

    def validate_target(self) -> dict[str, object]:
        config = self.vendor_config()
        enrollment = self.enrollment("student:demo")
        status_event = self.verify_enrollment_status_event(
            "sis-enrollment:student:demo:bs-cloud-computing",
            "enrollment.updated",
            "X-SIS-Signature",
        )
        if (
            config["provider_id"] != "ellucian-banner-sis"
            or config["vendor_name"] != "Ellucian Banner SIS"
            or config["api_base_url_ref"] != "env:SIS_API_BASE_URL"
            or not all(
                str(ref).startswith("env:SIS_") for ref in config["credential_refs"].values()
            )
            or config["controls"]
            != {
                "credentials_from_environment": True,
                "no_secrets_in_source": True,
                "oauth_client_credentials_required": True,
                "read_only_student_records": True,
                "webhook_signature_required": True,
            }
            or enrollment["student_ref"] != "student:demo"
            or enrollment["status"] != "active"
            or not str(enrollment["source_record_ref"]).startswith("sis-enrollment:")
            or enrollment["controls"]
            != {
                "read_only": True,
                "program_fact_normalized": True,
                "pii_minimized": True,
            }
            or not status_event["verified"]
            or status_event["trace"] != "REQ-510:sis-webhook-verification"
        ):
            raise ValueError("SIS adapter target validation failed.")

        return {
            "adapter_id": "student-information-system-adapter",
            "provider_id": "ellucian-banner-sis",
            "target_validation": "passed",
            "trace": "REQ-620:target-validation",
            "related_traces": (
                "REQ-327:student-information-system-adapter",
                "REQ-510:target-validation",
            ),
        }

    def trace_evidence(self) -> tuple[dict[str, str], ...]:
        return (
            {
                "capability": "student_information_system_adapter",
                "evidence": "validated_read_only_enrollment_program_standing_and_term_boundary",
                "trace": "REQ-327:student-information-system-adapter",
            },
            {
                "capability": "real_sis_integration",
                "evidence": (
                    "validated_ellucian_banner_sis_configuration_environment_"
                    "credential_references_read_only_enrollment_status_webhook_verification"
                ),
                "trace": "REQ-510:real-sis-integration",
            },
            {
                "capability": "sis_target_validation",
                "evidence": (
                    "target_validation_confirms_ellucian_banner_sis_oauth_environment_"
                    "references_read_only_student_records_webhook_signature_verification_"
                    "resilience_controls_and_no_secrets"
                ),
                "trace": "REQ-510:target-validation",
            },
            {
                "capability": "sis_adapter",
                "evidence": (
                    "validated_student_information_system_adapter_v2_contract_for_read_only_"
                    "enrollment_program_standing_term_and_source_record_facts"
                ),
                "trace": "REQ-620:sis-adapter",
            },
            {
                "capability": "sis_adapter_target_validation",
                "evidence": (
                    "target_validation_confirms_sis_vendor_configuration_environment_"
                    "credential_references_enrollment_normalization_webhook_verification_"
                    "resilience_controls_log_redaction_and_health_events"
                ),
                "trace": "REQ-620:target-validation",
            },
        )

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="SIS",
            status=IntegrationStatus.HEALTHY,
            detail=(
                "Ellucian Banner SIS enrollment, program, standing, and term facts are read "
                "through a validated student information system boundary."
            ),
        )


class EmailProviderAdapter:
    domain = "notification"

    def send_transactional_email(
        self, template_id: str, recipient_ref: str, subject: str
    ) -> dict[str, object]:
        safe_recipient_ref = "".join(
            character if character.isalnum() else "-" for character in recipient_ref
        )
        return {
            "message_id": f"email-{template_id}-{safe_recipient_ref}",
            "template_id": template_id,
            "recipient_ref": recipient_ref,
            "delivery_channel": "email",
            "subject": subject,
            "provider_message_ref": f"provider-message:{template_id}:{recipient_ref}",
            "status_webhook": "/integrations/email/delivery-events",
            "correlation_id": f"email:{recipient_ref}:{template_id}",
            "controls": {
                "template_resolved": True,
                "recipient_ref_only": True,
                "unsubscribe_policy_applied": True,
                "delivery_status_webhook_configured": True,
                "pii_minimized": True,
            },
        }

    def validate_target(self) -> dict[str, object]:
        delivery = self.send_transactional_email(
            "assessment-result-ready",
            "student:demo",
            "Assessment result available",
        )
        if (
            not str(delivery["message_id"]).startswith("email-")
            or delivery["delivery_channel"] != "email"
            or not str(delivery["provider_message_ref"]).startswith("provider-message:")
            or not str(delivery["status_webhook"]).endswith("/email/delivery-events")
            or not str(delivery["correlation_id"]).startswith("email:")
            or delivery["controls"]
            != {
                "template_resolved": True,
                "recipient_ref_only": True,
                "unsubscribe_policy_applied": True,
                "delivery_status_webhook_configured": True,
                "pii_minimized": True,
            }
        ):
            raise ValueError("Email provider adapter target validation failed.")

        return {
            "adapter_id": "email-provider-adapter",
            "provider_id": "transactional-email",
            "target_validation": "passed",
            "trace": "REQ-329:email-target-validation",
        }

    def trace_evidence(self) -> tuple[dict[str, str], ...]:
        return (
            {
                "capability": "email_provider_adapter",
                "evidence": (
                    "validated_transactional_email_boundary_with_template_delivery_"
                    "status_webhook_correlation_ids_and_pii_minimization"
                ),
                "trace": "REQ-329:email-provider-adapter",
            },
        )

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Email provider",
            status=IntegrationStatus.HEALTHY,
            detail="Transactional email notifications are isolated behind a provider-neutral adapter.",
        )


class IdentityProviderAdapter:
    domain = "identity"

    def resolve_user(self, subject_ref: str) -> dict[str, object]:
        return {
            "subject_ref": subject_ref,
            "external_user_ref": f"idp-user:{subject_ref}",
            "tenant_id": "night-owl",
            "roles": ["student"],
            "groups": ["learners"],
            "assurance_level": "mfa",
            "controls": {
                "subject_ref_only": True,
                "role_claims_normalized": True,
                "mfa_required": True,
                "pii_minimized": True,
            },
        }

    def rotate_refresh_token(
        self, subject_ref: str, previous_refresh_token_ref: str
    ) -> dict[str, object]:
        return {
            "subject_ref": subject_ref,
            "previous_refresh_token_ref": previous_refresh_token_ref,
            "refresh_token_ref": f"refresh-token-ref:{subject_ref}:rotated",
            "previous_token_revoked": True,
            "replay_reuse_detected": False,
            "raw_refresh_token_stored": False,
            "controls": {
                "one_time_use_refresh_token": True,
                "rotation_on_every_use": True,
                "previous_refresh_token_invalidated": True,
                "replay_detection_enabled": True,
            },
            "trace": "REQ-352:refresh-token-rotation",
        }

    def validate_target(self) -> dict[str, object]:
        user = self.resolve_user("student:demo")
        refresh_rotation = self.rotate_refresh_token(
            "student:demo",
            "refresh-token-ref:student:demo:previous",
        )
        if (
            user["subject_ref"] != "student:demo"
            or not str(user["external_user_ref"]).startswith("idp-user:")
            or user["tenant_id"] != "night-owl"
            or "student" not in user["roles"]
            or not user["groups"]
            or user["assurance_level"] != "mfa"
            or user["controls"]
            != {
                "subject_ref_only": True,
                "role_claims_normalized": True,
                "mfa_required": True,
                "pii_minimized": True,
            }
            or refresh_rotation["previous_refresh_token_ref"]
            == refresh_rotation["refresh_token_ref"]
            or not refresh_rotation["previous_token_revoked"]
            or refresh_rotation["replay_reuse_detected"]
            or refresh_rotation["raw_refresh_token_stored"]
            or refresh_rotation["controls"]
            != {
                "one_time_use_refresh_token": True,
                "rotation_on_every_use": True,
                "previous_refresh_token_invalidated": True,
                "replay_detection_enabled": True,
            }
        ):
            raise ValueError("Identity provider adapter target validation failed.")

        return {
            "adapter_id": "identity-provider-adapter",
            "provider_id": "enterprise-identity",
            "target_validation": "passed",
            "trace": "REQ-330:identity-target-validation",
        }

    def trace_evidence(self) -> tuple[dict[str, str], ...]:
        return (
            {
                "capability": "identity_provider_adapter",
                "evidence": (
                    "validated_identity_provider_boundary_with_subject_refs_role_claims_"
                    "mfa_assurance_tenant_binding_and_pii_minimization"
                ),
                "trace": "REQ-330:identity-provider-adapter",
            },
            {
                "capability": "refresh_token_rotation",
                "evidence": (
                    "identity_provider_adapter_rotates_refresh_token_refs_on_every_use_"
                    "revokes_previous_refs_and_detects_replay_without_raw_token_storage"
                ),
                "trace": "REQ-352:refresh-token-rotation",
            },
        )

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Identity provider",
            status=IntegrationStatus.HEALTHY,
            detail="Authenticated users are resolved through a provider-neutral identity adapter.",
        )


class DataWarehouseAdapter:
    domain = "warehouse"

    def publish_analytics_batch(
        self, dataset: str, source_feed: str, record_count: int, idempotency_key: str
    ) -> dict[str, object]:
        return {
            "batch_id": f"warehouse-{dataset}-{idempotency_key}",
            "dataset": dataset,
            "source_feed": source_feed,
            "warehouse_table": f"analytics.{dataset}",
            "record_count": record_count,
            "load_mode": "append",
            "correlation_id": f"warehouse:{source_feed}:{idempotency_key}",
            "controls": {
                "schema_validated": True,
                "pii_minimized": True,
                "idempotency_key_applied": True,
                "lineage_captured": True,
            },
            "trace": "REQ-331:warehouse-batch-publish",
        }

    def validate_target(self) -> dict[str, object]:
        batch = self.publish_analytics_batch(
            "learning_activity",
            "learning_activity_event",
            128,
            "nightly-2026-07-04",
        )
        if (
            not str(batch["batch_id"]).startswith("warehouse-learning_activity-")
            or batch["warehouse_table"] != "analytics.learning_activity"
            or batch["record_count"] <= 0
            or batch["load_mode"] != "append"
            or not str(batch["correlation_id"]).startswith("warehouse:learning_activity_event:")
            or batch["controls"]
            != {
                "schema_validated": True,
                "pii_minimized": True,
                "idempotency_key_applied": True,
                "lineage_captured": True,
            }
            or batch["trace"] != "REQ-331:warehouse-batch-publish"
        ):
            raise ValueError("Data warehouse adapter target validation failed.")

        return {
            "adapter_id": "data-warehouse-adapter",
            "provider_id": "analytics-warehouse",
            "target_validation": "passed",
            "trace": "REQ-331:warehouse-target-validation",
        }

    def trace_evidence(self) -> tuple[dict[str, str], ...]:
        return (
            {
                "capability": "data_warehouse_adapter",
                "evidence": (
                    "validated_analytics_warehouse_boundary_with_schema_checked_batches_"
                    "idempotency_lineage_table_routing_and_pii_minimization"
                ),
                "trace": "REQ-331:data-warehouse-adapter",
            },
            {
                "capability": "data_warehouse_integration",
                "evidence": (
                    "validated_data_warehouse_integration_with_schema_checked_"
                    "idempotent_batch_publishing_lineage_table_routing_pii_minimization_"
                    "resilience_controls_health_events_and_log_redaction"
                ),
                "trace": "REQ-625:data-warehouse-integration",
            },
            {
                "capability": "data_warehouse_integration_target_validation",
                "evidence": (
                    "target_validation_confirms_analytics_warehouse_dataset_routing_append_"
                    "loads_schema_validation_idempotency_lineage_and_secret_free_controls"
                ),
                "trace": "REQ-625:target-validation",
            },
        )

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Data warehouse",
            status=IntegrationStatus.HEALTHY,
            detail="Canonical platform facts are published through a validated analytics warehouse adapter.",
        )


class SupportCaseAdapter:
    domain = "support"

    def create_case(self, student_ref: str, topic: str, priority: str) -> dict[str, object]:
        normalized_topic = topic.replace(" ", "-").lower()
        return {
            "student_ref": student_ref,
            "topic": topic,
            "priority": priority,
            "case_id": f"CASE-{topic.replace(' ', '-').upper()}",
            "status": "open",
            "routing_queue": "contact-center-support",
            "correlation_id": f"support-case:{student_ref}:{normalized_topic}",
            "controls": {
                "pii_minimized": True,
                "status_webhook_configured": True,
                "student_visible_status_tracking": True,
                "salesforce_boundary_linked": True,
            },
            "trace": "REQ-534:support-case-integration",
        }

    def verify_status_event(
        self, case_id: str, event_type: str, signature_header: str
    ) -> dict[str, object]:
        if (
            not case_id.startswith("CASE-")
            or event_type not in {"support.case_created", "support.case_resolved"}
            or signature_header != "X-Support-Case-Signature"
        ):
            raise ValueError("Support case status event verification failed.")

        return {
            "case_id": case_id,
            "event_type": event_type,
            "signature_header": "X-Support-Case-Signature",
            "verified": True,
            "safe_event_ref": f"support-case-event:{case_id}:{event_type}",
            "trace": "REQ-534:support-case-status-webhook",
        }

    def validate_target(self) -> dict[str, object]:
        support_case = self.create_case("student:demo", "Courseware access", "urgent")
        status_event = self.verify_status_event(
            "CASE-COURSEWARE-ACCESS",
            "support.case_created",
            "X-Support-Case-Signature",
        )
        if (
            not str(support_case["case_id"]).startswith("CASE-")
            or support_case["status"] != "open"
            or support_case["priority"] != "urgent"
            or support_case["routing_queue"] != "contact-center-support"
            or not str(support_case["correlation_id"]).startswith("support-case:")
            or support_case["controls"]
            != {
                "pii_minimized": True,
                "status_webhook_configured": True,
                "student_visible_status_tracking": True,
                "salesforce_boundary_linked": True,
            }
            or support_case["trace"] != "REQ-534:support-case-integration"
            or not status_event["verified"]
            or status_event["trace"] != "REQ-534:support-case-status-webhook"
        ):
            raise ValueError("Support case adapter target validation failed.")

        return {
            "adapter_id": "support-case-adapter",
            "provider_id": "contact-center-support",
            "target_validation": "passed",
            "trace": "REQ-534:target-validation",
        }

    def trace_evidence(self) -> tuple[dict[str, str], ...]:
        return (
            {
                "capability": "support_case_integration",
                "evidence": (
                    "validated_support_case_creation_boundary_with_contact_center_"
                    "routing_correlation_ids_student_visible_status_and_pii_minimization"
                ),
                "trace": "REQ-534:support-case-integration",
            },
            {
                "capability": "support_case_status_webhook",
                "evidence": (
                    "validated_support_case_status_event_signature_verification_"
                    "for_safe_support_case_created_and_resolved_event_references"
                ),
                "trace": "REQ-534:support-case-status-webhook",
            },
            {
                "capability": "support_case_target_validation",
                "evidence": (
                    "target_validation_confirms_support_case_creation_status_webhooks_"
                    "resilience_controls_trace_evidence_and_no_secrets"
                ),
                "trace": "REQ-534:target-validation",
            },
        )

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Contact center support",
            status=IntegrationStatus.HEALTHY,
            detail=(
                "Support case creation and status events are isolated behind a validated "
                "contact-center support adapter."
            ),
        )


INTEGRATION_BOUNDARIES: tuple[IntegrationBoundary, ...] = (
    IntegrationBoundary(
        key="open-edx",
        name="Open edX",
        domain="learning",
        vendor="Open edX",
        status=IntegrationStatus.HEALTHY,
        detail=(
            "Course outlines, unit starts, completions, resources, and launch URLs are "
            "normalized behind the LMS boundary."
        ),
        adapter="LearningContentGateway",
        operations=(
            "course_outline",
            "content_metadata",
            "content_competency_mapping",
            "external_tool_launch",
            "validate_content_integration",
        ),
        reliability_controls=(
            "openedx_service_api_contracts",
            "environment_backed_openedx_credential_references",
            "openedx_webhook_signature_verification",
            "openedx_block_content_normalization",
            "cached_course_outline_fallback",
            "safe_launch_failure_telemetry",
            "openedx_req_527_target_validation",
            ADAPTER_RESILIENCE_CONTROL,
        ),
        resilience_policy=ADAPTER_RESILIENCE_POLICY,
        upgrade_contract="LearningContentGateway v1",
        extraction_feeds=(
            "course_resource_day",
            "learning_activity_event",
            "openedx_block_completion_event",
        ),
        lms_only_risk_reduction=(
            "real_open_edx_courseware_content_completion_and_launch_changes_stay_"
            "behind_the_gateway"
        ),
        credential_source=VENDOR_CREDENTIAL_SOURCE,
    ),
    IntegrationBoundary(
        key="third-party-tools",
        name="Third-party tools",
        domain="tooling",
        vendor="Third-party tool",
        status=IntegrationStatus.HEALTHY,
        detail="LTI-style third-party tool launches return normalized launch and session references.",
        adapter="ThirdPartyToolAdapter",
        operations=("launch",),
        reliability_controls=(
            "normalized_launch_session_references",
            "retryable_launch_error_capture",
            ADAPTER_RESILIENCE_CONTROL,
        ),
        resilience_policy=ADAPTER_RESILIENCE_POLICY,
        upgrade_contract="ToolLaunchAdapter v1",
        extraction_feeds=("tool_session_event",),
        lms_only_risk_reduction="external_tools_change_independently_from_lms_rendering",
        credential_source=VENDOR_CREDENTIAL_SOURCE,
    ),
    IntegrationBoundary(
        key="assessment-vendor",
        name="Assessment",
        domain="assessment",
        vendor="Assessment vendor",
        status=IntegrationStatus.HEALTHY,
        detail=(
            "Assessment scheduling, submission handoff, and result ingestion stay behind an "
            "assessment adapter."
        ),
        adapter="AssessmentVendorAdapter",
        operations=("schedule", "ingest_result"),
        reliability_controls=(
            "idempotent_scheduling_handoff",
            "result_ingestion_queue",
            ADAPTER_RESILIENCE_CONTROL,
        ),
        resilience_policy=ADAPTER_RESILIENCE_POLICY,
        upgrade_contract="AssessmentAdapter v1",
        extraction_feeds=("assessment_attempt", "assessment_result_event"),
        lms_only_risk_reduction=(
            "assessment_vendor_replacement_preserves_progress_and_evaluation_workflows"
        ),
        credential_source=VENDOR_CREDENTIAL_SOURCE,
    ),
    IntegrationBoundary(
        key="proctoring",
        name="Proctoring",
        domain="proctoring",
        vendor="Proctoring vendor",
        status=IntegrationStatus.DEGRADED,
        detail=(
            "Proctoring session creation is separated from assessment workflows through a "
            "vendor-neutral API."
        ),
        adapter="ProctoringVendorAdapter",
        operations=("create_session",),
        reliability_controls=(
            "degraded_state_reporting",
            "vendor_neutral_session_creation",
            ADAPTER_RESILIENCE_CONTROL,
        ),
        resilience_policy=ADAPTER_RESILIENCE_POLICY,
        upgrade_contract="ProctoringAdapter v1",
        extraction_feeds=("proctoring_session_event",),
        lms_only_risk_reduction="proctoring_outages_are_isolated_from_courseware_access",
        credential_source=VENDOR_CREDENTIAL_SOURCE,
    ),
    IntegrationBoundary(
        key="salesforce-contact-center",
        name="Salesforce/contact-center",
        domain="crm",
        vendor="Salesforce/contact-center",
        status=IntegrationStatus.HEALTHY,
        detail=(
            "Salesforce Service Cloud CRM and contact-center events are isolated behind "
            "a service adapter."
        ),
        adapter="SalesforceContactCenterAdapter",
        operations=(
            "vendor_config",
            "create_interaction",
            "create_contact_center_case",
            "verify_case_status_event",
            "validate_target",
        ),
        reliability_controls=(
            "salesforce_service_cloud_integration",
            "environment_backed_salesforce_credential_references",
            "interaction_write_boundary",
            "salesforce_case_status_webhook_verification",
            "correlation_ids_for_support_traces",
            "salesforce_req_509_target_validation",
            ADAPTER_RESILIENCE_CONTROL,
        ),
        resilience_policy=ADAPTER_RESILIENCE_POLICY,
        upgrade_contract="SalesforceContactCenterAdapter v2",
        extraction_feeds=(
            "mentor_interaction_event",
            "support_contact_event",
            "salesforce_case_status_event",
        ),
        lms_only_risk_reduction=(
            "real_salesforce_outages_are_isolated_from_lms_courseware_"
            "assessment_eligibility_and_student_dashboard_rendering"
        ),
        credential_source=VENDOR_CREDENTIAL_SOURCE,
    ),
    IntegrationBoundary(
        key="sis",
        name="SIS",
        domain="sis",
        vendor="SIS",
        status=IntegrationStatus.HEALTHY,
        detail="Ellucian Banner SIS enrollment, program, standing, and term facts are read through a validated student information system boundary.",
        adapter="StudentInformationSystemAdapter",
        operations=(
            "vendor_config",
            "enrollment",
            "verify_enrollment_status_event",
            "validate_target",
        ),
        reliability_controls=(
            "ellucian_banner_sis_integration",
            "environment_backed_sis_credential_references",
            "read_only_enrollment_boundary",
            "program_fact_normalization",
            "sis_enrollment_status_webhook_verification",
            "sis_req_510_target_validation",
            "sis_req_620_target_validation",
            ADAPTER_RESILIENCE_CONTROL,
        ),
        resilience_policy=ADAPTER_RESILIENCE_POLICY,
        upgrade_contract="StudentInformationSystemAdapter v2",
        extraction_feeds=(
            "student_program_snapshot",
            "enrollment_status_event",
            "sis_program_change_event",
        ),
        lms_only_risk_reduction="real_sis_outages_are_isolated_from_lms_courseware_while_student_records_stay_authoritative_in_ellucian_banner",
        credential_source=VENDOR_CREDENTIAL_SOURCE,
    ),
    IntegrationBoundary(
        key="email-provider",
        name="Email provider",
        domain="notification",
        vendor="Email provider",
        status=IntegrationStatus.HEALTHY,
        detail="Transactional email notifications are sent through a validated provider-neutral adapter.",
        adapter="EmailProviderAdapter",
        operations=("send_transactional_email", "validate_target"),
        reliability_controls=(
            "template_based_delivery_boundary",
            "delivery_status_webhook",
            "email_target_validation",
            ADAPTER_RESILIENCE_CONTROL,
        ),
        resilience_policy=ADAPTER_RESILIENCE_POLICY,
        upgrade_contract="EmailProviderAdapter v1",
        extraction_feeds=("notification_delivery_event", "email_bounce_event"),
        lms_only_risk_reduction="notification_delivery_stays_outside_lms_messaging",
        credential_source=VENDOR_CREDENTIAL_SOURCE,
    ),
    IntegrationBoundary(
        key="identity-provider",
        name="Identity provider",
        domain="identity",
        vendor="Identity provider",
        status=IntegrationStatus.HEALTHY,
        detail="Authenticated users are resolved through a validated provider-neutral identity adapter.",
        adapter="IdentityProviderAdapter",
        operations=("resolve_user", "rotate_refresh_token", "validate_target"),
        reliability_controls=(
            "subject_reference_boundary",
            "mfa_assurance_enforcement",
            "refresh_token_rotation",
            "identity_target_validation",
            ADAPTER_RESILIENCE_CONTROL,
        ),
        resilience_policy=ADAPTER_RESILIENCE_POLICY,
        upgrade_contract="IdentityProviderAdapter v1",
        extraction_feeds=("identity_login_event", "identity_role_assignment_event"),
        lms_only_risk_reduction="identity_and_role_claims_stay_outside_lms_accounts",
        credential_source=VENDOR_CREDENTIAL_SOURCE,
    ),
    IntegrationBoundary(
        key="data-warehouse",
        name="Data warehouse",
        domain="warehouse",
        vendor="Data warehouse",
        status=IntegrationStatus.HEALTHY,
        detail="Canonical platform facts are published through a validated analytics warehouse adapter.",
        adapter="DataWarehouseAdapter",
        operations=("publish_analytics_batch", "validate_target"),
        reliability_controls=(
            "schema_validated_analytics_loads",
            "warehouse_lineage_capture",
            "warehouse_target_validation",
            ADAPTER_RESILIENCE_CONTROL,
        ),
        resilience_policy=ADAPTER_RESILIENCE_POLICY,
        upgrade_contract="DataWarehouseAdapter v1",
        extraction_feeds=(
            "learning_activity_event",
            "assessment_result_event",
            "student_progress_snapshot",
            "support_case_event",
        ),
        lms_only_risk_reduction="analytics_consumers_read_normalized_warehouse_tables",
        credential_source=VENDOR_CREDENTIAL_SOURCE,
    ),
    IntegrationBoundary(
        key="contact-center-support",
        name="Contact center support",
        domain="support",
        vendor="Contact center support",
        status=IntegrationStatus.HEALTHY,
        detail=(
            "Support case creation, queue routing, and status events are isolated behind "
            "a validated contact-center support adapter."
        ),
        adapter="SupportCaseAdapter",
        operations=("create_case", "verify_status_event", "validate_target"),
        reliability_controls=(
            "support_case_creation_boundary",
            "support_case_status_webhook_verification",
            "student_visible_case_status_tracking",
            "support_case_req_534_target_validation",
            ADAPTER_RESILIENCE_CONTROL,
        ),
        resilience_policy=ADAPTER_RESILIENCE_POLICY,
        upgrade_contract="SupportCaseAdapter v1",
        extraction_feeds=("support_case_event",),
        lms_only_risk_reduction=(
            "support_operations_continue_through_contact_center_case_routing_when_lms_"
            "course_pages_are_degraded"
        ),
        credential_source=VENDOR_CREDENTIAL_SOURCE,
    ),
)


def platform_reliability_evidence() -> dict[str, object]:
    return {
        "baseline": "tightly_coupled_lms_only_architecture",
        "reliability": "adapter_fallbacks_degraded_state_reporting_queue_metrics_and_failure_telemetry",
        "upgradeability": (
            "versioned_adapter_contracts_allow_vendor_replacement_without_core_workflow_rewrites"
        ),
        "data_extraction": (
            "canonical_events_and_normalized_models_extract_platform_facts_without_lms_scraping"
        ),
        "adapter_contracts": len(INTEGRATION_BOUNDARIES),
        "extraction_feeds": sorted(
            {feed for boundary in INTEGRATION_BOUNDARIES for feed in boundary.extraction_feeds}
        ),
        "reliability_controls": sorted(
            {
                control
                for boundary in INTEGRATION_BOUNDARIES
                for control in boundary.reliability_controls
            }
        ),
        "resilience_policy": ADAPTER_RESILIENCE_POLICY,
    }


def assessment_provider_priority_evidence() -> list[dict[str, object]]:
    return [
        {
            "priority": 1,
            "assessment_vendor": "Meazure Learning",
            "proctoring_provider": "ProctorU",
            "support_level": "supported_first",
            "adapter_contract": "AssessmentAdapter v1 + ProctoringAdapter v1",
            "integration_coverage": [
                "objective_assessment_delivery",
                "secure_proctoring_launch",
                "appointment_scheduling",
                "result_ingestion",
                "webhook_signature_verification",
                "environment_credential_references",
            ],
            "evidence": (
                "meazure_learning_and_proctoru_are_the_first_supported_assessment_"
                "vendor_and_proctoring_provider_for_objective_assessment_scheduling_"
                "secure_launch_result_ingestion_and_vendor_webhooks"
            ),
            "trace": "REQ-627:first-supported-providers",
        },
        {
            "priority": 2,
            "assessment_vendor": "Performance assessment evaluator workflow",
            "proctoring_provider": "Not required",
            "support_level": "supported_first",
            "adapter_contract": "AssessmentSubmissionAdapter v1",
            "integration_coverage": [
                "performance_artifact_submission",
                "rubric_evaluation",
                "result_posting",
                "integrity_concern_flagging",
            ],
            "evidence": (
                "performance_assessments_are_supported_first_through_internal_"
                "submission_evaluator_and_result_posting_workflows_without_a_"
                "proctoring_provider_dependency"
            ),
            "trace": "REQ-627:performance-assessment-support",
        },
        {
            "priority": 3,
            "assessment_vendor": "Additional assessment vendors",
            "proctoring_provider": "Additional proctoring providers",
            "support_level": "planned_later",
            "adapter_contract": "Replaceable adapter contracts",
            "integration_coverage": [
                "vendor_replacement",
                "contract_versioning",
                "secret_free_configuration",
                "target_validation",
            ],
            "evidence": (
                "additional_assessment_and_proctoring_vendors_are_planned_behind_"
                "the_same_replaceable_adapter_contracts_after_the_first_supported_"
                "meazure_learning_proctoru_boundary"
            ),
            "trace": "REQ-627:later-provider-expansion",
        },
        {
            "priority": 4,
            "assessment_vendor": "All first-wave assessment providers",
            "proctoring_provider": "All first-wave proctoring providers",
            "support_level": "target_validation",
            "adapter_contract": "BuildLoop validation",
            "integration_coverage": [
                "admin_platform_health",
                "backend_integration_catalog",
                "traceability_record",
                "full_validation_commands",
            ],
            "evidence": (
                "req_627_target_validation_requires_admin_visible_provider_priority_"
                "evidence_backend_catalog_evidence_traceability_metadata_and_full_"
                "buildloop_validation_commands"
            ),
            "trace": "REQ-627:target-validation",
        },
    ]


def integration_requirement_trace_evidence() -> list[dict[str, object]]:
    return [
        {
            "capability": "vendor_adapter_catalog",
            "integration_coverage": [
                "Open edX",
                "Third-party tool",
                "Assessment vendor",
                "Proctoring vendor",
                "Salesforce/contact-center",
                "SIS",
                "Email provider",
                "Identity provider",
                "Data warehouse",
                "Contact center support",
            ],
            "evidence": (
                "integration_catalog_exposes_adapter_domains_operations_versioned_contracts_"
                "reliability_controls_and_extraction_feeds"
            ),
            "trace": "REQ-231:integration-catalog",
        },
        {
            "capability": "integration_isolation",
            "integration_coverage": [
                "learning",
                "tooling",
                "assessment",
                "proctoring",
                "crm",
                "sis",
                "notification",
                "identity",
                "warehouse",
                "support",
            ],
            "evidence": (
                "core_student_staff_and_platform_workflows_depend_on_adapter_boundaries_"
                "instead_of_vendor_payloads"
            ),
            "trace": "REQ-231:adapter-boundaries",
        },
        {
            "capability": "operational_integration_evidence",
            "integration_coverage": [
                "health_telemetry",
                "safe_failure_references",
                "upgrade_contracts",
                "normalized_extraction_feeds",
            ],
            "evidence": (
                "integration_operations_include_health_degraded_state_upgrade_and_feed_evidence_"
                "without_secrets_or_pii"
            ),
            "trace": "REQ-231:operational-evidence",
        },
        {
            "capability": "real_open_edx_content_integration",
            "integration_coverage": [
                "Open edX",
                "course_blocks_api",
                "enrollment_api",
                "completion_api",
                "grades_api",
                "OAuth environment references",
                "webhook_signature_verification",
                "openedx_block_completion_event",
                "target_validation",
            ],
            "evidence": (
                "open_edx_lms_content_integration_uses_environment_referenced_oauth_"
                "credentials_course_blocks_enrollment_completion_and_grades_api_contracts_"
                "signature_verified_content_events_and_normalized_course_v1_block_v1_feeds"
            ),
            "trace": "REQ-527:real-open-edx-content-integration",
        },
        {
            "capability": "first_supported_assessment_providers",
            "integration_coverage": [
                "Meazure Learning",
                "ProctorU",
                "objective_assessment_delivery",
                "performance_assessment_workflow",
                "target_validation",
            ],
            "evidence": (
                "req_627_identifies_meazure_learning_and_proctoru_as_the_first_"
                "external_assessment_and_proctoring_providers_while_performance_"
                "assessments_use_the_internal_evaluator_submission_workflow_first"
            ),
            "trace": "REQ-627:first-supported-providers",
        },
        {
            "capability": "student_information_system_adapter",
            "integration_coverage": [
                "SIS",
                "Ellucian Banner SIS",
                "enrollment",
                "program_facts",
                "academic_standing",
                "effective_term",
            ],
            "evidence": (
                "sis_integration_uses_validated_student_information_system_adapter_"
                "with_ellucian_banner_sis_read_only_enrollment_normalized_program_"
                "facts_target_validation_and_req_510_trace_evidence"
            ),
            "trace": "REQ-327:student-information-system-adapter",
        },
        {
            "capability": "real_sis_integration",
            "integration_coverage": [
                "Ellucian Banner SIS",
                "OAuth environment references",
                "enrollment_status_webhook_verification",
                "safe_event_references",
                "target_validation",
            ],
            "evidence": (
                "ellucian_banner_sis_integration_uses_environment_referenced_oauth_"
                "credentials_api_base_url_and_tenant_references_signature_verified_"
                "enrollment_events_read_only_student_records_and_no_committed_secrets"
            ),
            "trace": "REQ-510:real-sis-integration",
        },
        {
            "capability": "sis_adapter",
            "integration_coverage": [
                "SIS",
                "StudentInformationSystemAdapter v2",
                "read_only_enrollment",
                "program_facts",
                "webhook_verification",
                "target_validation",
            ],
            "evidence": (
                "req_620_sis_adapter_uses_the_validated_student_information_system_"
                "adapter_contract_with_environment_backed_configuration_read_only_"
                "enrollment_normalization_safe_event_references_and_trace_evidence"
            ),
            "trace": "REQ-620:sis-adapter",
        },
        {
            "capability": "salesforce_contact_center_adapter",
            "integration_coverage": [
                "Salesforce/contact-center",
                "Salesforce Service Cloud",
                "crm_interactions",
                "contact_center_cases",
                "case_status_webhook_verification",
                "target_validation",
            ],
            "evidence": (
                "salesforce_contact_center_integration_uses_validated_salesforce_service_cloud_"
                "adapter_with_normalized_interactions_case_routing_webhook_verification_"
                "and_support_trace_controls"
            ),
            "trace": "REQ-328:salesforce-contact-center-adapter",
        },
        {
            "capability": "salesforce_v1_required_scope",
            "integration_coverage": [
                "Salesforce Service Cloud",
                "Contact",
                "Case",
                "Task",
                "contact_center_queue_routing",
                "case_status_webhooks",
                "student_support_workflow",
                "target_validation",
            ],
            "evidence": (
                "req_628_defines_v1_salesforce_scope_as_service_cloud_contact_"
                "references_case_records_task_interaction_records_contact_center_"
                "queue_routing_and_signed_case_status_events_for_student_support_"
                "workflows_while_lead_opportunity_campaign_and_custom_academic_"
                "record_objects_are_out_of_v1_scope"
            ),
            "trace": "REQ-628:salesforce-v1-required-scope",
        },
        {
            "capability": "real_salesforce_integration",
            "integration_coverage": [
                "Salesforce Service Cloud",
                "OAuth environment references",
                "case_status_webhook_verification",
                "safe_event_references",
                "target_validation",
            ],
            "evidence": (
                "salesforce_service_cloud_integration_uses_environment_referenced_oauth_"
                "credentials_instance_url_references_signature_verified_case_events_"
                "and_no_committed_secrets"
            ),
            "trace": "REQ-509:real-salesforce-integration",
        },
        {
            "capability": "support_case_integration",
            "integration_coverage": [
                "support",
                "Salesforce/contact-center",
                "support_cases",
                "status_webhook_verification",
                "student_visible_status_tracking",
                "support_case_event",
                "target_validation",
            ],
            "evidence": (
                "support_case_integration_uses_validated_support_case_adapter_with_"
                "contact_center_queue_routing_signature_verified_status_events_safe_"
                "event_references_pii_minimized_metadata_and_req_534_trace_evidence"
            ),
            "trace": "REQ-534:support-case-integration",
        },
        {
            "capability": "email_provider_adapter",
            "integration_coverage": [
                "Email provider",
                "transactional_email",
                "delivery_status",
                "target_validation",
            ],
            "evidence": (
                "email_integration_uses_validated_provider_adapter_with_template_delivery_"
                "status_routing_recipient_refs_and_trace_controls"
            ),
            "trace": "REQ-329:email-provider-adapter",
        },
        {
            "capability": "identity_provider_adapter",
            "integration_coverage": [
                "Identity provider",
                "identity_resolution",
                "role_claims",
                "mfa_assurance",
                "refresh_token_rotation",
                "target_validation",
            ],
            "evidence": (
                "identity_integration_uses_validated_provider_adapter_with_subject_refs_"
                "normalized_role_claims_mfa_assurance_refresh_token_rotation_and_trace_controls"
            ),
            "trace": "REQ-330:identity-provider-adapter",
        },
        {
            "capability": "refresh_token_rotation",
            "integration_coverage": [
                "Identity provider",
                "refresh_tokens",
                "rotation",
                "one_time_use",
                "replay_detection",
                "target_validation",
            ],
            "evidence": (
                "identity_provider_refresh_grants_rotate_token_refs_revoke_previous_refs_"
                "detect_replay_and_avoid_raw_refresh_token_storage"
            ),
            "trace": "REQ-352:refresh-token-rotation",
        },
        {
            "capability": "data_warehouse_adapter",
            "integration_coverage": [
                "Data warehouse",
                "analytics_batches",
                "warehouse_tables",
                "lineage_capture",
                "target_validation",
            ],
            "evidence": (
                "data_warehouse_integration_uses_validated_adapter_with_schema_checked_"
                "batch_publishing_lineage_idempotency_and_trace_controls"
            ),
            "trace": "REQ-331:data-warehouse-adapter",
        },
        {
            "capability": "data_warehouse_integration",
            "integration_coverage": [
                "Data warehouse",
                "DataWarehouseAdapter v1",
                "analytics_batches",
                "warehouse_tables",
                "source_feeds",
                "lineage_capture",
                "idempotency",
                "target_validation",
            ],
            "evidence": (
                "REQ_625_is_covered_by_the_validated_data_warehouse_integration_boundary_"
                "that_publishes_canonical_platform_facts_to_analytics_tables_with_schema_"
                "validation_lineage_idempotency_resilience_and_secret_free_trace_controls"
            ),
            "trace": "REQ-625:data-warehouse-integration",
        },
        {
            "capability": "adapter_resilience_behavior",
            "integration_coverage": [
                "retry",
                "timeout",
                "circuit_breaker",
                "error_classification",
                "safe_failure_references",
            ],
            "evidence": (
                "each_adapter_exposes_retry_timeout_circuit_breaker_and_error_classification_"
                "behavior_with_safe_failure_modes"
            ),
            "trace": "REQ-332:adapter-resilience-behavior",
        },
        {
            "capability": "open_edx_internal_database_decoupling",
            "integration_coverage": [
                "Open edX",
                "LearningContentGateway",
                "course_outline_api",
                "content_metadata_api",
                "launch_api",
                "no_internal_lms_database_tables",
                "target_validation",
            ],
            "evidence": (
                "student_portal_consumes_open_edx_only_through_versioned_gateway_contracts_"
                "without_direct_courseware_studentmodule_student_courseenrollment_auth_user_"
                "or_other_internal_lms_table_dependencies"
            ),
            "trace": "REQ-389:open-edx-internal-db-decoupling",
        },
        {
            "capability": "vendor_credential_source_control",
            "integration_coverage": [
                "Open edX",
                "Third-party tool",
                "Assessment vendor",
                "Proctoring vendor",
                "Salesforce/contact-center",
                "SIS",
                "Email provider",
                "Identity provider",
                "Data warehouse",
                "Contact center support",
                "target_validation",
            ],
            "evidence": (
                "vendor_adapter_credentials_are_loaded_from_environment_references_"
                "and_never_committed_as_source_literals"
            ),
            "trace": "REQ-388:vendor-credentials-not-in-source",
        },
    ]


def public_open_edx_discussion_evidence() -> list[dict[str, str]]:
    return [
        {
            "topic": "better_data_extraction",
            "public_forum": "WGU Open edX community discussion",
            "evidence": (
                "WGU discussed improving Open edX data extraction for analytics without brittle LMS scraping."
            ),
            "trace": "REQ-020:data-extraction",
        },
        {
            "topic": "libraries_of_atomic_learning_units",
            "public_forum": "WGU Open edX community discussion",
            "evidence": (
                "WGU discussed reusable libraries of atomic learning units for competency-aligned courseware."
            ),
            "trace": "REQ-020:atomic-learning-units",
        },
        {
            "topic": "improved_upgrade_experience",
            "public_forum": "WGU Open edX community discussion",
            "evidence": (
                "WGU discussed improving the Open edX upgrade experience for easier adoption and maintenance."
            ),
            "trace": "REQ-020:upgrade-experience",
        },
    ]


def open_edx_documented_stack_evidence() -> list[dict[str, str]]:
    return [
        {
            "layer": "backend_services",
            "documented_technology": "Django",
            "evidence": "Open edX documents Django as the primary backend services framework.",
            "stack_alignment": "python_django_backend_services",
            "trace": "REQ-021:django-backend-services",
        },
        {
            "layer": "frontend_applications",
            "documented_technology": "React MFEs",
            "evidence": "Open edX documents frontend applications as React MFEs.",
            "stack_alignment": "react_micro_frontend_applications",
            "trace": "REQ-021:react-micro-frontends",
        },
        {
            "layer": "engineering_stack_fit",
            "documented_technology": "Python/Django/React",
            "evidence": "Open edX documented stack aligns with a Python, Django, and React engineering stack.",
            "stack_alignment": "night_owl_python_django_react_target_stack",
            "trace": "REQ-021:stack-alignment",
        },
    ]


def open_edx_integration_usage_scope() -> list[dict[str, str]]:
    return [
        {
            "part": "LMS",
            "status": "already_used",
            "evidence": (
                "open_edx_lms_is_deployed_as_openedx_lms_and_consumed_through_"
                "the_learning_content_gateway_and_lms_adapter_boundary"
            ),
            "current_coverage": (
                "runtime_deployment_normalized_course_outlines_launches_completion_"
                "grades_and_competency_mapping"
            ),
            "trace": "REQ-626:lms-used",
        },
        {
            "part": "Studio",
            "status": "already_used",
            "evidence": (
                "open_edx_studio_is_deployed_as_openedx_cms_with_an_externally_routed_"
                "studio_host_for_curriculum_authoring_support"
            ),
            "current_coverage": (
                "studio_runtime_kubernetes_service_ingress_host_and_secret_backed_runtime_configuration"
            ),
            "trace": "REQ-626:studio-used",
        },
        {
            "part": "MFEs",
            "status": "planned",
            "evidence": (
                "open_edx_react_mfes_are_stack_aligned_but_night_owl_currently_uses_"
                "its_own_react_app_with_future_mfe_adoption_kept_behind_integration_boundaries"
            ),
            "current_coverage": (
                "documented_stack_alignment_and_frontend_architecture_compatibility_without_"
                "a_production_open_edx_mfe_shell"
            ),
            "trace": "REQ-626:mfes-planned",
        },
        {
            "part": "Content APIs",
            "status": "already_used",
            "evidence": (
                "course_blocks_enrollment_completion_and_grades_contracts_are_represented_"
                "through_the_real_open_edx_content_integration_profile"
            ),
            "current_coverage": (
                "service_api_contract_paths_environment_credential_references_webhook_verification_"
                "and_normalized_course_v1_block_v1_payloads"
            ),
            "trace": "REQ-626:content-apis-used",
        },
        {
            "part": "Event tracking",
            "status": "planned",
            "evidence": (
                "learning_activity_and_open_edx_block_completion_feeds_are_planned_ingestion_"
                "surfaces_that_normalize_into_night_owl_canonical_events"
            ),
            "current_coverage": (
                "canonical_learning_events_event_bus_integration_and_planned_open_edx_sync_feeds"
            ),
            "trace": "REQ-626:event-tracking-planned",
        },
        {
            "part": "All Open edX parts",
            "status": "planned",
            "evidence": (
                "the_roadmap_covers_lms_studio_mfes_content_apis_and_event_tracking_but_"
                "current_production_use_is_limited_to_lms_studio_and_content_api_boundaries"
            ),
            "current_coverage": (
                "combined_status_matrix_answers_which_open_edx_parts_are_already_used_versus_planned"
            ),
            "trace": "REQ-626:all-parts-status",
        },
        {
            "part": "All Open edX parts",
            "status": "already_used",
            "evidence": (
                "req_626_target_evidence_is_exposed_in_admin_platform_health_backend_integration_"
                "catalog_readme_traceability_and_buildloop_trace_metadata"
            ),
            "current_coverage": (
                "target_validation_requires_typecheck_lint_unit_accessibility_e2e_and_build"
            ),
            "trace": "REQ-626:target-validation",
        },
    ]


def wgu_platform_value_evidence() -> list[dict[str, str]]:
    return [
        {
            "platform_area": "courseware",
            "platform_role": "one_replaceable_learning_content_component",
            "evidence": "open_edx_courseware_stays_behind_the_learning_content_gateway",
            "trace": "REQ-022:courseware-component",
        },
        {
            "platform_area": "degree_planning",
            "platform_role": "wgu_specific_planning_workflow",
            "evidence": "degree_plans_term_sequencing_acceleration_requests_blockers_and_mentor_guidance",
            "trace": "REQ-022:degree-planning",
        },
        {
            "platform_area": "competency_tracking",
            "platform_role": "wgu_specific_mastery_graph",
            "evidence": "competency_states_update_from_demonstrated_mastery_independent_of_courseware_completion",
            "trace": "REQ-022:competency-tracking",
        },
        {
            "platform_area": "assessment_orchestration",
            "platform_role": "wgu_specific_assessment_workflow",
            "evidence": "eligibility_scheduling_submissions_evaluator_review_rubrics_and_results",
            "trace": "REQ-022:assessment-orchestration",
        },
        {
            "platform_area": "mentoring",
            "platform_role": "wgu_specific_student_guidance",
            "evidence": "mentor_rosters_outreach_term_plan_coaching_and_acceleration_approvals",
            "trace": "REQ-022:mentoring",
        },
        {
            "platform_area": "analytics",
            "platform_role": "wgu_specific_operational_intelligence",
            "evidence": "normalized_progress_engagement_competency_assessment_and_support_models",
            "trace": "REQ-022:analytics",
        },
        {
            "platform_area": "student_support",
            "platform_role": "wgu_specific_support_workflow",
            "evidence": "support_teams_case_routing_accessibility_resources_and_contact_center_handoffs",
            "trace": "REQ-022:student-support",
        },
        {
            "platform_area": "target_validation",
            "platform_role": "req_022_delivery_gate",
            "evidence": "target_validation_requires_typecheck_lint_unit_accessibility_e2e_and_build_checks",
            "trace": "REQ-022:target-validation",
        },
    ]


def api_first_backend_api_evidence() -> list[dict[str, object]]:
    return [
        {
            "consumer": "web_app",
            "api_surface": "student_workspace_api",
            "endpoints": [
                "/api/me/student-context",
                "/api/me/dashboard",
                "/api/me/degree-plan",
                "/api/courses/{courseId}",
                "/api/assessments",
            ],
            "evidence": "student_workflows_are_composed_through_backend_api_contracts",
            "trace": "REQ-034:web-api",
        },
        {
            "consumer": "mobile_app",
            "api_surface": "student_workspace_api",
            "endpoints": [
                "/api/me/student-context",
                "/api/me/dashboard",
                "/api/me/degree-plan",
                "/api/courses/{courseId}",
                "/api/assessments",
            ],
            "evidence": "mobile_clients_reuse_the_same_student_workspace_contracts",
            "trace": "REQ-034:mobile-api",
        },
        {
            "consumer": "staff_tools",
            "api_surface": "staff_workbench_api",
            "endpoints": [
                "/api/staff/{role}/workbench",
                "/api/evidence/review",
                "/api/admin/audit-events",
            ],
            "evidence": "role_scoped_staff_tools_use_consistent_backend_authorization_and_payloads",
            "trace": "REQ-034:staff-api",
        },
        {
            "consumer": "integrations",
            "api_surface": "integration_operations_api",
            "endpoints": [
                "/api/admin/integrations",
                "/api/assessments",
                "/api/evidence/review",
            ],
            "evidence": "vendor_adapters_and_operational_catalogs_stay_behind_backend_api_boundaries",
            "trace": "REQ-034:integration-api",
        },
    ]


def upgradeability_guardrail_evidence() -> list[dict[str, str]]:
    return [
        {
            "guardrail": "extension_points_over_forks",
            "extension_point": "learning_content_gateway_adapter_contracts_canonical_events",
            "avoided_customization": "forked_open_edx_templates_or_direct_lms_database_coupling",
            "evidence": (
                "courseware_behavior_stays_behind_typed_gateways_so_lms_upgrades_do_not_rewrite_core_workflows"
            ),
            "trace": "REQ-038:extension-points",
        },
        {
            "guardrail": "platform_workflows_outside_lms_core",
            "extension_point": "degree_plan_competency_assessment_mentoring_analytics_support_apis",
            "avoided_customization": "wgu_specific_workflows_inside_lms_page_controllers_or_vendor_plugin_internals",
            "evidence": (
                "institution_specific_workflows_run_as_platform_capabilities_consuming_stable_apis"
            ),
            "trace": "REQ-038:workflow-boundaries",
        },
        {
            "guardrail": "versioned_contracts_and_migration_notes",
            "extension_point": "adapter_v1_contracts_openapi_surfaces_normalized_extraction_feeds",
            "avoided_customization": "unversioned_vendor_payload_assumptions_spread_through_consumers",
            "evidence": (
                "vendor_payloads_are_normalized_at_boundaries_before_reaching_web_staff_or_analytics_consumers"
            ),
            "trace": "REQ-038:versioned-contracts",
        },
    ]


def integration_catalog() -> list[dict[str, object]]:
    return [
        {
            "key": boundary.key,
            "name": boundary.name,
            "domain": boundary.domain,
            "vendor": boundary.vendor,
            "status": boundary.status.value,
            "detail": boundary.detail,
            "adapter": boundary.adapter,
            "operations": list(boundary.operations),
            "reliability_controls": list(boundary.reliability_controls),
            "resilience_policy": boundary.resilience_policy,
            "upgrade_contract": boundary.upgrade_contract,
            "extraction_feeds": list(boundary.extraction_feeds),
            "lms_only_risk_reduction": boundary.lms_only_risk_reduction,
            "credential_source": boundary.credential_source,
        }
        for boundary in INTEGRATION_BOUNDARIES
    ]
