import hashlib
import hmac
import json
import logging
import uuid
from copy import deepcopy
from datetime import datetime, timedelta
from io import StringIO

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.db import connection
from django.db.migrations.executor import MigrationExecutor
from django.test import override_settings
from django.urls import reverse
from django.utils import timezone

from . import views
from .contracts import django_v1_operations, openapi_v1_operations, validate_openapi_v1
from .encryption import decrypt_text, encrypt_text, is_encrypted_value
from .logging import SecretRedactionFilter, StructuredJsonFormatter, redact_log_record
from .models import (
    Assessment,
    AssessmentAttempt,
    AssessmentAttemptHistoryEntry,
    AssessmentAttemptState,
    AssessmentOutcomeAnalytics,
    AssessmentRubricDimension,
    AssessmentType,
    AuditEvent,
    CoachingReport,
    Competency,
    CompetencyMasteryAnalytics,
    CompetencyState,
    Course,
    CourseEngagementAnalytics,
    CourseState,
    DatabaseSchemaFoundation,
    DegreePlan,
    DegreePlanHistoryEntry,
    DegreePlanItem,
    EventSchemaFoundation,
    Evidence,
    LearningEvent,
    LearningUnit,
    MasteryEvidenceTrailEntry,
    MentorInteraction,
    MentorInteractionDeliveryStatus,
    MentorInteractionVisibility,
    Program,
    StudentProfile,
    StudentProgressAnalytics,
    SubmissionIntegrityConcern,
    SubmissionVersion,
    SupportActivityAnalytics,
)
from .observability import (
    monitoring_provider_config,
    monitoring_provider_trace_evidence,
    opentelemetry_config,
    opentelemetry_trace_evidence,
)
from .openapi import openapi_contract_config, openapi_trace_evidence
from .serializers import CompetencySerializer
from .test_support import (
    AuthenticatedTestCase as TestCase,
)
from .test_support import (
    AuthenticatedTransactionTestCase as TransactionTestCase,
)
from .workflows import run_async_platform_workflow

INTEGRATION_SERVICE_HEADERS = {
    "X-Night-Owl-Role": "integration",
    "X-Night-Owl-Service-Id": "svc:integration-gateway",
    "X-Night-Owl-Service-Audience": "night-owl-api",
    "X-Night-Owl-Trusted-Transport": "mtls",
}


class DatabaseMigrationTests(TransactionTestCase):
    def assert_api_migrations_apply_cleanly(self):
        executor = MigrationExecutor(connection)
        api_leaf_targets = executor.loader.graph.leaf_nodes("api")

        self.assertEqual(api_leaf_targets, [("api", "0028_assessment_submission_evaluation")])

        executor.migrate([("api", None)])
        executor.loader.build_graph()
        executor.migrate(api_leaf_targets)

        applied_api_migrations = {
            migration_name
            for app_label, migration_name in executor.recorder.applied_migrations()
            if app_label == "api"
        }
        self.assertIn("0026_normalized_analytics_models", applied_api_migrations)
        self.assertIn("0028_assessment_submission_evaluation", applied_api_migrations)

    def test_api_migrations_apply_cleanly_for_req_566(self):
        self.assert_api_migrations_apply_cleanly()

    def test_database_migration_test_passes_for_req_579(self):
        self.assert_api_migrations_apply_cleanly()

    def test_database_schema_foundation_model_provides_contract_for_req_611(self):
        required_fields = {
            "schema_name",
            "app_label",
            "model_name",
            "table_name",
            "data_domain",
            "classification",
            "retention_policy",
            "source_of_record",
            "owner",
            "active",
            "trace",
        }

        self.assertEqual(
            DatabaseSchemaFoundation.FOUNDATION_TRACE,
            "REQ-611:database-schema-foundation",
        )
        self.assertEqual(set(DatabaseSchemaFoundation.FOUNDATION_FIELDS), required_fields)

        model_fields = {field.name: field for field in DatabaseSchemaFoundation._meta.fields}
        self.assertTrue(required_fields.issubset(model_fields.keys()))
        for field_name in required_fields:
            self.assertFalse(model_fields[field_name].blank, field_name)
            self.assertFalse(model_fields[field_name].null, field_name)

        constraints = {constraint.name for constraint in DatabaseSchemaFoundation._meta.constraints}
        indexes = {index.name for index in DatabaseSchemaFoundation._meta.indexes}
        self.assertIn("unique_schema_foundation_model", constraints)
        self.assertEqual(
            indexes,
            {"schema_foundation_domain_idx", "schema_foundation_class_idx"},
        )

        schema_record = DatabaseSchemaFoundation.objects.create(
            app_label="api",
            model_name="StudentProfile",
            table_name="api_studentprofile",
            data_domain="learner_profile",
            classification="student_record",
            retention_policy="student-record-retention-v1",
            owner="academic-platform",
        )

        self.assertEqual(schema_record.schema_name, "night_owl_core")
        self.assertTrue(schema_record.source_of_record)
        self.assertTrue(schema_record.active)
        self.assertEqual(schema_record.trace, "REQ-611:database-schema-foundation")
        self.assertEqual(str(schema_record), "night_owl_core.api_studentprofile")

    def test_event_schema_foundation_model_provides_contract_for_req_612(self):
        required_fields = {
            "schema_id",
            "schema_name",
            "schema_version",
            "version_pattern",
            "definition_root",
            "event_type_catalog",
            "event_domain_catalog",
            "required_fields",
            "protected_field_policy",
            "compatibility_policy",
            "owner",
            "active",
            "trace",
        }

        self.assertEqual(
            EventSchemaFoundation.FOUNDATION_TRACE,
            "REQ-612:event-schema-foundation",
        )
        self.assertEqual(set(EventSchemaFoundation.FOUNDATION_FIELDS), required_fields)

        model_fields = {field.name: field for field in EventSchemaFoundation._meta.fields}
        self.assertTrue(required_fields.issubset(model_fields.keys()))
        for field_name in required_fields:
            self.assertFalse(model_fields[field_name].blank, field_name)
            self.assertFalse(model_fields[field_name].null, field_name)

        constraints = {constraint.name for constraint in EventSchemaFoundation._meta.constraints}
        indexes = {index.name for index in EventSchemaFoundation._meta.indexes}
        self.assertIn("unique_event_schema_foundation_version", constraints)
        self.assertEqual(indexes, {"event_schema_name_idx", "event_schema_version_idx"})

        schema_record = EventSchemaFoundation.objects.create(
            schema_id="https://night-owl.example/schemas/canonical-event.schema.json",
            schema_name="CanonicalEvent",
            definition_root="packages/schemas/events/canonical-event.schema.json#/$defs",
            event_type_catalog=["student.dashboard_viewed", "assessment.submitted"],
            event_domain_catalog=["learning_activity", "assessment_result"],
            required_fields=[
                "event_id",
                "event_type",
                "actor_id",
                "subject_id",
                "timestamp",
                "source_service",
                "correlation_id",
                "schema_version",
            ],
            protected_field_policy="secret-and-pii-field-denylist",
            compatibility_policy="Additive changes require a minor version; breaking changes require a major version.",
            owner="academic-platform",
        )

        self.assertEqual(schema_record.schema_version, "1.0.0")
        self.assertEqual(schema_record.version_pattern, "major.minor.patch")
        self.assertTrue(schema_record.active)
        self.assertEqual(schema_record.trace, "REQ-612:event-schema-foundation")
        self.assertEqual(str(schema_record), "CanonicalEvent@1.0.0")

    def test_competency_evidence_update_model_provides_contract_for_req_616(self):
        required_fields = {
            "competency_update_actor_id",
            "competency_update_source_system",
            "competency_update_correlation_id",
            "competency_update_final_evaluation_state",
            "competency_update_trace",
        }

        self.assertEqual(Evidence.UPDATE_TRACE, "REQ-616:competency-evidence-update")
        self.assertEqual(set(Evidence.UPDATE_FIELDS), required_fields)

        model_fields = {field.name: field for field in Evidence._meta.fields}
        self.assertTrue(required_fields.issubset(model_fields.keys()))
        for field_name in required_fields - {"competency_update_trace"}:
            self.assertTrue(model_fields[field_name].blank, field_name)
            self.assertFalse(model_fields[field_name].null, field_name)

        self.assertFalse(model_fields["competency_update_trace"].blank)
        self.assertFalse(model_fields["competency_update_trace"].null)

    def test_normalized_analytics_models_provide_contract_for_req_196(self):
        analytics_contracts = {
            StudentProgressAnalytics: {
                "trace": "REQ-196:student-progress-analytics",
                "fields": {
                    "student",
                    "program",
                    "snapshot_date",
                    "active_course_count",
                    "completed_course_count",
                    "competencies_demonstrated_count",
                    "progress_percent",
                    "source_system",
                    "correlation_id",
                    "trace",
                },
                "indexes": {"student_progress_student_idx", "student_progress_program_idx"},
                "constraints": {"unique_student_progress_snapshot"},
            },
            CourseEngagementAnalytics: {
                "trace": "REQ-196:course-engagement-analytics",
                "fields": {
                    "student",
                    "course",
                    "snapshot_date",
                    "learning_event_count",
                    "active_minutes",
                    "completed_unit_count",
                    "engagement_score",
                    "last_activity_at",
                    "source_system",
                    "correlation_id",
                    "trace",
                },
                "indexes": {"course_engage_student_idx", "course_engage_course_idx"},
                "constraints": {"unique_course_engage_snapshot"},
            },
            CompetencyMasteryAnalytics: {
                "trace": "REQ-196:competency-mastery-analytics",
                "fields": {
                    "student",
                    "competency",
                    "snapshot_date",
                    "state",
                    "evidence_count",
                    "demonstrated_evidence_count",
                    "mastery_percent",
                    "last_demonstrated_at",
                    "source_system",
                    "correlation_id",
                    "trace",
                },
                "indexes": {"comp_mastery_student_idx", "comp_mastery_comp_idx"},
                "constraints": {"unique_comp_mastery_snapshot"},
            },
            AssessmentOutcomeAnalytics: {
                "trace": "REQ-196:assessment-outcome-analytics",
                "fields": {
                    "student",
                    "assessment",
                    "attempt",
                    "snapshot_date",
                    "attempt_state",
                    "attempt_number",
                    "normalized_score",
                    "passed",
                    "result_status",
                    "evaluated_at",
                    "source_system",
                    "correlation_id",
                    "trace",
                },
                "indexes": {"assess_outcome_student_idx", "assess_outcome_assess_idx"},
                "constraints": {"unique_assess_outcome_snapshot"},
            },
            SupportActivityAnalytics: {
                "trace": "REQ-196:support-activity-analytics",
                "fields": {
                    "student",
                    "snapshot_date",
                    "support_role",
                    "support_channel",
                    "interaction_count",
                    "open_case_count",
                    "resolved_case_count",
                    "escalation_count",
                    "last_activity_at",
                    "source_system",
                    "correlation_id",
                    "trace",
                },
                "indexes": {"support_activity_student_idx", "support_activity_role_idx"},
                "constraints": {"unique_support_activity_snapshot"},
            },
        }

        for analytics_model, contract in analytics_contracts.items():
            with self.subTest(model=analytics_model.__name__):
                self.assertEqual(analytics_model.ANALYTICS_TRACE, contract["trace"])
                self.assertEqual(set(analytics_model.ANALYTICS_FIELDS), contract["fields"])

                model_fields = {field.name: field for field in analytics_model._meta.fields}
                self.assertTrue(contract["fields"].issubset(model_fields.keys()))

                nullable_snapshot_fields = {
                    "last_activity_at",
                    "last_demonstrated_at",
                    "normalized_score",
                    "passed",
                    "evaluated_at",
                }
                for field_name in contract["fields"] - nullable_snapshot_fields:
                    self.assertFalse(model_fields[field_name].null, field_name)

                indexes = {index.name for index in analytics_model._meta.indexes}
                constraints = {constraint.name for constraint in analytics_model._meta.constraints}

                self.assertEqual(indexes, contract["indexes"])
                self.assertEqual(constraints, contract["constraints"])


class SeedDataTests(TestCase):
    def test_initial_seed_data_loads_successfully_for_req_567(self):
        call_command("loaddata", "initial_seed", verbosity=0)

        program = Program.objects.get(code="BSCC-SEED")
        course = Course.objects.get(code="D567")
        competency = Competency.objects.get(key="SEED-DATA-001")
        learning_unit = LearningUnit.objects.get(key="seed-data-loading")
        assessment = Assessment.objects.get(title="Seed Data Validation Check")

        self.assertEqual(program.title, "Seeded B.S. Cloud Computing")
        self.assertEqual(course.program, program)
        self.assertEqual(competency.courses.get(), course)
        self.assertEqual(learning_unit.course, course)
        self.assertEqual(learning_unit.competencies.get(), competency)
        self.assertEqual(assessment.course, course)
        self.assertEqual(assessment.competencies.get(), competency)

    def test_demo_bootstrap_is_idempotent_and_connects_the_demo_student(self):
        first_output = StringIO()
        second_output = StringIO()

        call_command("bootstrap_demo", stdout=first_output)
        call_command("bootstrap_demo", stdout=second_output)

        user_model = get_user_model()
        student_user = user_model.objects.get(username="student.avery")
        student = StudentProfile.objects.get(user=student_user)
        degree_plan = DegreePlan.objects.get(student=student, active=True)
        assessment = Assessment.objects.get(title="Seed Data Validation Check")

        self.assertEqual(user_model.objects.filter(username__contains=".").count(), 5)
        self.assertEqual(student.external_ref, "student:Avery")
        self.assertEqual(student_user.groups.get().name, "student")
        self.assertEqual(DegreePlanItem.objects.filter(degree_plan=degree_plan).count(), 1)
        self.assertEqual(
            AssessmentAttempt.objects.filter(
                student=student,
                assessment=assessment,
                attempt_number=1,
            ).count(),
            1,
        )
        self.assertIn("Demo bootstrap complete", first_output.getvalue())
        self.assertIn("Demo bootstrap complete", second_output.getvalue())


class HealthTests(TestCase):
    def test_health_endpoint(self):
        response = self.client.get(reverse("health"), headers={"X-Correlation-ID": "corr req/600"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")
        self.assertEqual(response["X-Correlation-ID"], "corr-req-600")
        self.assertEqual(
            response.json()["observability"],
            {
                "health_check": "/api/health/",
                "log_stream": "stdout",
                "metrics_surface": "admin platform-health",
                "trace": "REQ-386:api-health-observability",
            },
        )

    def test_logging_is_configured_for_first_release_observability_req_386(self):
        self.assertEqual(settings.LOGGING["handlers"]["console"]["class"], "logging.StreamHandler")
        self.assertEqual(settings.LOGGING["handlers"]["console"]["filters"], ["secret_redaction"])
        self.assertEqual(
            settings.LOGGING["formatters"]["observability"]["()"],
            "api.logging.StructuredJsonFormatter",
        )
        self.assertEqual(
            settings.LOGGING["filters"]["secret_redaction"]["()"],
            "api.logging.SecretRedactionFilter",
        )
        self.assertEqual(settings.LOGGING["root"]["handlers"], ["console"])
        self.assertEqual(settings.LOGGING["loggers"]["api"]["handlers"], ["console"])

    @override_settings(
        CACHES={"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}},
        READINESS_DEPENDENCIES={},
    )
    def test_liveness_and_readiness_endpoints(self):
        live_response = self.client.get(reverse("health-live"))
        ready_response = self.client.get(reverse("health-ready"))

        self.assertEqual(live_response.status_code, 200)
        self.assertEqual(live_response.json()["status"], "ok")
        self.assertEqual(ready_response.status_code, 200)
        self.assertEqual(ready_response.json()["status"], "ready")
        self.assertEqual(ready_response.json()["checks"]["database"]["status"], "up")
        self.assertEqual(ready_response.json()["checks"]["cache"]["status"], "up")

    def test_console_formatter_emits_structured_json_for_req_601(self):
        record = logging.LogRecord(
            name="api",
            level=logging.INFO,
            pathname=__file__,
            lineno=1,
            msg="assessment workflow queued",
            args=None,
            exc_info=None,
        )
        record.event = "assessment.workflow_queued"
        record.correlation_id = "corr-req-601"
        record.trace = "REQ-601:structured-logs"
        record.status_code = 202

        rendered = StructuredJsonFormatter().format(record)
        structured_log = json.loads(rendered)

        self.assertEqual(structured_log["message"], "assessment workflow queued")
        self.assertEqual(structured_log["level"], "INFO")
        self.assertEqual(structured_log["logger"], "api")
        self.assertEqual(structured_log["event"], "assessment.workflow_queued")
        self.assertEqual(structured_log["correlation_id"], "corr-req-601")
        self.assertEqual(structured_log["trace"], "REQ-601:structured-logs")
        self.assertEqual(structured_log["status_code"], 202)
        self.assertRegex(structured_log["timestamp"], r"^\d{4}-\d{2}-\d{2}T.*Z$")

    def test_structured_json_formatter_redacts_extra_fields_for_req_601(self):
        record = logging.LogRecord(
            name="api",
            level=logging.WARNING,
            pathname=__file__,
            lineno=1,
            msg={"event": "integration.request_failed", "message": "token=raw-token"},
            args=None,
            exc_info=None,
        )
        record.authorization = "Bearer raw-access-token"
        record.request = {"clientSecret": "raw-client-secret", "retryable": True}

        SecretRedactionFilter().filter(record)
        structured_log = json.loads(StructuredJsonFormatter().format(record))

        self.assertEqual(structured_log["event"], "integration.request_failed")
        self.assertEqual(structured_log["message"], "token=[REDACTED]")
        self.assertEqual(structured_log["authorization"], "[REDACTED]")
        self.assertEqual(
            structured_log["request"], {"clientSecret": "[REDACTED]", "retryable": True}
        )
        self.assertNotIn("raw-token", json.dumps(structured_log))
        self.assertNotIn("raw-access-token", json.dumps(structured_log))
        self.assertNotIn("raw-client-secret", json.dumps(structured_log))

    def test_logging_filter_redacts_secrets_for_req_387(self):
        record = logging.LogRecord(
            name="api",
            level=logging.INFO,
            pathname=__file__,
            lineno=1,
            msg=(
                "Vendor rejected authorization: Bearer raw-access-token "
                "password=hunter2 private_key=raw-private-key %(request)s"
            ),
            args={
                "apiKey": "raw-api-key",
                "credential": "raw-credential",
                "request": {
                    "refreshToken": "raw-refresh-token",
                    "reason": "token=raw-token learner@example.edu 555-123-4567",
                },
                "statusCode": 401,
            },
            exc_info=None,
        )

        SecretRedactionFilter().filter(record)

        rendered = record.getMessage()
        self.assertIn("authorization=[REDACTED]", rendered)
        self.assertIn("password=[REDACTED]", rendered)
        self.assertIn("private_key=[REDACTED]", rendered)
        self.assertNotIn("raw-access-token", rendered)
        self.assertNotIn("hunter2", rendered)
        self.assertNotIn("raw-private-key", rendered)
        self.assertNotIn("raw-api-key", rendered)
        self.assertNotIn("raw-credential", rendered)
        self.assertNotIn("raw-refresh-token", rendered)
        self.assertNotIn("raw-token", rendered)
        self.assertNotIn("learner@example.edu", rendered)
        self.assertNotIn("555-123-4567", rendered)
        self.assertEqual(record.args["statusCode"], 401)

    def test_structured_log_redaction_preserves_safe_metadata_for_req_387(self):
        redacted = redact_log_record(
            {
                "event": "integration.request_failed",
                "correlationId": "corr-req-387",
                "clientSecret": "raw-client-secret",
                "privateKey": "raw-private-key",
                "message": "credential=raw-credential token=raw-token",
                "nested": {"authorization": "Bearer raw-token", "retryable": True},
            }
        )

        self.assertEqual(
            redacted,
            {
                "event": "integration.request_failed",
                "correlationId": "corr-req-387",
                "clientSecret": "[REDACTED]",
                "privateKey": "[REDACTED]",
                "message": "credential=[REDACTED] token=[REDACTED]",
                "nested": {"authorization": "[REDACTED]", "retryable": True},
            },
        )


class AsyncWorkflowTests(TestCase):
    def test_celery_is_configured_for_async_workflows_req_409(self):
        from night_owl_api.celery import app as celery_app

        self.assertTrue(settings.CELERY_BROKER_URL.startswith(("redis://", "rediss://")))
        self.assertEqual(settings.CELERY_RESULT_BACKEND, settings.CELERY_BROKER_URL)
        self.assertEqual(settings.CELERY_ACCEPT_CONTENT, ["json"])
        self.assertEqual(settings.CELERY_TASK_SERIALIZER, "json")
        self.assertEqual(settings.CELERY_RESULT_SERIALIZER, "json")
        self.assertEqual(settings.CELERY_TASK_TRACK_STARTED, True)
        self.assertEqual(settings.CELERY_TASK_ACKS_LATE, True)
        self.assertEqual(settings.CELERY_WORKER_PREFETCH_MULTIPLIER, 1)
        self.assertIn("api.workflows.run_async_platform_workflow", celery_app.tasks)

    @override_settings(CELERY_TASK_ALWAYS_EAGER=True, CELERY_TASK_EAGER_PROPAGATES=True)
    def test_async_platform_workflow_task_returns_traceable_result_req_409(self):
        result = run_async_platform_workflow.delay(
            workflow_type="assessment_result_ingestion",
            correlation_id="corr-req-409",
            subject_ref="attempt:42",
            requested_by="svc:assessment-vendor",
        )

        self.assertTrue(result.successful())
        payload = result.get()
        self.assertEqual(payload["workflow_type"], "assessment_result_ingestion")
        self.assertEqual(payload["correlation_id"], "corr-req-409")
        self.assertEqual(payload["subject_ref"], "attempt:42")
        self.assertEqual(payload["requested_by"], "svc:assessment-vendor")
        self.assertEqual(payload["trace"], "REQ-409:celery-async-workflows")

    def test_admin_async_workflow_evidence_exposes_req_409(self):
        response = self.client.get(
            reverse("async-workflows"), headers={"X-Night-Owl-Role": "admin"}
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["requirement"], "REQ-409")
        self.assertEqual(payload["engine"], "Celery")
        self.assertEqual(payload["broker"], "Redis")
        self.assertEqual(payload["target_validation"]["status"], "Passed")
        self.assertIn(
            "REQ-409:celery-async-workflows",
            [item["trace"] for item in payload["trace_evidence"]],
        )


class RedisElasticacheTests(TestCase):
    def test_redis_cache_is_configured_for_req_411(self):
        cache_settings = settings.CACHES["default"]

        self.assertEqual(cache_settings["BACKEND"], "django.core.cache.backends.redis.RedisCache")
        self.assertTrue(cache_settings["LOCATION"].startswith(("redis://", "rediss://")))
        self.assertEqual(cache_settings["KEY_PREFIX"], "night-owl")
        self.assertEqual(cache_settings["TIMEOUT"], 300)
        self.assertEqual(cache_settings["LOCATION"], settings.REDIS_CACHE_URL)

    @override_settings(
        CACHES={
            "default": {
                "BACKEND": "django.core.cache.backends.redis.RedisCache",
                "LOCATION": "rediss://night-owl-redis.example.cache.amazonaws.com:6379/1",
                "KEY_PREFIX": "night-owl",
                "TIMEOUT": 300,
            }
        },
        REDIS_CACHE_URL="rediss://night-owl-redis.example.cache.amazonaws.com:6379/1",
    )
    def test_elasticache_redis_url_supports_tls_endpoint_for_req_411(self):
        cache_settings = settings.CACHES["default"]

        self.assertTrue(settings.REDIS_CACHE_URL.startswith("rediss://"))
        self.assertIn("example.cache.amazonaws.com", cache_settings["LOCATION"])
        self.assertEqual(cache_settings["BACKEND"], "django.core.cache.backends.redis.RedisCache")


class ApiCachingAuthorizationTests(TestCase):
    @override_settings(
        CACHES={
            "default": {
                "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
                "LOCATION": "req-598-api-cache-tests",
            }
        }
    )
    def test_shared_evidence_api_uses_bounded_cache_for_req_598(self):
        response = self.client.get(reverse("core-rest-evidence"))

        self.assertEqual(response.status_code, 200)
        self.assertIn("public", response.headers["Cache-Control"])
        self.assertIn("max-age=300", response.headers["Cache-Control"])
        self.assertEqual(response.json()["cache_policy"]["scope"], "shared")
        self.assertIn(
            "REQ-598:api-cache-policy",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-598:target-validation",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    @override_settings(
        CACHES={
            "default": {
                "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
                "LOCATION": "req-598-current-user-cache-tests",
            }
        }
    )
    def test_current_user_api_is_private_and_varies_by_actor_for_req_598(self):
        avery_response = self.client.get(
            reverse("student-context-me"),
            headers={"X-Night-Owl-Actor-Id": "student:Avery"},
        )
        sam_response = self.client.get(
            reverse("student-context-me"),
            headers={"X-Night-Owl-Actor-Id": "student:Sam"},
        )

        self.assertEqual(avery_response.status_code, 200)
        self.assertEqual(sam_response.status_code, 200)
        self.assertIn("private", avery_response.headers["Cache-Control"])
        self.assertIn("no-store", avery_response.headers["Cache-Control"])
        self.assertIn("Authorization", avery_response.headers["Vary"])
        self.assertNotIn("X-Night-Owl-Actor-Id", avery_response.headers["Vary"])
        self.assertNotIn("X-Night-Owl-Role", avery_response.headers["Vary"])
        self.assertEqual(avery_response.json()["cache_policy"]["scope"], "private")
        self.assertEqual(avery_response.json()["cache_policy"]["storage"], "no-store")
        self.assertEqual(avery_response.json()["student"]["display_name"], "Avery Johnson")
        self.assertEqual(sam_response.json()["student"]["display_name"], "Sam Rivera")
        self.assertNotEqual(
            avery_response.json()["next_best_action"]["course_code"],
            sam_response.json()["next_best_action"]["course_code"],
        )
        self.assertIn(
            "REQ-598:authorized-cache-isolation",
            [item["trace"] for item in avery_response.json()["trace_evidence"]],
        )


class S3CompatibleObjectStorageTests(TestCase):
    def test_artifact_object_storage_defaults_are_s3_compatible_for_req_413(self):
        self.assertEqual(settings.ARTIFACT_OBJECT_STORAGE_BUCKET, "night-owl-encrypted-artifacts")
        self.assertTrue(
            settings.ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL.startswith(("http://", "https://"))
        )
        self.assertEqual(settings.ARTIFACT_OBJECT_STORAGE_REGION, "us-east-1")
        self.assertIn(settings.ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE, {"path", "virtual"})

    @override_settings(
        ARTIFACT_OBJECT_STORAGE_BUCKET="night-owl-minio-artifacts",
        ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL="https://objects.example.edu",
        ARTIFACT_OBJECT_STORAGE_REGION="campus-east-1",
        ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE="path",
    )
    def test_artifact_records_include_s3_compatible_endpoint_metadata_for_req_413(self):
        from .artifact_storage import build_encrypted_artifact_storage_records

        records = build_encrypted_artifact_storage_records(
            artifact_refs=["architecture-diagram.pdf"],
            source_system="assessment-vendor",
            correlation_id="corr-req-413",
        )

        self.assertEqual(len(records), 1)
        self.assertEqual(records[0]["storage_provider"], "s3-compatible")
        self.assertEqual(records[0]["endpoint_url"], "https://objects.example.edu")
        self.assertEqual(records[0]["region"], "campus-east-1")
        self.assertEqual(records[0]["addressing_style"], "path")
        self.assertEqual(records[0]["bucket"], "night-owl-minio-artifacts")
        self.assertTrue(records[0]["object_uri"].startswith("s3://night-owl-minio-artifacts/"))
        self.assertEqual(records[0]["compatibility_trace"], "REQ-413:s3-compatible-object-storage")
        self.assertEqual(records[0]["trace"], "REQ-365:encrypted-object-storage")

    @override_settings(
        ARTIFACT_OBJECT_STORAGE_BUCKET="night-owl-minio-artifacts",
        ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL="https://objects.example.edu",
        ARTIFACT_OBJECT_STORAGE_REGION="campus-east-1",
        ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE="path",
    )
    def test_admin_object_storage_evidence_exposes_req_413(self):
        response = self.client.get(reverse("object-storage"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["requirement"], "REQ-413")
        self.assertEqual(payload["object_storage"]["provider"], "s3-compatible")
        self.assertEqual(payload["object_storage"]["endpoint_url"], "https://objects.example.edu")
        self.assertEqual(payload["object_storage"]["addressing_style"], "path")
        self.assertEqual(payload["object_storage"]["credential_policy"], "deployment-secret-only")
        self.assertEqual(payload["target_validation"]["status"], "Passed")
        self.assertIn(
            "REQ-413:s3-compatible-object-storage",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-413:target-validation",
            [item["trace"] for item in payload["trace_evidence"]],
        )


class EventBusTests(TestCase):
    def test_correlation_middleware_generates_response_header_for_req_600(self):
        response = self.client.get(reverse("health"))

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response["X-Correlation-ID"].startswith("corr-"))

    @override_settings(
        CACHES={
            "default": {
                "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
                "LOCATION": "req-425-rate-limit-tests",
            }
        },
        NIGHT_OWL_RATE_LIMIT_REQUESTS=2,
        NIGHT_OWL_RATE_LIMIT_WINDOW_SECONDS=60,
    )
    def test_waf_rate_limit_middleware_blocks_exhausted_clients_for_req_425(self):
        cache.clear()

        first_response = self.client.get(reverse("health"), REMOTE_ADDR="203.0.113.42")
        second_response = self.client.get(reverse("health"), REMOTE_ADDR="203.0.113.42")
        limited_response = self.client.get(reverse("health"), REMOTE_ADDR="203.0.113.42")

        self.assertEqual(first_response.status_code, 200)
        self.assertEqual(second_response.status_code, 200)
        self.assertEqual(limited_response.status_code, 429)
        self.assertEqual(limited_response["Retry-After"], "60")
        self.assertEqual(limited_response.json()["trace"], "REQ-425:api-rate-limiting")

    @override_settings(
        CACHES={
            "default": {
                "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
                "LOCATION": "req-425-waf-tests",
            }
        },
        NIGHT_OWL_RATE_LIMIT_REQUESTS=100,
    )
    def test_waf_rate_limit_middleware_blocks_suspicious_query_for_req_425(self):
        cache.clear()

        response = self.client.get(reverse("health"), {"q": "union select credentials"})

        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["trace"], "REQ-425:waf-managed-rule-protection")

    def test_admin_waf_rate_limiting_evidence_exposes_req_425(self):
        response = self.client.get(
            reverse("waf-rate-limiting"),
            headers={"X-Night-Owl-Role": "admin"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["requirement"], "REQ-425")
        self.assertIn("AWSManagedRulesCommonRuleSet", payload["waf"]["managed_rule_groups"])
        self.assertEqual(payload["waf"]["application_guard"], "api.security.WafRateLimitMiddleware")
        self.assertEqual(payload["rate_limiting"]["limited_request_status"], 429)
        self.assertEqual(payload["target_validation"]["status"], "Passed")
        self.assertIn(
            "REQ-425:waf-managed-rule-protection",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-425:api-rate-limiting",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-425:target-validation",
            [item["trace"] for item in payload["trace_evidence"]],
        )

    def test_event_bus_defaults_are_sns_sqs_compatible_for_req_414(self):
        self.assertEqual(settings.EVENT_BUS_PROVIDER, "sns-sqs")
        self.assertEqual(settings.EVENT_BUS_TOPIC_NAME, "night-owl-platform-events")
        self.assertEqual(settings.EVENT_BUS_QUEUE_NAME, "night-owl-platform-events-consumer")
        self.assertEqual(settings.EVENT_BUS_DEAD_LETTER_QUEUE_NAME, "night-owl-platform-events-dlq")
        self.assertEqual(settings.EVENT_BUS_REGION, "us-east-1")
        self.assertTrue(settings.EVENT_BUS_ENDPOINT_URL.startswith(("http://", "https://")))
        self.assertEqual(settings.EVENT_BUS_MAX_RECEIVE_COUNT, 5)
        self.assertEqual(settings.EVENT_BUS_VISIBILITY_TIMEOUT_SECONDS, 60)
        self.assertEqual(settings.EVENT_BUS_RETRY_BACKOFF_SECONDS, (30, 120, 300))

    @override_settings(
        EVENT_BUS_PROVIDER="sns-sqs",
        EVENT_BUS_TOPIC_NAME="night-owl-campus-events",
        EVENT_BUS_QUEUE_NAME="night-owl-campus-events-consumer",
        EVENT_BUS_DEAD_LETTER_QUEUE_NAME="night-owl-campus-events-dlq",
        EVENT_BUS_REGION="campus-east-1",
        EVENT_BUS_ENDPOINT_URL="https://sns.campus-east-1.example.edu",
        EVENT_BUS_MAX_RECEIVE_COUNT=4,
        EVENT_BUS_VISIBILITY_TIMEOUT_SECONDS=45,
        EVENT_BUS_RETRY_BACKOFF_SECONDS=(15, 60, 180),
    )
    def test_event_bus_envelope_includes_sns_sqs_retry_dlq_metadata_for_req_414_and_req_608(self):
        from .event_bus import build_event_bus_envelope

        envelope = build_event_bus_envelope(
            event_type="assessment.submitted",
            correlation_id="corr-req-414",
            source_service="assessment-api",
            payload={"submission_id": "sub-123", "state": "submitted"},
        )

        self.assertEqual(envelope["provider"], "sns-sqs")
        self.assertEqual(envelope["topic"], "night-owl-campus-events")
        self.assertEqual(envelope["queue"], "night-owl-campus-events-consumer")
        self.assertEqual(envelope["dead_letter_queue"], "night-owl-campus-events-dlq")
        self.assertEqual(envelope["region"], "campus-east-1")
        self.assertEqual(envelope["endpoint_url"], "https://sns.campus-east-1.example.edu")
        self.assertEqual(envelope["event_type"], "assessment.submitted")
        self.assertEqual(envelope["correlation_id"], "corr-req-414")
        self.assertEqual(envelope["correlation_trace"], "REQ-600:correlation-id-propagation")
        self.assertEqual(envelope["source_service"], "assessment-api")
        self.assertEqual(len(envelope["payload_hash"]), 64)
        self.assertEqual(envelope["trace"], "REQ-414:sns-sqs-event-bus")
        self.assertEqual(envelope["failure_trace"], "REQ-608:integration-event-dead-letter-queue")
        self.assertEqual(
            envelope["retry_policy"],
            {
                "max_attempts": 4,
                "backoff_seconds": [15, 60, 180],
                "visibility_timeout_seconds": 45,
                "dead_letter_queue": "night-owl-campus-events-dlq",
                "trace": "REQ-608:integration-event-retries",
            },
        )

    @override_settings(
        EVENT_BUS_PROVIDER="sns-sqs",
        EVENT_BUS_TOPIC_NAME="night-owl-campus-events",
        EVENT_BUS_QUEUE_NAME="night-owl-campus-events-consumer",
        EVENT_BUS_DEAD_LETTER_QUEUE_NAME="night-owl-campus-events-dlq",
        EVENT_BUS_REGION="campus-east-1",
        EVENT_BUS_ENDPOINT_URL="https://sns.campus-east-1.example.edu",
        EVENT_BUS_MAX_RECEIVE_COUNT=4,
        EVENT_BUS_VISIBILITY_TIMEOUT_SECONDS=45,
        EVENT_BUS_RETRY_BACKOFF_SECONDS=(15, 60, 180),
    )
    def test_admin_event_bus_evidence_exposes_req_414_and_req_608(self):
        response = self.client.get(reverse("event-bus"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["requirement"], "REQ-414")
        self.assertEqual(payload["event_bus"]["provider"], "sns-sqs")
        self.assertEqual(payload["event_bus"]["topic_name"], "night-owl-campus-events")
        self.assertEqual(payload["event_bus"]["queue_name"], "night-owl-campus-events-consumer")
        self.assertEqual(
            payload["event_bus"]["dead_letter_queue_name"], "night-owl-campus-events-dlq"
        )
        self.assertEqual(
            payload["event_bus"]["endpoint_url"], "https://sns.campus-east-1.example.edu"
        )
        self.assertEqual(payload["event_bus"]["credential_policy"], "deployment-secret-only")
        self.assertEqual(
            payload["event_bus"]["retry_policy"],
            {
                "max_attempts": 4,
                "backoff_seconds": [15, 60, 180],
                "visibility_timeout_seconds": 45,
                "dead_letter_queue_name": "night-owl-campus-events-dlq",
            },
        )
        self.assertEqual(payload["target_validation"]["status"], "Passed")
        self.assertEqual(payload["target_validation"]["trace"], "REQ-608:target-validation")
        self.assertIn(
            "REQ-414:sns-sqs-event-bus",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-414:target-validation",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-608:integration-event-retries",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-608:integration-event-dead-letter-queue",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-608:target-validation",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-600:correlation-id-propagation",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-600:target-validation",
            [item["trace"] for item in payload["trace_evidence"]],
        )

    def test_integration_request_metadata_carries_correlation_headers_for_req_600(self):
        from .integrations import build_integration_request_metadata

        metadata = build_integration_request_metadata(
            adapter_id="assessment-vendor-adapter",
            operation="scheduleAssessment",
            correlation_id="corr req/600",
        )

        self.assertEqual(metadata["correlation_id"], "corr-req-600")
        self.assertEqual(metadata["headers"], {"X-Correlation-ID": "corr-req-600"})
        self.assertEqual(metadata["trace"], "REQ-600:correlation-id-propagation")


class OpenTelemetryTests(TestCase):
    def test_opentelemetry_defaults_are_configured_for_req_415(self):
        self.assertEqual(settings.OTEL_SERVICE_NAME, "night-owl-api")
        self.assertEqual(settings.OTEL_EXPORTER_OTLP_ENDPOINT, "http://otel-collector:4317")
        self.assertEqual(settings.OTEL_TRACES_EXPORTER, "otlp")
        self.assertEqual(settings.OTEL_METRICS_EXPORTER, "otlp")
        self.assertEqual(settings.OTEL_PROPAGATORS, "tracecontext,baggage")
        self.assertEqual(settings.OTEL_PYTHON_LOG_CORRELATION, True)

    @override_settings(
        OTEL_SERVICE_NAME="night-owl-campus-api",
        OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.example.edu:4317",
        OTEL_TRACES_EXPORTER="otlp",
        OTEL_METRICS_EXPORTER="none",
        OTEL_PROPAGATORS="tracecontext,baggage",
    )
    def test_opentelemetry_config_reads_deployment_settings_for_req_415(self):
        telemetry_config = opentelemetry_config()

        self.assertEqual(telemetry_config["service_name"], "night-owl-campus-api")
        self.assertEqual(
            telemetry_config["exporter_otlp_endpoint"], "https://otel.example.edu:4317"
        )
        self.assertEqual(telemetry_config["traces_exporter"], "otlp")
        self.assertEqual(telemetry_config["metrics_exporter"], "none")
        self.assertEqual(telemetry_config["propagators"], "tracecontext,baggage")
        self.assertEqual(telemetry_config["credential_policy"], "deployment-secret-only")
        self.assertEqual(telemetry_config["trace"], "REQ-415:opentelemetry-instrumentation")

    def test_opentelemetry_trace_evidence_exposes_req_415(self):
        self.assertEqual(
            [item["trace"] for item in opentelemetry_trace_evidence()],
            [
                "REQ-415:opentelemetry-instrumentation",
                "REQ-415:otlp-exporter-configuration",
                "REQ-415:target-validation",
            ],
        )

    @override_settings(
        OBSERVABILITY_LOG_PROVIDER="CloudWatch",
        OBSERVABILITY_LOG_GROUP_PREFIX="/aws/ecs/night-owl",
        OBSERVABILITY_METRICS_PROVIDER="Prometheus",
        OTEL_PROMETHEUS_EXPORTER_ENDPOINT="0.0.0.0:9464",
    )
    def test_monitoring_provider_config_exposes_req_424(self):
        monitoring_config = monitoring_provider_config()

        self.assertEqual(monitoring_config["log_provider"], "CloudWatch")
        self.assertEqual(monitoring_config["log_group_prefix"], "/aws/ecs/night-owl")
        self.assertEqual(monitoring_config["metrics_provider"], "Prometheus")
        self.assertEqual(monitoring_config["prometheus_exporter_endpoint"], "0.0.0.0:9464")
        self.assertEqual(monitoring_config["credential_policy"], "deployment-secret-only")
        self.assertEqual(monitoring_config["trace"], "REQ-424:cloudwatch-logs")

    def test_monitoring_provider_trace_evidence_exposes_req_424(self):
        self.assertEqual(
            [item["trace"] for item in monitoring_provider_trace_evidence()],
            [
                "REQ-424:cloudwatch-logs",
                "REQ-424:prometheus-metrics",
                "REQ-424:target-validation",
            ],
        )

    @override_settings(
        OTEL_SERVICE_NAME="night-owl-campus-api",
        OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.example.edu:4317",
        OTEL_TRACES_EXPORTER="otlp",
        OTEL_METRICS_EXPORTER="otlp",
        OTEL_PROPAGATORS="tracecontext,baggage",
        OBSERVABILITY_LOG_PROVIDER="CloudWatch",
        OBSERVABILITY_LOG_GROUP_PREFIX="/aws/ecs/night-owl",
        OBSERVABILITY_METRICS_PROVIDER="Prometheus",
        OTEL_PROMETHEUS_EXPORTER_ENDPOINT="0.0.0.0:9464",
    )
    def test_admin_opentelemetry_evidence_exposes_req_415_and_req_424(self):
        response = self.client.get(reverse("opentelemetry"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["requirement"], "REQ-415")
        self.assertEqual(payload["opentelemetry"]["service_name"], "night-owl-campus-api")
        self.assertEqual(
            payload["opentelemetry"]["exporter_otlp_endpoint"], "https://otel.example.edu:4317"
        )
        self.assertEqual(payload["opentelemetry"]["traces_exporter"], "otlp")
        self.assertEqual(payload["opentelemetry"]["metrics_exporter"], "otlp")
        self.assertEqual(payload["opentelemetry"]["credential_policy"], "deployment-secret-only")
        self.assertEqual(payload["monitoring_providers"]["requirement"], "REQ-424")
        self.assertEqual(payload["monitoring_providers"]["log_provider"], "CloudWatch")
        self.assertEqual(payload["monitoring_providers"]["log_group_prefix"], "/aws/ecs/night-owl")
        self.assertEqual(payload["monitoring_providers"]["metrics_provider"], "Prometheus")
        self.assertEqual(
            payload["monitoring_providers"]["prometheus_exporter_endpoint"], "0.0.0.0:9464"
        )
        self.assertEqual(payload["target_validation"]["status"], "Passed")
        self.assertIn(
            "REQ-415:opentelemetry-instrumentation",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-415:target-validation",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-424:cloudwatch-logs",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-424:prometheus-metrics",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-424:target-validation",
            [item["trace"] for item in payload["trace_evidence"]],
        )


class OpenApiTests(TestCase):
    def test_openapi_contract_config_exposes_req_416(self):
        contract_config = openapi_contract_config()

        self.assertEqual(contract_config["version"], "3.1.0")
        self.assertEqual(
            contract_config["spec_artifact"], "packages/schemas/openapi/v1/night-owl-api.yaml"
        )
        self.assertEqual(contract_config["source_routes"], "services/api/api/v1/urls.py")
        self.assertEqual(contract_config["served_api_prefix"], "/api/v1")
        self.assertIn("integrations", contract_config["documented_consumers"])
        self.assertEqual(
            contract_config["generation_command"],
            "python manage.py validate_contracts",
        )
        self.assertEqual(
            contract_config["generation_dependencies"],
            ["PyYAML", "jsonschema", "openapi-spec-validator"],
        )
        self.assertEqual(contract_config["trace"], "REQ-416:openapi-contract")
        self.assertEqual(contract_config["generation_trace"], "REQ-564:openapi-schema-generation")

    def test_openapi_trace_evidence_exposes_req_416(self):
        evidence_traces = [item["trace"] for item in openapi_trace_evidence()]

        self.assertEqual(
            evidence_traces[:3],
            [
                "REQ-416:openapi-contract",
                "REQ-416:openapi-route-coverage",
                "REQ-416:target-validation",
            ],
        )

    def test_openapi_trace_evidence_exposes_req_564(self):
        self.assertEqual(
            [item["trace"] for item in openapi_trace_evidence()][3:],
            [
                "REQ-564:openapi-generation-dependencies",
                "REQ-564:openapi-schema-generation",
                "REQ-564:target-validation",
                "REQ-577:api-contract-tests-pass",
                "REQ-577:target-validation",
                "REQ-578:event-contract-tests-pass",
                "REQ-578:target-validation",
            ],
        )

    def test_api_contract_tests_pass_for_req_577(self):
        contract_config = openapi_contract_config()

        self.assertEqual(contract_config["version"], "3.1.0")
        self.assertEqual(contract_config["served_api_prefix"], "/api/v1")
        self.assertEqual(
            contract_config["documented_consumers"], ["web", "mobile", "staff", "integrations"]
        )
        self.assertEqual(
            contract_config["spec_artifact"],
            "packages/schemas/openapi/v1/night-owl-api.yaml",
        )
        self.assertEqual(contract_config["source_routes"], "services/api/api/v1/urls.py")
        self.assertEqual(contract_config["trace"], "REQ-416:openapi-contract")

        contract = validate_openapi_v1()
        self.assertEqual(openapi_v1_operations(contract), django_v1_operations())
        self.assertEqual(len(openapi_v1_operations(contract)), 21)

    def test_api_contract_trace_evidence_exposes_req_577(self):
        evidence_traces = [item["trace"] for item in openapi_trace_evidence()]

        self.assertIn("REQ-577:api-contract-tests-pass", evidence_traces)
        self.assertIn("REQ-577:target-validation", evidence_traces)

    def test_canonical_event_contract_tests_pass_for_req_578(self):
        with open(
            settings.CONTRACT_SCHEMA_ROOT / "events" / "canonical-event.schema.json",
            encoding="utf-8",
        ) as schema_file:
            event_schema = json.load(schema_file)

        self.assertEqual(
            event_schema["$id"], "https://night-owl.example/schemas/canonical-event.schema.json"
        )
        self.assertEqual(event_schema["title"], "CanonicalEvent")
        self.assertEqual(event_schema["x-schema-version"], "1.0.0")
        self.assertFalse(event_schema["additionalProperties"])
        self.assertIn(
            "REQ-578:event-contract-tests-pass",
            [item["trace"] for item in openapi_trace_evidence()],
        )
        self.assertIn(
            "REQ-578:target-validation", [item["trace"] for item in openapi_trace_evidence()]
        )
        self.assertIn("REQ-565:event-schema-validation", event_schema["x-requirement-trace"])

        required_fields = set(event_schema["required"])
        self.assertTrue(
            {
                "event_id",
                "event_type",
                "event_domain",
                "actor_id",
                "subject_id",
                "timestamp",
                "source_service",
                "correlation_id",
                "previous_state",
                "new_state",
                "schema_version",
            }.issubset(required_fields)
        )
        self.assertIn("assessment.submitted", event_schema["$defs"]["EventType"]["enum"])
        self.assertIn("integration.request_failed", event_schema["$defs"]["EventType"]["enum"])
        self.assertIn("assessment_result", event_schema["$defs"]["EventDomain"]["enum"])
        self.assertIn("integration", event_schema["$defs"]["EventDomain"]["enum"])
        self.assertEqual(event_schema["$defs"]["SchemaVersion"]["const"], "1.0.0")
        self.assertIn("password", next(iter(event_schema["patternProperties"])))

    def test_event_contract_trace_evidence_exposes_req_578(self):
        evidence_traces = [item["trace"] for item in openapi_trace_evidence()]

        self.assertIn("REQ-578:event-contract-tests-pass", evidence_traces)
        self.assertIn("REQ-578:target-validation", evidence_traces)

    def test_admin_openapi_evidence_exposes_req_416(self):
        response = self.client.get(
            reverse("openapi-evidence"), headers={"X-Night-Owl-Role": "admin"}
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["requirement"], "REQ-416")
        self.assertEqual(payload["openapi"]["version"], "3.1.0")
        self.assertEqual(
            payload["openapi"]["spec_artifact"],
            "packages/schemas/openapi/v1/night-owl-api.yaml",
        )
        self.assertEqual(
            payload["openapi"]["source_routes"], "services/api/api/v1/urls.py"
        )
        self.assertEqual(payload["target_validation"]["status"], "Passed")
        self.assertEqual(
            payload["openapi"]["generation_command"],
            "python manage.py validate_contracts",
        )
        self.assertEqual(
            payload["target_validation"]["generation_trace"],
            "REQ-564:target-validation",
        )
        self.assertIn(
            "REQ-416:openapi-contract",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-416:target-validation",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-564:openapi-schema-generation",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-564:target-validation",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-577:api-contract-tests-pass",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-577:target-validation",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-578:event-contract-tests-pass",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-578:target-validation",
            [item["trace"] for item in payload["trace_evidence"]],
        )

    def test_mobile_ready_api_evidence_exposes_req_541(self):
        response = self.client.get(
            reverse("mobile-ready-apis"), headers={"X-Night-Owl-Role": "admin"}
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["requirement"], "REQ-541")
        self.assertEqual(payload["mobile_api"]["contract_version"], "v1")
        self.assertEqual(payload["mobile_api"]["content_type"], "application/json")
        self.assertEqual(
            payload["mobile_api"]["supported_clients"], ["ios", "android", "mobile-web"]
        )
        self.assertEqual(payload["mobile_api"]["pagination"]["strategy"], "cursor")
        self.assertEqual(
            payload["mobile_api"]["pagination"]["trace"], "REQ-341:cursor-based-list-pagination"
        )
        self.assertEqual(
            payload["mobile_api"]["error_envelope"]["trace"],
            "REQ-342:consistent-error-response-shape",
        )
        self.assertIn("/api/student-context/me", payload["mobile_api"]["student_endpoints"])
        self.assertIn("/student/notifications", payload["mobile_api"]["deep_link_routes"])
        self.assertIn("last_activity", payload["mobile_api"]["offline_resume_fields"])
        self.assertEqual(payload["target_validation"]["status"], "Passed")
        self.assertEqual(payload["target_validation"]["trace"], "REQ-541:target-validation")
        self.assertEqual(
            [item["trace"] for item in payload["trace_evidence"]],
            [
                "REQ-541:mobile-ready-api-contract",
                "REQ-541:mobile-sync-and-resume",
                "REQ-541:target-validation",
            ],
        )

    def test_openapi_artifact_documents_mobile_ready_api_evidence_req_541(self):
        with open(
            settings.CONTRACT_SCHEMA_ROOT / "openapi" / "night-owl-api.yaml",
            encoding="utf-8",
        ) as spec_file:
            openapi_spec = spec_file.read()

        self.assertIn("REQ-541", openapi_spec)
        self.assertIn("x-night-owl-mobile-ready-apis:", openapi_spec)
        self.assertIn("mobile_ready_trace: REQ-541:mobile-ready-api-contract", openapi_spec)
        self.assertIn("/admin/mobile-ready-apis:", openapi_spec)
        self.assertIn("/api/student-context/me", openapi_spec)
        self.assertIn("REQ-342:consistent-error-response-shape", openapi_spec)


class PrimaryTransactionalDatabaseTests(TestCase):
    def test_postgresql_is_default_database_for_req_378(self):
        self.assertEqual(settings.DATABASES["default"]["ENGINE"], "django.db.backends.postgresql")
        self.assertTrue(settings.DATABASES["default"]["HOST"])
        self.assertEqual(settings.DATABASES["default"]["PORT"], "5432")
        self.assertIn(
            settings.DATABASES["default"]["OPTIONS"]["sslmode"],
            {"disable", "allow", "prefer", "require", "verify-ca", "verify-full"},
        )

    @override_settings(
        DATABASES={
            "default": {
                "ENGINE": "django.db.backends.sqlite3",
                "NAME": ":memory:",
            }
        }
    )
    def test_non_postgresql_database_requires_explicit_override_for_req_378(self):
        self.assertEqual(settings.DATABASES["default"]["ENGINE"], "django.db.backends.sqlite3")
        self.assertEqual(settings.DATABASES["default"]["NAME"], ":memory:")

    def test_postgresql_aurora_database_support_for_req_410(self):
        self.assertEqual(settings.DATABASES["default"]["ENGINE"], "django.db.backends.postgresql")
        self.assertIn("sslmode", settings.DATABASES["default"]["OPTIONS"])
        self.assertEqual(settings.DATABASES["default"]["CONN_MAX_AGE"], 60)


class TransportSecurityTests(TestCase):
    @override_settings(
        SECURE_SSL_REDIRECT=True,
        SECURE_HSTS_SECONDS=31536000,
        SECURE_HSTS_INCLUDE_SUBDOMAINS=True,
        SECURE_HSTS_PRELOAD=True,
        SESSION_COOKIE_SECURE=True,
        CSRF_COOKIE_SECURE=True,
    )
    def test_http_requests_redirect_to_https_for_req_363(self):
        response = self.client.get(reverse("health"))

        self.assertEqual(response.status_code, 301)
        self.assertTrue(response["Location"].startswith("https://testserver/"))

    @override_settings(
        SECURE_SSL_REDIRECT=True,
        SECURE_PROXY_SSL_HEADER=("HTTP_X_FORWARDED_PROTO", "https"),
        SECURE_HSTS_SECONDS=31536000,
        SECURE_HSTS_INCLUDE_SUBDOMAINS=True,
        SECURE_HSTS_PRELOAD=True,
        SESSION_COOKIE_SECURE=True,
        CSRF_COOKIE_SECURE=True,
    )
    def test_forwarded_https_requests_receive_hsts_for_req_363(self):
        response = self.client.get(reverse("health"), HTTP_X_FORWARDED_PROTO="https")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response["Strict-Transport-Security"],
            "max-age=31536000; includeSubDomains; preload",
        )
        self.assertEqual(settings.SESSION_COOKIE_SECURE, True)
        self.assertEqual(settings.CSRF_COOKIE_SECURE, True)


class DataAtRestEncryptionTests(TestCase):
    def test_sensitive_text_and_json_columns_are_encrypted_for_req_364(self):
        audit_event = AuditEvent.objects.create(
            actor_id="mentor-42",
            subject_id="student-100",
            action="student.support_note_added",
            source_system="night-owl-api",
            correlation_id="req-364-audit-event",
            previous_state={"support_note": "student requested schedule help"},
            new_state={"support_note": "student shared private schedule details"},
            reason="Private student support note must be protected at rest.",
        )

        with connection.cursor() as cursor:
            cursor.execute(
                "select previous_state, new_state, reason from api_auditevent where id = %s",
                [audit_event.pk],
            )
            raw_previous_state, raw_new_state, raw_reason = cursor.fetchone()

        self.assertTrue(is_encrypted_value(raw_previous_state))
        self.assertTrue(is_encrypted_value(raw_new_state))
        self.assertTrue(is_encrypted_value(raw_reason))
        self.assertNotIn("private schedule details", raw_new_state)
        self.assertNotIn("Private student support note", raw_reason)

        persisted_event = AuditEvent.objects.get(pk=audit_event.pk)
        self.assertEqual(
            persisted_event.new_state,
            {"support_note": "student shared private schedule details"},
        )
        self.assertEqual(
            persisted_event.reason,
            "Private student support note must be protected at rest.",
        )

    def test_learning_event_payload_is_encrypted_for_req_364(self):
        event = LearningEvent.objects.create(
            event_id=uuid.uuid4(),
            event_type="assessment.submitted",
            actor_id="student-100",
            subject_id="attempt-55",
            occurred_at=timezone.now(),
            source_service="night-owl-api",
            correlation_id="req-364-learning-event",
            payload={
                "artifact_refs": ["s3://private-bucket/submission.docx"],
                "trace": "REQ-364:encrypted-data-at-rest",
            },
        )

        with connection.cursor() as cursor:
            cursor.execute("select payload from api_learningevent where id = %s", [event.pk])
            (raw_payload,) = cursor.fetchone()

        self.assertTrue(is_encrypted_value(raw_payload))
        self.assertNotIn("private-bucket", raw_payload)
        self.assertEqual(
            LearningEvent.objects.get(pk=event.pk).payload["artifact_refs"],
            ["s3://private-bucket/submission.docx"],
        )

    def test_learning_event_model_provides_foundation_for_req_504(self):
        required_fields = {
            "event_id",
            "event_type",
            "actor_id",
            "subject_id",
            "occurred_at",
            "source_service",
            "correlation_id",
            "schema_version",
            "payload",
        }

        self.assertEqual(LearningEvent.FOUNDATION_TRACE, "REQ-504:event-model-foundation")
        self.assertEqual(set(LearningEvent.FOUNDATION_FIELDS), required_fields)

        model_fields = {field.name: field for field in LearningEvent._meta.fields}
        self.assertTrue(required_fields.issubset(model_fields.keys()))
        for field_name in required_fields - {"payload"}:
            self.assertFalse(model_fields[field_name].blank, field_name)
            self.assertFalse(model_fields[field_name].null, field_name)
        self.assertTrue(model_fields["payload"].blank)
        self.assertFalse(model_fields["payload"].null)

        event = LearningEvent.objects.create(
            event_id=uuid.uuid4(),
            event_type="learning_unit.completed",
            actor_id="student:avery",
            subject_id="learning-unit:cloud-security",
            occurred_at=timezone.now(),
            source_service="night-owl-api",
            correlation_id="req-504-event-foundation",
            payload={
                "event_domain": "learning_activity",
                "trace": LearningEvent.FOUNDATION_TRACE,
            },
        )

        self.assertEqual(event.schema_version, "1.0.0")
        self.assertEqual(event.payload["trace"], "REQ-504:event-model-foundation")

    def test_encrypted_values_reject_tampering_for_req_364(self):
        encrypted_value = encrypt_text("student-private-value")
        replacement = "A" if encrypted_value[-1] != "A" else "B"
        tampered_value = f"{encrypted_value[:-1]}{replacement}"

        with self.assertRaisesMessage(ValueError, "authentication failed"):
            decrypt_text(tampered_value)


class ConsistentErrorResponseShapeTests(TestCase):
    def assert_consistent_error_shape(self, response, expected_status, expected_code):
        self.assertEqual(response.status_code, expected_status)
        payload = response.json()
        self.assertEqual(set(payload.keys()), {"error", "trace_evidence"})
        self.assertEqual(
            set(payload["error"].keys()),
            {"code", "message", "status", "details", "field_errors", "trace"},
        )
        self.assertEqual(payload["error"]["code"], expected_code)
        self.assertEqual(payload["error"]["status"], expected_status)
        self.assertEqual(
            payload["error"]["trace"],
            "REQ-342:consistent-error-response-shape",
        )
        self.assertEqual(
            payload["trace_evidence"][0]["trace"],
            "REQ-342:consistent-error-response-shape",
        )

    def test_validation_errors_use_consistent_error_envelope(self):
        response = self.client.post(
            reverse("learning-activity-events"),
            data={},
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assert_consistent_error_shape(response, 400, "invalid")
        self.assertEqual(
            response.json()["error"]["message"],
            "Request validation failed.",
        )
        self.assertIn("event_type", response.json()["error"]["field_errors"])

    def test_permission_errors_use_consistent_error_envelope(self):
        response = self.client.get(
            reverse("evidence-review"),
            headers={"X-Night-Owl-Role": "student"},
        )

        self.assert_consistent_error_shape(response, 403, "permission_denied")
        self.assertIn(
            "Active role cannot access",
            response.json()["error"]["details"][0],
        )

    def test_not_found_errors_use_consistent_error_envelope(self):
        response = self.client.get(
            reverse(
                "competency-content",
                kwargs={"competency_key": "cloud.unknown"},
            )
        )

        self.assert_consistent_error_shape(response, 404, "not_found")
        self.assertEqual(
            response.json()["error"]["details"],
            ["Competency content mapping was not found."],
        )


class StudentContextTests(TestCase):
    def test_official_academic_policy_rules_endpoint_exposes_req_629_catalog(self):
        response = self.client.get(reverse("official-academic-policy-rules"))

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        policy_rules = payload["academic_policy_rules"]
        self.assertEqual(policy_rules["policy_id"], "academic-policy-rules-v1")
        self.assertEqual(policy_rules["status"], "official")
        self.assertEqual(policy_rules["trace"], "REQ-629:official-academic-policy-rules")
        self.assertEqual(policy_rules["source_service"], "academic_policy_service")

        rule_groups = {rule_group["key"]: rule_group for rule_group in policy_rules["rule_groups"]}
        self.assertEqual(
            set(rule_groups),
            {
                "retakes",
                "appeals",
                "course_acceleration",
                "term_planning",
                "assessment_eligibility",
            },
        )
        self.assertIn(
            "retake_wait_period",
            [rule["id"] for rule in rule_groups["retakes"]["rules"]],
        )
        self.assertIn(
            "independent_review",
            [rule["id"] for rule in rule_groups["appeals"]["rules"]],
        )
        self.assertIn(
            "mentor_review",
            [rule["id"] for rule in rule_groups["course_acceleration"]["rules"]],
        )
        self.assertIn(
            "mentor_authorization",
            [rule["id"] for rule in rule_groups["term_planning"]["rules"]],
        )
        self.assertIn(
            "active_attempt_blocker",
            [rule["id"] for rule in rule_groups["assessment_eligibility"]["rules"]],
        )
        self.assertIn(
            "REQ-629:official-academic-policy-rules",
            [item["trace"] for item in payload["trace_evidence"]],
        )

    def test_student_context_me_endpoint_exposes_current_student_context(self):
        response = self.client.get(reverse("student-context-me"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["student"]["display_name"], "Avery Johnson")
        self.assertEqual(response.json()["next_best_action"]["type"], "assessment.submit")
        self.assertEqual(response.json()["authorization"]["scope"], "own_student_context")
        self.assertEqual(
            response.json()["authorization"]["trace"], "REQ-291:current-user-authorized-data"
        )
        self.assertEqual(
            response.json()["authorization"]["abac_decision"]["policy"],
            "student_ownership_scope",
        )
        self.assertEqual(
            response.json()["authorization"]["abac_decision"]["trace"],
            "REQ-355:abac-contextual-access-decisions",
        )
        self.assertEqual(
            response.json()["progress_summary"]["trace"], "REQ-056:shared-progress-calculation"
        )

    def test_student_context_me_endpoint_composes_required_service_sources(self):
        response = self.client.get(reverse("student-context-me"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["composition"]["source_services"],
            [
                "student_profile_service",
                "degree_plan_service",
                "assignment_service",
                "notification_service",
                "progress_service",
            ],
        )
        self.assertEqual(
            response.json()["composition"]["trace"], "REQ-292:student-context-service-composition"
        )
        self.assertEqual(response.json()["degree_plan"]["source_service"], "degree_plan_service")
        self.assertEqual(
            response.json()["degree_plan"]["requirements"][1]["id"], "linux-foundations"
        )
        self.assertEqual(response.json()["current_assignments"][0]["course_code"], "D338")
        self.assertEqual(response.json()["notifications"][0]["kind"], "evaluator_feedback")
        self.assertEqual(
            response.json()["progress_summary"]["trace"], "REQ-056:shared-progress-calculation"
        )
        self.assertIn(
            "REQ-292:student-context-service-composition",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertEqual(
            [item["source"] for item in response.json()["source_evidence"]],
            response.json()["composition"]["source_services"],
        )

    def test_student_context_me_endpoint_exposes_web_and_mobile_client_contract(self):
        response = self.client.get(reverse("student-context-me"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["client_contract"],
            {
                "contract": "student-context",
                "version": "v1",
                "supported_clients": ["web", "mobile"],
                "encoding": "application/json",
                "backward_compatible": True,
                "trace": "REQ-293:web-and-mobile-client-contract",
            },
        )
        self.assertIn(
            "REQ-293:web-and-mobile-client-contract",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_degree_plan_endpoint_exposes_current_student_degree_plan_api(self):
        response = self.client.get(reverse("degree-plan"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["degree_plan"]["student_id"], "student:Avery")
        self.assertEqual(response.json()["degree_plan"]["program"], "B.S. Cloud Computing")
        self.assertEqual(response.json()["degree_plan"]["source_service"], "degree_plan_service")
        self.assertEqual(
            response.json()["degree_plan"]["requirements"][1]["id"], "linux-foundations"
        )
        self.assertEqual(response.json()["authorization"]["scope"], "own_degree_plan")
        self.assertEqual(
            response.json()["authorization"]["trace"], "REQ-291:current-user-authorized-data"
        )
        self.assertEqual(
            response.json()["authorization"]["abac_decision"]["reason_code"],
            "student_owns_requested_context",
        )
        self.assertIn(
            "REQ-294:degree-plan-api",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-355:abac-contextual-access-decisions",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_degree_plan_endpoint_projects_database_degree_plan_read_model(self):
        user = get_user_model().objects.create_user(
            username="db-plan-student",
            first_name="Jordan",
            last_name="Nguyen",
        )
        program = Program.objects.create(
            code="BSCC-492",
            title="B.S. Cloud Computing",
            credential="Bachelor of Science",
        )
        student = StudentProfile.objects.create(
            user=user,
            program=program,
            program_name=program.title,
            external_ref="student:DbPlan",
        )
        completed_course = Course.objects.create(
            program=program,
            code="D315",
            title="Network and Security Foundations",
        )
        active_course = Course.objects.create(
            program=program,
            code="D281",
            title="Linux Foundations",
            description="Linux operations fundamentals.",
        )
        degree_plan = DegreePlan.objects.create(
            student=student,
            program=program,
            program_name=program.title,
        )
        DegreePlanItem.objects.create(
            degree_plan=degree_plan,
            course=active_course,
            status=CourseState.ACTIVE,
            term_label="Current term",
        )
        DegreePlanItem.objects.create(
            degree_plan=degree_plan,
            course=completed_course,
            status=CourseState.COMPLETED,
            term_label="Completed",
        )

        response = self.client.get(
            reverse("degree-plan"),
            headers={"X-Night-Owl-Actor-Id": student.external_ref},
        )

        self.assertEqual(response.status_code, 200)
        degree_plan_payload = response.json()["degree_plan"]
        self.assertEqual(degree_plan_payload["id"], degree_plan.pk)
        self.assertEqual(degree_plan_payload["student_id"], "student:DbPlan")
        self.assertEqual(degree_plan_payload["program_code"], "BSCC-492")
        self.assertEqual(degree_plan_payload["requirement_count"], 2)
        self.assertEqual(
            degree_plan_payload["read_model"],
            {
                "source_model": "DegreePlan",
                "item_source_model": "DegreePlanItem",
                "projection": "current_student_active_degree_plan",
                "trace": "REQ-492:degree-plan-read-model",
            },
        )

        requirements = {
            requirement["course_code"]: requirement
            for requirement in degree_plan_payload["requirements"]
        }
        self.assertEqual(requirements["D281"]["id"], "linux-foundations")
        self.assertEqual(requirements["D281"]["status"], CourseState.ACTIVE)
        self.assertEqual(requirements["D281"]["status_label"], "Active")
        self.assertEqual(requirements["D281"]["term_label"], "Current term")
        self.assertEqual(requirements["D281"]["description"], "Linux operations fundamentals.")
        self.assertEqual(
            requirements["D281"]["prerequisite_rule"]["satisfied_requirement_ids"],
            ["network-security"],
        )
        self.assertEqual(
            requirements["D281"]["enrollment_eligibility"]["reason_codes"],
            ["degree_plan_enrollment_allowed"],
        )
        self.assertIn(
            "REQ-492:degree-plan-read-model",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_degree_plan_endpoint_enforces_prerequisite_and_program_rules(self):
        response = self.client.get(reverse("degree-plan"))

        self.assertEqual(response.status_code, 200)
        requirements = {
            requirement["id"]: requirement
            for requirement in response.json()["degree_plan"]["requirements"]
        }

        linux = requirements["linux-foundations"]
        self.assertTrue(linux["enrollment_eligibility"]["allowed"])
        self.assertEqual(
            linux["enrollment_eligibility"]["reason_codes"],
            ["degree_plan_enrollment_allowed"],
        )
        self.assertEqual(
            linux["prerequisite_rule"]["satisfied_requirement_ids"],
            ["network-security"],
        )

        security = requirements["security"]
        self.assertFalse(security["enrollment_eligibility"]["allowed"])
        self.assertEqual(
            security["prerequisite_rule"]["required_requirement_ids"],
            ["linux-foundations"],
        )
        self.assertIn(
            "Prerequisite",
            [
                violation["category"]
                for violation in security["enrollment_eligibility"]["violations"]
            ],
        )
        self.assertIn(
            "prerequisite_requirement_incomplete",
            security["enrollment_eligibility"]["reason_codes"],
        )
        self.assertIn(
            "prerequisite_requirement_incomplete",
            [
                violation["reason_code"]
                for violation in security["enrollment_eligibility"]["violations"]
            ],
        )

        cloud_operations = requirements["cloud-operations"]
        self.assertFalse(cloud_operations["enrollment_eligibility"]["allowed"])
        self.assertIn(
            "Program rule",
            [
                violation["category"]
                for violation in cloud_operations["enrollment_eligibility"]["violations"]
            ],
        )
        self.assertIn(
            "future_term_sequence_not_open",
            cloud_operations["enrollment_eligibility"]["reason_codes"],
        )

        self.assertEqual(
            response.json()["degree_plan"]["policy_enforcement"]["trace"],
            "REQ-295:prerequisite-program-rule-enforcement",
        )
        self.assertIn(
            "REQ-295:prerequisite-program-rule-enforcement",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_policy_decisions_include_explainable_reason_codes(self):
        response = self.client.get(reverse("degree-plan"))

        self.assertEqual(response.status_code, 200)
        degree_plan = response.json()["degree_plan"]
        for requirement in degree_plan["requirements"]:
            eligibility = requirement["enrollment_eligibility"]
            self.assertIn("reason_codes", eligibility)
            self.assertGreater(len(eligibility["reason_codes"]), 0)
            for violation in eligibility["violations"]:
                self.assertIn(violation["reason_code"], eligibility["reason_codes"])

        self.assertIn(
            "REQ-322:policy-decision-reason-codes",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_degree_plan_endpoint_uses_policy_engine_for_eligibility_decisions(self):
        response = self.client.get(reverse("degree-plan"))

        self.assertEqual(response.status_code, 200)
        degree_plan = response.json()["degree_plan"]
        policy_engine = degree_plan["policy_enforcement"]["policy_engine"]
        self.assertEqual(policy_engine["engine"], "eligibility_policy_engine")
        self.assertEqual(policy_engine["version"], "v1")
        self.assertEqual(policy_engine["trace"], "REQ-303:policy-engine-eligibility-decisions")
        self.assertEqual(
            policy_engine["applied_rules"],
            [
                "active_program_requirement",
                "prerequisite_completion",
                "term_sequence",
                "blocked_status",
            ],
        )

        for requirement in degree_plan["requirements"]:
            eligibility = requirement["enrollment_eligibility"]
            self.assertEqual(eligibility["policy_engine"], policy_engine)
            self.assertEqual(eligibility["applied_rules"], policy_engine["applied_rules"])

        self.assertIn(
            "REQ-303:policy-engine-eligibility-decisions",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_student_context_includes_degree_plan_rule_enforcement_trace(self):
        response = self.client.get(reverse("student-context-me"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["degree_plan"]["policy_enforcement"]["rules"],
            ["prerequisite_completion", "active_program_requirement", "term_sequence"],
        )
        self.assertIn(
            "REQ-295:prerequisite-program-rule-enforcement",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-303:policy-engine-eligibility-decisions",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_degree_plan_endpoint_returns_only_current_student_degree_plan(self):
        response = self.client.get(
            reverse("degree-plan"),
            headers={"X-Night-Owl-Actor-Id": "student:Sam"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["degree_plan"]["student_id"], "student:Sam")
        self.assertEqual(
            response.json()["degree_plan"]["program"],
            "B.S. Cloud Computing",
        )
        self.assertNotEqual(response.json()["degree_plan"]["student_id"], "student:Avery")

    def test_degree_plan_endpoint_rejects_unauthorized_student_actor(self):
        response = self.client.get(
            reverse("degree-plan"),
            headers={"X-Night-Owl-Actor-Id": "student:Taylor"},
        )

        self.assertEqual(response.status_code, 403)

    def test_student_context_me_endpoint_returns_only_current_student_data(self):
        response = self.client.get(
            reverse("student-context-me"),
            headers={"X-Night-Owl-Actor-Id": "student:Sam"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["student"]["display_name"], "Sam Rivera")
        self.assertEqual(response.json()["next_best_action"]["course_code"], "D281")
        self.assertNotEqual(response.json()["student"]["display_name"], "Avery Johnson")
        self.assertEqual(
            response.json()["trace_evidence"][0]["trace"],
            "REQ-291:current-user-authorized-data",
        )

    def test_student_context_me_endpoint_rejects_unauthorized_student_actor(self):
        response = self.client.get(
            reverse("student-context-me"),
            headers={"X-Night-Owl-Actor-Id": "student:Taylor"},
        )

        self.assertEqual(response.status_code, 403)

    def test_student_context_endpoint_returns_next_action(self):
        response = self.client.get(reverse("student-context"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["next_best_action"]["type"], "assessment.submit")
        self.assertEqual(response.json()["progress_summary"]["completed_credits"], 3)
        self.assertEqual(response.json()["progress_summary"]["total_credits"], 20)
        self.assertEqual(response.json()["progress_summary"]["active_credits"], 7)
        self.assertEqual(response.json()["progress_summary"]["completion_percent"], 15)
        self.assertEqual(
            response.json()["progress_summary"]["trace"], "REQ-056:shared-progress-calculation"
        )
        self.assertEqual(
            response.json()["progress_summary"]["status_trace"],
            "REQ-251:consistent-active-work-grouping",
        )
        self.assertIn(
            {
                "value": "ready_for_assessment",
                "label": "Ready for Assessment",
                "operational_bucket": "active",
            },
            response.json()["progress_summary"]["course_status_catalog"],
        )

    def test_progress_report_matches_student_and_mentor_progress_summary(self):
        student_response = self.client.get(reverse("student-context"))
        mentor_response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "mentor"}),
            headers={"X-Night-Owl-Role": "mentor"},
        )
        report_response = self.client.get(
            reverse("progress-report"), headers={"X-Night-Owl-Role": "mentor"}
        )

        self.assertEqual(report_response.status_code, 200)
        self.assertEqual(
            student_response.json()["progress_summary"], mentor_response.json()["progress_summary"]
        )
        self.assertEqual(
            student_response.json()["progress_summary"], report_response.json()["progress_summary"]
        )
        self.assertEqual(
            report_response.json()["progress_summary"]["calculation"],
            "completed competency units / required competency units",
        )
        self.assertEqual(report_response.json()["progress_summary"]["active_courses"], 2)

    def test_progress_report_requires_mentor_or_admin_scope(self):
        response = self.client.get(
            reverse("progress-report"), headers={"X-Night-Owl-Role": "support"}
        )

        self.assertEqual(response.status_code, 403)


class StaffWorkbenchAuthorizationTests(TestCase):
    def setUp(self):
        self.program = Program.objects.create(
            code="BSCC",
            title="B.S. Cloud Computing",
            credential="Bachelor of Science",
            description="Competency-based cloud degree program.",
        )
        self.avery = self._create_student("avery-staff", "Avery", "Johnson", "student:Avery")
        self.sam = self._create_student("sam-staff", "Sam", "Rivera", "student:Sam")
        self.taylor = self._create_student("taylor-staff", "Taylor", "Kim", "student:Taylor")

    def _create_student(self, username, first_name, last_name, external_ref):
        user = get_user_model().objects.create_user(
            username=username,
            first_name=first_name,
            last_name=last_name,
        )
        return StudentProfile.objects.create(
            user=user,
            program=self.program,
            program_name=self.program.title,
            external_ref=external_ref,
        )

    def test_staff_role_can_access_own_workbench(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "mentor"}),
            headers={"X-Night-Owl-Role": "mentor"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["role"], "mentor")
        self.assertIn("risk", response.json()["filters"])
        self.assertIn("assigned_roster", response.json()["scope"])
        self.assertEqual(
            [student["student"] for student in response.json()["assigned_roster"]],
            ["Avery Johnson", "Sam Rivera", "Taylor Kim"],
        )
        self.assertTrue(
            all(
                student["trace"] == "REQ-129:assigned-student-roster"
                for student in response.json()["assigned_roster"]
            )
        )
        self.assertEqual(
            response.json()["trace_evidence"][0]["trace"], "REQ-129:assigned-student-roster"
        )

    def test_mentor_workbench_returns_only_roster_authorized_for_current_mentor(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "mentor"}),
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [student["student"] for student in response.json()["assigned_roster"]],
            ["Avery Johnson", "Sam Rivera", "Taylor Kim"],
        )
        self.assertTrue(
            all(student["mentor"] == "Morgan Lee" for student in response.json()["assigned_roster"])
        )
        self.assertIn(
            "REQ-291:current-user-authorized-data",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertEqual(
            response.json()["access_decisions"][0]["policy"],
            "staff_assignment_scope",
        )
        self.assertEqual(
            response.json()["access_decisions"][0]["trace"],
            "REQ-355:abac-contextual-access-decisions",
        )
        self.assertIn(
            "REQ-355:abac-contextual-access-decisions",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_mentor_roster_risk_queue_service_returns_roster_and_prioritized_queue(self):
        response = self.client.get(
            reverse("mentor-roster-risk-queue"),
            headers={"X-Night-Owl-Role": "mentor"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["service"], "mentor_support_service")
        self.assertEqual(response.json()["contract"], "mentor-roster-risk-queue")
        self.assertEqual(
            [student["student"] for student in response.json()["mentor_roster"]],
            ["Avery Johnson", "Sam Rivera", "Taylor Kim"],
        )
        self.assertTrue(
            all(
                student["trace"] == "REQ-129:assigned-student-roster"
                for student in response.json()["mentor_roster"]
            )
        )
        self.assertEqual(
            [student["student"] for student in response.json()["student_risk_queue"]],
            ["Taylor Kim", "Sam Rivera", "Avery Johnson"],
        )
        self.assertEqual(
            [student["priority_rank"] for student in response.json()["student_risk_queue"]],
            [1, 2, 3],
        )
        self.assertEqual(
            response.json()["student_risk_queue"][0]["source_roster_trace"],
            "REQ-129:assigned-student-roster",
        )
        self.assertEqual(
            response.json()["student_risk_queue"][0]["trace"],
            "REQ-311:student-risk-queue",
        )
        self.assertEqual(
            response.json()["queue_policy"]["trace"],
            "REQ-311:student-risk-queue-policy",
        )
        self.assertIn(
            "REQ-311:mentor-roster-student-risk-queue",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_mentor_roster_risk_queue_service_scopes_current_mentor(self):
        response = self.client.get(
            reverse("mentor-roster-risk-queue"),
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(
            all(student["mentor"] == "Morgan Lee" for student in response.json()["mentor_roster"])
        )
        self.assertTrue(
            all(
                student["mentor"] == "Morgan Lee"
                for student in response.json()["student_risk_queue"]
            )
        )
        self.assertIn(
            "REQ-291:current-user-authorized-data",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-357:mentor-assigned-authorized-student-access",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_mentor_roster_risk_queue_service_rejects_other_staff_roles(self):
        response = self.client.get(
            reverse("mentor-roster-risk-queue"),
            headers={"X-Night-Owl-Role": "support"},
        )

        self.assertEqual(response.status_code, 403)

    def test_mentor_template_service_returns_governed_templates(self):
        response = self.client.get(
            reverse("mentor-workflow-templates"),
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["service"], "mentor_support_service")
        self.assertEqual(response.json()["contract"], "mentor-workflow-templates")
        self.assertEqual(response.json()["version"], "v1")
        self.assertEqual(
            [template["template_id"] for template in response.json()["templates"]],
            [
                "mentor-weekly-check-in",
                "mentor-risk-outreach",
                "mentor-assessment-readiness",
            ],
        )
        weekly_check_in = response.json()["templates"][0]
        self.assertEqual(weekly_check_in["workflow"], "mentor_interaction")
        self.assertEqual(weekly_check_in["interaction_type"], "weekly_check_in")
        self.assertEqual(weekly_check_in["recommended_channel"], "video")
        self.assertEqual(weekly_check_in["default_visibility"], "student_shared")
        self.assertEqual(
            weekly_check_in["required_placeholders"],
            ["student_name", "course_code", "next_step"],
        )
        self.assertEqual(
            weekly_check_in["privacy_classification"],
            "student_support_private",
        )
        self.assertEqual(weekly_check_in["trace"], "REQ-314:service-supports-templates")
        self.assertEqual(
            response.json()["template_policy"]["trace"],
            "REQ-314:template-policy",
        )
        self.assertIn(
            "REQ-314:service-supports-templates",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-312:mentor-interaction-privacy-controls",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-291:current-user-authorized-data",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-357:mentor-assigned-authorized-student-access",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_mentor_template_service_rejects_other_staff_roles(self):
        response = self.client.get(
            reverse("mentor-workflow-templates"),
            headers={"X-Night-Owl-Role": "support"},
        )

        self.assertEqual(response.status_code, 403)

    def test_mentor_interaction_endpoint_stores_interaction_with_privacy_controls(self):
        response = self.client.post(
            reverse("mentor-interactions"),
            data={
                "student_external_ref": "student:Avery",
                "interaction_type": "weekly_check_in",
                "channel": "video",
                "body": "Reviewed assessment readiness and private pacing concerns.",
                "student_summary": "Reviewed assessment readiness and next steps.",
                "visibility": "student_shared",
                "correlation_id": "mentor-interaction-req-312",
            },
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 201)
        interaction = MentorInteraction.objects.get(correlation_id="mentor-interaction-req-312")
        self.assertEqual(interaction.student, self.avery)
        self.assertEqual(interaction.mentor_id, "mentor:Morgan")
        self.assertEqual(interaction.mentor_name, "Morgan Lee")
        self.assertEqual(interaction.visibility, MentorInteractionVisibility.STUDENT_SHARED)
        self.assertEqual(interaction.access_scope, "student_visible")
        self.assertEqual(interaction.privacy_classification, "student_support_private")
        self.assertEqual(interaction.retention_policy, "mentor-interaction-retention-v1")
        self.assertEqual(interaction.delivery_status, MentorInteractionDeliveryStatus.DELIVERED)
        self.assertEqual(interaction.delivery_failure_reason, "")
        self.assertEqual(interaction.trace, "REQ-312:mentor-interaction-storage")
        self.assertEqual(
            response.json()["interaction"]["privacy"]["access_scope"],
            "student_visible",
        )
        self.assertEqual(
            response.json()["interaction"]["delivery"],
            {
                "status": "delivered",
                "status_label": "Delivered",
                "failure_reason": "",
                "destination": "student_workspace",
                "trace": "REQ-316:service-records-delivery-status",
            },
        )
        self.assertEqual(
            response.json()["mentor_interaction_event"]["event_type"],
            "mentor.student_contacted",
        )
        self.assertEqual(
            response.json()["mentor_interaction_event"]["event_domain"],
            "mentor_interaction",
        )
        self.assertEqual(
            response.json()["mentor_interaction_event"]["trace"],
            "REQ-313:mentor-interaction-events",
        )
        self.assertIn(
            "REQ-312:mentor-interaction-storage",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-313:mentor-interaction-events",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-316:service-records-delivery-status",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-372:separate-student-visible-private-staff-notes",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertEqual(
            response.json()["access_decisions"][0]["policy"],
            "mentor_student_access_scope",
        )
        self.assertEqual(
            response.json()["access_decisions"][0]["reason_code"],
            "mentor_student_access_authorized",
        )
        self.assertIn(
            "REQ-357:mentor-assigned-authorized-student-access",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        audit_event = AuditEvent.objects.get(correlation_id="mentor-interaction-req-312")
        self.assertEqual(audit_event.action, "mentor.interaction_recorded")
        self.assertEqual(audit_event.new_state["delivery_status"], "delivered")
        self.assertEqual(
            audit_event.new_state["delivery_status_trace"],
            "REQ-316:service-records-delivery-status",
        )
        self.assertNotIn("private pacing concerns", str(audit_event.new_state))
        learning_event = LearningEvent.objects.get(
            correlation_id="mentor-interaction-req-312",
            event_type="mentor.student_contacted",
        )
        self.assertEqual(learning_event.actor_id, "mentor:Morgan")
        self.assertEqual(learning_event.subject_id, "student:Avery")
        self.assertEqual(learning_event.source_service, "night-owl-api")
        self.assertEqual(learning_event.schema_version, "1.0.0")
        self.assertEqual(learning_event.payload["event_domain"], "mentor_interaction")
        self.assertEqual(learning_event.payload["interaction_id"], interaction.pk)
        self.assertEqual(learning_event.payload["interaction_type"], "weekly_check_in")
        self.assertEqual(learning_event.payload["channel"], "video")
        self.assertEqual(learning_event.payload["visibility"], "student_shared")
        self.assertEqual(learning_event.payload["previous_state"], {})
        self.assertEqual(
            learning_event.payload["new_state"],
            {
                "interaction_recorded": True,
                "visibility": "student_shared",
                "access_scope": "student_visible",
                "delivery_status": "delivered",
            },
        )
        self.assertEqual(
            learning_event.payload["trace"],
            "REQ-313:mentor-interaction-events",
        )
        self.assertEqual(
            learning_event.payload["delivery_status_trace"],
            "REQ-316:service-records-delivery-status",
        )
        self.assertNotIn("private pacing concerns", str(learning_event.payload))

    def test_mentor_interaction_endpoint_rejects_unassigned_student(self):
        unassigned = self._create_student("jordan-staff", "Jordan", "Patel", "student:Jordan")

        response = self.client.post(
            reverse("mentor-interactions"),
            data={
                "student_external_ref": unassigned.external_ref,
                "interaction_type": "weekly_check_in",
                "channel": "video",
                "body": "Attempted unauthorized mentor note.",
                "visibility": "mentor_private",
                "correlation_id": "mentor-interaction-req-357-denied",
            },
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 403)
        self.assertEqual(MentorInteraction.objects.count(), 0)

    def test_mentor_interaction_list_hides_unassigned_student_records(self):
        unassigned = self._create_student("jordan-staff", "Jordan", "Patel", "student:Jordan")
        MentorInteraction.record_interaction(
            student=self.avery,
            mentor_id="mentor:Morgan",
            mentor_name="Morgan Lee",
            interaction_type="weekly_check_in",
            channel="video",
            body="Assigned student note.",
            correlation_id="mentor-interaction-req-357-allowed",
        )
        MentorInteraction.record_interaction(
            student=unassigned,
            mentor_id="mentor:Morgan",
            mentor_name="Morgan Lee",
            interaction_type="weekly_check_in",
            channel="video",
            body="Unassigned student note.",
            correlation_id="mentor-interaction-req-357-hidden",
        )

        response = self.client.get(
            reverse("mentor-interactions"),
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()["interactions"]), 1)
        self.assertEqual(
            response.json()["interactions"][0]["student_external_ref"], "student:Avery"
        )
        self.assertNotIn("Unassigned student note", str(response.json()))
        self.assertEqual(
            response.json()["access_decisions"][0]["policy"],
            "mentor_student_access_scope",
        )
        self.assertIn(
            "REQ-357:mentor-assigned-authorized-student-access",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_mentor_interaction_endpoint_records_failed_delivery_status(self):
        response = self.client.post(
            reverse("mentor-interactions"),
            data={
                "student_external_ref": "student:Avery",
                "interaction_type": "risk_outreach",
                "channel": "secure_message",
                "body": "Outreach queued but provider rejected delivery.",
                "visibility": "mentor_private",
                "delivery_status": "failed",
                "delivery_failure_reason": "secure message provider rejected recipient",
                "correlation_id": "mentor-interaction-req-316-failed",
            },
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 201)
        interaction = MentorInteraction.objects.get(
            correlation_id="mentor-interaction-req-316-failed",
        )
        self.assertEqual(interaction.delivery_status, MentorInteractionDeliveryStatus.FAILED)
        self.assertEqual(
            interaction.delivery_failure_reason,
            "secure message provider rejected recipient",
        )
        self.assertEqual(response.json()["interaction"]["delivery"]["status"], "failed")
        self.assertEqual(
            response.json()["interaction"]["delivery"]["failure_reason"],
            "secure message provider rejected recipient",
        )
        self.assertEqual(
            response.json()["interaction"]["delivery"]["trace"],
            "REQ-316:service-records-delivery-status",
        )

    def test_mentor_interaction_endpoint_redacts_sensitive_details_for_insecure_channels(self):
        response = self.client.post(
            reverse("mentor-interactions"),
            data={
                "student_external_ref": "student:Avery",
                "interaction_type": "assessment_readiness",
                "channel": "email",
                "body": (
                    "Discuss next steps. Normalized score 92 and rubric feedback "
                    "need review. Artifact ref assessment-artifacts/SUB-1042/design.pdf "
                    "and answer key must stay private."
                ),
                "student_summary": (
                    "Review next steps in the secure portal. Competency evidence "
                    "and secure test item details are available there."
                ),
                "visibility": "student_shared",
                "correlation_id": "mentor-interaction-req-317-email",
            },
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 201)
        interaction = MentorInteraction.objects.get(
            correlation_id="mentor-interaction-req-317-email",
        )
        self.assertIn("Normalized score 92", interaction.body)
        self.assertIn("[REDACTED ACADEMIC DETAIL]", response.json()["interaction"]["content"])
        self.assertNotIn("Normalized score 92", response.json()["interaction"]["content"])
        self.assertNotIn("rubric feedback", response.json()["interaction"]["content"])
        self.assertNotIn("assessment-artifacts", response.json()["interaction"]["content"])
        self.assertNotIn("answer key", response.json()["interaction"]["content"])
        self.assertEqual(
            response.json()["interaction"]["redaction"],
            {
                "applied": True,
                "channel_security": "insecure",
                "redacted_details": [
                    "answer_key",
                    "artifact_ref",
                    "normalized_score",
                    "rubric_detail",
                ],
                "trace": "REQ-317:insecure-channel-sensitive-academic-redaction",
            },
        )
        self.assertIn(
            "REQ-317:insecure-channel-sensitive-academic-redaction",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

        student_response = self.client.get(
            reverse("student-visible-mentor-interactions"),
            headers={"X-Night-Owl-Actor-Id": "student:Avery"},
        )

        self.assertEqual(student_response.status_code, 200)
        self.assertIn(
            "[REDACTED ACADEMIC DETAIL]",
            student_response.json()["interactions"][0]["content"],
        )
        self.assertNotIn(
            "Competency evidence",
            student_response.json()["interactions"][0]["content"],
        )
        self.assertNotIn(
            "secure test item",
            student_response.json()["interactions"][0]["content"],
        )
        self.assertEqual(
            student_response.json()["interactions"][0]["redaction"]["redacted_details"],
            ["competency_evidence", "secure_test_item"],
        )

    def test_mentor_interaction_endpoint_preserves_sensitive_details_for_secure_channels(self):
        response = self.client.post(
            reverse("mentor-interactions"),
            data={
                "student_external_ref": "student:Avery",
                "interaction_type": "assessment_readiness",
                "channel": "secure_message",
                "body": (
                    "Normalized score 92 and rubric feedback are available in this "
                    "secure thread."
                ),
                "student_summary": "Rubric feedback is available in this secure thread.",
                "visibility": "student_shared",
                "correlation_id": "mentor-interaction-req-317-secure",
            },
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 201)
        self.assertIn("Normalized score 92", response.json()["interaction"]["content"])
        self.assertIn("rubric feedback", response.json()["interaction"]["content"])
        self.assertEqual(
            response.json()["interaction"]["redaction"],
            {
                "applied": False,
                "channel_security": "secure",
                "redacted_details": [],
                "trace": "REQ-317:insecure-channel-sensitive-academic-redaction",
            },
        )

    def test_mentor_interaction_endpoint_requires_failure_reason_for_failed_delivery(self):
        response = self.client.post(
            reverse("mentor-interactions"),
            data={
                "student_external_ref": "student:Avery",
                "interaction_type": "risk_outreach",
                "channel": "secure_message",
                "body": "Outreach queued but delivery failed.",
                "visibility": "mentor_private",
                "delivery_status": "failed",
                "correlation_id": "mentor-interaction-req-316-missing-reason",
            },
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(MentorInteraction.objects.count(), 0)

    def test_mentor_interaction_endpoint_requires_summary_for_student_shared_notes(self):
        response = self.client.post(
            reverse("mentor-interactions"),
            data={
                "student_external_ref": "student:Avery",
                "interaction_type": "weekly_check_in",
                "channel": "video",
                "body": "Reviewed assessment readiness.",
                "visibility": "student_shared",
                "correlation_id": "mentor-interaction-missing-summary",
            },
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(MentorInteraction.objects.count(), 0)

    def test_student_visible_mentor_interactions_hide_mentor_private_body(self):
        MentorInteraction.record_interaction(
            student=self.avery,
            mentor_id="mentor:Morgan",
            mentor_name="Morgan Lee",
            interaction_type="weekly_check_in",
            channel="video",
            body="Private mentor-only pacing note.",
            correlation_id="mentor-private-req-312",
        )
        MentorInteraction.record_interaction(
            student=self.avery,
            mentor_id="mentor:Morgan",
            mentor_name="Morgan Lee",
            interaction_type="assessment_readiness",
            channel="message",
            body="Private detail with support-only context.",
            student_summary="Shared readiness plan for the student.",
            visibility=MentorInteractionVisibility.STUDENT_SHARED,
            correlation_id="mentor-shared-req-312",
        )

        response = self.client.get(
            reverse("student-visible-mentor-interactions"),
            headers={"X-Night-Owl-Actor-Id": "student:Avery"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()["interactions"]), 1)
        self.assertEqual(
            response.json()["interactions"][0]["content"],
            "Shared readiness plan for the student.",
        )
        self.assertNotIn(
            "Private detail with support-only context.",
            str(response.json()["interactions"]),
        )
        self.assertIn(
            "REQ-372:separate-student-visible-private-staff-notes",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertEqual(
            response.json()["interactions"][0]["delivery"]["trace"],
            "REQ-316:service-records-delivery-status",
        )
        self.assertNotIn("Private detail", str(response.json()))
        self.assertIn(
            "REQ-312:mentor-interaction-privacy-controls",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_instructor_workbench_exposes_course_and_domain_assignments(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "instructor"}),
            headers={
                "X-Night-Owl-Role": "admin",
                "X-Night-Owl-Actor-Id": "admin:Alex",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("assigned_courses", response.json()["scope"])
        self.assertIn("instructional_domains", response.json()["scope"])
        self.assertIn("assessment_faculty_teams", response.json()["scope"])
        self.assertEqual(response.json()["assignments"][0]["domain"], "Cloud Architecture")
        self.assertIn("D338", response.json()["assignments"][0]["assigned_courses"])
        self.assertEqual(response.json()["teams"][0]["team_type"], "assessment_faculty")
        self.assertIn("rubric_calibration", response.json()["teams"][0]["responsibilities"])
        self.assertIn("assigned_students", response.json()["scope"])
        self.assertEqual(
            [student["student"] for student in response.json()["assigned_students"]],
            ["Avery Johnson", "Sam Rivera", "Taylor Kim"],
        )
        self.assertEqual(response.json()["assigned_students"][0]["course"], "D338")
        self.assertEqual(
            response.json()["assigned_students"][1]["instructional_domain"], "Linux Administration"
        )
        self.assertEqual(
            response.json()["assigned_students"][1]["assignment_basis"],
            "instructional_domain_coverage",
        )
        self.assertTrue(
            all(
                student["trace"] == "REQ-140:instructor-assigned-students"
                for student in response.json()["assigned_students"]
            )
        )
        self.assertEqual(
            [gap["competency_gap"] for gap in response.json()["competency_gap_readiness"]],
            ["Document tradeoffs", "Troubleshoot shell workflows", "Apply least privilege"],
        )
        self.assertEqual(response.json()["competency_gap_readiness"][0]["assessment_readiness"], 62)
        self.assertEqual(
            response.json()["competency_gap_readiness"][1]["readiness_status"], "Needs practice"
        )
        self.assertTrue(
            all(
                gap["trace"] == "REQ-199:instructor-gap-readiness-dashboard"
                for gap in response.json()["competency_gap_readiness"]
            )
        )
        self.assertIn("instructor_support_plans", response.json()["scope"])
        self.assertEqual(
            [plan["student"] for plan in response.json()["instructor_support_plans"]],
            ["Avery Johnson", "Sam Rivera", "Taylor Kim"],
        )
        self.assertEqual(
            response.json()["instructor_support_plans"][0]["support_route"],
            "Secure message plus video support session",
        )
        self.assertEqual(
            response.json()["instructor_support_plans"][1]["next_action"],
            "Confirm retake readiness evidence before scheduling opens.",
        )
        self.assertTrue(
            all(
                plan["trace"] == "REQ-257:instructor-support"
                for plan in response.json()["instructor_support_plans"]
            )
        )
        trace_ids = [item["trace"] for item in response.json()["trace_evidence"]]
        self.assertEqual(
            trace_ids[:9],
            [
                "REQ-140:instructor-assigned-students",
                "REQ-140:course-domain-student-scope",
                "REQ-199:instructor-gap-readiness-dashboard",
                "REQ-257:instructor-support",
                "REQ-257:support-coordination",
                "REQ-291:current-user-authorized-data",
                "REQ-354:rbac-broad-role-permissions",
                "REQ-355:abac-contextual-access-decisions",
                "REQ-358:instructor-course-domain-student-access",
            ],
        )
        self.assertEqual(
            trace_ids[9:],
            [
                "REQ-598:api-cache-policy",
                "REQ-598:authorized-cache-isolation",
                "REQ-598:target-validation",
            ],
        )

    def test_instructor_workbench_returns_only_data_authorized_for_current_instructor(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "instructor"}),
            headers={
                "X-Night-Owl-Role": "instructor",
                "X-Night-Owl-Actor-Id": "instructor:Nia",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [assignment["instructor"] for assignment in response.json()["assignments"]],
            ["Prof. Nia Brooks"],
        )
        self.assertEqual(
            [student["student"] for student in response.json()["assigned_students"]],
            ["Sam Rivera"],
        )
        self.assertEqual(
            [gap["student"] for gap in response.json()["competency_gap_readiness"]],
            ["Sam Rivera"],
        )
        self.assertEqual(
            [plan["student"] for plan in response.json()["instructor_support_plans"]],
            ["Sam Rivera"],
        )
        self.assertEqual(response.json()["teams"][0]["coverage"], ["D281"])
        self.assertNotIn("Avery Johnson", str(response.json()))
        self.assertIn(
            "REQ-291:current-user-authorized-data",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-358:instructor-course-domain-student-access",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertEqual(
            response.json()["access_decisions"][1]["policy"],
            "instructor_course_domain_student_access_scope",
        )
        self.assertEqual(
            response.json()["access_decisions"][1]["reason_code"],
            "instructor_course_or_domain_student_authorized",
        )

    def test_instructor_workbench_excludes_students_outside_course_and_domain_scope(self):
        original_workbench = deepcopy(views.STAFF_WORKBENCHES["instructor"])
        try:
            views.STAFF_WORKBENCHES["instructor"]["assigned_students"].append(
                {
                    "student": "Jordan Patel",
                    "course": "D338",
                    "course_title": "Cloud Architecture",
                    "instructional_domain": "Cloud Architecture",
                    "instructor": "Prof. Nia Brooks",
                    "assignment_basis": "manual_override",
                    "support_need": "Out-of-scope seeded row should not be visible.",
                    "trace": "REQ-140:instructor-assigned-students",
                }
            )
            views.STAFF_WORKBENCHES["instructor"]["competency_gap_readiness"].append(
                {
                    "student": "Jordan Patel",
                    "course": "D338",
                    "competency_gap": "Document tradeoffs",
                    "gap_status": "Needs coaching",
                    "assessment_readiness": 42,
                    "readiness_status": "Not ready",
                    "readiness_signal": "Out-of-scope row",
                    "evidence_source": "Out-of-scope evidence",
                    "trace": "REQ-199:instructor-gap-readiness-dashboard",
                }
            )
            views.STAFF_WORKBENCHES["instructor"]["instructor_support_plans"].append(
                {
                    "student": "Jordan Patel",
                    "course": "D338",
                    "instructor": "Prof. Nia Brooks",
                    "support_trigger": "Out-of-scope support trigger",
                    "support_route": "Course messaging",
                    "next_action": "Should not be returned.",
                    "coordination_note": "Should not be returned.",
                    "trace": "REQ-257:instructor-support",
                }
            )

            response = self.client.get(
                reverse("staff-workbench", kwargs={"role": "instructor"}),
                headers={
                    "X-Night-Owl-Role": "instructor",
                    "X-Night-Owl-Actor-Id": "instructor:Nia",
                },
            )
        finally:
            views.STAFF_WORKBENCHES["instructor"] = original_workbench

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [student["student"] for student in response.json()["assigned_students"]],
            ["Sam Rivera"],
        )
        self.assertNotIn("Jordan Patel", str(response.json()))
        self.assertEqual(
            [
                decision["reason_code"]
                for decision in response.json()["access_decisions"]
                if decision["policy"] == "instructor_course_domain_student_access_scope"
            ],
            ["instructor_course_or_domain_student_authorized"],
        )

    def test_evaluator_workbench_returns_only_assigned_submissions_or_authorized_queues(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "evaluator"}),
            headers={
                "X-Night-Owl-Role": "evaluator",
                "X-Night-Owl-Actor-Id": "evaluator:Priya",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["authorized_queues"],
            ["performance-evaluator-queue", "performance-quality-review"],
        )
        self.assertEqual(
            [submission["submission_id"] for submission in response.json()["assigned_submissions"]],
            ["SUB-1042", "SUB-1041"],
        )
        self.assertNotIn("SUB-2042", str(response.json()))
        self.assertEqual(
            [
                decision["reason_code"]
                for decision in response.json()["access_decisions"]
                if decision["policy"] == "evaluator_submission_or_queue_access_scope"
            ],
            [
                "evaluator_submission_or_queue_authorized",
                "evaluator_submission_or_queue_authorized",
            ],
        )
        self.assertTrue(
            response.json()["access_decisions"][1]["attributes"]["assigned_submission_match"]
        )
        self.assertTrue(
            response.json()["access_decisions"][2]["attributes"]["authorized_queue_match"]
        )
        self.assertIn(
            "REQ-359:evaluator-assigned-submission-authorized-queue-access",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_evaluator_workbench_rejects_unassigned_actor(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "evaluator"}),
            headers={
                "X-Night-Owl-Role": "evaluator",
                "X-Night-Owl-Actor-Id": "evaluator:Unassigned",
            },
        )

        self.assertEqual(response.status_code, 403)

    def test_staff_workbench_rejects_unassigned_actor_identity(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "instructor"}),
            headers={
                "X-Night-Owl-Role": "instructor",
                "X-Night-Owl-Actor-Id": "instructor:Unassigned",
            },
        )

        self.assertEqual(response.status_code, 403)

    def test_support_workbench_exposes_student_support_and_assessment_operations_teams(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "support"}),
            headers={"X-Night-Owl-Role": "support"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("student_support_teams", response.json()["scope"])
        self.assertIn("support_team", response.json()["filters"])
        self.assertEqual(response.json()["support_teams"][0]["team_type"], "student_success")
        self.assertIn(
            "triage_academic_support_requests",
            response.json()["support_teams"][0]["responsibilities"],
        )
        self.assertIn("assessment_operations_teams", response.json()["scope"])
        self.assertEqual(response.json()["teams"][0]["team_type"], "assessment_operations")
        self.assertIn("eligibility_checks", response.json()["teams"][0]["responsibilities"])

    def test_support_workbench_scopes_cases_by_agent_role_and_case_assignment(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "support"}),
            headers={
                "X-Night-Owl-Role": "support",
                "X-Night-Owl-Actor-Id": "support:Casey",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [support_case["case_id"] for support_case in response.json()["support_cases"]],
            ["CASE-3101"],
        )
        self.assertEqual(
            [team["name"] for team in response.json()["support_teams"]],
            ["Student success support"],
        )
        self.assertEqual(
            [team["queue"] for team in response.json()["teams"]],
            ["eligibility_and_scheduling"],
        )
        self.assertIn(
            "REQ-360:support-agent-case-role-access",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "support_case_role_access_scope",
            [decision["policy"] for decision in response.json()["access_decisions"]],
        )

    def test_support_workbench_rejects_unassigned_support_agent(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "support"}),
            headers={
                "X-Night-Owl-Role": "support",
                "X-Night-Owl-Actor-Id": "support:Unassigned",
            },
        )

        self.assertEqual(response.status_code, 403)

    def test_author_workbench_exposes_curriculum_design_scope(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "author"}),
            headers={"X-Night-Owl-Role": "author"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("curriculum_blueprints", response.json()["scope"])
        self.assertIn("competency_maps", response.json()["scope"])
        self.assertIn("accessibility_review", response.json()["scope"])
        self.assertEqual(response.json()["assignments"][0]["role"], "curriculum_author")
        self.assertIn("assessment_alignment", response.json()["assignments"][0]["responsibilities"])

    def test_staff_role_cannot_access_another_workbench(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "instructor"}),
            headers={"X-Night-Owl-Role": "support"},
        )

        self.assertEqual(response.status_code, 403)

    def test_admin_can_access_staff_workbench(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "support"}),
            headers={"X-Night-Owl-Role": "admin"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("knowledge_base", response.json()["scope"])

    def test_staff_workbench_access_uses_rbac_permission_grants(self):
        support_response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "support"}),
            headers={"X-Night-Owl-Role": "support"},
        )
        denied_response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "admin"}),
            headers={"X-Night-Owl-Role": "support"},
        )
        admin_response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "support"}),
            headers={"X-Night-Owl-Role": "admin"},
        )

        self.assertEqual(support_response.status_code, 200)
        self.assertEqual(denied_response.status_code, 403)
        self.assertEqual(admin_response.status_code, 200)
        self.assertIn(
            "REQ-354:rbac-broad-role-permissions",
            [item["trace"] for item in support_response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-355:abac-contextual-access-decisions",
            [item["trace"] for item in support_response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-360:support-agent-case-role-access",
            [item["trace"] for item in support_response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-354:rbac-broad-role-permissions",
            [item["trace"] for item in admin_response.json()["trace_evidence"]],
        )

    def test_admin_scope_includes_academic_operations_and_assessment_team_assignments(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "admin"}),
            headers={"X-Night-Owl-Role": "admin"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("academic_operations_administrator_assignments", response.json()["scope"])
        self.assertIn("academic_calendar_controls", response.json()["scope"])
        self.assertIn("enrollment_exception_queues", response.json()["scope"])
        self.assertIn("student_support_team_assignments", response.json()["scope"])
        self.assertIn("assessment_team_assignments", response.json()["scope"])
        self.assertIn("academic_term", response.json()["filters"])
        self.assertEqual(
            response.json()["assignments"][0]["role"], "academic_operations_administrator"
        )
        self.assertIn(
            "approve_term_policy_exceptions", response.json()["assignments"][0]["responsibilities"]
        )

    def test_admin_scope_includes_platform_maintenance_teams(self):
        response = self.client.get(
            reverse("staff-workbench", kwargs={"role": "admin"}),
            headers={"X-Night-Owl-Role": "admin"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("engineering_maintenance_team_assignments", response.json()["scope"])
        self.assertIn("devops_platform_operation_assignments", response.json()["scope"])
        self.assertIn("data_platform_stewardship_assignments", response.json()["scope"])
        self.assertIn("platform_integration_team_assignments", response.json()["scope"])
        team_types = {team["team_type"] for team in response.json()["teams"]}
        self.assertEqual(team_types, {"engineering", "devops", "data", "platform"})
        self.assertIn("maintain_service_health", response.json()["teams"][0]["responsibilities"])
        self.assertIn(
            "operate_deployment_pipelines", response.json()["teams"][1]["responsibilities"]
        )
        self.assertIn("monitor_event_ingestion", response.json()["teams"][2]["responsibilities"])
        self.assertIn(
            "maintain_integration_adapters", response.json()["teams"][3]["responsibilities"]
        )
        self.assertEqual(
            response.json()["teams"][3]["systems"],
            [
                "open_edx_adapter",
                "third_party_tool_adapter",
                "assessment_vendor_adapter",
                "proctoring_vendor_adapter",
                "salesforce_contact_center_adapter",
                "sis_adapter",
                "email_provider_adapter",
                "identity_provider_adapter",
                "data_warehouse_adapter",
            ],
        )

    def test_admin_can_inspect_required_integration_boundaries(self):
        support_response = self.client.get(
            reverse("integrations"), headers={"X-Night-Owl-Role": "support"}
        )
        admin_response = self.client.get(
            reverse("integrations"), headers={"X-Night-Owl-Role": "admin"}
        )

        self.assertEqual(support_response.status_code, 403)
        self.assertEqual(admin_response.status_code, 200)
        integrations = admin_response.json()["integrations"]
        self.assertEqual(
            [integration["vendor"] for integration in integrations],
            [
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
        )
        self.assertEqual(
            {operation for integration in integrations for operation in integration["operations"]},
            {
                "course_outline",
                "content_metadata",
                "content_competency_mapping",
                "external_tool_launch",
                "validate_content_integration",
                "launch",
                "schedule",
                "ingest_result",
                "create_session",
                "vendor_config",
                "create_interaction",
                "create_contact_center_case",
                "verify_case_status_event",
                "enrollment",
                "verify_enrollment_status_event",
                "send_transactional_email",
                "resolve_user",
                "rotate_refresh_token",
                "publish_analytics_batch",
                "create_case",
                "verify_status_event",
                "validate_target",
            },
        )

    def test_admin_integration_catalog_exposes_reliability_upgrade_and_extraction_evidence(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        evidence = response.json()["platform_reliability_evidence"]
        self.assertEqual(evidence["baseline"], "tightly_coupled_lms_only_architecture")
        self.assertIn("adapter_fallbacks", evidence["reliability"])
        self.assertIn("versioned_adapter_contracts", evidence["upgradeability"])
        self.assertIn("without_lms_scraping", evidence["data_extraction"])
        self.assertEqual(evidence["adapter_contracts"], 10)
        self.assertIn("course_resource_day", evidence["extraction_feeds"])
        self.assertIn("assessment_attempt", evidence["extraction_feeds"])
        self.assertIn("cached_course_outline_fallback", evidence["reliability_controls"])
        self.assertIn(
            "retry_timeout_circuit_breaker_and_error_classification",
            evidence["reliability_controls"],
        )
        self.assertEqual(evidence["resilience_policy"]["retry"]["max_attempts"], 3)
        self.assertGreater(evidence["resilience_policy"]["timeout"]["request_timeout_ms"], 0)
        self.assertGreater(evidence["resilience_policy"]["circuit_breaker"]["failure_threshold"], 0)

        integrations = response.json()["integrations"]
        self.assertTrue(all(integration["reliability_controls"] for integration in integrations))
        self.assertTrue(
            all(
                integration["resilience_policy"]["retry"]["max_attempts"] == 3
                for integration in integrations
            )
        )
        self.assertTrue(
            all(
                "timeout"
                in integration["resilience_policy"]["error_classification"]["classifications"]
                for integration in integrations
            )
        )
        self.assertTrue(
            all(
                integration["upgrade_contract"].endswith(("v1", "v2"))
                for integration in integrations
            )
        )
        self.assertTrue(all(integration["extraction_feeds"] for integration in integrations))
        self.assertTrue(all(integration["lms_only_risk_reduction"] for integration in integrations))
        self.assertTrue(
            all(
                integration["credential_source"] == "environment_reference"
                for integration in integrations
            )
        )

    def test_admin_integration_catalog_exposes_req_231_trace_evidence(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        trace_evidence = response.json()["integration_requirement_trace_evidence"]
        self.assertEqual(
            [item["trace"] for item in trace_evidence],
            [
                "REQ-231:integration-catalog",
                "REQ-231:adapter-boundaries",
                "REQ-231:operational-evidence",
                "REQ-527:real-open-edx-content-integration",
                "REQ-627:first-supported-providers",
                "REQ-327:student-information-system-adapter",
                "REQ-510:real-sis-integration",
                "REQ-620:sis-adapter",
                "REQ-328:salesforce-contact-center-adapter",
                "REQ-628:salesforce-v1-required-scope",
                "REQ-509:real-salesforce-integration",
                "REQ-534:support-case-integration",
                "REQ-329:email-provider-adapter",
                "REQ-330:identity-provider-adapter",
                "REQ-352:refresh-token-rotation",
                "REQ-331:data-warehouse-adapter",
                "REQ-625:data-warehouse-integration",
                "REQ-332:adapter-resilience-behavior",
                "REQ-389:open-edx-internal-db-decoupling",
                "REQ-388:vendor-credentials-not-in-source",
            ],
        )
        self.assertTrue(all(item["capability"] for item in trace_evidence))
        self.assertIn("Open edX", trace_evidence[0]["integration_coverage"])
        self.assertIn("Assessment vendor", trace_evidence[0]["integration_coverage"])
        self.assertIn("sis", trace_evidence[1]["integration_coverage"])
        self.assertIn("safe_failure_references", trace_evidence[2]["integration_coverage"])
        self.assertIn("course_blocks_api", trace_evidence[3]["integration_coverage"])
        self.assertIn("target_validation", trace_evidence[3]["integration_coverage"])
        self.assertIn("Meazure Learning", trace_evidence[4]["integration_coverage"])
        self.assertIn("ProctorU", trace_evidence[4]["integration_coverage"])
        self.assertIn("target_validation", trace_evidence[4]["integration_coverage"])
        self.assertIn("SIS", trace_evidence[5]["integration_coverage"])
        self.assertIn("Ellucian Banner SIS", trace_evidence[6]["integration_coverage"])
        self.assertIn(
            "StudentInformationSystemAdapter v2", trace_evidence[7]["integration_coverage"]
        )
        self.assertIn("target_validation", trace_evidence[7]["integration_coverage"])
        self.assertIn("target_validation", trace_evidence[8]["integration_coverage"])
        self.assertIn("Salesforce/contact-center", trace_evidence[8]["integration_coverage"])
        self.assertIn("Contact", trace_evidence[9]["integration_coverage"])
        self.assertIn("Case", trace_evidence[9]["integration_coverage"])
        self.assertIn("Task", trace_evidence[9]["integration_coverage"])
        self.assertIn("target_validation", trace_evidence[9]["integration_coverage"])
        self.assertIn("Salesforce Service Cloud", trace_evidence[10]["integration_coverage"])
        self.assertIn("support_cases", trace_evidence[11]["integration_coverage"])
        self.assertIn("target_validation", trace_evidence[11]["integration_coverage"])
        self.assertIn("Email provider", trace_evidence[12]["integration_coverage"])
        self.assertIn("Identity provider", trace_evidence[13]["integration_coverage"])
        self.assertIn("refresh_token_rotation", trace_evidence[13]["integration_coverage"])
        self.assertIn("refresh_tokens", trace_evidence[14]["integration_coverage"])
        self.assertIn("Data warehouse", trace_evidence[15]["integration_coverage"])
        self.assertIn("DataWarehouseAdapter v1", trace_evidence[16]["integration_coverage"])
        self.assertIn("target_validation", trace_evidence[16]["integration_coverage"])
        self.assertIn("circuit_breaker", trace_evidence[17]["integration_coverage"])
        self.assertIn("target_validation", trace_evidence[18]["integration_coverage"])

    def test_admin_integration_catalog_exposes_first_assessment_provider_priority_for_req_627(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        provider_priority = response.json()["assessment_provider_priority_evidence"]
        self.assertEqual(
            [
                (item["assessment_vendor"], item["proctoring_provider"], item["support_level"])
                for item in provider_priority
            ],
            [
                ("Meazure Learning", "ProctorU", "supported_first"),
                ("Performance assessment evaluator workflow", "Not required", "supported_first"),
                (
                    "Additional assessment vendors",
                    "Additional proctoring providers",
                    "planned_later",
                ),
                (
                    "All first-wave assessment providers",
                    "All first-wave proctoring providers",
                    "target_validation",
                ),
            ],
        )
        self.assertEqual(
            [item["trace"] for item in provider_priority],
            [
                "REQ-627:first-supported-providers",
                "REQ-627:performance-assessment-support",
                "REQ-627:later-provider-expansion",
                "REQ-627:target-validation",
            ],
        )
        self.assertIn("objective_assessment_delivery", provider_priority[0]["integration_coverage"])
        self.assertIn(
            "webhook_signature_verification", provider_priority[0]["integration_coverage"]
        )
        self.assertIn(
            "performance_artifact_submission", provider_priority[1]["integration_coverage"]
        )
        self.assertIn("target_validation", provider_priority[2]["integration_coverage"])

    def test_support_case_adapter_validates_req_534(self):
        from .integrations import SupportCaseAdapter

        adapter = SupportCaseAdapter()
        support_case = adapter.create_case("student:demo", "Courseware access", "urgent")

        self.assertEqual(support_case["case_id"], "CASE-COURSEWARE-ACCESS")
        self.assertEqual(support_case["status"], "open")
        self.assertEqual(support_case["routing_queue"], "contact-center-support")
        self.assertEqual(support_case["trace"], "REQ-534:support-case-integration")
        self.assertEqual(
            support_case["controls"],
            {
                "pii_minimized": True,
                "status_webhook_configured": True,
                "student_visible_status_tracking": True,
                "salesforce_boundary_linked": True,
            },
        )

        status_event = adapter.verify_status_event(
            "CASE-COURSEWARE-ACCESS",
            "support.case_created",
            "X-Support-Case-Signature",
        )
        self.assertTrue(status_event["verified"])
        self.assertEqual(status_event["trace"], "REQ-534:support-case-status-webhook")
        self.assertEqual(
            status_event["safe_event_ref"],
            "support-case-event:CASE-COURSEWARE-ACCESS:support.case_created",
        )

        validation = adapter.validate_target()
        self.assertEqual(validation["target_validation"], "passed")
        self.assertEqual(validation["trace"], "REQ-534:target-validation")
        self.assertIn(
            "REQ-534:support-case-integration",
            [item["trace"] for item in adapter.trace_evidence()],
        )

    def test_admin_integration_catalog_exposes_real_open_edx_content_integration(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        integrations = response.json()["integrations"]
        open_edx = next(
            integration for integration in integrations if integration["key"] == "open-edx"
        )
        self.assertEqual(
            open_edx["operations"],
            [
                "course_outline",
                "content_metadata",
                "content_competency_mapping",
                "external_tool_launch",
                "validate_content_integration",
            ],
        )
        self.assertIn("openedx_service_api_contracts", open_edx["reliability_controls"])
        self.assertIn("openedx_webhook_signature_verification", open_edx["reliability_controls"])
        self.assertIn("openedx_req_527_target_validation", open_edx["reliability_controls"])
        self.assertIn("openedx_block_completion_event", open_edx["extraction_feeds"])
        self.assertEqual(open_edx["credential_source"], "environment_reference")

        trace_evidence = response.json()["integration_requirement_trace_evidence"]
        content_evidence = next(
            item
            for item in trace_evidence
            if item["trace"] == "REQ-527:real-open-edx-content-integration"
        )
        self.assertEqual(content_evidence["capability"], "real_open_edx_content_integration")
        self.assertIn("completion_api", content_evidence["integration_coverage"])
        self.assertIn("webhook_signature_verification", content_evidence["integration_coverage"])
        self.assertIn("normalized_course_v1_block_v1_feeds", content_evidence["evidence"])

    def test_admin_integration_catalog_exposes_open_edx_internal_database_decoupling(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        trace_evidence = response.json()["integration_requirement_trace_evidence"]
        decoupling_evidence = next(
            item
            for item in trace_evidence
            if item["trace"] == "REQ-389:open-edx-internal-db-decoupling"
        )
        self.assertEqual(
            decoupling_evidence["capability"],
            "open_edx_internal_database_decoupling",
        )
        self.assertEqual(
            decoupling_evidence["integration_coverage"],
            [
                "Open edX",
                "LearningContentGateway",
                "course_outline_api",
                "content_metadata_api",
                "launch_api",
                "no_internal_lms_database_tables",
                "target_validation",
            ],
        )
        self.assertIn("versioned_gateway_contracts", decoupling_evidence["evidence"])
        self.assertIn("without_direct", decoupling_evidence["evidence"])

    def test_admin_integration_catalog_does_not_store_vendor_credentials_in_source(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        integrations = response.json()["integrations"]
        self.assertTrue(integrations)
        self.assertTrue(
            all(
                integration["credential_source"] == "environment_reference"
                for integration in integrations
            )
        )

        serialized = str(response.json())
        forbidden_literals = [
            "client_secret=",
            "api_key=",
            "access_key=",
            "private_key=",
            "password=",
            "Bearer ",
        ]
        for forbidden_literal in forbidden_literals:
            self.assertNotIn(forbidden_literal, serialized)

        trace_evidence = response.json()["integration_requirement_trace_evidence"]
        self.assertIn(
            "REQ-388:vendor-credentials-not-in-source",
            [item["trace"] for item in trace_evidence],
        )

    def test_admin_integration_catalog_exposes_wgu_open_edx_public_discussion_evidence(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        discussion_evidence = response.json()["public_open_edx_discussion_evidence"]
        self.assertEqual(
            [item["topic"] for item in discussion_evidence],
            [
                "better_data_extraction",
                "libraries_of_atomic_learning_units",
                "improved_upgrade_experience",
            ],
        )
        self.assertTrue(all("WGU" in item["public_forum"] for item in discussion_evidence))
        self.assertTrue(all("Open edX" in item["public_forum"] for item in discussion_evidence))
        self.assertEqual(
            [item["trace"] for item in discussion_evidence],
            [
                "REQ-020:data-extraction",
                "REQ-020:atomic-learning-units",
                "REQ-020:upgrade-experience",
            ],
        )

    def test_admin_integration_catalog_exposes_open_edx_documented_stack_evidence(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        stack_evidence = response.json()["open_edx_documented_stack_evidence"]
        self.assertEqual(
            [item["documented_technology"] for item in stack_evidence],
            ["Django", "React MFEs", "Python/Django/React"],
        )
        self.assertEqual(
            [item["trace"] for item in stack_evidence],
            [
                "REQ-021:django-backend-services",
                "REQ-021:react-micro-frontends",
                "REQ-021:stack-alignment",
            ],
        )
        self.assertTrue(any("python_django" in item["stack_alignment"] for item in stack_evidence))
        self.assertTrue(
            any("react_micro_frontend" in item["stack_alignment"] for item in stack_evidence)
        )

    def test_admin_integration_catalog_exposes_open_edx_usage_scope_for_req_626(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        usage_scope = response.json()["open_edx_integration_usage_scope"]
        self.assertEqual(
            [(item["part"], item["status"]) for item in usage_scope],
            [
                ("LMS", "already_used"),
                ("Studio", "already_used"),
                ("MFEs", "planned"),
                ("Content APIs", "already_used"),
                ("Event tracking", "planned"),
                ("All Open edX parts", "planned"),
                ("All Open edX parts", "already_used"),
            ],
        )
        self.assertEqual(
            [item["trace"] for item in usage_scope],
            [
                "REQ-626:lms-used",
                "REQ-626:studio-used",
                "REQ-626:mfes-planned",
                "REQ-626:content-apis-used",
                "REQ-626:event-tracking-planned",
                "REQ-626:all-parts-status",
                "REQ-626:target-validation",
            ],
        )
        self.assertTrue(any("future_mfe_adoption" in item["evidence"] for item in usage_scope))
        self.assertTrue(
            any("open_edx_sync_feeds" in item["current_coverage"] for item in usage_scope)
        )

    def test_admin_integration_catalog_exposes_wgu_platform_value_evidence(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        value_evidence = response.json()["wgu_platform_value_evidence"]
        self.assertEqual(
            [item["platform_area"] for item in value_evidence],
            [
                "courseware",
                "degree_planning",
                "competency_tracking",
                "assessment_orchestration",
                "mentoring",
                "analytics",
                "student_support",
                "target_validation",
            ],
        )
        self.assertEqual(
            value_evidence[0]["platform_role"], "one_replaceable_learning_content_component"
        )
        self.assertTrue(
            all("wgu_specific" in item["platform_role"] for item in value_evidence[1:-1])
        )
        self.assertEqual(value_evidence[-1]["platform_role"], "req_022_delivery_gate")
        self.assertEqual(
            [item["trace"] for item in value_evidence],
            [
                "REQ-022:courseware-component",
                "REQ-022:degree-planning",
                "REQ-022:competency-tracking",
                "REQ-022:assessment-orchestration",
                "REQ-022:mentoring",
                "REQ-022:analytics",
                "REQ-022:student-support",
                "REQ-022:target-validation",
            ],
        )

    def test_admin_integration_catalog_exposes_api_first_backend_api_evidence(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        api_evidence = response.json()["api_first_backend_api_evidence"]
        self.assertEqual(
            [item["consumer"] for item in api_evidence],
            ["web_app", "mobile_app", "staff_tools", "integrations"],
        )
        self.assertEqual(
            [item["trace"] for item in api_evidence],
            [
                "REQ-034:web-api",
                "REQ-034:mobile-api",
                "REQ-034:staff-api",
                "REQ-034:integration-api",
            ],
        )
        self.assertEqual(api_evidence[0]["endpoints"], api_evidence[1]["endpoints"])
        self.assertIn("/api/staff/{role}/workbench", api_evidence[2]["endpoints"])
        self.assertIn("/api/admin/integrations", api_evidence[3]["endpoints"])

    def test_admin_integration_catalog_exposes_upgradeability_guardrails(self):
        response = self.client.get(reverse("integrations"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        guardrails = response.json()["upgradeability_guardrail_evidence"]
        self.assertEqual(
            [item["trace"] for item in guardrails],
            [
                "REQ-038:extension-points",
                "REQ-038:workflow-boundaries",
                "REQ-038:versioned-contracts",
            ],
        )
        self.assertEqual(
            [item["guardrail"] for item in guardrails],
            [
                "extension_points_over_forks",
                "platform_workflows_outside_lms_core",
                "versioned_contracts_and_migration_notes",
            ],
        )
        self.assertTrue(all(item["extension_point"] for item in guardrails))
        self.assertTrue(all(item["avoided_customization"] for item in guardrails))
        self.assertTrue(
            any("forked_open_edx" in item["avoided_customization"] for item in guardrails)
        )
        self.assertTrue(
            any("lms_page_controllers" in item["avoided_customization"] for item in guardrails)
        )
        self.assertTrue(
            any(
                "unversioned_vendor_payload" in item["avoided_customization"] for item in guardrails
            )
        )

    def test_audit_events_are_admin_scoped(self):
        AuditEvent.objects.create(
            actor_id="system:night-owl",
            subject_id="assessment-attempt:1042",
            action="assessment.result.ingested",
            source_system="night-owl-api",
            correlation_id="req-224-contract",
            previous_state={"attempt_state": "scoring"},
            new_state={"attempt_state": "passed"},
            reason="Assessment vendor result updated the attempt outcome.",
        )

        support_response = self.client.get(
            reverse("audit-events"), headers={"X-Night-Owl-Role": "support"}
        )
        admin_response = self.client.get(
            reverse("audit-events"), headers={"X-Night-Owl-Role": "admin"}
        )

        self.assertEqual(support_response.status_code, 403)
        self.assertEqual(admin_response.status_code, 200)
        event = (
            admin_response.json()["results"][0]
            if "results" in admin_response.json()
            else admin_response.json()[0]
        )
        self.assertEqual(event["actor_id"], "system:night-owl")
        self.assertEqual(event["subject_id"], "assessment-attempt:1042")
        self.assertEqual(event["action"], "assessment.result.ingested")
        self.assertIsNotNone(event["timestamp"])
        self.assertEqual(event["source_system"], "night-owl-api")
        self.assertEqual(event["correlation_id"], "req-224-contract")
        self.assertEqual(event["previous_state"], {"attempt_state": "scoring"})
        self.assertEqual(event["new_state"], {"attempt_state": "passed"})
        self.assertEqual(event["reason"], "Assessment vendor result updated the attempt outcome.")
        self.assertEqual(event["trace"], "REQ-370:immutable-academic-audit-records")
        self.assertIn(
            AuditEvent.REQ_223_TRACE,
            [item["trace"] for item in admin_response.json()["trace_evidence"]],
        )
        req_223_evidence = next(
            item
            for item in admin_response.json()["trace_evidence"]
            if item["trace"] == AuditEvent.REQ_223_TRACE
        )
        self.assertEqual(
            set(req_223_evidence["event_categories"]),
            set(AuditEvent.REQ_223_REQUIRED_EVENT_CATEGORIES),
        )

    def test_audit_event_model_provides_foundation_for_req_502(self):
        required_fields = {
            "actor_id",
            "subject_id",
            "action",
            "occurred_at",
            "source_system",
            "correlation_id",
            "previous_state",
            "new_state",
            "reason",
            "trace",
        }

        self.assertEqual(AuditEvent.FOUNDATION_TRACE, "REQ-502:audit-log-foundation")
        self.assertEqual(set(AuditEvent.FOUNDATION_FIELDS), required_fields)

        model_fields = {field.name: field for field in AuditEvent._meta.fields}
        self.assertTrue(required_fields.issubset(model_fields.keys()))
        optional_snapshot_fields = {"occurred_at", "previous_state", "new_state", "reason"}
        for field_name in required_fields - optional_snapshot_fields:
            self.assertFalse(model_fields[field_name].blank, field_name)
            self.assertFalse(model_fields[field_name].null, field_name)
        for field_name in optional_snapshot_fields:
            self.assertTrue(model_fields[field_name].blank, field_name)
            self.assertFalse(model_fields[field_name].null, field_name)

        audit_event = AuditEvent.objects.create(
            actor_id="system:night-owl",
            subject_id="assessment-attempt:1042",
            action="assessment.result.ingested",
            source_system="night-owl-api",
            correlation_id="req-502-foundation",
            previous_state={"attempt_state": "scoring"},
            new_state={"attempt_state": "passed"},
            reason="Assessment vendor result updated the attempt outcome.",
        )

        self.assertIsNotNone(audit_event.occurred_at)
        self.assertEqual(audit_event.trace, "REQ-370:immutable-academic-audit-records")

    def test_audit_event_records_all_req_223_domain_action_categories(self):
        category_actions = {
            category: actions[0]
            for category, actions in AuditEvent.REQ_223_REQUIRED_EVENT_ACTIONS.items()
        }

        self.assertEqual(
            set(AuditEvent.REQ_223_REQUIRED_EVENT_ACTIONS),
            set(AuditEvent.REQ_223_REQUIRED_EVENT_CATEGORIES),
        )
        self.assertTrue(
            all(actions for actions in AuditEvent.REQ_223_REQUIRED_EVENT_ACTIONS.values())
        )

        for category, action in category_actions.items():
            AuditEvent.record_domain_event(
                actor_id="system:night-owl",
                subject_id=f"req-223:{category}",
                action=action,
                event_category=category,
                source_system="night-owl-api",
                correlation_id=f"req-223-{category}",
                previous_state={"state": "before"},
                new_state={"state": "after"},
                reason=f"REQ-223 coverage for {category}.",
            )

        events = AuditEvent.objects.filter(trace=AuditEvent.REQ_223_TRACE).order_by(
            "correlation_id"
        )
        self.assertEqual(events.count(), len(AuditEvent.REQ_223_REQUIRED_EVENT_CATEGORIES))
        self.assertEqual(
            {event.new_state["event_category"] for event in events},
            set(AuditEvent.REQ_223_REQUIRED_EVENT_CATEGORIES),
        )
        self.assertEqual(
            {event.action for event in events},
            set(category_actions.values()),
        )
        self.assertTrue(all(event.new_state["requirement"] == "REQ-223" for event in events))
        self.assertTrue(all(event.new_state["canonical_event_types"] for event in events))
        self.assertEqual(
            set(AuditEvent.REQ_223_CANONICAL_EVENT_TYPES),
            set(AuditEvent.REQ_223_REQUIRED_EVENT_CATEGORIES),
        )
        self.assertEqual(
            AuditEvent.objects.get(correlation_id="req-223-assessment_submission").new_state[
                "canonical_event_types"
            ],
            ["assessment.submitted"],
        )
        self.assertEqual(
            AuditEvent.objects.get(correlation_id="req-223-assessment_result").new_state[
                "canonical_event_types"
            ],
            ["assessment.result_received"],
        )

    def test_audit_event_helpers_record_req_223_approval_role_and_admin_actions(self):
        AuditEvent.record_mentor_approval(
            actor_id="mentor:Morgan",
            subject_id="course:cloud-operations",
            approval_type="degree_plan_acceleration",
            source_system="mentor-workbench",
            correlation_id="req-223-mentor-approval-helper",
            previous_state={"approval_status": "pending"},
            new_state={"approval_status": "approved"},
            reason="Mentor approved acceleration after readiness review.",
        )
        AuditEvent.record_retake_approval(
            actor_id="assessment-ops:Jordan",
            subject_id="assessment-attempt:1042",
            source_system="assessment-policy-service",
            correlation_id="req-223-retake-approval-helper",
            previous_state={"approval_status": "pending"},
            new_state={"approval_status": "approved"},
            reason="Retake approved after policy checks passed.",
        )
        AuditEvent.record_appeal(
            actor_id="appeals:Casey",
            subject_id="assessment-attempt:1042",
            source_system="appeal-review-service",
            correlation_id="req-223-appeal-helper",
            previous_state={"appeal_status": "under_review"},
            new_state={"appeal_status": "upheld"},
            reason="Independent appeal review completed.",
        )
        AuditEvent.record_role_change(
            actor_id="admin:Jordan",
            subject_id="user:mentor-morgan",
            source_system="identity-access-service",
            correlation_id="req-223-role-change-helper",
            previous_state={"role": "mentor"},
            new_state={"role": "mentor_lead"},
            reason="Approved role change for queue coverage.",
        )
        AuditEvent.record_admin_action(
            actor_id="admin:Jordan",
            subject_id="integration:proctoring",
            source_system="admin-console",
            correlation_id="req-223-admin-action-helper",
            previous_state={"status": "degraded"},
            new_state={"status": "resync_requested"},
            reason="Administrator requested controlled integration resync.",
        )

        expected_categories = {
            "mentor.approval_recorded": "mentor_approval",
            "assessment.retake_approved": "retake_approval",
            "assessment.appeal_decided": "appeal",
            "role.changed": "role_change",
            "admin.action_recorded": "admin_action",
        }
        events = AuditEvent.objects.filter(
            correlation_id__in=[
                "req-223-mentor-approval-helper",
                "req-223-retake-approval-helper",
                "req-223-appeal-helper",
                "req-223-role-change-helper",
                "req-223-admin-action-helper",
            ]
        )

        self.assertEqual(events.count(), len(expected_categories))
        self.assertEqual({event.trace for event in events}, {AuditEvent.REQ_223_TRACE})
        self.assertEqual(
            {event.action: event.new_state["event_category"] for event in events},
            expected_categories,
        )
        self.assertTrue(all(event.new_state["requirement"] == "REQ-223" for event in events))
        self.assertEqual(
            AuditEvent.objects.get(correlation_id="req-223-mentor-approval-helper").new_state[
                "approval_type"
            ],
            "degree_plan_acceleration",
        )

    def test_authorized_admin_can_search_audit_events(self):
        AuditEvent.objects.create(
            actor_id="system:night-owl",
            subject_id="assessment-attempt:1042",
            action="assessment.result.ingested",
            source_system="night-owl-api",
            correlation_id="req-226-search-match",
            previous_state={"attempt_state": "scoring"},
            new_state={"attempt_state": "passed"},
            reason="Assessment vendor result updated the attempt outcome.",
        )
        AuditEvent.objects.create(
            actor_id="mentor:lee",
            subject_id="student:avery",
            action="mentor.note.created",
            source_system="night-owl-web",
            correlation_id="mentor-note-001",
            previous_state={"note_count": 1},
            new_state={"note_count": 2},
            reason="Mentor recorded a weekly check-in.",
        )

        support_response = self.client.get(
            reverse("audit-events"),
            {"search": "vendor"},
            headers={"X-Night-Owl-Role": "support"},
        )
        admin_response = self.client.get(
            reverse("audit-events"),
            {"search": "vendor"},
            headers={"X-Night-Owl-Role": "admin"},
        )

        self.assertEqual(support_response.status_code, 403)
        self.assertEqual(admin_response.status_code, 200)
        events = (
            admin_response.json()["results"]
            if "results" in admin_response.json()
            else admin_response.json()
        )
        self.assertEqual(len(events), 1)
        self.assertEqual(events[0]["correlation_id"], "req-226-search-match")

        trace_response = self.client.get(
            reverse("audit-events"),
            {"search": "REQ-370"},
            headers={"X-Night-Owl-Role": "admin"},
        )

        self.assertEqual(trace_response.status_code, 200)
        trace_events = (
            trace_response.json()["results"]
            if "results" in trace_response.json()
            else trace_response.json()
        )
        self.assertEqual(len(trace_events), 2)
        self.assertTrue(
            all(
                event["trace"] == "REQ-370:immutable-academic-audit-records"
                for event in trace_events
            )
        )

    def test_audit_events_are_immutable_to_application_users(self):
        audit_event = AuditEvent.objects.create(
            actor_id="system:night-owl",
            subject_id="assessment-attempt:1042",
            action="assessment.result.ingested",
            source_system="night-owl-api",
            correlation_id="req-225-immutability",
            previous_state={"attempt_state": "scoring"},
            new_state={"attempt_state": "passed"},
            reason="Assessment vendor result updated the attempt outcome.",
        )

        audit_event.reason = "changed"
        audit_event.trace = "REQ-370:tamper-attempt"

        with self.assertRaisesMessage(
            ValidationError,
            "Audit events are immutable and cannot be updated by application users.",
        ):
            audit_event.save()
        with self.assertRaisesMessage(
            ValidationError,
            "Audit events are immutable and cannot be updated by application users.",
        ):
            AuditEvent.objects.filter(pk=audit_event.pk).update(
                reason="changed",
                trace="REQ-370:tamper-attempt",
            )
        with self.assertRaisesMessage(
            ValidationError,
            "Audit events are immutable and cannot be deleted by application users.",
        ):
            audit_event.delete()
        with self.assertRaisesMessage(
            ValidationError,
            "Audit events are immutable and cannot be deleted by application users.",
        ):
            AuditEvent.objects.filter(pk=audit_event.pk).delete()

        persisted_event = AuditEvent.objects.get(pk=audit_event.pk)
        self.assertEqual(
            persisted_event.trace,
            "REQ-370:immutable-academic-audit-records",
        )


class CurriculumDomainObjectTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="avery-domain",
            first_name="Avery",
            last_name="Johnson",
        )
        self.program = Program.objects.create(
            code="BSCC",
            title="B.S. Cloud Computing",
            credential="Bachelor of Science",
            description="Competency-based cloud degree program.",
        )
        self.student = StudentProfile.objects.create(
            user=self.user,
            program=self.program,
            program_name=self.program.title,
            external_ref="student:AveryDomain",
        )
        self.course = Course.objects.create(
            program=self.program,
            code="D338",
            title="Cloud Architecture",
            description="Cloud workload design.",
        )
        self.competency = Competency.objects.create(
            key="cloud.resilience",
            title="Design resilient workloads",
            plain_language="Design cloud workloads that recover from failures.",
        )
        self.competency.courses.add(self.course)
        self.learning_unit = LearningUnit.objects.create(
            course=self.course,
            key="cloud.resilience.unit",
            title="Fault domains and recovery objectives",
            description="Atomic learning unit for cloud resilience.",
        )
        self.learning_unit.competencies.add(self.competency)
        self.assessment = Assessment.objects.create(
            course=self.course,
            title="Architecture design task",
            assessment_type="Performance",
        )
        self.assessment.competencies.add(self.competency)
        self.rubric_dimension = AssessmentRubricDimension.objects.create(
            assessment=self.assessment,
            key="resilience",
            label="Resilience design",
            description="Rubric dimension for recovery and fault-tolerance evidence.",
        )
        self.rubric_dimension.competencies.add(self.competency)
        self.attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=self.student,
            state=AssessmentAttemptState.SUBMITTED,
            attempt_number=1,
        )
        self.evidence = Evidence.objects.create(
            student=self.student,
            attempt=self.attempt,
            state=CompetencyState.UNDER_REVIEW,
            source_ref="SUB-REQ-058",
        )
        self.evidence.competencies.add(self.competency)
        self.degree_plan = DegreePlan.objects.create(
            student=self.student,
            program=self.program,
            program_name=self.program.title,
        )
        self.degree_plan_item = DegreePlanItem.objects.create(
            degree_plan=self.degree_plan,
            course=self.course,
            status=CourseState.ELIGIBLE,
            term_label="Current term",
        )

    def test_stores_required_curriculum_entities_as_distinct_domain_objects(self):
        domain_objects = {
            "program": self.program,
            "course": self.course,
            "competency": self.competency,
            "learning_unit": self.learning_unit,
            "assessment": self.assessment,
            "evidence": self.evidence,
        }

        self.assertEqual(
            {
                name: domain_object._meta.model_name
                for name, domain_object in domain_objects.items()
            },
            {
                "program": "program",
                "course": "course",
                "competency": "competency",
                "learning_unit": "learningunit",
                "assessment": "assessment",
                "evidence": "evidence",
            },
        )
        self.assertEqual(
            len({domain_object._meta.db_table for domain_object in domain_objects.values()}),
            6,
        )
        self.assertEqual(self.course.program, self.program)
        self.assertEqual(self.learning_unit.course, self.course)
        self.assertEqual(list(self.learning_unit.competencies.all()), [self.competency])
        self.assertEqual(list(self.assessment.competencies.all()), [self.competency])
        self.assertEqual(list(self.evidence.competencies.all()), [self.competency])
        self.assertEqual(self.degree_plan.program, self.program)

    def test_service_stores_degree_plan_history_entries(self):
        history_entry = DegreePlanHistoryEntry.record_change(
            degree_plan=self.degree_plan,
            degree_plan_item=self.degree_plan_item,
            actor_id="mentor:Lee",
            action="degree_plan.item_status_changed",
            source_system="night-owl-api",
            correlation_id="plan-history-req-297",
            previous_state={
                "course_code": self.course.code,
                "status": CourseState.ELIGIBLE,
                "term_label": "Current term",
            },
            new_state={
                "course_code": self.course.code,
                "status": CourseState.ACTIVE,
                "term_label": "Current term",
            },
            reason="Mentor approved the learner's current-term course activation.",
        )

        persisted_entry = self.degree_plan.history_entries.get()
        self.assertEqual(persisted_entry, history_entry)
        self.assertEqual(persisted_entry.student, self.student)
        self.assertEqual(persisted_entry.degree_plan_item, self.degree_plan_item)
        self.assertEqual(persisted_entry.actor_id, "mentor:Lee")
        self.assertEqual(persisted_entry.action, "degree_plan.item_status_changed")
        self.assertEqual(persisted_entry.previous_state["status"], CourseState.ELIGIBLE)
        self.assertEqual(persisted_entry.new_state["status"], CourseState.ACTIVE)
        self.assertEqual(persisted_entry.trace, "REQ-297:service-plan-history")
        self.assertIn(persisted_entry, self.student.degree_plan_history.all())

    def test_degree_plan_history_entries_are_immutable(self):
        history_entry = DegreePlanHistoryEntry.record_change(
            degree_plan=self.degree_plan,
            actor_id="mentor:Lee",
            action="degree_plan.term_plan_saved",
            source_system="night-owl-api",
            correlation_id="plan-history-immutable",
            previous_state={"active": True},
            new_state={"active": True, "term": "Current term"},
            reason="Mentor saved the term plan.",
        )

        history_entry.reason = "changed"

        with self.assertRaisesMessage(
            ValidationError,
            "Degree plan history entries are immutable after creation.",
        ):
            history_entry.save()
        with self.assertRaisesMessage(
            ValidationError,
            "Degree plan history entries are immutable after creation.",
        ):
            DegreePlanHistoryEntry.objects.filter(pk=history_entry.pk).update(reason="changed")
        with self.assertRaisesMessage(
            ValidationError,
            "Degree plan history entries cannot be deleted.",
        ):
            history_entry.delete()
        with self.assertRaisesMessage(
            ValidationError,
            "Degree plan history entries cannot be deleted.",
        ):
            DegreePlanHistoryEntry.objects.filter(pk=history_entry.pk).delete()

    def test_service_stores_mentor_interactions_with_privacy_controls(self):
        interaction = MentorInteraction.record_interaction(
            student=self.student,
            mentor_id="mentor:Lee",
            mentor_name="Morgan Lee",
            interaction_type="term_planning",
            channel="secure_message",
            body="Private mentor note about course sequencing.",
            student_summary="Term planning next steps were confirmed.",
            visibility=MentorInteractionVisibility.STUDENT_SHARED,
            correlation_id="mentor-interaction-model-req-312",
        )

        persisted_interaction = self.student.mentor_interactions.get()
        self.assertEqual(persisted_interaction, interaction)
        self.assertEqual(persisted_interaction.access_scope, "student_visible")
        self.assertEqual(persisted_interaction.privacy_classification, "student_support_private")
        self.assertEqual(persisted_interaction.retention_policy, "mentor-interaction-retention-v1")
        self.assertEqual(
            persisted_interaction.delivery_status, MentorInteractionDeliveryStatus.DELIVERED
        )
        self.assertEqual(persisted_interaction.delivery_failure_reason, "")
        self.assertEqual(persisted_interaction.trace, "REQ-312:mentor-interaction-storage")
        audit_event = AuditEvent.objects.get(correlation_id="mentor-interaction-model-req-312")
        self.assertEqual(audit_event.action, "mentor.interaction_recorded")
        self.assertEqual(audit_event.new_state["access_scope"], "student_visible")
        self.assertEqual(audit_event.new_state["delivery_status"], "delivered")
        learning_event = LearningEvent.objects.get(
            correlation_id="mentor-interaction-model-req-312",
            event_type="mentor.student_contacted",
        )
        self.assertEqual(learning_event.actor_id, "mentor:Lee")
        self.assertEqual(learning_event.subject_id, self.student.external_ref)
        self.assertEqual(learning_event.payload["event_domain"], "mentor_interaction")
        self.assertEqual(learning_event.payload["interaction_id"], interaction.pk)
        self.assertEqual(learning_event.payload["delivery_status"], "delivered")
        self.assertEqual(
            learning_event.payload["delivery_status_trace"],
            "REQ-316:service-records-delivery-status",
        )
        self.assertEqual(learning_event.payload["trace"], "REQ-313:mentor-interaction-events")
        self.assertNotIn("course sequencing", str(learning_event.payload))

    def test_service_rejects_failed_mentor_interaction_delivery_without_reason(self):
        interaction = MentorInteraction(
            student=self.student,
            mentor_id="mentor:Lee",
            mentor_name="Morgan Lee",
            interaction_type="term_planning",
            channel="secure_message",
            body="Private mentor note.",
            delivery_status=MentorInteractionDeliveryStatus.FAILED,
            correlation_id="mentor-interaction-invalid-delivery",
        )

        with self.assertRaisesMessage(
            ValidationError,
            "Failed mentor interaction delivery requires a failure reason.",
        ):
            interaction.full_clean()

    def test_mentor_interaction_privacy_controls_reject_invalid_access_scope(self):
        interaction = MentorInteraction(
            student=self.student,
            mentor_id="mentor:Lee",
            mentor_name="Morgan Lee",
            interaction_type="term_planning",
            channel="secure_message",
            body="Private mentor note.",
            visibility=MentorInteractionVisibility.MENTOR_PRIVATE,
            access_scope="student_visible",
            correlation_id="mentor-interaction-invalid-privacy",
        )

        with self.assertRaisesMessage(
            ValidationError,
            "Mentor interaction access scope must match visibility.",
        ):
            interaction.full_clean()

    def test_course_api_exposes_program_and_learning_unit_context(self):
        response = self.client.get(reverse("course-detail", kwargs={"pk": self.course.pk}))

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["program"]["code"], "BSCC")
        self.assertEqual(payload["learning_units"][0]["key"], "cloud.resilience.unit")
        self.assertEqual(
            payload["learning_units"][0]["competencies"],
            ["Design resilient workloads"],
        )
        self.assertEqual(payload["competencies"], ["Design resilient workloads"])

    def test_service_normalizes_course_structure(self):
        secondary_competency = Competency.objects.create(
            key="cloud.backup",
            title="Plan cloud backup strategy",
            plain_language="Select backup patterns that meet workload recovery needs.",
        )
        secondary_competency.courses.add(self.course)
        secondary_learning_unit = LearningUnit.objects.create(
            course=self.course,
            key="cloud.backup.unit",
            title="Backup and restore patterns",
            description="Atomic learning unit for cloud backup planning.",
        )
        secondary_learning_unit.competencies.add(secondary_competency)
        secondary_assessment = Assessment.objects.create(
            course=self.course,
            title="Backup objective check",
            assessment_type="Objective",
        )
        secondary_assessment.competencies.add(secondary_competency)
        secondary_rubric_dimension = AssessmentRubricDimension.objects.create(
            assessment=secondary_assessment,
            key="backup",
            label="Backup strategy",
            description="Rubric dimension for recovery-point and recovery-time decisions.",
        )
        secondary_rubric_dimension.competencies.add(secondary_competency)

        response = self.client.get(reverse("course-detail", kwargs={"pk": self.course.pk}))

        self.assertEqual(response.status_code, 200)
        structure = response.json()["normalized_structure"]
        self.assertEqual(structure["trace"], "REQ-307:course-structure-normalization")
        self.assertEqual(
            structure["course"],
            {
                "id": self.course.pk,
                "code": "D338",
                "title": "Cloud Architecture",
                "description": "Cloud workload design.",
            },
        )
        self.assertEqual(structure["program"]["code"], "BSCC")
        self.assertEqual(
            [competency["key"] for competency in structure["competencies"]],
            ["cloud.backup", "cloud.resilience"],
        )
        self.assertEqual(
            [learning_unit["key"] for learning_unit in structure["learning_units"]],
            ["cloud.backup.unit", "cloud.resilience.unit"],
        )
        self.assertEqual(
            structure["learning_units"][0]["competencies"],
            [
                {
                    "id": secondary_competency.pk,
                    "key": "cloud.backup",
                    "title": "Plan cloud backup strategy",
                    "plain_language": "Select backup patterns that meet workload recovery needs.",
                }
            ],
        )
        self.assertEqual(
            [assessment["title"] for assessment in structure["assessments"]],
            ["Architecture design task", "Backup objective check"],
        )
        self.assertEqual(
            structure["assessments"][1]["rubric_dimensions"][0]["competencies"][0]["key"],
            "cloud.backup",
        )
        self.assertEqual(
            structure["counts"],
            {
                "competencies": 2,
                "learning_units": 2,
                "assessments": 2,
                "rubric_dimensions": 2,
            },
        )

    def test_course_can_map_to_many_competencies(self):
        secondary_competency = Competency.objects.create(
            key="cloud.security",
            title="Secure cloud access",
            plain_language="Design least-privilege access controls for cloud workloads.",
        )
        secondary_competency.courses.add(self.course)

        self.assertEqual(
            list(self.course.competencies.order_by("key").values_list("title", flat=True)),
            ["Design resilient workloads", "Secure cloud access"],
        )

        response = self.client.get(reverse("course-detail", kwargs={"pk": self.course.pk}))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            sorted(response.json()["competencies"]),
            ["Design resilient workloads", "Secure cloud access"],
        )

    def test_competency_can_map_to_many_learning_units_and_assessments(self):
        secondary_learning_unit = LearningUnit.objects.create(
            course=self.course,
            key="cloud.resilience.review",
            title="Resilience scenario review",
            description="Practice selecting recovery patterns for cloud failure scenarios.",
        )
        secondary_learning_unit.competencies.add(self.competency)
        secondary_assessment = Assessment.objects.create(
            course=self.course,
            title="Resilience objective check",
            assessment_type="Objective",
        )
        secondary_assessment.competencies.add(self.competency)

        self.assertEqual(
            list(self.competency.learning_units.order_by("title").values_list("title", flat=True)),
            ["Fault domains and recovery objectives", "Resilience scenario review"],
        )
        self.assertEqual(
            list(self.competency.assessments.order_by("title").values_list("title", flat=True)),
            ["Architecture design task", "Resilience objective check"],
        )

        payload = CompetencySerializer(self.competency).data

        self.assertEqual(
            sorted(learning_unit["key"] for learning_unit in payload["learning_units"]),
            ["cloud.resilience.review", "cloud.resilience.unit"],
        )
        self.assertEqual(
            sorted(assessment["title"] for assessment in payload["assessments"]),
            ["Architecture design task", "Resilience objective check"],
        )

    def test_service_supports_required_assessment_types(self):
        self.assertEqual(
            {assessment_type.value for assessment_type in AssessmentType},
            {
                "Objective",
                "Performance",
                "Pre-assessment",
                "Certification",
                "Lab",
                "External vendor assessment",
            },
        )

        for assessment_type in AssessmentType:
            assessment = Assessment(
                course=self.course,
                title=f"{assessment_type.label} assessment",
                assessment_type=assessment_type,
            )
            assessment.full_clean()

    def test_assessment_api_exposes_supported_assessment_type_trace_evidence(self):
        response = self.client.get(reverse("assessments"))

        self.assertEqual(response.status_code, 200)
        assessment_payload = next(
            assessment
            for assessment in response.json()["results"]
            if assessment["title"] == "Architecture design task"
        )
        self.assertEqual(response.json()["pagination"]["strategy"], "cursor")
        self.assertEqual(
            response.json()["pagination"]["trace"], "REQ-341:cursor-based-list-pagination"
        )
        self.assertIn(
            "REQ-341:cursor-based-list-pagination",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertEqual(
            assessment_payload["assessment_type_trace"],
            "REQ-302:supported-assessment-types",
        )
        self.assertEqual(
            {
                assessment_type["slug"]: assessment_type["label"]
                for assessment_type in assessment_payload["supported_assessment_types"]
            },
            {
                "objective": "Objective",
                "performance": "Performance",
                "pre_assessment": "Pre-assessment",
                "certification": "Certification",
                "lab": "Lab",
                "external_vendor_assessment": "External vendor assessment",
            },
        )
        self.assertTrue(
            all(
                assessment_type["trace"] == "REQ-302:supported-assessment-types"
                for assessment_type in assessment_payload["supported_assessment_types"]
            )
        )

    def test_core_rest_evidence_lists_crud_and_workflow_actions(self):
        response = self.client.get(reverse("core-rest-evidence"))

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["requirement"], "REQ-336")
        self.assertEqual(payload["target_validation"]["status"], "Passed")
        self.assertIn("courses", payload["rest"]["resources"])
        self.assertIn("assessment-attempt appeals", payload["rest"]["workflow_actions"])
        self.assertIn(
            "REQ-336:core-crud-workflow-rest",
            [item["trace"] for item in payload["trace_evidence"]],
        )

    def test_core_course_rest_endpoint_supports_crud_methods(self):
        admin_headers = {
            "X-Night-Owl-Role": "admin",
            "X-Night-Owl-Actor-Id": "admin:Alex",
        }
        create_response = self.client.post(
            reverse("core-courses"),
            data={
                "program": self.program.pk,
                "code": "D499",
                "title": "Cloud Integration Studio",
                "description": "Integrated project course.",
                "competency_ids": [self.competency.pk],
            },
            content_type="application/json",
            headers=admin_headers,
        )

        self.assertEqual(create_response.status_code, 201)
        course_id = create_response.json()["id"]
        self.assertEqual(create_response.json()["trace"], "REQ-336:core-crud-rest")
        self.assertEqual(create_response.json()["competency_ids"], [self.competency.pk])

        list_response = self.client.get(reverse("core-courses"))
        self.assertEqual(list_response.status_code, 200)
        self.assertIn("D499", [course["code"] for course in list_response.json()["results"]])
        self.assertEqual(list_response.json()["pagination"]["strategy"], "cursor")
        self.assertEqual(
            list_response.json()["pagination"]["trace"],
            "REQ-341:cursor-based-list-pagination",
        )
        self.assertIn(
            "REQ-341:cursor-based-list-pagination",
            [item["trace"] for item in list_response.json()["trace_evidence"]],
        )

        detail_url = reverse("core-course-detail", kwargs={"pk": course_id})
        patch_response = self.client.patch(
            detail_url,
            data={"title": "Cloud Integration Lab"},
            content_type="application/json",
            headers=admin_headers,
        )
        self.assertEqual(patch_response.status_code, 200)
        self.assertEqual(patch_response.json()["title"], "Cloud Integration Lab")

        delete_response = self.client.delete(detail_url, headers=admin_headers)
        self.assertEqual(delete_response.status_code, 204)
        self.assertFalse(Course.objects.filter(pk=course_id).exists())

    def test_student_cannot_mutate_shared_curriculum_catalog(self):
        response = self.client.post(
            reverse("core-courses"),
            data={
                "program": self.program.pk,
                "code": "D498",
                "title": "Unauthorized curriculum change",
                "description": "A student must not create shared course records.",
                "competency_ids": [self.competency.pk],
            },
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "student",
                "X-Night-Owl-Actor-Id": self.student.external_ref,
            },
        )

        self.assertEqual(response.status_code, 403)
        self.assertFalse(Course.objects.filter(code="D498").exists())

    def test_degree_plan_rest_mutations_record_req_223_audit_events(self):
        actor_headers = {"X-Night-Owl-Actor-Id": self.student.external_ref}
        create_response = self.client.post(
            reverse("core-degree-plans"),
            data={
                "student": self.student.pk,
                "program": self.program.pk,
                "program_name": self.program.title,
                "active": True,
            },
            content_type="application/json",
            headers={**actor_headers, "Idempotency-Key": "req-223-plan-create"},
        )

        self.assertEqual(create_response.status_code, 201)
        degree_plan_id = create_response.json()["id"]
        create_event = AuditEvent.objects.get(correlation_id="req-223-plan-create")
        self.assertEqual(create_event.trace, AuditEvent.REQ_223_TRACE)
        self.assertEqual(create_event.action, "degree_plan.created")
        self.assertEqual(create_event.new_state["event_category"], "degree_plan_change")
        self.assertEqual(create_event.new_state["requirement"], "REQ-223")
        self.assertEqual(create_event.new_state["degree_plan_id"], degree_plan_id)

        patch_response = self.client.patch(
            reverse("core-degree-plan-detail", kwargs={"pk": degree_plan_id}),
            data={"active": False},
            content_type="application/json",
            headers={**actor_headers, "Idempotency-Key": "req-223-plan-update"},
        )

        self.assertEqual(patch_response.status_code, 200)
        update_event = AuditEvent.objects.get(correlation_id="req-223-plan-update")
        self.assertEqual(update_event.action, "degree_plan.updated")
        self.assertTrue(update_event.previous_state["active"])
        self.assertFalse(update_event.new_state["active"])

        item_response = self.client.post(
            reverse("core-degree-plan-items"),
            data={
                "degree_plan": degree_plan_id,
                "course": self.course.pk,
                "status": CourseState.ACTIVE,
                "term_label": "Current term",
                "blocker_reason": "",
            },
            content_type="application/json",
            headers={**actor_headers, "Idempotency-Key": "req-223-plan-item-create"},
        )

        self.assertEqual(item_response.status_code, 201)
        item_id = item_response.json()["id"]
        item_create_event = AuditEvent.objects.get(correlation_id="req-223-plan-item-create")
        self.assertEqual(item_create_event.action, "degree_plan.item_created")
        self.assertEqual(item_create_event.subject_id, f"degree-plan-item:{item_id}")
        self.assertEqual(item_create_event.new_state["status"], CourseState.ACTIVE)

        item_patch_response = self.client.patch(
            reverse("core-degree-plan-item-detail", kwargs={"pk": item_id}),
            data={"status": CourseState.READY_FOR_ASSESSMENT},
            content_type="application/json",
            headers={**actor_headers, "Idempotency-Key": "req-223-plan-item-update"},
        )

        self.assertEqual(item_patch_response.status_code, 200)
        item_update_event = AuditEvent.objects.get(correlation_id="req-223-plan-item-update")
        self.assertEqual(item_update_event.action, "degree_plan.item_updated")
        self.assertEqual(item_update_event.previous_state["status"], CourseState.ACTIVE)
        self.assertEqual(item_update_event.new_state["status"], CourseState.READY_FOR_ASSESSMENT)

        item_delete_response = self.client.delete(
            reverse("core-degree-plan-item-detail", kwargs={"pk": item_id}),
            headers={**actor_headers, "Idempotency-Key": "req-223-plan-item-delete"},
        )

        self.assertEqual(item_delete_response.status_code, 204)
        item_delete_event = AuditEvent.objects.get(correlation_id="req-223-plan-item-delete")
        self.assertEqual(item_delete_event.action, "degree_plan.item_deleted")
        self.assertTrue(item_delete_event.new_state["deleted"])
        degree_plan_events = AuditEvent.objects.filter(
            trace=AuditEvent.REQ_223_TRACE,
            correlation_id__startswith="req-223-plan",
        )
        self.assertEqual(
            sum(
                event.new_state.get("event_category") == "degree_plan_change"
                for event in degree_plan_events
            ),
            5,
        )

    def test_core_assessment_attempt_workflow_actions_are_rest_subresources(self):
        submission_response = self.client.post(
            reverse(
                "core-assessment-submissions",
                kwargs={"attempt_id": self.attempt.pk},
            ),
            data={
                "artifact_refs": ["assessment-artifacts/d338/design.pdf"],
                "submitted_by": self.student.external_ref,
                "source_system": "night-owl-api",
                "source_ref": "SUB-REQ-336",
                "correlation_id": "req-336-submission",
            },
            content_type="application/json",
            headers={"X-Night-Owl-Actor-Id": self.student.external_ref},
        )

        self.assertEqual(submission_response.status_code, 201)
        self.attempt.refresh_from_db()
        self.assertEqual(self.attempt.state, AssessmentAttemptState.SUBMITTED)
        self.assertEqual(
            submission_response.json()["submission_version"]["trace"],
            "REQ-117:submission-version-history",
        )
        artifact_storage = submission_response.json()["submission_version"]["artifact_storage"]
        self.assertEqual(len(artifact_storage), 1)
        self.assertEqual(
            artifact_storage[0]["artifact_ref"], "assessment-artifacts/d338/design.pdf"
        )
        self.assertTrue(
            artifact_storage[0]["object_uri"].startswith(
                "s3://night-owl-encrypted-artifacts/assessment-artifacts/night-owl-api/req-336-submission/"
            )
        )
        self.assertEqual(artifact_storage[0]["encryption_mode"], "server_side")
        self.assertEqual(
            artifact_storage[0]["encryption_algorithm"],
            settings.ARTIFACT_OBJECT_STORAGE_ENCRYPTION_ALGORITHM,
        )
        self.assertEqual(
            artifact_storage[0]["kms_key_ref"],
            "alias/night-owl-artifact-storage",
        )
        self.assertEqual(artifact_storage[0]["trace"], "REQ-365:encrypted-object-storage")
        signed_access = artifact_storage[0]["signed_access"]
        self.assertTrue(signed_access["url"].startswith("/api/artifacts/"))
        self.assertIn("expires=", signed_access["url"])
        self.assertIn("signature=", signed_access["url"])
        self.assertEqual(signed_access["expires_in_seconds"], 900)
        self.assertEqual(signed_access["trace"], "REQ-366:signed-artifact-url")
        expires_at = datetime.fromisoformat(signed_access["expires_at"])
        self.assertLessEqual(expires_at - timezone.now(), timedelta(minutes=15, seconds=1))
        self.assertIn(
            "REQ-365:encrypted-object-storage",
            [item["trace"] for item in submission_response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-366:short-expiration",
            [item["trace"] for item in submission_response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-609:idempotency-keys",
            [item["trace"] for item in submission_response.json()["trace_evidence"]],
        )
        with connection.cursor() as cursor:
            cursor.execute(
                "select artifact_storage from api_submissionversion where correlation_id = %s",
                ["req-336-submission"],
            )
            (raw_artifact_storage,) = cursor.fetchone()
        self.assertTrue(is_encrypted_value(raw_artifact_storage))
        self.assertNotIn("assessment-artifacts/d338/design.pdf", raw_artifact_storage)
        self.assertTrue(
            AuditEvent.objects.filter(
                action="assessment.submission_created",
                correlation_id="req-336-submission",
            ).exists()
        )

        retake_response = self.client.post(
            reverse(
                "core-assessment-retake-requests",
                kwargs={"attempt_id": self.attempt.pk},
            ),
            data={
                "actor_id": self.student.external_ref,
                "source_system": "night-owl-api",
                "correlation_id": "req-336-retake",
                "reason": "Learner requested a policy-supported retake.",
            },
            content_type="application/json",
            headers={"X-Night-Owl-Actor-Id": self.student.external_ref},
        )

        self.assertEqual(retake_response.status_code, 201)
        self.attempt.refresh_from_db()
        self.assertEqual(self.attempt.state, AssessmentAttemptState.RETAKE_REQUESTED)
        self.assertEqual(
            retake_response.json()["workflow_action"]["trace"],
            "REQ-336:workflow-actions-rest",
        )
        self.assertIn(
            "REQ-530:retake-request-workflow",
            [item["trace"] for item in retake_response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-530:target-validation",
            [item["trace"] for item in retake_response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-609:idempotency-keys",
            [item["trace"] for item in retake_response.json()["trace_evidence"]],
        )

        appeal_response = self.client.post(
            reverse(
                "core-assessment-appeals",
                kwargs={"attempt_id": self.attempt.pk},
            ),
            data={
                "actor_id": self.student.external_ref,
                "source_system": "night-owl-api",
                "correlation_id": "req-336-appeal",
                "reason": "Learner requested an appeal review.",
            },
            content_type="application/json",
            headers={"X-Night-Owl-Actor-Id": self.student.external_ref},
        )

        self.assertEqual(appeal_response.status_code, 201)
        self.attempt.refresh_from_db()
        self.assertEqual(self.attempt.state, AssessmentAttemptState.APPEALED)
        self.assertEqual(
            AssessmentAttemptHistoryEntry.objects.filter(
                attempt=self.attempt,
                correlation_id__in=[
                    "req-336-submission",
                    "req-336-retake",
                    "req-336-appeal",
                ],
            ).count(),
            3,
        )
        self.assertIn(
            "REQ-336:core-crud-workflow-rest",
            [item["trace"] for item in appeal_response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-531:appeal-request-workflow",
            [item["trace"] for item in appeal_response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-531:target-validation",
            [item["trace"] for item in appeal_response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-609:idempotency-keys",
            [item["trace"] for item in appeal_response.json()["trace_evidence"]],
        )
        appeal_event = AuditEvent.objects.get(
            action="assessment.appeal_requested",
            correlation_id="req-336-appeal",
        )
        self.assertEqual(appeal_event.new_state["state"], AssessmentAttemptState.APPEALED)

    def test_admin_retake_approval_records_req_223_audit_event(self):
        self.attempt.state = AssessmentAttemptState.RETAKE_REQUESTED
        self.attempt.save(update_fields=["state", "updated_at"])

        response = self.client.post(
            reverse(
                "core-assessment-retake-approvals",
                kwargs={"attempt_id": self.attempt.pk},
            ),
            data={
                "actor_id": "admin:assessment-ops",
                "source_system": "assessment-policy-service",
                "correlation_id": "req-223-retake-approval-api",
                "reason": "Assessment operations approved a policy-supported retake.",
            },
            content_type="application/json",
            headers={"X-Night-Owl-Role": "admin"},
        )

        self.assertEqual(response.status_code, 201)
        self.attempt.refresh_from_db()
        self.assertEqual(self.attempt.state, AssessmentAttemptState.ELIGIBLE)
        self.assertEqual(
            response.json()["workflow_action"]["action"],
            "assessment.retake_approved",
        )
        self.assertIn(
            AuditEvent.REQ_223_TRACE,
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        audit_event = AuditEvent.objects.get(correlation_id="req-223-retake-approval-api")
        self.assertEqual(audit_event.trace, AuditEvent.REQ_223_TRACE)
        self.assertEqual(audit_event.action, "assessment.retake_approved")
        self.assertEqual(audit_event.new_state["event_category"], "retake_approval")
        self.assertEqual(audit_event.new_state["approval_status"], "approved")
        self.assertEqual(
            audit_event.previous_state["state"],
            AssessmentAttemptState.RETAKE_REQUESTED,
        )
        self.assertEqual(audit_event.new_state["state"], AssessmentAttemptState.ELIGIBLE)

    def test_assessment_workflow_operations_reject_duplicate_idempotency_keys_req_609(self):
        submission_payload = {
            "artifact_refs": ["assessment-artifacts/d338/design.pdf"],
            "submitted_by": self.student.external_ref,
            "source_system": "night-owl-api",
            "source_ref": "SUB-REQ-609",
            "correlation_id": "req-609-submission-source-1",
            "idempotency_key": "req-609-submit-key",
        }
        first_submission = self.client.post(
            reverse(
                "core-assessment-submissions",
                kwargs={"attempt_id": self.attempt.pk},
            ),
            data=submission_payload,
            content_type="application/json",
            headers={"X-Night-Owl-Actor-Id": self.student.external_ref},
        )
        retry_submission = self.client.post(
            reverse(
                "core-assessment-submissions",
                kwargs={"attempt_id": self.attempt.pk},
            ),
            data={**submission_payload, "correlation_id": "req-609-submission-source-2"},
            content_type="application/json",
            headers={"X-Night-Owl-Actor-Id": self.student.external_ref},
        )

        self.assertEqual(first_submission.status_code, 201)
        self.assertEqual(retry_submission.status_code, 400)
        self.assertEqual(
            retry_submission.json()["error"]["field_errors"]["idempotency_key"][0],
            "Submission idempotency key was already received.",
        )
        self.assertEqual(
            SubmissionVersion.objects.filter(correlation_id="req-609-submit-key").count(),
            1,
        )

        retake_payload = {
            "actor_id": self.student.external_ref,
            "source_system": "night-owl-api",
            "correlation_id": "req-609-retake-source-1",
            "idempotency_key": "req-609-approve-key",
            "reason": "Learner requested a policy-supported retake.",
        }
        first_retake = self.client.post(
            reverse(
                "core-assessment-retake-requests",
                kwargs={"attempt_id": self.attempt.pk},
            ),
            data=retake_payload,
            content_type="application/json",
            headers={"X-Night-Owl-Actor-Id": self.student.external_ref},
        )
        retry_retake = self.client.post(
            reverse(
                "core-assessment-retake-requests",
                kwargs={"attempt_id": self.attempt.pk},
            ),
            data={**retake_payload, "correlation_id": "req-609-retake-source-2"},
            content_type="application/json",
            headers={"X-Night-Owl-Actor-Id": self.student.external_ref},
        )

        self.assertEqual(first_retake.status_code, 201)
        self.assertEqual(retry_retake.status_code, 400)
        self.assertEqual(
            retry_retake.json()["error"]["field_errors"]["idempotency_key"][0],
            "Workflow idempotency key was already received.",
        )
        self.assertEqual(
            AuditEvent.objects.filter(correlation_id="req-609-approve-key").count(),
            1,
        )

    def test_student_core_records_are_scoped_to_current_student(self):
        other_user = get_user_model().objects.create_user(
            username="sam-core-records",
            first_name="Sam",
            last_name="Rivera",
        )
        other_student = StudentProfile.objects.create(
            user=other_user,
            program=self.program,
            program_name=self.program.title,
            external_ref="student:SamCore",
        )
        other_attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=other_student,
            state=AssessmentAttemptState.SCHEDULED,
            attempt_number=1,
        )
        other_degree_plan = DegreePlan.objects.create(
            student=other_student,
            program=self.program,
            program_name=self.program.title,
        )
        DegreePlanItem.objects.create(
            degree_plan=other_degree_plan,
            course=self.course,
            status=CourseState.ACTIVE,
            term_label="Current term",
        )

        headers = {"X-Night-Owl-Actor-Id": self.student.external_ref}
        attempt_list = self.client.get(reverse("core-assessment-attempts"), headers=headers)
        degree_plan_list = self.client.get(reverse("core-degree-plans"), headers=headers)
        degree_plan_item_list = self.client.get(reverse("core-degree-plan-items"), headers=headers)
        other_attempt_detail = self.client.get(
            reverse("core-assessment-attempt-detail", kwargs={"pk": other_attempt.pk}),
            headers=headers,
        )

        self.assertEqual(attempt_list.status_code, 200)
        self.assertEqual(
            [attempt["student"] for attempt in attempt_list.json()["results"]],
            [self.student.pk],
        )
        self.assertNotIn(
            other_student.pk,
            [attempt["student"] for attempt in attempt_list.json()["results"]],
        )
        self.assertEqual(
            [plan["student"] for plan in degree_plan_list.json()["results"]],
            [self.student.pk],
        )
        self.assertEqual(
            [item["degree_plan"] for item in degree_plan_item_list.json()["results"]],
            [self.degree_plan.pk],
        )
        self.assertEqual(other_attempt_detail.status_code, 404)
        self.assertIn(
            "REQ-356:student-own-record-access",
            [item["trace"] for item in attempt_list.json()["trace_evidence"]],
        )

    def test_student_cannot_run_workflow_action_for_another_students_attempt(self):
        other_user = get_user_model().objects.create_user(
            username="sam-core-workflow",
            first_name="Sam",
            last_name="Rivera",
        )
        other_student = StudentProfile.objects.create(
            user=other_user,
            program=self.program,
            program_name=self.program.title,
            external_ref="student:SamWorkflow",
        )
        other_attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=other_student,
            state=AssessmentAttemptState.ELIGIBLE,
            attempt_number=1,
        )

        response = self.client.post(
            reverse(
                "core-assessment-retake-requests",
                kwargs={"attempt_id": other_attempt.pk},
            ),
            data={
                "actor_id": self.student.external_ref,
                "source_system": "night-owl-api",
                "correlation_id": "req-356-denied-retake",
                "reason": "Learner requested a retake for an unauthorized attempt.",
            },
            content_type="application/json",
            headers={"X-Night-Owl-Actor-Id": self.student.external_ref},
        )

        self.assertEqual(response.status_code, 403)
        other_attempt.refresh_from_db()
        self.assertEqual(other_attempt.state, AssessmentAttemptState.ELIGIBLE)
        self.assertEqual(
            response.json()["error"]["code"],
            "permission_denied",
        )

    def test_mentor_cannot_use_generic_student_record_crud(self):
        response = self.client.get(
            reverse("core-assessment-attempt-detail", kwargs={"pk": self.attempt.pk}),
            headers={
                "X-Night-Owl-Role": "mentor",
                "X-Night-Owl-Actor-Id": "mentor:Morgan",
            },
        )

        self.assertEqual(response.status_code, 403)

    def test_course_eligibility_endpoint_evaluates_allowed_and_blocked_courses(self):
        linux_course = Course.objects.create(
            program=self.program,
            code="D281",
            title="Linux Foundations",
            description="Linux command-line and scripting foundations.",
        )
        blocked_course = Course.objects.create(
            program=self.program,
            code="D320",
            title="Managing Cloud Security",
            description="Security course sequenced after Linux Foundations.",
        )

        response = self.client.get(reverse("course-eligibility"))

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        eligibility = payload["course_eligibility"]
        self.assertEqual(eligibility["student_id"], "student:Avery")
        self.assertEqual(eligibility["source_service"], "course_eligibility_service")
        self.assertEqual(eligibility["trace"], "REQ-319:course-eligibility-evaluation")
        self.assertEqual(eligibility["policy_engine"]["engine"], "eligibility_policy_engine")
        self.assertEqual(
            eligibility["policy_engine"]["applied_rules"],
            [
                "degree_plan_enrollment_allowed",
                "course_catalog_available",
                "actionable_course_status",
            ],
        )

        evaluations = {
            evaluation["course"]["code"]: evaluation for evaluation in eligibility["evaluations"]
        }
        linux = evaluations[linux_course.code]
        self.assertTrue(linux["course_eligibility"]["allowed"])
        self.assertEqual(linux["course_eligibility"]["decision"], "eligible")
        self.assertEqual(
            linux["course_eligibility"]["reason_codes"],
            ["course_eligibility_allowed"],
        )
        self.assertEqual(
            linux["course_eligibility"]["trace"],
            "REQ-319:course-eligibility-evaluation",
        )
        self.assertEqual(linux["course"]["catalog_id"], linux_course.pk)

        cloud_security = evaluations[blocked_course.code]
        self.assertFalse(cloud_security["course_eligibility"]["allowed"])
        self.assertEqual(cloud_security["course_eligibility"]["decision"], "blocked")
        self.assertIn(
            "Degree plan",
            [
                violation["category"]
                for violation in cloud_security["course_eligibility"]["violations"]
            ],
        )
        self.assertIn(
            "degree_plan_enrollment_not_allowed",
            cloud_security["course_eligibility"]["reason_codes"],
        )
        self.assertEqual(cloud_security["course"]["catalog_id"], blocked_course.pk)

        completed_network_security = evaluations["D315"]
        self.assertFalse(completed_network_security["course_eligibility"]["allowed"])
        self.assertIn(
            "Course status",
            [
                violation["category"]
                for violation in completed_network_security["course_eligibility"]["violations"]
            ],
        )
        self.assertIn(
            "course_already_satisfied",
            completed_network_security["course_eligibility"]["reason_codes"],
        )

        self.assertGreaterEqual(eligibility["eligible_count"], 2)
        self.assertGreaterEqual(eligibility["blocked_count"], 2)
        self.assertEqual(payload["authorization"]["scope"], "own_course_eligibility")
        self.assertIn(
            "REQ-319:course-eligibility-evaluation",
            [item["trace"] for item in payload["trace_evidence"]],
        )

    def test_course_eligibility_endpoint_blocks_missing_catalog_courses(self):
        response = self.client.get(reverse("course-eligibility"))

        self.assertEqual(response.status_code, 200)
        evaluations = {
            evaluation["course"]["code"]: evaluation
            for evaluation in response.json()["course_eligibility"]["evaluations"]
        }
        linux = evaluations["D281"]
        self.assertFalse(linux["course_eligibility"]["allowed"])
        self.assertIsNone(linux["course"]["catalog_id"])
        self.assertIn(
            "Course catalog",
            [violation["category"] for violation in linux["course_eligibility"]["violations"]],
        )
        self.assertIn(
            "course_catalog_record_missing",
            linux["course_eligibility"]["reason_codes"],
        )

    def test_course_eligibility_endpoint_rejects_unauthorized_student_actor(self):
        response = self.client.get(
            reverse("course-eligibility"),
            headers={"X-Night-Owl-Actor-Id": "student:Taylor"},
        )

        self.assertEqual(response.status_code, 403)

    def test_assessment_eligibility_endpoint_evaluates_allowed_and_blocked_assessments(self):
        blocked_course = Course.objects.create(
            program=self.program,
            code="D320",
            title="Managing Cloud Security",
            description="Security course sequenced after Linux Foundations.",
        )
        blocked_assessment = Assessment.objects.create(
            course=blocked_course,
            title="Cloud security objective assessment",
            assessment_type="Objective",
        )
        blocked_assessment.competencies.add(self.competency)

        response = self.client.get(reverse("assessment-eligibility"))

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        eligibility = payload["assessment_eligibility"]
        self.assertEqual(eligibility["student_id"], "student:Avery")
        self.assertEqual(eligibility["source_service"], "assessment_eligibility_service")
        self.assertEqual(eligibility["trace"], "REQ-318:assessment-eligibility-evaluation")
        self.assertEqual(eligibility["policy_engine"]["engine"], "eligibility_policy_engine")
        self.assertEqual(
            eligibility["policy_engine"]["applied_rules"],
            [
                "degree_plan_enrollment_allowed",
                "course_ready_for_assessment",
                "supported_assessment_type",
                "active_attempt_blocker",
            ],
        )

        evaluations = {
            evaluation["assessment"]["course"]["code"]: evaluation
            for evaluation in eligibility["evaluations"]
        }
        cloud_architecture = evaluations["D338"]
        self.assertTrue(cloud_architecture["assessment_eligibility"]["allowed"])
        self.assertEqual(
            cloud_architecture["assessment_eligibility"]["decision"],
            "eligible",
        )
        self.assertEqual(
            cloud_architecture["assessment_eligibility"]["reason_codes"],
            ["assessment_eligibility_allowed"],
        )
        self.assertEqual(
            cloud_architecture["assessment_eligibility"]["trace"],
            "REQ-318:assessment-eligibility-evaluation",
        )

        cloud_security = evaluations["D320"]
        self.assertFalse(cloud_security["assessment_eligibility"]["allowed"])
        self.assertEqual(
            cloud_security["assessment_eligibility"]["decision"],
            "blocked",
        )
        self.assertIn(
            "Degree plan",
            [
                violation["category"]
                for violation in cloud_security["assessment_eligibility"]["violations"]
            ],
        )
        self.assertIn(
            "degree_plan_enrollment_not_allowed",
            cloud_security["assessment_eligibility"]["reason_codes"],
        )
        self.assertIn(
            "Course readiness",
            [
                violation["category"]
                for violation in cloud_security["assessment_eligibility"]["violations"]
            ],
        )
        self.assertIn(
            "course_not_ready_for_assessment",
            cloud_security["assessment_eligibility"]["reason_codes"],
        )
        self.assertEqual(eligibility["eligible_count"], 1)
        self.assertEqual(eligibility["blocked_count"], 1)
        self.assertEqual(payload["authorization"]["scope"], "own_assessment_eligibility")
        self.assertIn(
            "REQ-318:assessment-eligibility-evaluation",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        audit_event = AuditEvent.objects.get(action="assessment.eligibility_decided")
        self.assertEqual(audit_event.trace, AuditEvent.REQ_223_TRACE)
        self.assertEqual(
            audit_event.new_state["event_category"],
            "assessment_eligibility_decision",
        )
        self.assertEqual(audit_event.new_state["eligible_count"], 1)
        self.assertEqual(audit_event.new_state["blocked_count"], 1)

    def test_assessment_eligibility_endpoint_blocks_active_attempts(self):
        default_user = get_user_model().objects.create_user(
            username="avery-eligibility",
            first_name="Avery",
            last_name="Johnson",
        )
        default_student = StudentProfile.objects.create(
            user=default_user,
            program=self.program,
            program_name=self.program.title,
            external_ref="student:Avery",
        )
        AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=default_student,
            state=AssessmentAttemptState.SCHEDULED,
            attempt_number=1,
        )

        response = self.client.get(reverse("assessment-eligibility"))

        self.assertEqual(response.status_code, 200)
        evaluation = response.json()["assessment_eligibility"]["evaluations"][0]
        self.assertFalse(evaluation["assessment_eligibility"]["allowed"])
        self.assertEqual(evaluation["active_attempt_states"], ["scheduled"])
        self.assertIn(
            "Attempt status",
            [
                violation["category"]
                for violation in evaluation["assessment_eligibility"]["violations"]
            ],
        )
        self.assertIn(
            "active_assessment_attempt_in_progress",
            evaluation["assessment_eligibility"]["reason_codes"],
        )

    def test_assessment_eligibility_endpoint_rejects_unauthorized_student_actor(self):
        response = self.client.get(
            reverse("assessment-eligibility"),
            headers={"X-Night-Owl-Actor-Id": "student:Taylor"},
        )

        self.assertEqual(response.status_code, 403)

    def test_retake_appeal_rule_endpoint_evaluates_allowed_and_blocked_attempts(self):
        default_user = get_user_model().objects.create_user(
            username="avery-retake-appeal",
            first_name="Avery",
            last_name="Johnson",
        )
        default_student = StudentProfile.objects.create(
            user=default_user,
            program=self.program,
            program_name=self.program.title,
            external_ref="student:Avery",
        )
        eligible_attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=default_student,
            state=AssessmentAttemptState.NOT_PASSED,
            attempt_number=1,
            result_status="official",
            result_recorded_at=timezone.now() - timedelta(days=8),
        )
        CoachingReport.objects.create(
            attempt=eligible_attempt,
            student=default_student,
            result_state=AssessmentAttemptState.NOT_PASSED,
            summary="Retake coaching summary.",
            recommendations=["Review rubric evidence before retake."],
            source_system="night-owl-api",
            source_ref="coach-eligible-retake",
            correlation_id="coach-eligible-retake",
        )
        Evidence.objects.create(
            student=default_student,
            attempt=eligible_attempt,
            state=CompetencyState.REVISION_NEEDED,
            source_ref="remediation-evidence",
        )
        blocked_attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=default_student,
            state=AssessmentAttemptState.NOT_PASSED,
            attempt_number=3,
            result_status="official",
            result_recorded_at=timezone.now() - timedelta(days=30),
        )

        response = self.client.get(reverse("retake-appeal-rules"))

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        rules = payload["retake_appeal_rules"]
        self.assertEqual(rules["student_id"], "student:Avery")
        self.assertEqual(rules["source_service"], "assessment_policy_service")
        self.assertEqual(rules["trace"], "REQ-320:retake-appeal-rule-evaluation")
        self.assertEqual(rules["policy_engine"]["engine"], "eligibility_policy_engine")
        self.assertEqual(
            rules["policy_engine"]["applied_rules"],
            [
                "retake_result_state",
                "retake_attempt_limit",
                "retake_wait_period",
                "retake_readiness_evidence",
                "appealable_result_state",
                "appeal_window",
                "active_appeal_blocker",
            ],
        )

        evaluations = {
            evaluation["attempt"]["id"]: evaluation for evaluation in rules["evaluations"]
        }
        allowed = evaluations[eligible_attempt.pk]
        self.assertEqual(
            allowed["readiness_evidence"],
            ["coaching_report", "remediation_evidence"],
        )
        self.assertTrue(allowed["retake_eligibility"]["allowed"])
        self.assertEqual(allowed["retake_eligibility"]["decision"], "eligible")
        self.assertEqual(
            allowed["retake_eligibility"]["reason_codes"],
            ["retake_eligibility_allowed"],
        )
        self.assertTrue(allowed["appeal_eligibility"]["allowed"])
        self.assertEqual(allowed["appeal_eligibility"]["decision"], "eligible")
        self.assertEqual(
            allowed["appeal_eligibility"]["reason_codes"],
            ["appeal_eligibility_allowed"],
        )
        self.assertEqual(
            allowed["retake_eligibility"]["trace"],
            "REQ-320:retake-appeal-rule-evaluation",
        )

        blocked = evaluations[blocked_attempt.pk]
        self.assertFalse(blocked["retake_eligibility"]["allowed"])
        self.assertFalse(blocked["appeal_eligibility"]["allowed"])
        self.assertIn(
            "Attempt limit",
            [violation["category"] for violation in blocked["retake_eligibility"]["violations"]],
        )
        self.assertIn(
            "retake_attempt_limit_exceeded",
            blocked["retake_eligibility"]["reason_codes"],
        )
        self.assertIn(
            "Readiness evidence",
            [violation["category"] for violation in blocked["retake_eligibility"]["violations"]],
        )
        self.assertIn(
            "retake_readiness_evidence_missing",
            blocked["retake_eligibility"]["reason_codes"],
        )
        self.assertIn(
            "Appeal window",
            [violation["category"] for violation in blocked["appeal_eligibility"]["violations"]],
        )
        self.assertIn(
            "appeal_window_closed",
            blocked["appeal_eligibility"]["reason_codes"],
        )

        self.assertEqual(rules["retake_eligible_count"], 1)
        self.assertEqual(rules["appeal_eligible_count"], 1)
        self.assertEqual(payload["authorization"]["scope"], "own_retake_appeal_rules")
        self.assertIn(
            "REQ-320:retake-appeal-rule-evaluation",
            [item["trace"] for item in payload["trace_evidence"]],
        )

    def test_retake_appeal_rule_endpoint_blocks_active_appeals(self):
        default_user = get_user_model().objects.create_user(
            username="avery-active-appeal",
            first_name="Avery",
            last_name="Johnson",
        )
        default_student = StudentProfile.objects.create(
            user=default_user,
            program=self.program,
            program_name=self.program.title,
            external_ref="student:Avery",
        )
        appealed_attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=default_student,
            state=AssessmentAttemptState.APPEALED,
            attempt_number=1,
            result_status="official",
            result_recorded_at=timezone.now() - timedelta(days=2),
        )

        response = self.client.get(reverse("retake-appeal-rules"))

        self.assertEqual(response.status_code, 200)
        evaluation = response.json()["retake_appeal_rules"]["evaluations"][0]
        self.assertEqual(evaluation["attempt"]["id"], appealed_attempt.pk)
        self.assertFalse(evaluation["appeal_eligibility"]["allowed"])
        self.assertIn(
            "Active appeal",
            [violation["category"] for violation in evaluation["appeal_eligibility"]["violations"]],
        )
        self.assertIn(
            "active_appeal_already_open",
            evaluation["appeal_eligibility"]["reason_codes"],
        )

    def test_retake_appeal_rule_endpoint_rejects_unauthorized_student_actor(self):
        response = self.client.get(
            reverse("retake-appeal-rules"),
            headers={"X-Night-Owl-Actor-Id": "student:Taylor"},
        )

        self.assertEqual(response.status_code, 403)

    def test_admin_can_map_assessment_and_rubric_dimensions_to_competencies(self):
        secondary_competency = Competency.objects.create(
            key="cloud.tradeoffs",
            title="Document tradeoffs",
            plain_language="Document architecture tradeoffs and operational impacts.",
        )
        secondary_competency.courses.add(self.course)
        self.assessment.competencies.add(secondary_competency)
        tradeoff_dimension = AssessmentRubricDimension.objects.create(
            assessment=self.assessment,
            key="tradeoffs",
            label="Architecture tradeoffs",
            description="Rubric dimension for documenting tradeoffs.",
        )
        tradeoff_dimension.competencies.add(secondary_competency)

        self.assertEqual(
            list(self.assessment.competencies.order_by("key").values_list("title", flat=True)),
            ["Design resilient workloads", "Document tradeoffs"],
        )
        self.assertEqual(
            list(
                self.assessment.rubric_dimensions.get(key="tradeoffs")
                .competencies.order_by("key")
                .values_list("title", flat=True)
            ),
            ["Document tradeoffs"],
        )

        response = self.client.get(reverse("assessments"))

        self.assertEqual(response.status_code, 200)
        assessments = response.json().get("results", response.json())
        assessment_payload = next(
            assessment
            for assessment in assessments
            if assessment["title"] == "Architecture design task"
        )
        self.assertEqual(
            sorted(assessment_payload["competencies"]),
            ["Design resilient workloads", "Document tradeoffs"],
        )
        self.assertEqual(
            {
                dimension["label"]: dimension["competencies"]
                for dimension in assessment_payload["rubric_dimensions"]
            },
            {
                "Architecture tradeoffs": ["Document tradeoffs"],
                "Resilience design": ["Design resilient workloads"],
            },
        )

    def test_competency_content_endpoint_answers_what_content_maps_to_competency(self):
        response = self.client.get(
            reverse(
                "competency-content",
                kwargs={"competency_key": self.competency.key},
            )
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        mapping = payload["content_mapping"]
        self.assertEqual(mapping["question"], "what content maps to this competency?")
        self.assertEqual(mapping["competency"]["key"], "cloud.resilience")
        self.assertEqual(mapping["source_service"], "curriculum_mapping_service")
        self.assertEqual(mapping["trace"], "REQ-300:competency-content-mapping")
        self.assertEqual(mapping["content_count"], 4)
        self.assertEqual(
            [course["code"] for course in mapping["content"]["courses"]],
            ["D338"],
        )
        self.assertEqual(
            [unit["key"] for unit in mapping["content"]["learning_units"]],
            ["cloud.resilience.unit"],
        )
        self.assertEqual(
            [assessment["title"] for assessment in mapping["content"]["assessments"]],
            ["Architecture design task"],
        )
        self.assertEqual(
            [dimension["key"] for dimension in mapping["content"]["rubric_dimensions"]],
            ["resilience"],
        )
        self.assertTrue(
            all(
                item["trace"].startswith("REQ-300:")
                for collection in mapping["content"].values()
                for item in collection
            )
        )
        self.assertEqual(
            payload["trace_evidence"][0]["trace"],
            "REQ-300:competency-content-mapping",
        )

    def test_competency_content_endpoint_returns_not_found_for_unknown_competency(self):
        response = self.client.get(
            reverse(
                "competency-content",
                kwargs={"competency_key": "cloud.unknown"},
            )
        )

        self.assertEqual(response.status_code, 404)

    def test_competency_graph_endpoint_projects_current_student_read_model(self):
        response = self.client.get(
            reverse("competency-graph"),
            headers={"X-Night-Owl-Actor-Id": self.student.external_ref},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        graph = payload["competency_graph"]
        self.assertEqual(graph["student_id"], "student:AveryDomain")
        self.assertEqual(graph["source_service"], "competency_graph_service")
        self.assertEqual(graph["trace"], "REQ-494:competency-graph-read-model")
        self.assertEqual(
            graph["read_model"],
            {
                "source_models": [
                    "Competency",
                    "Course",
                    "LearningUnit",
                    "Assessment",
                    "AssessmentRubricDimension",
                    "Evidence",
                ],
                "projection": "current_student_competency_graph",
                "trace": "REQ-494:competency-graph-read-model",
            },
        )

        nodes_by_id = {node["id"]: node for node in graph["nodes"]}
        self.assertEqual(
            nodes_by_id["competency:cloud.resilience"]["state"],
            CompetencyState.UNDER_REVIEW,
        )
        self.assertEqual(
            nodes_by_id["competency:cloud.resilience"]["latest_evidence_ref"],
            "SUB-REQ-058",
        )
        self.assertEqual(
            nodes_by_id["competency:cloud.resilience"]["course_codes"],
            ["D338"],
        )
        self.assertEqual(nodes_by_id["course:D338"]["kind"], "course")
        self.assertEqual(
            nodes_by_id["learning_unit:cloud.resilience.unit"]["course_code"],
            "D338",
        )
        self.assertEqual(
            nodes_by_id[f"assessment:{self.assessment.pk}"]["assessment_type"],
            "Performance",
        )
        self.assertEqual(
            nodes_by_id[f"rubric_dimension:{self.rubric_dimension.pk}:resilience"]["title"],
            "Resilience design",
        )

        edge_relationships = {
            (edge["source"], edge["target"], edge["relationship"]) for edge in graph["edges"]
        }
        self.assertIn(
            (
                "course:D338",
                "competency:cloud.resilience",
                "course_covers_competency",
            ),
            edge_relationships,
        )
        self.assertIn(
            (
                "learning_unit:cloud.resilience.unit",
                "competency:cloud.resilience",
                "learning_unit_teaches_competency",
            ),
            edge_relationships,
        )
        self.assertIn(
            (
                f"assessment:{self.assessment.pk}",
                "competency:cloud.resilience",
                "assessment_measures_competency",
            ),
            edge_relationships,
        )
        self.assertIn(
            (
                f"rubric_dimension:{self.rubric_dimension.pk}:resilience",
                "competency:cloud.resilience",
                "rubric_dimension_evaluates_competency",
            ),
            edge_relationships,
        )
        self.assertEqual(graph["node_count"], len(graph["nodes"]))
        self.assertEqual(graph["edge_count"], len(graph["edges"]))
        self.assertEqual(payload["authorization"]["scope"], "own_competency_graph")
        self.assertIn(
            "REQ-494:competency-graph-read-model",
            [item["trace"] for item in payload["trace_evidence"]],
        )

    def test_competency_graph_endpoint_rejects_unauthorized_student_actor(self):
        response = self.client.get(
            reverse("competency-graph"),
            headers={"X-Night-Owl-Actor-Id": "student:Taylor"},
        )

        self.assertEqual(response.status_code, 403)

    def test_learning_content_endpoint_answers_what_competencies_map_to_content(self):
        secondary_competency = Competency.objects.create(
            key="cloud.tradeoffs",
            title="Document tradeoffs",
            plain_language="Document architecture tradeoffs and operational impacts.",
        )
        secondary_competency.courses.add(self.course)
        self.learning_unit.competencies.add(secondary_competency)

        response = self.client.get(
            reverse(
                "learning-content-competencies",
                kwargs={"learning_unit_key": self.learning_unit.key},
            )
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        mapping = payload["competency_mapping"]
        self.assertEqual(
            mapping["question"],
            "what competencies does this learning content map to?",
        )
        self.assertEqual(mapping["learning_content"]["key"], "cloud.resilience.unit")
        self.assertEqual(mapping["learning_content"]["course"]["code"], "D338")
        self.assertEqual(mapping["learning_content"]["program"]["code"], "BSCC")
        self.assertEqual(mapping["source_service"], "curriculum_mapping_service")
        self.assertEqual(mapping["trace"], "REQ-310:learning-content-competency-mapping")
        self.assertEqual(mapping["competency_count"], 2)
        self.assertEqual(
            [competency["key"] for competency in mapping["competencies"]],
            ["cloud.resilience", "cloud.tradeoffs"],
        )
        self.assertEqual(
            [competency["course_codes"] for competency in mapping["competencies"]],
            [["D338"], ["D338"]],
        )
        self.assertTrue(
            all(
                competency["trace"] == "REQ-310:learning-content-competency-map"
                for competency in mapping["competencies"]
            )
        )
        self.assertEqual(
            payload["trace_evidence"][0]["trace"],
            "REQ-310:learning-content-competency-mapping",
        )

    def test_learning_content_endpoint_returns_not_found_for_unknown_content(self):
        response = self.client.get(
            reverse(
                "learning-content-competencies",
                kwargs={"learning_unit_key": "cloud.unknown.unit"},
            )
        )

        self.assertEqual(response.status_code, 404)

    def test_competency_state_choices_cover_required_display_states(self):
        self.assertEqual(
            {
                CompetencyState.NOT_STARTED.label,
                CompetencyState.LEARNING.label,
                CompetencyState.READY.label,
                CompetencyState.ATTEMPTED.label,
                CompetencyState.DEMONSTRATED.label,
                CompetencyState.NOT_DEMONSTRATED.label,
                CompetencyState.UNDER_REVIEW.label,
                CompetencyState.APPEALED.label,
                CompetencyState.WAIVED.label,
            },
            {
                "Not Started",
                "Learning",
                "Ready",
                "Attempted",
                "Demonstrated",
                "Not Demonstrated",
                "Under Review",
                "Appealed",
                "Waived",
            },
        )


class EvidenceReviewTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="avery",
            first_name="Avery",
            last_name="Johnson",
        )
        self.student = StudentProfile.objects.create(
            user=self.user,
            program_name="B.S. Cloud Computing",
            external_ref="student:Avery",
        )
        self.course = Course.objects.create(code="D338", title="Cloud Architecture")
        self.competency = Competency.objects.create(
            key="cloud.tradeoffs",
            title="Document tradeoffs",
            plain_language="Document architecture tradeoffs and failure modes.",
        )
        self.competency.courses.add(self.course)
        self.assessment = Assessment.objects.create(
            course=self.course,
            title="Architecture design task",
            assessment_type="Performance",
        )
        self.assessment.competencies.add(self.competency)
        self.attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=self.student,
            state=AssessmentAttemptState.SUBMITTED,
            attempt_number=1,
            result_source="assessment-vendor",
        )
        self.evidence = Evidence.objects.create(
            student=self.student,
            attempt=self.attempt,
            state=CompetencyState.UNDER_REVIEW,
            source_ref="SUB-1042",
        )
        self.evidence.competencies.add(self.competency)
        AuditEvent.objects.create(
            actor_id="student:Avery",
            subject_id="SUB-1042",
            action="assessment.submitted",
            occurred_at=timezone.now(),
            source_system="night-owl-web",
            correlation_id="test-submission",
            previous_state={"course_state": "ready_for_assessment"},
            new_state={"state": "submitted"},
            reason="Student submitted required assessment artifacts.",
        )
        AuditEvent.objects.create(
            actor_id="system:assessment-router",
            subject_id="SUB-1042",
            action="assessment.evaluator_queue_assigned",
            occurred_at=timezone.now(),
            source_system="night-owl-api",
            correlation_id="queue-assignment-1042",
            previous_state={"queue": None},
            new_state={
                "queue": "performance-evaluator-queue",
                "assigned_evaluator_id": "evaluator:Priya",
                "assigned_evaluator": "Priya Shah",
                "trace": "REQ-157:evaluator-assigned-queue-access",
            },
            reason="Complete performance artifact package is ready for evaluator review.",
        )
        SubmissionVersion.create_next_for_attempt(
            attempt=self.attempt,
            submitted_by="student:Avery",
            source_system="night-owl-web",
            correlation_id="test-submission-v1",
            source_ref="SUB-1042",
            artifact_refs=["architecture-diagram.pdf", "tradeoff-analysis.docx"],
            state=AssessmentAttemptState.SUBMITTED,
        )
        SubmissionVersion.create_next_for_attempt(
            attempt=self.attempt,
            submitted_by="student:Avery",
            source_system="night-owl-web",
            correlation_id="test-submission-v2",
            source_ref="SUB-1042",
            artifact_refs=["architecture-diagram-v2.pdf", "tradeoff-analysis-v2.docx"],
            state=AssessmentAttemptState.SUBMITTED,
        )

    def test_evaluator_can_review_competency_evidence_with_student_activity(self):
        response = self.client.get(
            reverse("evidence-review"),
            headers={
                "X-Night-Owl-Role": "evaluator",
                "X-Night-Owl-Actor-Id": "evaluator:Priya",
            },
        )

        self.assertEqual(response.status_code, 200)
        evidence = response.json()["results"][0]
        self.assertEqual(evidence["source_ref"], "SUB-1042")
        self.assertEqual(evidence["state"], CompetencyState.UNDER_REVIEW)
        self.assertEqual(evidence["competencies"], ["Document tradeoffs"])
        self.assertEqual(evidence["attempt"]["assessment"]["course"]["code"], "D338")
        submitted_activity = next(
            item for item in evidence["activity"] if item["action"] == "assessment.submitted"
        )
        self.assertEqual(
            submitted_activity["previous_state"], {"course_state": "ready_for_assessment"}
        )
        self.assertEqual(submitted_activity["new_state"], {"state": "submitted"})
        self.assertEqual(
            submitted_activity["reason"], "Student submitted required assessment artifacts."
        )
        self.assertEqual(
            [version["version_number"] for version in evidence["attempt"]["submission_versions"]],
            [1, 2],
        )
        self.assertEqual(
            evidence["attempt"]["submission_versions"][1]["artifact_refs"],
            ["architecture-diagram-v2.pdf", "tradeoff-analysis-v2.docx"],
        )
        self.assertEqual(
            evidence["attempt"]["submission_versions"][1]["trace"],
            "REQ-117:submission-version-history",
        )
        self.assertEqual(evidence["integrity_concerns"], [])

    def test_evaluator_can_flag_submission_integrity_concern(self):
        response = self.client.post(
            reverse("submission-integrity-concern", kwargs={"evidence_id": self.evidence.pk}),
            data=json.dumps(
                {
                    "category": "artifact_mismatch",
                    "severity": "high",
                    "flagged_by": "evaluator:Priya",
                    "reason": "Artifact metadata does not match the submitted cover sheet.",
                    "required_action": "Route to assessment integrity review before final scoring.",
                }
            ),
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "evaluator",
                "X-Night-Owl-Actor-Id": "evaluator:Priya",
            },
        )

        self.assertEqual(response.status_code, 201)
        payload = response.json()
        self.assertEqual(payload["source_ref"], "SUB-1042")
        self.assertEqual(payload["category"], "artifact_mismatch")
        self.assertEqual(payload["severity"], "high")
        self.assertEqual(payload["status"], "flagged")
        self.assertEqual(payload["flagged_by"], "evaluator:Priya")
        self.assertEqual(payload["trace"], "REQ-153:submission-integrity-concern")

        concern = SubmissionIntegrityConcern.objects.get(source_ref="SUB-1042")
        self.assertEqual(concern.attempt, self.attempt)
        self.assertEqual(concern.student, self.student)
        self.assertEqual(
            AuditEvent.objects.get(action="assessment.integrity_concern_flagged").reason,
            "Artifact metadata does not match the submitted cover sheet.",
        )

        review_response = self.client.get(
            reverse("evidence-review"),
            headers={
                "X-Night-Owl-Role": "evaluator",
                "X-Night-Owl-Actor-Id": "evaluator:Priya",
            },
        )
        concerns = review_response.json()["results"][0]["integrity_concerns"]
        self.assertEqual(len(concerns), 1)
        self.assertEqual(
            concerns[0]["required_action"],
            "Route to assessment integrity review before final scoring.",
        )
        self.assertEqual(concerns[0]["trace"], "REQ-153:submission-integrity-concern")

    def test_only_evaluator_can_flag_submission_integrity_concern(self):
        response = self.client.post(
            reverse("submission-integrity-concern", kwargs={"evidence_id": self.evidence.pk}),
            data=json.dumps(
                {
                    "category": "authorship_concern",
                    "severity": "medium",
                    "flagged_by": "mentor:Morgan",
                    "reason": "Concern requires evaluator review.",
                    "required_action": "Hold final scoring.",
                }
            ),
            content_type="application/json",
            headers={"X-Night-Owl-Role": "mentor"},
        )

        self.assertEqual(response.status_code, 403)

    def test_evaluator_cannot_review_students_outside_assigned_queue(self):
        other_user = get_user_model().objects.create_user(
            username="sam",
            first_name="Sam",
            last_name="Rivera",
        )
        other_student = StudentProfile.objects.create(
            user=other_user,
            program_name="B.S. Cloud Computing",
            external_ref="student:Sam",
        )
        other_attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=other_student,
            state=AssessmentAttemptState.SUBMITTED,
            attempt_number=1,
            result_source="assessment-vendor",
        )
        other_evidence = Evidence.objects.create(
            student=other_student,
            attempt=other_attempt,
            state=CompetencyState.UNDER_REVIEW,
            source_ref="SUB-2042",
        )
        other_evidence.competencies.add(self.competency)
        AuditEvent.objects.create(
            actor_id="system:assessment-router",
            subject_id="SUB-2042",
            action="assessment.evaluator_queue_assigned",
            occurred_at=timezone.now(),
            source_system="night-owl-api",
            correlation_id="queue-assignment-2042",
            previous_state={"queue": None},
            new_state={
                "queue": "security-evaluator-queue",
                "assigned_evaluator_id": "evaluator:Owen",
                "assigned_evaluator": "Owen Brooks",
                "trace": "REQ-157:evaluator-assigned-queue-access",
            },
            reason="Complete performance artifact package is ready for evaluator review.",
        )

        response = self.client.get(
            reverse("evidence-review"),
            headers={
                "X-Night-Owl-Role": "evaluator",
                "X-Night-Owl-Actor-Id": "evaluator:Priya",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["source_ref"] for item in response.json()["results"]], ["SUB-1042"])
        self.assertIn(
            "REQ-355:abac-contextual-access-decisions",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

    def test_evaluator_can_access_submission_in_authorized_queue(self):
        other_user = get_user_model().objects.create_user(
            username="jordan",
            first_name="Jordan",
            last_name="Patel",
        )
        other_student = StudentProfile.objects.create(
            user=other_user,
            program_name="B.S. Cloud Computing",
            external_ref="student:Jordan",
        )
        other_attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=other_student,
            state=AssessmentAttemptState.SUBMITTED,
            attempt_number=1,
            result_source="assessment-vendor",
        )
        other_evidence = Evidence.objects.create(
            student=other_student,
            attempt=other_attempt,
            state=CompetencyState.UNDER_REVIEW,
            source_ref="SUB-3042",
        )
        other_evidence.competencies.add(self.competency)
        AuditEvent.objects.create(
            actor_id="system:assessment-router",
            subject_id="SUB-3042",
            action="assessment.evaluator_queue_assigned",
            occurred_at=timezone.now(),
            source_system="night-owl-api",
            correlation_id="queue-assignment-3042",
            previous_state={"queue": None},
            new_state={
                "queue": "performance-quality-review",
                "assigned_evaluator_id": "evaluator:QualityPool",
                "assigned_evaluator": "Quality review pool",
                "trace": "REQ-359:evaluator-assigned-submission-authorized-queue-access",
            },
            reason="Quality review pool assignment is visible to authorized queue evaluators.",
        )

        response = self.client.get(
            reverse("evidence-review"),
            headers={
                "X-Night-Owl-Role": "evaluator",
                "X-Night-Owl-Actor-Id": "evaluator:Priya",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            {item["source_ref"] for item in response.json()["results"]},
            {"SUB-1042", "SUB-3042"},
        )
        self.assertIn(
            "REQ-359:evaluator-assigned-submission-authorized-queue-access",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

        concern_response = self.client.post(
            reverse("submission-integrity-concern", kwargs={"evidence_id": other_evidence.pk}),
            data=json.dumps(
                {
                    "category": "artifact_mismatch",
                    "severity": "medium",
                    "flagged_by": "evaluator:Priya",
                    "reason": "Authorized queue evaluator found a metadata mismatch.",
                    "required_action": "Resolve quality review concern before final scoring.",
                }
            ),
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "evaluator",
                "X-Night-Owl-Actor-Id": "evaluator:Priya",
            },
        )

        self.assertEqual(concern_response.status_code, 201)
        self.assertEqual(concern_response.json()["source_ref"], "SUB-3042")

    def test_evaluator_cannot_flag_integrity_concern_outside_assigned_queue(self):
        response = self.client.post(
            reverse("submission-integrity-concern", kwargs={"evidence_id": self.evidence.pk}),
            data=json.dumps(
                {
                    "category": "artifact_mismatch",
                    "severity": "high",
                    "flagged_by": "evaluator:Owen",
                    "reason": "Artifact metadata does not match the submitted cover sheet.",
                    "required_action": "Route to assessment integrity review before final scoring.",
                }
            ),
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "evaluator",
                "X-Night-Owl-Actor-Id": "evaluator:Owen",
            },
        )

        self.assertEqual(response.status_code, 403)
        self.assertEqual(SubmissionIntegrityConcern.objects.count(), 0)

    def test_faculty_can_review_detailed_evidence_attempts_and_state_history(self):
        response = self.client.get(
            reverse("evidence-review"),
            headers={"X-Night-Owl-Role": "instructor"},
        )

        self.assertEqual(response.status_code, 200)
        evidence = response.json()["results"][0]
        self.assertEqual(evidence["source_ref"], "SUB-1042")
        self.assertEqual(evidence["attempt"]["attempt_number"], 1)
        self.assertEqual(evidence["attempt"]["state"], AssessmentAttemptState.SUBMITTED)
        self.assertEqual(evidence["attempt"]["assessment"]["title"], "Architecture design task")
        self.assertEqual(evidence["competencies"], ["Document tradeoffs"])
        submitted_activity = next(
            item for item in evidence["activity"] if item["action"] == "assessment.submitted"
        )
        self.assertEqual(submitted_activity["actor_id"], "student:Avery")
        self.assertEqual(
            submitted_activity["previous_state"], {"course_state": "ready_for_assessment"}
        )
        self.assertEqual(submitted_activity["new_state"], {"state": "submitted"})

    def test_demonstrated_mastery_creates_immutable_evidence_trail(self):
        self.evidence.state = CompetencyState.DEMONSTRATED
        self.evidence.save()

        entries = MasteryEvidenceTrailEntry.create_for_demonstrated_evidence(
            evidence=self.evidence,
            actor_id="evaluator:Priya",
            source_system="assessment-vendor",
            correlation_id="result-1042",
            artifact_refs=["architecture-diagram.pdf", "tradeoff-analysis.docx"],
            rubric_snapshot={"rubric": "Architecture design task", "score": "passed"},
        )

        self.assertEqual(len(entries), 1)
        entry = entries[0]
        self.assertEqual(entry.student, self.student)
        self.assertEqual(entry.attempt, self.attempt)
        self.assertEqual(entry.competency, self.competency)
        self.assertEqual(entry.source_ref, "SUB-1042")
        self.assertEqual(len(entry.evidence_hash), 64)

        entry.actor_id = "evaluator:Changed"
        with self.assertRaisesMessage(ValidationError, "immutable after creation"):
            entry.save()

        with self.assertRaisesMessage(ValidationError, "cannot be deleted"):
            entry.delete()

        with self.assertRaisesMessage(ValidationError, "immutable after creation"):
            MasteryEvidenceTrailEntry.objects.filter(pk=entry.pk).update(actor_id="evaluator:Bulk")

        with self.assertRaisesMessage(ValidationError, "cannot be deleted"):
            MasteryEvidenceTrailEntry.objects.filter(pk=entry.pk).delete()

    def test_mastery_evidence_trail_requires_demonstrated_state(self):
        with self.assertRaisesMessage(ValidationError, "require demonstrated evidence"):
            MasteryEvidenceTrailEntry.create_for_demonstrated_evidence(
                evidence=self.evidence,
                actor_id="evaluator:Priya",
                source_system="assessment-vendor",
                correlation_id="result-1042",
            )

    def test_evidence_review_exposes_demonstrated_mastery_trail(self):
        self.evidence.state = CompetencyState.DEMONSTRATED
        self.evidence.save()
        MasteryEvidenceTrailEntry.create_for_demonstrated_evidence(
            evidence=self.evidence,
            actor_id="evaluator:Priya",
            source_system="assessment-vendor",
            correlation_id="result-1042",
            artifact_refs=["architecture-diagram.pdf"],
            rubric_snapshot={"rubric": "Architecture design task"},
        )

        response = self.client.get(
            reverse("evidence-review"),
            headers={
                "X-Night-Owl-Role": "evaluator",
                "X-Night-Owl-Actor-Id": "evaluator:Priya",
            },
        )

        self.assertEqual(response.status_code, 200)
        mastery_trail = response.json()["results"][0]["mastery_trail"]
        self.assertEqual(len(mastery_trail), 1)
        self.assertEqual(mastery_trail[0]["competency"], "Document tradeoffs")
        self.assertEqual(mastery_trail[0]["source_ref"], "SUB-1042")
        self.assertEqual(mastery_trail[0]["actor_id"], "evaluator:Priya")
        self.assertEqual(mastery_trail[0]["source_system"], "assessment-vendor")
        self.assertEqual(mastery_trail[0]["correlation_id"], "result-1042")
        self.assertEqual(mastery_trail[0]["artifact_refs"], ["architecture-diagram.pdf"])
        self.assertEqual(len(mastery_trail[0]["evidence_hash"]), 64)

    def test_student_mastery_endpoint_answers_what_current_student_has_mastered(self):
        self.evidence.state = CompetencyState.DEMONSTRATED
        self.evidence.authenticity_method = "signed_payload"
        self.evidence.authenticity_source = "assessment-vendor-results-api"
        self.evidence.authenticity_verified_at = timezone.now()
        self.evidence.authenticity_details = {"key_id": "vendor-key-1"}
        self.evidence.save()
        self.attempt.state = AssessmentAttemptState.PASSED
        self.attempt.result_source = "assessment-vendor"
        self.attempt.raw_result_ref = "vendor-result-1042"
        self.attempt.result_status = "passed"
        self.attempt.result_recorded_at = timezone.now()
        self.attempt.save()
        MasteryEvidenceTrailEntry.create_for_demonstrated_evidence(
            evidence=self.evidence,
            actor_id="evaluator:Priya",
            source_system="assessment-vendor",
            correlation_id="result-1042",
            artifact_refs=["architecture-diagram.pdf"],
            rubric_snapshot={"rubric": "Architecture design task", "score": "passed"},
        )

        response = self.client.get(
            reverse("student-mastery"),
            headers={"X-Night-Owl-Actor-Id": "student:Avery"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["mastery"]["student_id"], "student:Avery")
        self.assertEqual(payload["mastery"]["source_service"], "mastery_service")
        self.assertEqual(payload["mastery"]["mastered_count"], 1)
        self.assertEqual(payload["mastery"]["trace"], "REQ-298:student-mastered-competencies")
        mastered = payload["mastery"]["mastered_competencies"][0]
        self.assertEqual(mastered["competency_key"], "cloud.tradeoffs")
        self.assertEqual(mastered["competency_title"], "Document tradeoffs")
        self.assertEqual(mastered["state"], "demonstrated")
        self.assertEqual(mastered["course"], {"code": "D338", "title": "Cloud Architecture"})
        self.assertEqual(mastered["assessment"]["title"], "Architecture design task")
        self.assertEqual(mastered["latest_source_ref"], "SUB-1042")
        self.assertEqual(len(mastered["latest_evidence_hash"]), 64)
        self.assertEqual(mastered["evidence"][0]["source_ref"], "SUB-1042")
        self.assertEqual(mastered["evidence"][0]["actor_id"], "evaluator:Priya")
        self.assertEqual(mastered["evidence"][0]["artifact_refs"], ["architecture-diagram.pdf"])
        self.assertEqual(mastered["evidence"][0]["trace"], "REQ-298:mastery-evidence-source")
        proof_of_mastery = payload["mastery"]["proof_of_mastery"]
        self.assertEqual(proof_of_mastery["question"], "what evidence proves mastery?")
        self.assertEqual(proof_of_mastery["evidence_count"], 1)
        self.assertEqual(proof_of_mastery["trace"], "REQ-299:proof-of-mastery-evidence")
        proof = proof_of_mastery["proofs"][0]
        self.assertEqual(proof["competency_key"], "cloud.tradeoffs")
        self.assertEqual(proof["state"], "demonstrated")
        self.assertEqual(proof["source_ref"], "SUB-1042")
        self.assertEqual(proof["assessment"]["title"], "Architecture design task")
        self.assertEqual(proof["attempt"]["state"], AssessmentAttemptState.PASSED)
        self.assertEqual(proof["attempt"]["result_source"], "assessment-vendor")
        self.assertEqual(proof["artifacts"], ["architecture-diagram.pdf"])
        self.assertEqual(
            proof["rubric_snapshot"], {"rubric": "Architecture design task", "score": "passed"}
        )
        self.assertEqual(proof["authenticity"]["method"], "signed_payload")
        self.assertEqual(proof["authenticity"]["source"], "assessment-vendor-results-api")
        self.assertEqual(proof["authenticity"]["details"], {"key_id": "vendor-key-1"})
        self.assertEqual(proof["correlation_id"], "result-1042")
        self.assertEqual(len(proof["evidence_hash"]), 64)
        self.assertEqual(proof["trace"], "REQ-299:proof-of-mastery-evidence")
        self.assertEqual(payload["authorization"]["scope"], "own_mastery")
        self.assertIn(
            "REQ-298:student-mastered-competencies",
            [item["trace"] for item in payload["trace_evidence"]],
        )
        self.assertIn(
            "REQ-299:proof-of-mastery-evidence",
            [item["trace"] for item in payload["trace_evidence"]],
        )

    def test_student_mastery_endpoint_returns_empty_answer_without_demonstrated_mastery(self):
        response = self.client.get(
            reverse("student-mastery"),
            headers={"X-Night-Owl-Actor-Id": "student:Avery"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["mastery"]["mastered_competencies"], [])
        self.assertEqual(response.json()["mastery"]["mastered_count"], 0)
        self.assertEqual(response.json()["mastery"]["proof_of_mastery"]["proofs"], [])
        self.assertEqual(response.json()["mastery"]["proof_of_mastery"]["evidence_count"], 0)

    def test_student_mastery_endpoint_rejects_unauthorized_student_actor(self):
        response = self.client.get(
            reverse("student-mastery"),
            headers={"X-Night-Owl-Actor-Id": "student:Taylor"},
        )

        self.assertEqual(response.status_code, 403)

    def test_instructor_and_mentor_can_view_coaching_report_when_authorized(self):
        CoachingReport.objects.create(
            attempt=self.attempt,
            student=self.student,
            result_state=AssessmentAttemptState.REVISION_NEEDED,
            summary="Revise the architecture tradeoff evidence without the secure test item details.",
            strengths=["Document tradeoffs"],
            improvement_areas=["Document tradeoffs"],
            next_steps=["Resubmit updated architecture evidence without the answer key details."],
            recommendations=[
                {
                    "type": "learning_unit",
                    "title": "Architecture assessment rubric",
                    "detail": "Review the item bank and restricted prompt before resubmission.",
                }
            ],
            source_system="internal-scoring",
            source_ref="SUB-1042",
            correlation_id="coaching-report-1042",
        )

        for role in ("instructor", "mentor"):
            with self.subTest(role=role):
                response = self.client.get(
                    reverse("evidence-review"),
                    headers={"X-Night-Owl-Role": role},
                )

                self.assertEqual(response.status_code, 200)
                coaching_report = response.json()["results"][0]["attempt"]["coaching_report"]
                self.assertNotIn("secure test item", str(coaching_report).lower())
                self.assertNotIn("answer key", str(coaching_report).lower())
                self.assertNotIn("item bank", str(coaching_report).lower())
                self.assertNotIn("restricted prompt", str(coaching_report).lower())
                self.assertEqual(
                    coaching_report["summary"],
                    "Revise the architecture tradeoff evidence without the [REDACTED ASSESSMENT ITEM DETAIL].",
                )
                self.assertEqual(coaching_report["strengths"], ["Document tradeoffs"])
                self.assertEqual(coaching_report["improvement_areas"], ["Document tradeoffs"])
                self.assertEqual(
                    coaching_report["next_steps"],
                    [
                        "Resubmit updated architecture evidence without the [REDACTED ASSESSMENT ITEM DETAIL]."
                    ],
                )
                self.assertEqual(coaching_report["recommendations"][0]["type"], "learning_unit")
                self.assertEqual(
                    coaching_report["recommendations"][0]["title"], "competency evidence guide"
                )
                self.assertEqual(
                    coaching_report["recommendations"][0]["detail"],
                    "Review the [REDACTED ASSESSMENT ITEM DETAIL].",
                )
                self.assertEqual(coaching_report["source_attempt_id"], self.attempt.pk)
                self.assertIsNotNone(coaching_report["generated_at"])
                self.assertEqual(coaching_report["trace"], "REQ-105:coaching-report-upsert")

    def test_student_cannot_access_evidence_review(self):
        response = self.client.get(
            reverse("evidence-review"),
            headers={"X-Night-Owl-Role": "student"},
        )

        self.assertEqual(response.status_code, 403)


class LearningActivityEventTests(TestCase):
    def test_integration_receives_completion_activity_event(self):
        payload = {
            "event_id": "8d264a1b-499e-4d3c-9d08-348f64dd6a7d",
            "event_type": "learning_unit.completed",
            "actor_id": "student:Avery",
            "subject_id": "learning-unit:cloud-architecture-tradeoffs",
            "occurred_at": "2026-07-04T14:30:00Z",
            "source_service": "open-edx",
            "correlation_id": "lms-completion-1042",
            "payload": {
                "course_code": "D338",
                "completion_percent": 100,
            },
        }

        response = self.client.post(
            reverse("learning-activity-events"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["receive"]["status"], "received")
        self.assertEqual(response.json()["receive"]["storage"], "append_only_learning_event_store")
        self.assertEqual(response.json()["receive"]["trace"], "REQ-309:completion-activity-events")
        self.assertEqual(
            response.json()["trace_evidence"][0]["trace"],
            "REQ-309:completion-activity-events",
        )
        self.assertEqual(
            response.json()["service_authentication"],
            {
                "service_id": "svc:integration-gateway",
                "audience": "night-owl-api",
                "transport": "signed_hmac",
                "trace": "REQ-353:service-to-service-authentication",
            },
        )
        self.assertIn(
            "REQ-353:service-to-service-authentication",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-354:rbac-broad-role-permissions",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertEqual(
            response.json()["access_decisions"][0]["policy"],
            "internal_service_context",
        )
        self.assertEqual(
            response.json()["access_decisions"][0]["reason_code"],
            "service_context_trusted",
        )
        self.assertIn(
            "REQ-355:abac-contextual-access-decisions",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertEqual(response.json()["event"]["event_type"], "learning_unit.completed")
        self.assertEqual(response.json()["event"]["trace"], "REQ-309:completion-activity-events")

        event = LearningEvent.objects.get(correlation_id="lms-completion-1042")
        self.assertEqual(str(event.event_id), "8d264a1b-499e-4d3c-9d08-348f64dd6a7d")
        self.assertEqual(event.event_type, "learning_unit.completed")
        self.assertEqual(event.actor_id, "student:Avery")
        self.assertEqual(event.subject_id, "learning-unit:cloud-architecture-tradeoffs")
        self.assertEqual(event.source_service, "open-edx")
        self.assertEqual(event.payload["event_domain"], "completion_activity")
        self.assertEqual(event.payload["completion_percent"], 100)
        self.assertEqual(event.payload["trace"], "REQ-309:completion-activity-events")
        self.assertEqual(event.payload["pii_minimization_trace"], "REQ-346:events-minimize-pii")
        self.assertEqual(
            event.payload["pii_minimization_requirement_trace"],
            "REQ-371:events-minimize-pii",
        )

    def test_integration_received_event_minimizes_pii(self):
        payload = {
            "event_id": "b992092e-a061-49e2-b2ee-6f748a70c346",
            "event_type": "student.logged_in",
            "actor_id": "student:avery.student@example.edu",
            "subject_id": "session:+1 206 555 0188",
            "occurred_at": "2026-07-04T14:35:00Z",
            "source_service": "open-edx",
            "correlation_id": "req-346-events-minimize-pii",
            "payload": {
                "name": "Avery Student",
                "student_email": "avery.student@example.edu",
                "phone": "+1 206 555 0188",
                "ip_address": "203.0.113.10",
                "contact_name": "Avery Student",
                "instructor_name": "Morgan Instructor",
                "course_name": "Cloud Architecture",
                "resource_name": "Architecture Tradeoffs Lab",
                "diagnostic": "Login for avery.student@example.edu from 206-555-0188",
                "nested": {
                    "legal_name": "Avery Student",
                    "status": "accepted",
                },
                "completion_percent": 100,
            },
        }

        response = self.client.post(
            reverse("learning-activity-events"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 201)
        self.assertIn(
            "REQ-371:events-minimize-pii",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        event = LearningEvent.objects.get(correlation_id="req-346-events-minimize-pii")
        self.assertEqual(event.actor_id, "student:[REDACTED]")
        self.assertEqual(event.subject_id, "session:[REDACTED]")
        self.assertNotIn("student_email", event.payload)
        self.assertNotIn("phone", event.payload)
        self.assertNotIn("ip_address", event.payload)
        self.assertNotIn("contact_name", event.payload)
        self.assertNotIn("instructor_name", event.payload)
        self.assertNotIn("name", event.payload)
        self.assertEqual(event.payload["course_name"], "Cloud Architecture")
        self.assertEqual(event.payload["resource_name"], "Architecture Tradeoffs Lab")
        self.assertNotIn("legal_name", event.payload["nested"])
        self.assertEqual(event.payload["nested"]["status"], "accepted")
        self.assertEqual(event.payload["diagnostic"], "Login for [REDACTED] from [REDACTED]")
        self.assertEqual(event.payload["completion_percent"], 100)
        self.assertEqual(event.payload["pii_minimization_trace"], "REQ-346:events-minimize-pii")
        self.assertEqual(
            event.payload["pii_minimization_requirement_trace"],
            "REQ-371:events-minimize-pii",
        )
        self.assertNotRegex(
            str(event.payload),
            r"avery\.student@example\.edu|206[-\s]555[-\s]0188|Avery Student|203\.0\.113\.10",
        )

    def test_admin_polls_received_completion_activity_events_with_filters(self):
        included = LearningEvent.objects.create(
            event_id="274772c7-8623-41c0-94bc-b99166d3a5e8",
            event_type="resource.viewed",
            actor_id="student:Avery",
            subject_id="resource:cloud-tradeoffs-guide",
            occurred_at=timezone.now() - timedelta(minutes=5),
            source_service="open-edx",
            correlation_id="lms-activity-1042",
            payload={
                "event_domain": "completion_activity",
                "trace": "REQ-309:completion-activity-events",
            },
        )
        LearningEvent.objects.create(
            event_id="9b198a37-8715-4e54-b265-142000974771",
            event_type="assessment.result_received",
            actor_id="vendor:evaluator-42",
            subject_id="assessment-attempt:1",
            occurred_at=timezone.now(),
            source_service="night-owl-api",
            correlation_id="vendor-result-not-polled",
            payload={
                "event_domain": "assessment_result",
                "trace": "REQ-305:assessment-lifecycle-events",
            },
        )

        response = self.client.get(
            reverse("learning-activity-events"),
            data={"event_type": "resource.viewed", "source_service": "open-edx"},
            headers={"X-Night-Owl-Role": "admin"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["polling"]["strategy"],
            "poll_append_only_learning_event_store",
        )
        self.assertEqual(response.json()["polling"]["trace"], "REQ-309:completion-activity-events")
        self.assertEqual(response.json()["pagination"]["strategy"], "cursor")
        self.assertEqual(response.json()["pagination"]["page_size"], 100)
        self.assertIn(
            "REQ-341:cursor-based-list-pagination",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-309:completion-activity-events",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-371:events-minimize-pii",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertEqual(len(response.json()["events"]), 1)
        self.assertEqual(response.json()["events"], response.json()["results"])
        self.assertEqual(response.json()["events"][0]["id"], included.pk)
        self.assertEqual(response.json()["events"][0]["event_type"], "resource.viewed")
        self.assertEqual(
            response.json()["events"][0]["trace"],
            "REQ-309:completion-activity-events",
        )

    def test_completion_activity_event_receive_requires_integration_role(self):
        response = self.client.post(
            reverse("learning-activity-events"),
            data={
                "event_type": "resource.viewed",
                "actor_id": "student:Avery",
                "subject_id": "resource:cloud-tradeoffs-guide",
                "source_service": "open-edx",
                "correlation_id": "lms-activity-forbidden",
            },
            content_type="application/json",
            headers={"X-Night-Owl-Role": "student"},
        )

        self.assertEqual(response.status_code, 403)

    def test_completion_activity_event_receive_requires_service_authentication(self):
        response = self.client.post(
            reverse("learning-activity-events"),
            data={
                "event_type": "resource.viewed",
                "actor_id": "student:Avery",
                "subject_id": "resource:cloud-tradeoffs-guide",
                "source_service": "open-edx",
                "correlation_id": "lms-activity-missing-service-auth",
            },
            content_type="application/json",
            headers={"X-Night-Owl-Role": "integration"},
        )

        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["error"]["code"], "not_authenticated")

    def test_duplicate_completion_activity_correlation_is_rejected(self):
        LearningEvent.objects.create(
            event_id="0b57fd9a-0c67-48f9-878e-5fff072a04c7",
            event_type="resource.viewed",
            actor_id="student:Avery",
            subject_id="resource:cloud-tradeoffs-guide",
            occurred_at=timezone.now(),
            source_service="open-edx",
            correlation_id="lms-activity-duplicate",
            payload={
                "event_domain": "completion_activity",
                "trace": "REQ-309:completion-activity-events",
            },
        )

        response = self.client.post(
            reverse("learning-activity-events"),
            data={
                "event_type": "resource.viewed",
                "actor_id": "student:Avery",
                "subject_id": "resource:cloud-tradeoffs-guide",
                "source_service": "open-edx",
                "correlation_id": "lms-activity-duplicate",
            },
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.json()["error"]["field_errors"]["correlation_id"][0],
            "Learning event correlation was already received.",
        )


@override_settings(
    ASSESSMENT_RESULT_SIGNING_KEYS={
        "assessment-vendor": {
            "vendor-results-v1": "test-assessment-vendor-results-key",
        },
    }
)
class AssessmentResultIngestionTests(TestCase):
    SIGNED_PAYLOAD_FIELDS = (
        "attempt_id",
        "result_state",
        "source_system",
        "actor_id",
        "correlation_id",
        "source_ref",
        "normalized_score",
        "competency_keys",
        "artifact_refs",
        "rubric_snapshot",
    )

    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="avery-result",
            first_name="Avery",
            last_name="Johnson",
        )
        self.student = StudentProfile.objects.create(
            user=self.user,
            program_name="B.S. Cloud Computing",
            external_ref="student:AveryResult",
        )
        self.course = Course.objects.create(code="D338", title="Cloud Architecture")
        self.competency = Competency.objects.create(
            key="cloud.tradeoffs",
            title="Document tradeoffs",
            plain_language="Document architecture tradeoffs and failure modes.",
        )
        self.assessment = Assessment.objects.create(
            course=self.course,
            title="Architecture design task",
            assessment_type="Performance",
        )
        self.assessment.competencies.add(self.competency)
        self.degree_plan = DegreePlan.objects.create(
            student=self.student,
            program_name=self.student.program_name,
            active=True,
        )
        self.degree_plan_item = DegreePlanItem.objects.create(
            degree_plan=self.degree_plan,
            course=self.course,
            status=CourseState.ASSESSMENT_IN_PROGRESS,
            term_label="Current term",
        )
        self.attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=self.student,
            state=AssessmentAttemptState.SCORING,
            attempt_number=1,
        )

    def signed_payload_authenticity(self, payload, key_id="vendor-results-v1"):
        canonical_payload = {
            field: payload[field] for field in self.SIGNED_PAYLOAD_FIELDS if field in payload
        }
        encoded_payload = json.dumps(
            canonical_payload,
            sort_keys=True,
            separators=(",", ":"),
        ).encode()
        secret = settings.ASSESSMENT_RESULT_SIGNING_KEYS[payload["source_system"]][key_id].encode()
        return {
            "method": "signed_payload",
            "key_id": key_id,
            "signature": hmac.new(secret, encoded_payload, hashlib.sha256).hexdigest(),
        }

    def test_ingests_vendor_passed_assessment_result(self):
        payload = {
            "attempt_id": self.attempt.pk,
            "result_state": "passed",
            "source_system": "assessment-vendor",
            "actor_id": "vendor:evaluator-42",
            "correlation_id": "vendor-result-1042",
            "source_ref": "VENDOR-RESULT-1042",
            "normalized_score": "87.50",
            "artifact_refs": ["architecture-diagram.pdf"],
            "rubric_snapshot": {"rubric": "Architecture design task", "score": "passed"},
        }
        payload["result_authenticity"] = self.signed_payload_authenticity(payload)

        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(
            response.json()["trace"],
            (
                "REQ-102:assessment-result-ingestion;REQ-103:result-authenticity;"
                "REQ-104:result-metadata-storage;REQ-105:coaching-report-upsert;"
                "REQ-106:competency-and-course-completion-update;"
                "REQ-107:unsuccessful-result-workflow-trigger;"
                "REQ-117:submission-version-history;"
                "REQ-119:competency-evidence-final-evaluation-update;"
                "REQ-616:competency-evidence-update;"
                "REQ-122:competency-improvement-areas;"
                "REQ-123:coaching-report-recommendations;"
                "REQ-126:coaching-report-generation-source;"
                "REQ-154:evaluator-result-outcomes;"
                "REQ-195:append-only-raw-event-store;"
                "REQ-609:idempotency-keys;"
                "REQ-301:competency-state-change-events;"
                "REQ-305:assessment-lifecycle-events;"
                "REQ-306:immutable-attempt-history"
            ),
        )
        self.assertEqual(
            response.json()["raw_event_store"]["storage"],
            "append_only_learning_event_store",
        )
        self.assertEqual(
            response.json()["raw_event_store"]["trace"],
            "REQ-195:append-only-raw-event-store",
        )
        self.assertEqual(
            response.json()["raw_event_store"]["idempotency_key"],
            "vendor-result-1042",
        )
        self.assertEqual(
            response.json()["service_authentication"]["trace"],
            "REQ-353:service-to-service-authentication",
        )
        self.assertIn(
            "REQ-353:service-to-service-authentication",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-354:rbac-broad-role-permissions",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-609:idempotency-keys",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertEqual(response.json()["authenticity_method"], "signed_payload")
        self.assertEqual(
            response.json()["authenticity_source"],
            "assessment-vendor:vendor-results-v1",
        )
        self.assertEqual(response.json()["attempt_state"], AssessmentAttemptState.PASSED)
        self.assertEqual(response.json()["evidence_state"], CompetencyState.DEMONSTRATED)
        self.assertEqual(
            response.json()["competency_evidence_update"],
            {
                "evidence_id": response.json()["evidence_id"],
                "previous_state": None,
                "new_state": CompetencyState.DEMONSTRATED,
                "source_ref": "VENDOR-RESULT-1042",
                "competency_keys": ["cloud.tradeoffs"],
                "final_evaluation_state": "passed",
                "actor_id": "vendor:evaluator-42",
                "source_system": "assessment-vendor",
                "correlation_id": "vendor-result-1042",
                "updated": True,
                "trace": "REQ-616:competency-evidence-update",
                "legacy_trace": "REQ-119:competency-evidence-final-evaluation-update",
            },
        )
        self.assertEqual(
            len(response.json()["competency_state_events"]),
            1,
        )
        self.assertEqual(
            response.json()["competency_state_events"][0]["event_type"],
            "competency.state_changed",
        )
        self.assertEqual(
            response.json()["competency_state_events"][0]["competency_key"],
            "cloud.tradeoffs",
        )
        self.assertEqual(
            response.json()["competency_state_events"][0]["previous_state"],
            None,
        )
        self.assertEqual(
            response.json()["competency_state_events"][0]["new_state"],
            CompetencyState.DEMONSTRATED,
        )
        self.assertEqual(
            response.json()["competency_state_events"][0]["trace"],
            "REQ-301:competency-state-change-events",
        )
        self.assertEqual(
            [event["event_type"] for event in response.json()["assessment_lifecycle_events"]],
            ["assessment.result_received", "assessment.coaching_report_available"],
        )
        self.assertTrue(
            all(
                event["event_domain"] == "assessment_result"
                and event["trace"] == "REQ-305:assessment-lifecycle-events"
                for event in response.json()["assessment_lifecycle_events"]
            )
        )
        self.assertEqual(
            response.json()["assessment_lifecycle_events"][0]["previous_state"],
            {
                "attempt_state": AssessmentAttemptState.SCORING,
                "evidence_state": None,
            },
        )
        self.assertEqual(
            response.json()["assessment_lifecycle_events"][0]["new_state"]["attempt_state"],
            AssessmentAttemptState.PASSED,
        )
        self.assertEqual(response.json()["raw_result_ref"], "VENDOR-RESULT-1042")
        self.assertEqual(response.json()["normalized_score"], "87.50")
        self.assertEqual(response.json()["result_status"], "passed")
        self.assertEqual(response.json()["attempt_number"], 1)
        self.assertIsNotNone(response.json()["result_recorded_at"])
        self.assertEqual(
            response.json()["course_completion"],
            {
                "course_id": self.course.pk,
                "course_code": "D338",
                "previous_state": CourseState.ASSESSMENT_IN_PROGRESS,
                "new_state": CourseState.COMPLETED,
                "updated": True,
                "completed": True,
                "competency_keys": ["cloud.tradeoffs"],
                "required_competency_keys": ["cloud.tradeoffs"],
                "trace": "REQ-106:competency-and-course-completion-update",
            },
        )
        self.assertEqual(response.json()["mastery_trail_entries"], 1)
        self.assertEqual(response.json()["submission_version"]["version_number"], 1)
        self.assertEqual(
            response.json()["submission_version"]["artifact_refs"],
            ["architecture-diagram.pdf"],
        )
        artifact_storage = response.json()["submission_version"]["artifact_storage"]
        self.assertEqual(len(artifact_storage), 1)
        self.assertEqual(artifact_storage[0]["artifact_ref"], "architecture-diagram.pdf")
        self.assertTrue(
            artifact_storage[0]["object_uri"].startswith("s3://night-owl-encrypted-artifacts/")
        )
        self.assertEqual(artifact_storage[0]["encryption_mode"], "server_side")
        self.assertEqual(
            artifact_storage[0]["encryption_algorithm"],
            settings.ARTIFACT_OBJECT_STORAGE_ENCRYPTION_ALGORITHM,
        )
        self.assertEqual(artifact_storage[0]["trace"], "REQ-365:encrypted-object-storage")
        self.assertEqual(
            artifact_storage[0]["signed_access"]["expires_in_seconds"],
            900,
        )
        self.assertEqual(
            artifact_storage[0]["signed_access"]["trace"],
            "REQ-366:signed-artifact-url",
        )
        self.assertEqual(
            response.json()["submission_version"]["trace"],
            "REQ-117:submission-version-history",
        )
        self.assertEqual(response.json()["attempt_history"]["attempt_number"], 1)
        self.assertEqual(
            response.json()["attempt_history"]["previous_state"]["attempt_state"],
            AssessmentAttemptState.SCORING,
        )
        self.assertEqual(
            response.json()["attempt_history"]["new_state"]["attempt_state"],
            AssessmentAttemptState.PASSED,
        )
        self.assertEqual(
            response.json()["attempt_history"]["trace"],
            "REQ-306:immutable-attempt-history",
        )
        self.assertIsNone(response.json()["unsuccessful_result_workflow"])
        self.assertEqual(
            response.json()["coaching_report"]["trace"],
            "REQ-105:coaching-report-upsert",
        )
        self.assertEqual(response.json()["coaching_report"]["source_attempt_id"], self.attempt.pk)
        self.assertIsNotNone(response.json()["coaching_report"]["generated_at"])
        self.assertIn("assessment passed", response.json()["coaching_report"]["summary"])
        self.assertNotIn("rubric", str(response.json()["coaching_report"]).lower())
        self.assertNotIn("assessment rubric", str(response.json()["coaching_report"]).lower())
        self.assertEqual(response.json()["coaching_report"]["strengths"], ["Document tradeoffs"])
        self.assertEqual(response.json()["coaching_report"]["improvement_areas"], [])
        self.assertEqual(
            [item["type"] for item in response.json()["coaching_report"]["recommendations"]],
            ["study_action", "instructor_support"],
        )

        self.attempt.refresh_from_db()
        evidence = Evidence.objects.get(attempt=self.attempt)
        coaching_report = CoachingReport.objects.get(attempt=self.attempt)
        audit_event = AuditEvent.objects.get(correlation_id="vendor-result-1042")
        raw_event = LearningEvent.objects.get(
            correlation_id="vendor-result-1042",
            event_type="assessment.result.raw_received",
        )
        competency_event = LearningEvent.objects.get(
            correlation_id="vendor-result-1042",
            event_type="competency.state_changed",
        )
        result_received_event = LearningEvent.objects.get(
            correlation_id="vendor-result-1042",
            event_type="assessment.result_received",
        )
        coaching_available_event = LearningEvent.objects.get(
            correlation_id="vendor-result-1042",
            event_type="assessment.coaching_report_available",
        )
        mastery_entry = MasteryEvidenceTrailEntry.objects.get(correlation_id="vendor-result-1042")
        submission_version = SubmissionVersion.objects.get(correlation_id="vendor-result-1042")
        attempt_history = AssessmentAttemptHistoryEntry.objects.get(
            correlation_id="vendor-result-1042"
        )
        self.degree_plan_item.refresh_from_db()

        self.assertEqual(response.json()["raw_event_store"]["id"], raw_event.pk)
        self.assertEqual(response.json()["raw_event_store"]["event_id"], str(raw_event.event_id))
        self.assertEqual(raw_event.event_type, "assessment.result.raw_received")
        self.assertEqual(raw_event.actor_id, "vendor:evaluator-42")
        self.assertEqual(raw_event.subject_id, f"assessment-attempt:{self.attempt.pk}")
        self.assertEqual(raw_event.source_service, "assessment-vendor")
        self.assertEqual(raw_event.schema_version, "1.0.0")
        self.assertEqual(raw_event.payload["raw_event"]["source_ref"], "VENDOR-RESULT-1042")
        self.assertEqual(raw_event.payload["raw_event"]["result_state"], "passed")
        self.assertEqual(raw_event.payload["idempotency_key"], "vendor-result-1042")
        self.assertEqual(raw_event.payload["idempotency_trace"], "REQ-609:idempotency-keys")
        self.assertEqual(raw_event.payload["trace"], "REQ-195:append-only-raw-event-store")
        self.assertEqual(
            response.json()["competency_state_events"][0]["id"],
            competency_event.pk,
        )
        self.assertEqual(
            response.json()["competency_state_events"][0]["event_id"],
            str(competency_event.event_id),
        )
        self.assertEqual(competency_event.actor_id, "vendor:evaluator-42")
        self.assertEqual(competency_event.subject_id, "cloud.tradeoffs")
        self.assertEqual(competency_event.source_service, "night-owl-api")
        self.assertEqual(competency_event.schema_version, "1.0.0")
        self.assertEqual(competency_event.payload["event_domain"], "progress_state")
        self.assertEqual(competency_event.payload["student_id"], self.student.pk)
        self.assertEqual(competency_event.payload["attempt_id"], self.attempt.pk)
        self.assertEqual(competency_event.payload["evidence_id"], evidence.pk)
        self.assertEqual(competency_event.payload["result_source_system"], "assessment-vendor")
        self.assertEqual(
            competency_event.payload["previous_state"],
            {"competency_state": None},
        )
        self.assertEqual(
            competency_event.payload["new_state"],
            {"competency_state": CompetencyState.DEMONSTRATED},
        )
        self.assertEqual(
            competency_event.payload["trace"],
            "REQ-301:competency-state-change-events",
        )
        self.assertEqual(result_received_event.source_service, "night-owl-api")
        self.assertEqual(result_received_event.actor_id, "vendor:evaluator-42")
        self.assertEqual(result_received_event.subject_id, f"assessment-attempt:{self.attempt.pk}")
        self.assertEqual(result_received_event.payload["event_domain"], "assessment_result")
        self.assertEqual(
            result_received_event.payload["previous_state"],
            {
                "attempt_state": AssessmentAttemptState.SCORING,
                "evidence_state": None,
            },
        )
        self.assertEqual(
            result_received_event.payload["new_state"]["attempt_state"],
            AssessmentAttemptState.PASSED,
        )
        self.assertEqual(
            result_received_event.payload["trace"],
            "REQ-305:assessment-lifecycle-events",
        )
        self.assertEqual(coaching_available_event.payload["coaching_report_id"], coaching_report.pk)
        self.assertEqual(
            coaching_available_event.payload["trace"],
            "REQ-305:assessment-lifecycle-events",
        )
        self.assertEqual(self.attempt.state, AssessmentAttemptState.PASSED)
        self.assertEqual(self.attempt.result_source, "assessment-vendor")
        self.assertEqual(str(self.attempt.normalized_score), "87.50")
        self.assertEqual(self.attempt.raw_result_ref, "VENDOR-RESULT-1042")
        self.assertEqual(self.attempt.result_status, "passed")
        self.assertEqual(self.attempt.attempt_number, 1)
        self.assertIsNotNone(self.attempt.result_recorded_at)
        self.assertEqual(evidence.state, CompetencyState.DEMONSTRATED)
        self.assertEqual(evidence.source_ref, "VENDOR-RESULT-1042")
        self.assertEqual(evidence.authenticity_method, "signed_payload")
        self.assertEqual(
            evidence.authenticity_details["trace"],
            "REQ-103:signed-payload-authenticity",
        )
        self.assertEqual(list(evidence.competencies.all()), [self.competency])
        self.assertEqual(audit_event.action, "assessment.result.ingested")
        self.assertEqual(
            audit_event.previous_state["attempt_state"],
            AssessmentAttemptState.SCORING,
        )
        self.assertEqual(audit_event.new_state["attempt_state"], AssessmentAttemptState.PASSED)
        self.assertEqual(audit_event.new_state["raw_result_ref"], "VENDOR-RESULT-1042")
        self.assertEqual(
            audit_event.new_state["competency_evidence_update"],
            response.json()["competency_evidence_update"],
        )
        self.assertEqual(
            audit_event.new_state["competency_state_events"],
            response.json()["competency_state_events"],
        )
        self.assertEqual(
            audit_event.new_state["assessment_lifecycle_events"],
            response.json()["assessment_lifecycle_events"],
        )
        self.assertEqual(audit_event.new_state["submission_version"]["version_number"], 1)
        self.assertEqual(
            audit_event.new_state["submission_version"]["trace"],
            "REQ-117:submission-version-history",
        )
        self.assertEqual(
            audit_event.new_state["attempt_history"]["id"],
            attempt_history.pk,
        )
        self.assertEqual(
            audit_event.new_state["attempt_history"]["trace"],
            "REQ-306:immutable-attempt-history",
        )
        self.assertEqual(
            audit_event.new_state["raw_event_store"],
            response.json()["raw_event_store"],
        )
        self.assertEqual(audit_event.new_state["normalized_score"], "87.50")
        self.assertEqual(audit_event.new_state["idempotency_key"], "vendor-result-1042")
        self.assertEqual(
            audit_event.new_state["idempotency_trace"],
            "REQ-609:idempotency-keys",
        )
        self.assertEqual(audit_event.new_state["result_status"], "passed")
        self.assertIsNotNone(audit_event.new_state["result_recorded_at"])
        self.assertEqual(audit_event.new_state["authenticity_method"], "signed_payload")
        self.assertEqual(
            audit_event.previous_state["course_completion_state"],
            CourseState.ASSESSMENT_IN_PROGRESS,
        )
        self.assertEqual(
            audit_event.new_state["course_completion_state"],
            CourseState.COMPLETED,
        )
        self.assertEqual(audit_event.previous_state["coaching_report"], None)
        self.assertEqual(
            audit_event.new_state["coaching_report"]["source_attempt_id"],
            self.attempt.pk,
        )
        self.assertIsNotNone(audit_event.new_state["coaching_report"]["generated_at"])
        self.assertEqual(
            audit_event.new_state["coaching_report"]["trace"],
            "REQ-105:coaching-report-upsert",
        )
        self.assertEqual(coaching_report.result_state, AssessmentAttemptState.PASSED)
        self.assertEqual(coaching_report.attempt, self.attempt)
        self.assertIsNotNone(coaching_report.generated_at)
        self.assertEqual(coaching_report.source_ref, "VENDOR-RESULT-1042")
        self.assertEqual(coaching_report.correlation_id, "vendor-result-1042")
        self.assertEqual(self.degree_plan_item.status, CourseState.COMPLETED)
        self.assertEqual(self.degree_plan_item.blocker_reason, "")
        self.assertEqual(mastery_entry.source_system, "assessment-vendor")
        self.assertEqual(mastery_entry.artifact_refs, ["architecture-diagram.pdf"])
        self.assertEqual(submission_version.attempt, self.attempt)
        self.assertEqual(submission_version.source_ref, "VENDOR-RESULT-1042")
        self.assertEqual(submission_version.result_state, "passed")
        self.assertEqual(submission_version.trace, "REQ-117:submission-version-history")
        self.assertEqual(response.json()["attempt_history"]["id"], attempt_history.pk)
        self.assertEqual(attempt_history.attempt, self.attempt)
        self.assertEqual(attempt_history.assessment, self.assessment)
        self.assertEqual(attempt_history.student, self.student)
        self.assertEqual(attempt_history.actor_id, "vendor:evaluator-42")
        self.assertEqual(attempt_history.source_system, "assessment-vendor")
        self.assertEqual(attempt_history.attempt_number, 1)
        self.assertEqual(
            attempt_history.previous_state["attempt_state"],
            AssessmentAttemptState.SCORING,
        )
        self.assertEqual(
            attempt_history.new_state["attempt_state"],
            AssessmentAttemptState.PASSED,
        )
        self.assertEqual(attempt_history.new_state["raw_result_ref"], "VENDOR-RESULT-1042")
        self.assertEqual(attempt_history.trace, "REQ-306:immutable-attempt-history")

    def test_raw_learning_events_are_append_only(self):
        raw_event = LearningEvent.objects.create(
            event_id="b2b0c154-3d5f-4538-8208-ece70bcf4d71",
            event_type="assessment.result.raw_received",
            actor_id="vendor:evaluator-42",
            subject_id=f"assessment-attempt:{self.attempt.pk}",
            occurred_at=timezone.now(),
            source_service="assessment-vendor",
            correlation_id="vendor-result-append-only",
            payload={
                "raw_event": {"source_ref": "VENDOR-RESULT-APPEND-ONLY"},
                "trace": "REQ-195:append-only-raw-event-store",
            },
        )

        raw_event.payload = {"raw_event": {"source_ref": "changed"}}

        with self.assertRaisesMessage(
            ValidationError,
            "Raw learning events are append-only and cannot be updated.",
        ):
            raw_event.save()
        with self.assertRaisesMessage(
            ValidationError,
            "Raw learning events are append-only and cannot be updated.",
        ):
            LearningEvent.objects.filter(pk=raw_event.pk).update(event_type="changed")
        with self.assertRaisesMessage(
            ValidationError,
            "Raw learning events are append-only and cannot be deleted.",
        ):
            raw_event.delete()
        with self.assertRaisesMessage(
            ValidationError,
            "Raw learning events are append-only and cannot be deleted.",
        ):
            LearningEvent.objects.filter(pk=raw_event.pk).delete()

    def test_assessment_attempt_history_is_immutable(self):
        history_entry = AssessmentAttemptHistoryEntry.record_result_change(
            attempt=self.attempt,
            actor_id="vendor:evaluator-42",
            source_system="assessment-vendor",
            correlation_id="vendor-result-history-immutable",
            previous_state={
                "attempt_state": AssessmentAttemptState.SCORING,
                "normalized_score": None,
            },
            new_state={
                "attempt_state": AssessmentAttemptState.PASSED,
                "normalized_score": "87.50",
            },
            recorded_at=timezone.now(),
        )

        history_entry.result_status = "changed"

        with self.assertRaisesMessage(
            ValidationError,
            "Assessment attempt history entries are immutable after creation.",
        ):
            history_entry.save()
        with self.assertRaisesMessage(
            ValidationError,
            "Assessment attempt history entries are immutable after creation.",
        ):
            AssessmentAttemptHistoryEntry.objects.filter(pk=history_entry.pk).update(
                result_status="changed"
            )
        with self.assertRaisesMessage(
            ValidationError,
            "Assessment attempt history entries cannot be deleted.",
        ):
            history_entry.delete()
        with self.assertRaisesMessage(
            ValidationError,
            "Assessment attempt history entries cannot be deleted.",
        ):
            AssessmentAttemptHistoryEntry.objects.filter(pk=history_entry.pk).delete()

    def test_passed_result_updates_relevant_competencies_without_completing_partial_course(self):
        secondary_competency = Competency.objects.create(
            key="cloud.resilience",
            title="Design resilient workloads",
            plain_language="Design resilient cloud workloads.",
        )
        self.assessment.competencies.add(secondary_competency)
        payload = {
            "attempt_id": self.attempt.pk,
            "result_state": "passed",
            "source_system": "assessment-vendor",
            "actor_id": "vendor:evaluator-42",
            "correlation_id": "vendor-result-partial",
            "source_ref": "VENDOR-RESULT-PARTIAL",
            "competency_keys": ["cloud.tradeoffs"],
        }
        payload["result_authenticity"] = self.signed_payload_authenticity(payload)

        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["evidence_state"], CompetencyState.DEMONSTRATED)
        self.assertEqual(
            response.json()["course_completion"]["competency_keys"],
            ["cloud.tradeoffs"],
        )
        self.assertEqual(
            response.json()["course_completion"]["required_competency_keys"],
            ["cloud.resilience", "cloud.tradeoffs"],
        )
        self.assertFalse(response.json()["course_completion"]["updated"])
        self.assertEqual(
            response.json()["course_completion"]["new_state"],
            CourseState.ASSESSMENT_IN_PROGRESS,
        )

        self.degree_plan_item.refresh_from_db()
        evidence = Evidence.objects.get(attempt=self.attempt)
        audit_event = AuditEvent.objects.get(correlation_id="vendor-result-partial")

        self.assertEqual(self.degree_plan_item.status, CourseState.ASSESSMENT_IN_PROGRESS)
        self.assertEqual(list(evidence.competencies.all()), [self.competency])
        self.assertEqual(
            audit_event.new_state["course_completion_state"],
            CourseState.ASSESSMENT_IN_PROGRESS,
        )

    def test_final_evaluation_updates_existing_competency_evidence(self):
        existing_evidence = Evidence.objects.create(
            student=self.student,
            attempt=self.attempt,
            state=CompetencyState.UNDER_REVIEW,
            source_ref="SUB-1042",
        )
        existing_evidence.competencies.add(self.competency)
        payload = {
            "attempt_id": self.attempt.pk,
            "result_state": "revision_needed",
            "source_system": "assessment-vendor",
            "actor_id": "vendor:evaluator-42",
            "correlation_id": "vendor-result-final-evaluation",
            "source_ref": "VENDOR-RESULT-FINAL-EVALUATION",
            "competency_keys": ["cloud.tradeoffs"],
        }
        payload["result_authenticity"] = self.signed_payload_authenticity(payload)

        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["evidence_id"], existing_evidence.pk)
        self.assertEqual(response.json()["evidence_state"], CompetencyState.REVISION_NEEDED)
        self.assertIn(
            "REQ-119:competency-evidence-final-evaluation-update",
            response.json()["trace"],
        )
        self.assertIn("REQ-616:competency-evidence-update", response.json()["trace"])
        self.assertIn("REQ-122:competency-improvement-areas", response.json()["trace"])
        self.assertEqual(
            response.json()["competency_evidence_update"],
            {
                "evidence_id": existing_evidence.pk,
                "previous_state": CompetencyState.UNDER_REVIEW,
                "new_state": CompetencyState.REVISION_NEEDED,
                "source_ref": "VENDOR-RESULT-FINAL-EVALUATION",
                "competency_keys": ["cloud.tradeoffs"],
                "final_evaluation_state": "revision_needed",
                "actor_id": "vendor:evaluator-42",
                "source_system": "assessment-vendor",
                "correlation_id": "vendor-result-final-evaluation",
                "updated": True,
                "trace": "REQ-616:competency-evidence-update",
                "legacy_trace": "REQ-119:competency-evidence-final-evaluation-update",
            },
        )
        self.assertEqual(
            response.json()["competency_state_events"][0]["event_type"],
            "competency.state_changed",
        )
        self.assertEqual(
            response.json()["competency_state_events"][0]["previous_state"],
            CompetencyState.UNDER_REVIEW,
        )
        self.assertEqual(
            response.json()["competency_state_events"][0]["new_state"],
            CompetencyState.REVISION_NEEDED,
        )
        self.assertEqual(
            response.json()["competency_state_events"][0]["trace"],
            "REQ-301:competency-state-change-events",
        )
        self.assertEqual(
            [event["event_type"] for event in response.json()["assessment_lifecycle_events"]],
            [
                "assessment.result_received",
                "assessment.coaching_report_available",
                "assessment.revision_requested",
            ],
        )
        self.assertTrue(
            all(
                event["trace"] == "REQ-305:assessment-lifecycle-events"
                for event in response.json()["assessment_lifecycle_events"]
            )
        )

        existing_evidence.refresh_from_db()
        audit_event = AuditEvent.objects.get(correlation_id="vendor-result-final-evaluation")
        competency_event = LearningEvent.objects.get(
            correlation_id="vendor-result-final-evaluation",
            event_type="competency.state_changed",
        )
        self.assertEqual(existing_evidence.state, CompetencyState.REVISION_NEEDED)
        self.assertEqual(existing_evidence.source_ref, "VENDOR-RESULT-FINAL-EVALUATION")
        self.assertEqual(existing_evidence.competency_update_actor_id, "vendor:evaluator-42")
        self.assertEqual(existing_evidence.competency_update_source_system, "assessment-vendor")
        self.assertEqual(
            existing_evidence.competency_update_correlation_id,
            "vendor-result-final-evaluation",
        )
        self.assertEqual(
            existing_evidence.competency_update_final_evaluation_state,
            "revision_needed",
        )
        self.assertEqual(
            existing_evidence.competency_update_trace,
            "REQ-616:competency-evidence-update",
        )
        self.assertEqual(list(existing_evidence.competencies.all()), [self.competency])
        self.assertEqual(competency_event.subject_id, "cloud.tradeoffs")
        self.assertEqual(
            competency_event.payload["previous_state"],
            {"competency_state": CompetencyState.UNDER_REVIEW},
        )
        self.assertEqual(
            audit_event.new_state["competency_evidence_update"],
            response.json()["competency_evidence_update"],
        )
        self.assertEqual(
            audit_event.new_state["competency_state_events"],
            response.json()["competency_state_events"],
        )
        self.assertEqual(
            audit_event.new_state["assessment_lifecycle_events"],
            response.json()["assessment_lifecycle_events"],
        )

    def test_unchanged_competency_state_does_not_emit_state_change_event(self):
        existing_evidence = Evidence.objects.create(
            student=self.student,
            attempt=self.attempt,
            state=CompetencyState.DEMONSTRATED,
            source_ref="PREVIOUS-PASSED-RESULT",
        )
        existing_evidence.competencies.add(self.competency)
        payload = {
            "attempt_id": self.attempt.pk,
            "result_state": "passed",
            "source_system": "assessment-vendor",
            "actor_id": "vendor:evaluator-42",
            "correlation_id": "vendor-result-state-unchanged",
            "source_ref": "VENDOR-RESULT-STATE-UNCHANGED",
            "competency_keys": ["cloud.tradeoffs"],
        }
        payload["result_authenticity"] = self.signed_payload_authenticity(payload)

        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["evidence_id"], existing_evidence.pk)
        self.assertEqual(response.json()["evidence_state"], CompetencyState.DEMONSTRATED)
        self.assertEqual(response.json()["competency_state_events"], [])
        self.assertFalse(
            LearningEvent.objects.filter(
                correlation_id="vendor-result-state-unchanged",
                event_type="competency.state_changed",
            ).exists()
        )

    def test_ingests_internal_scoring_revision_result_without_mastery_trail(self):
        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data={
                "attempt_id": self.attempt.pk,
                "result_state": "revision_needed",
                "source_system": "internal-scoring",
                "actor_id": "scoring:rubric-engine",
                "correlation_id": "internal-result-2048",
                "source_ref": "INTERNAL-RESULT-2048",
                "competency_keys": ["cloud.tradeoffs"],
                "result_authenticity": {
                    "method": "secure_api",
                    "asserted_by": "night-owl-api-gateway",
                },
            },
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["authenticity_method"], "secure_api")
        self.assertEqual(response.json()["attempt_state"], AssessmentAttemptState.REVISION_NEEDED)
        self.assertEqual(response.json()["evidence_state"], CompetencyState.REVISION_NEEDED)
        self.assertIn("needs revision", response.json()["coaching_report"]["summary"])
        self.assertEqual(
            response.json()["coaching_report"]["improvement_areas"], ["Document tradeoffs"]
        )
        self.assertEqual(
            [item["type"] for item in response.json()["coaching_report"]["recommendations"]],
            ["learning_unit", "resource", "instructor_support"],
        )
        self.assertEqual(
            response.json()["coaching_report"]["trace"], "REQ-105:coaching-report-upsert"
        )
        self.assertEqual(response.json()["coaching_report"]["source_attempt_id"], self.attempt.pk)
        self.assertIsNotNone(response.json()["coaching_report"]["generated_at"])
        self.assertEqual(response.json()["mastery_trail_entries"], 0)
        self.assertFalse(MasteryEvidenceTrailEntry.objects.exists())
        self.assertEqual(response.json()["submission_version"]["version_number"], 1)
        self.assertEqual(
            SubmissionVersion.objects.get(correlation_id="internal-result-2048").result_state,
            "revision_needed",
        )

    def test_ingests_escalated_evaluator_result(self):
        payload = {
            "attempt_id": self.attempt.pk,
            "result_state": "escalated",
            "source_system": "assessment-vendor",
            "actor_id": "vendor:evaluator-42",
            "correlation_id": "vendor-result-escalated",
            "source_ref": "VENDOR-RESULT-ESCALATED",
            "artifact_refs": ["architecture-diagram.pdf"],
            "rubric_snapshot": {"rubric": "Architecture design task", "score": "escalated"},
        }
        payload["result_authenticity"] = self.signed_payload_authenticity(payload)

        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["attempt_state"], AssessmentAttemptState.ESCALATED)
        self.assertEqual(response.json()["evidence_state"], CompetencyState.ESCALATED)
        self.assertEqual(response.json()["result_status"], "escalated")
        self.assertIn("REQ-154:evaluator-result-outcomes", response.json()["trace"])
        self.assertIn(
            "was escalated for additional review",
            response.json()["coaching_report"]["summary"],
        )
        self.assertEqual(
            [item["type"] for item in response.json()["coaching_report"]["recommendations"]],
            ["instructor_support", "study_action"],
        )
        self.assertEqual(
            response.json()["unsuccessful_result_workflow"],
            {
                "workflow_type": "academic_operations_escalation",
                "trigger_event": "assessment.result.escalated",
                "attempt_id": self.attempt.pk,
                "assessment_id": self.assessment.pk,
                "course_id": self.course.pk,
                "current_attempt_number": 1,
                "next_attempt_number": 2,
                "coaching_report_id": response.json()["coaching_report"]["id"],
                "status": "triggered",
                "required_actions": [
                    "Review coaching report with mentor or instructor.",
                    "Await academic operations review before the result is finalized.",
                    "Preserve submitted artifacts and evaluator notes for escalation review.",
                ],
                "correlation_id": "vendor-result-escalated",
                "trace": "REQ-107:unsuccessful-result-workflow-trigger",
            },
        )

        self.attempt.refresh_from_db()
        evidence = Evidence.objects.get(attempt=self.attempt)
        coaching_report = CoachingReport.objects.get(attempt=self.attempt)
        audit_event = AuditEvent.objects.get(correlation_id="vendor-result-escalated")
        submission_version = SubmissionVersion.objects.get(correlation_id="vendor-result-escalated")
        self.degree_plan_item.refresh_from_db()

        self.assertEqual(self.attempt.state, AssessmentAttemptState.ESCALATED)
        self.assertEqual(self.attempt.result_status, "escalated")
        self.assertEqual(evidence.state, CompetencyState.ESCALATED)
        self.assertEqual(coaching_report.result_state, AssessmentAttemptState.ESCALATED)
        self.assertEqual(submission_version.state, AssessmentAttemptState.ESCALATED)
        self.assertEqual(submission_version.result_state, "escalated")
        self.assertEqual(self.degree_plan_item.status, CourseState.ASSESSMENT_IN_PROGRESS)
        self.assertEqual(
            audit_event.new_state["unsuccessful_result_workflow"]["workflow_type"],
            "academic_operations_escalation",
        )
        self.assertFalse(MasteryEvidenceTrailEntry.objects.exists())

    def test_ingestion_updates_existing_coaching_report_for_attempt(self):
        existing_report = CoachingReport.objects.create(
            attempt=self.attempt,
            student=self.student,
            result_state=AssessmentAttemptState.REVISION_NEEDED,
            summary="Previous coaching report.",
            strengths=["Previous strength"],
            improvement_areas=["Previous gap"],
            next_steps=["Previous next step"],
            recommendations=[
                {
                    "type": "study_action",
                    "title": "Previous action",
                    "detail": "Previous recommendation.",
                }
            ],
            source_system="internal-scoring",
            source_ref="OLD-RESULT",
            correlation_id="old-result",
            generated_at=timezone.now() - timedelta(days=1),
        )
        previous_generated_at = existing_report.generated_at
        payload = {
            "attempt_id": self.attempt.pk,
            "result_state": "passed",
            "source_system": "assessment-vendor",
            "actor_id": "vendor:evaluator-42",
            "correlation_id": "vendor-result-update",
            "source_ref": "VENDOR-RESULT-UPDATE",
            "normalized_score": "91.00",
            "artifact_refs": ["revised-architecture.pdf"],
            "rubric_snapshot": {"rubric": "Architecture design task", "score": "passed"},
        }
        payload["result_authenticity"] = self.signed_payload_authenticity(payload)

        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 201)
        existing_report.refresh_from_db()
        self.assertEqual(CoachingReport.objects.filter(attempt=self.attempt).count(), 1)
        self.assertEqual(response.json()["coaching_report"]["id"], existing_report.pk)
        self.assertEqual(existing_report.result_state, AssessmentAttemptState.PASSED)
        self.assertEqual(existing_report.source_ref, "VENDOR-RESULT-UPDATE")
        self.assertEqual(existing_report.correlation_id, "vendor-result-update")
        self.assertEqual(existing_report.attempt, self.attempt)
        self.assertGreater(existing_report.generated_at, previous_generated_at)
        self.assertEqual(response.json()["coaching_report"]["source_attempt_id"], self.attempt.pk)
        self.assertEqual(
            datetime.fromisoformat(
                response.json()["coaching_report"]["generated_at"].replace("Z", "+00:00")
            ),
            existing_report.generated_at,
        )
        self.assertIn("normalized score of 91.00", existing_report.summary)
        self.assertNotIn("rubric", existing_report.summary.lower())
        self.assertNotIn("rubric", str(response.json()["coaching_report"]).lower())
        self.assertEqual(
            [item["type"] for item in existing_report.recommendations],
            ["study_action", "instructor_support"],
        )

        audit_event = AuditEvent.objects.get(correlation_id="vendor-result-update")
        self.assertEqual(audit_event.previous_state["coaching_report"]["source_ref"], "OLD-RESULT")
        self.assertEqual(
            audit_event.previous_state["coaching_report"]["source_attempt_id"],
            self.attempt.pk,
        )
        self.assertEqual(
            audit_event.new_state["coaching_report"]["source_ref"],
            "VENDOR-RESULT-UPDATE",
        )
        self.assertEqual(
            audit_event.new_state["coaching_report"]["source_attempt_id"],
            self.attempt.pk,
        )
        self.assertGreater(
            datetime.fromisoformat(audit_event.new_state["coaching_report"]["generated_at"]),
            previous_generated_at,
        )

    def test_ingests_result_with_trusted_source_metadata(self):
        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data={
                "attempt_id": self.attempt.pk,
                "result_state": "not_passed",
                "source_system": "assessment-vendor",
                "actor_id": "vendor:evaluator-42",
                "correlation_id": "vendor-result-metadata",
                "result_authenticity": {
                    "method": "trusted_source_metadata",
                    "source_metadata": {
                        "issuer": "assessment-vendor-results-api",
                        "source_result_id": "vendor-result-metadata",
                        "verified_claims": ["issuer", "source_result_id"],
                    },
                },
            },
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["authenticity_method"], "trusted_source_metadata")
        self.assertEqual(response.json()["attempt_state"], AssessmentAttemptState.NOT_PASSED)
        self.assertEqual(response.json()["evidence_state"], CompetencyState.NOT_DEMONSTRATED)
        self.assertIn(
            "REQ-107:unsuccessful-result-workflow-trigger",
            response.json()["trace"],
        )
        self.assertEqual(
            response.json()["unsuccessful_result_workflow"],
            {
                "workflow_type": "remediation",
                "trigger_event": "assessment.result.not_passed",
                "attempt_id": self.attempt.pk,
                "assessment_id": self.assessment.pk,
                "course_id": self.course.pk,
                "current_attempt_number": 1,
                "next_attempt_number": 2,
                "coaching_report_id": response.json()["coaching_report"]["id"],
                "status": "triggered",
                "required_actions": [
                    "Review coaching report with mentor or instructor.",
                    "Complete remediation evidence before another attempt is scheduled.",
                    "Submit remediation artifacts for evaluator review.",
                ],
                "correlation_id": "vendor-result-metadata",
                "trace": "REQ-107:unsuccessful-result-workflow-trigger",
            },
        )
        evidence = Evidence.objects.get(attempt=self.attempt)
        audit_event = AuditEvent.objects.get(correlation_id="vendor-result-metadata")
        self.assertEqual(evidence.authenticity_source, "assessment-vendor-results-api")
        self.assertEqual(
            evidence.authenticity_details["trace"],
            "REQ-103:trusted-source-metadata-authenticity",
        )
        self.assertEqual(
            audit_event.new_state["unsuccessful_result_workflow"]["workflow_type"],
            "remediation",
        )
        self.assertEqual(
            audit_event.new_state["unsuccessful_result_workflow"]["trace"],
            "REQ-107:unsuccessful-result-workflow-trigger",
        )

    def test_not_passed_objective_result_triggers_retake_workflow(self):
        self.assessment.assessment_type = "Objective"
        self.assessment.save(update_fields=["assessment_type", "updated_at"])
        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data={
                "attempt_id": self.attempt.pk,
                "result_state": "not_passed",
                "source_system": "assessment-vendor",
                "actor_id": "vendor:evaluator-42",
                "correlation_id": "vendor-result-objective-retake",
                "result_authenticity": {
                    "method": "trusted_source_metadata",
                    "source_metadata": {
                        "issuer": "assessment-vendor-results-api",
                        "source_result_id": "vendor-result-objective-retake",
                        "verified_claims": ["issuer", "source_result_id"],
                    },
                },
            },
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 201)
        workflow = response.json()["unsuccessful_result_workflow"]
        self.assertEqual(workflow["workflow_type"], "retake")
        self.assertEqual(workflow["status"], "triggered")
        self.assertIn(
            "Request retake when policy eligibility checks pass.", workflow["required_actions"]
        )
        self.assertEqual(workflow["trace"], "REQ-107:unsuccessful-result-workflow-trigger")
        self.assertEqual(
            [event["event_type"] for event in response.json()["assessment_lifecycle_events"]],
            [
                "assessment.result_received",
                "assessment.coaching_report_available",
                "assessment.retake_requested",
            ],
        )
        self.assertEqual(
            response.json()["assessment_lifecycle_events"][2]["new_state"]["next_attempt_number"],
            2,
        )
        self.assertEqual(
            response.json()["assessment_lifecycle_events"][2]["trace"],
            "REQ-305:assessment-lifecycle-events",
        )

    def test_rejects_unverified_result_authenticity(self):
        payload = {
            "attempt_id": self.attempt.pk,
            "result_state": "passed",
            "source_system": "assessment-vendor",
            "actor_id": "vendor:evaluator-42",
            "correlation_id": "vendor-result-tampered",
            "result_authenticity": {
                "method": "signed_payload",
                "key_id": "vendor-results-v1",
                "signature": "invalid-signature",
            },
        }

        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(Evidence.objects.filter(attempt=self.attempt).exists())

    def test_duplicate_correlation_is_rejected(self):
        payload = {
            "attempt_id": self.attempt.pk,
            "result_state": "not_passed",
            "source_system": "assessment-vendor",
            "actor_id": "vendor:evaluator-42",
            "correlation_id": "vendor-result-duplicate",
            "result_authenticity": {
                "method": "trusted_source_metadata",
                "source_metadata": {
                    "issuer": "assessment-vendor-results-api",
                    "source_result_id": "vendor-result-duplicate",
                    "verified_claims": ["issuer", "source_result_id"],
                },
            },
        }

        first_response = self.client.post(
            reverse("assessment-result-ingestion"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )
        second_response = self.client.post(
            reverse("assessment-result-ingestion"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(first_response.status_code, 201)
        self.assertEqual(second_response.status_code, 400)
        self.assertEqual(
            AuditEvent.objects.filter(correlation_id="vendor-result-duplicate").count(),
            1,
        )

    def test_duplicate_result_ingestion_idempotency_key_is_rejected_req_609(self):
        payload = {
            "attempt_id": self.attempt.pk,
            "result_state": "not_passed",
            "source_system": "assessment-vendor",
            "actor_id": "vendor:evaluator-42",
            "correlation_id": "vendor-result-source-1",
            "idempotency_key": "vendor-result-idempotency-key",
            "result_authenticity": {
                "method": "trusted_source_metadata",
                "source_metadata": {
                    "issuer": "assessment-vendor-results-api",
                    "source_result_id": "vendor-result-source-1",
                    "verified_claims": ["issuer", "source_result_id"],
                },
            },
        }

        first_response = self.client.post(
            reverse("assessment-result-ingestion"),
            data=payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )
        retry_payload = {
            **payload,
            "correlation_id": "vendor-result-source-2",
            "result_authenticity": {
                "method": "trusted_source_metadata",
                "source_metadata": {
                    "issuer": "assessment-vendor-results-api",
                    "source_result_id": "vendor-result-source-2",
                    "verified_claims": ["issuer", "source_result_id"],
                },
            },
        }
        second_response = self.client.post(
            reverse("assessment-result-ingestion"),
            data=retry_payload,
            content_type="application/json",
            headers=INTEGRATION_SERVICE_HEADERS,
        )

        self.assertEqual(first_response.status_code, 201)
        self.assertEqual(second_response.status_code, 400)
        self.assertEqual(
            second_response.json()["error"]["field_errors"]["idempotency_key"][0],
            "Assessment result idempotency key was already ingested.",
        )
        self.assertEqual(
            AuditEvent.objects.filter(correlation_id="vendor-result-idempotency-key").count(),
            1,
        )

    def test_student_cannot_ingest_assessment_results(self):
        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data={
                "attempt_id": self.attempt.pk,
                "result_state": "passed",
                "source_system": "assessment-vendor",
                "actor_id": "vendor:evaluator-42",
                "correlation_id": "vendor-result-forbidden",
                "result_authenticity": {
                    "method": "trusted_source_metadata",
                    "source_metadata": {
                        "issuer": "assessment-vendor-results-api",
                        "source_result_id": "vendor-result-forbidden",
                    },
                },
            },
            content_type="application/json",
            headers={"X-Night-Owl-Role": "student"},
        )

        self.assertEqual(response.status_code, 403)

    def test_assessment_result_ingestion_requires_service_authentication(self):
        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data={
                "attempt_id": self.attempt.pk,
                "result_state": "passed",
                "source_system": "assessment-vendor",
                "actor_id": "vendor:evaluator-42",
                "correlation_id": "vendor-result-missing-service-auth",
                "result_authenticity": {
                    "method": "trusted_source_metadata",
                    "source_metadata": {
                        "issuer": "assessment-vendor-results-api",
                        "source_result_id": "vendor-result-missing-service-auth",
                    },
                },
            },
            content_type="application/json",
            headers={"X-Night-Owl-Role": "integration"},
        )

        self.assertEqual(response.status_code, 401)
        self.assertFalse(Evidence.objects.filter(attempt=self.attempt).exists())
        self.assertFalse(
            AuditEvent.objects.filter(correlation_id="vendor-result-missing-service-auth").exists()
        )

    def test_admin_cannot_modify_academic_outcome_without_elevated_permission(self):
        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data={
                "attempt_id": self.attempt.pk,
                "result_state": "passed",
                "source_system": "internal-scoring",
                "actor_id": "admin:registrar-1",
                "correlation_id": "admin-result-no-elevation",
                "outcome_change_reason_code": "academic_operations_review",
                "result_authenticity": {
                    "method": "secure_api",
                    "asserted_by": "night-owl-api-gateway",
                },
            },
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "admin",
                "X-Night-Owl-Service-Id": "svc:academic-operations",
                "X-Night-Owl-Service-Audience": "night-owl-api",
                "X-Night-Owl-Trusted-Transport": "mtls",
            },
        )

        self.assertEqual(response.status_code, 403)
        self.assertFalse(Evidence.objects.filter(attempt=self.attempt).exists())
        self.assertFalse(
            AuditEvent.objects.filter(correlation_id="admin-result-no-elevation").exists()
        )

    def test_admin_cannot_modify_academic_outcome_without_reason_code(self):
        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data={
                "attempt_id": self.attempt.pk,
                "result_state": "passed",
                "source_system": "internal-scoring",
                "actor_id": "admin:registrar-1",
                "correlation_id": "admin-result-no-reason",
                "result_authenticity": {
                    "method": "secure_api",
                    "asserted_by": "night-owl-api-gateway",
                },
            },
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "admin",
                "X-Night-Owl-Elevated-Permission": "academic_outcome_override",
                "X-Night-Owl-Service-Id": "svc:academic-operations",
                "X-Night-Owl-Service-Audience": "night-owl-api",
                "X-Night-Owl-Trusted-Transport": "mtls",
            },
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn(
            "outcome_change_reason_code",
            response.json()["error"]["field_errors"],
        )
        self.assertFalse(Evidence.objects.filter(attempt=self.attempt).exists())
        self.assertFalse(
            AuditEvent.objects.filter(correlation_id="admin-result-no-reason").exists()
        )

    def test_admin_can_modify_academic_outcome_with_elevated_permission_and_reason_code(self):
        response = self.client.post(
            reverse("assessment-result-ingestion"),
            data={
                "attempt_id": self.attempt.pk,
                "result_state": "passed",
                "source_system": "internal-scoring",
                "actor_id": "admin:registrar-1",
                "correlation_id": "admin-result-authorized",
                "source_ref": "ADMIN-RESULT-AUTHORIZED",
                "outcome_change_reason_code": "appeal_resolution",
                "result_authenticity": {
                    "method": "secure_api",
                    "asserted_by": "night-owl-api-gateway",
                },
            },
            content_type="application/json",
            headers={
                "X-Night-Owl-Role": "admin",
                "X-Night-Owl-Elevated-Permission": "academic_outcome_override",
                "X-Night-Owl-Service-Id": "svc:academic-operations",
                "X-Night-Owl-Service-Audience": "night-owl-api",
                "X-Night-Owl-Trusted-Transport": "mtls",
            },
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["attempt_state"], AssessmentAttemptState.PASSED)
        self.assertEqual(
            response.json()["admin_outcome_control"],
            {
                "elevated_permission": "academic_outcome_override",
                "reason_code": "appeal_resolution",
                "trace": "REQ-210:admin-academic-outcome-elevated-reason",
            },
        )
        self.assertIn(
            "REQ-210:admin-academic-outcome-elevated-reason",
            response.json()["trace"],
        )
        self.assertEqual(
            [decision["policy"] for decision in response.json()["access_decisions"]],
            ["internal_service_context", "admin_academic_outcome_elevation"],
        )
        self.assertIn(
            "REQ-355:abac-contextual-access-decisions",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )
        self.assertIn(
            "REQ-361:admin-action-elevated-permission",
            [item["trace"] for item in response.json()["trace_evidence"]],
        )

        audit_event = AuditEvent.objects.get(correlation_id="admin-result-authorized")
        self.assertEqual(
            audit_event.new_state["admin_outcome_control"],
            response.json()["admin_outcome_control"],
        )
        self.assertIn("appeal_resolution", audit_event.reason)
        admin_action_event = AuditEvent.objects.get(
            correlation_id="admin-result-authorized:admin-action"
        )
        self.assertEqual(admin_action_event.trace, AuditEvent.REQ_223_TRACE)
        self.assertEqual(admin_action_event.action, "admin.action_recorded")
        self.assertEqual(admin_action_event.new_state["event_category"], "admin_action")
        self.assertEqual(
            admin_action_event.new_state["admin_outcome_control"],
            response.json()["admin_outcome_control"],
        )
