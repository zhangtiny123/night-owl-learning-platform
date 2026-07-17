import uuid
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from threading import Barrier
from typing import Any, cast

from django.db import close_old_connections
from django.test import override_settings

from api.models import AuditEvent, CanonicalEventIdempotencyKey, LearningEvent
from api.test_support import (
    AuthenticatedTestCase,
    AuthenticatedTransactionTestCase,
    bearer_headers,
)
from api.v1.integration.application import CanonicalEvent, DuplicateCanonicalEvent
from api.v1.integration.persistence import DjangoCanonicalEventRepository

from .contract_assertions import assert_openapi_response


class V1OperationsAndIntegrationTests(AuthenticatedTestCase):
    def setUp(self) -> None:
        self.admin_headers = bearer_headers(role="admin", actor_id="admin:v1-operator")
        self.service_headers = {
            "X-Night-Owl-Role": "integration",
            "X-Night-Owl-Service-Id": "svc:integration-gateway",
        }
        self.event_payload = {
            "event_id": str(uuid.uuid4()),
            "event_type": "learning_unit.completed",
            "event_domain": "learning_activity",
            "actor_id": "student:v1-owner",
            "subject_id": "learning-unit:modular-monolith",
            "timestamp": "2026-07-16T18:00:00Z",
            "source_service": "school-lms",
            "correlation_id": "v1-learning-unit-completed",
            "schema_version": "1.0.0",
            "previous_state": {"completion_percent": 25},
            "new_state": {"completion_percent": 100},
            "reason": "The learner completed the unit.",
            "payload": {"course_code": "REC-101"},
        }

    def test_admin_reads_immutable_audit_records(self) -> None:
        event = AuditEvent.objects.create(
            actor_id="student:v1-owner",
            subject_id="course:REC-101",
            action="course.opened",
            source_system="night-owl-api",
            correlation_id="v1-course-opened",
            previous_state=cast(Any, {}),
            new_state=cast(Any, {"opened": True}),
            reason="Student opened an enrolled course.",
        )

        response = self.client.get(
            "/api/v1/admin/audit-events?limit=10",
            headers=self.admin_headers,
        )

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/admin/audit-events", "get", response)
        self.assertEqual(response.json()["data"]["count"], 1)
        self.assertEqual(response.json()["data"]["items"][0]["id"], event.pk)
        self.assertEqual(response.json()["data"]["items"][0]["action"], "course.opened")

    def test_audit_and_health_routes_are_admin_only(self) -> None:
        student_headers = bearer_headers(role="student", actor_id="student:v1-owner")

        audit_response = self.client.get(
            "/api/v1/admin/audit-events",
            headers=student_headers,
        )
        health_response = self.client.get(
            "/api/v1/admin/platform-health",
            headers=student_headers,
        )

        self.assertEqual(audit_response.status_code, 403)
        self.assertEqual(health_response.status_code, 403)

    @override_settings(READINESS_DEPENDENCIES={})
    def test_admin_platform_health_reports_real_database_and_cache_checks(self) -> None:
        response = self.client.get(
            "/api/v1/admin/platform-health",
            headers=self.admin_headers,
        )

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/admin/platform-health", "get", response)
        self.assertEqual(response.json()["data"]["status"], "ready")
        checks = {check["name"]: check["status"] for check in response.json()["data"]["checks"]}
        self.assertEqual(checks, {"database": "up", "cache": "up"})

    def test_signed_service_accepts_and_admin_can_read_a_schema_valid_event(self) -> None:
        create_response = self.client.post(
            "/api/v1/integrations/activity-events",
            data=self.event_payload,
            content_type="application/json",
            headers=self.service_headers,
        )
        list_response = self.client.get(
            "/api/v1/integrations/activity-events",
            headers=self.admin_headers,
        )

        self.assertEqual(create_response.status_code, 201)
        assert_openapi_response("/integrations/activity-events", "post", create_response)
        self.assertEqual(create_response.json()["data"]["schema_version"], "1.0.0")
        self.assertEqual(list_response.status_code, 200)
        assert_openapi_response("/integrations/activity-events", "get", list_response)
        self.assertEqual(list_response.json()["data"]["count"], 1)
        self.assertEqual(
            list_response.json()["data"]["items"][0]["event_domain"],
            "learning_activity",
        )
        stored = LearningEvent.objects.get(correlation_id="v1-learning-unit-completed")
        self.assertEqual(stored.payload["contract"], "canonical-event-v1")
        self.assertTrue(
            CanonicalEventIdempotencyKey.objects.filter(
                correlation_id="v1-learning-unit-completed",
                event=stored,
            ).exists()
        )

    def test_event_ingestion_is_idempotent_by_correlation_id(self) -> None:
        first_response = self.client.post(
            "/api/v1/integrations/activity-events",
            data=self.event_payload,
            content_type="application/json",
            headers=self.service_headers,
        )
        duplicate_payload = {**self.event_payload, "event_id": str(uuid.uuid4())}
        duplicate_response = self.client.post(
            "/api/v1/integrations/activity-events",
            data=duplicate_payload,
            content_type="application/json",
            headers=self.service_headers,
        )

        self.assertEqual(first_response.status_code, 201)
        self.assertEqual(duplicate_response.status_code, 400)
        self.assertEqual(LearningEvent.objects.count(), 1)

    def test_event_identifiers_are_normalized_before_idempotency_reservation(self) -> None:
        padded_payload = {
            **self.event_payload,
            "event_type": " learning_unit.completed ",
            "event_domain": " learning_activity ",
            "actor_id": " student:v1-owner ",
            "subject_id": " learning-unit:modular-monolith ",
            "source_service": " school-lms ",
            "correlation_id": " v1-normalized-correlation ",
            "schema_version": " 1.0.0 ",
            "reason": " Learner completed the unit. ",
        }

        first_response = self.client.post(
            "/api/v1/integrations/activity-events",
            data=padded_payload,
            content_type="application/json",
            headers=self.service_headers,
        )
        retry_response = self.client.post(
            "/api/v1/integrations/activity-events",
            data={
                **self.event_payload,
                "event_id": str(uuid.uuid4()),
                "correlation_id": "v1-normalized-correlation",
            },
            content_type="application/json",
            headers=self.service_headers,
        )

        self.assertEqual(first_response.status_code, 201)
        self.assertEqual(retry_response.status_code, 400)
        stored = LearningEvent.objects.get(correlation_id="v1-normalized-correlation")
        self.assertEqual(stored.event_type, "learning_unit.completed")
        self.assertEqual(stored.actor_id, "student:v1-owner")
        self.assertEqual(stored.subject_id, "learning-unit:modular-monolith")
        self.assertEqual(stored.source_service, "school-lms")
        self.assertEqual(stored.schema_version, "1.0.0")
        self.assertEqual(LearningEvent.objects.count(), 1)

    def test_legacy_activity_is_reserved_and_projected_through_v1(self) -> None:
        legacy_payload = {
            "event_id": str(uuid.uuid4()),
            "event_type": "course.completed",
            "actor_id": "student:v1-owner",
            "subject_id": "course:REC-101",
            "occurred_at": "2026-07-16T17:00:00Z",
            "source_service": "legacy-lms",
            "correlation_id": self.event_payload["correlation_id"],
            "schema_version": "0.9.0",
            "payload": {
                "completion_percent": 100,
                "contact": {"name": "Avery Johnson"},
            },
        }

        legacy_response = self.client.post(
            "/api/integrations/activity-events",
            data=legacy_payload,
            content_type="application/json",
            headers=self.service_headers,
        )
        duplicate_response = self.client.post(
            "/api/v1/integrations/activity-events",
            data=self.event_payload,
            content_type="application/json",
            headers=self.service_headers,
        )
        list_response = self.client.get(
            "/api/v1/integrations/activity-events",
            headers=self.admin_headers,
        )

        self.assertEqual(legacy_response.status_code, 201)
        self.assertEqual(duplicate_response.status_code, 400)
        self.assertEqual(list_response.status_code, 200)
        assert_openapi_response("/integrations/activity-events", "get", list_response)
        item = list_response.json()["data"]["items"][0]
        self.assertEqual(item["correlation_id"], self.event_payload["correlation_id"])
        self.assertEqual(item["event_type"], "course.completed")
        self.assertEqual(item["event_domain"], "learning_activity")
        self.assertEqual(item["schema_version"], "1.0.0")
        self.assertEqual(item["payload"], {})
        stored_event = LearningEvent.objects.get(
            correlation_id=self.event_payload["correlation_id"]
        )
        self.assertNotIn("name", stored_event.payload.get("contact", {}))
        self.assertTrue(
            CanonicalEventIdempotencyKey.objects.filter(
                correlation_id=self.event_payload["correlation_id"],
                event=stored_event,
            ).exists()
        )

    def test_unrelated_learning_event_does_not_reserve_canonical_correlation(self) -> None:
        LearningEvent.objects.create(
            event_id=uuid.uuid4(),
            event_type="mentor.student_contacted",
            actor_id="mentor:v1-owner",
            subject_id=str(self.event_payload["subject_id"]),
            occurred_at="2026-07-16T17:00:00Z",
            source_service="mentor-support",
            correlation_id=str(self.event_payload["correlation_id"]),
            schema_version="1.0.0",
            payload=cast(Any, {"visibility": "student_shared"}),
        )

        response = self.client.post(
            "/api/v1/integrations/activity-events",
            data=self.event_payload,
            content_type="application/json",
            headers=self.service_headers,
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(
            CanonicalEventIdempotencyKey.objects.filter(
                correlation_id=self.event_payload["correlation_id"]
            ).count(),
            1,
        )
        self.assertEqual(
            LearningEvent.objects.filter(
                correlation_id=self.event_payload["correlation_id"]
            ).count(),
            2,
        )

    def test_event_contract_rejects_secret_bearing_payload_fields(self) -> None:
        invalid_payload = {
            **self.event_payload,
            "payload": {"access_token": "must-never-be-stored"},
        }

        response = self.client.post(
            "/api/v1/integrations/activity-events",
            data=invalid_payload,
            content_type="application/json",
            headers=self.service_headers,
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(LearningEvent.objects.count(), 0)

    def test_event_contract_rejects_nested_secret_bearing_fields(self) -> None:
        invalid_payload = {
            **self.event_payload,
            "payload": {"adapter": {"credentials": {"api_key": "must-never-be-stored"}}},
        }

        response = self.client.post(
            "/api/v1/integrations/activity-events",
            data=invalid_payload,
            content_type="application/json",
            headers=self.service_headers,
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(LearningEvent.objects.count(), 0)

    def test_event_contract_rejects_pii_and_noncanonical_payload_keys(self) -> None:
        invalid_events = (
            {**self.event_payload, "actor_id": "learner@example.test"},
            {**self.event_payload, "reason": "Password=must-never-be-stored"},
            {**self.event_payload, "payload": {"apiKey": "must-never-be-stored"}},
            {
                **self.event_payload,
                "payload": {"adapter": {"alternate_id": "123-45-6789"}},
            },
            {
                **self.event_payload,
                "payload": {"contact": {"name": "Avery Johnson"}},
            },
        )

        for event in invalid_events:
            with self.subTest(event=event):
                response = self.client.post(
                    "/api/v1/integrations/activity-events",
                    data=event,
                    content_type="application/json",
                    headers=self.service_headers,
                )

                self.assertEqual(response.status_code, 400)

        self.assertEqual(LearningEvent.objects.count(), 0)

    def test_event_list_uses_idempotency_reservations_and_acceptance_order(self) -> None:
        repository = DjangoCanonicalEventRepository()
        first = CanonicalEvent(
            event_id=str(uuid.uuid4()),
            event_type="learning_unit.completed",
            event_domain="learning_activity",
            actor_id="student:v1-owner",
            subject_id="learning-unit:first",
            timestamp="2026-07-16T20:00:00Z",
            source_service="school-lms",
            correlation_id="v1-accepted-first",
            schema_version="1.0.0",
            previous_state={},
            new_state={"completed": True},
            reason=None,
            payload={},
        )
        second = replace(
            first,
            event_id=str(uuid.uuid4()),
            subject_id="learning-unit:second",
            timestamp="2026-07-15T20:00:00Z",
            correlation_id="v1-accepted-second",
        )
        repository.append(first)
        LearningEvent.objects.create(
            event_id=uuid.uuid4(),
            event_type=first.event_type,
            actor_id=first.actor_id,
            subject_id="learning-unit:duplicate-backfill",
            occurred_at="2026-07-17T20:00:00Z",
            source_service=first.source_service,
            correlation_id=first.correlation_id,
            schema_version=first.schema_version,
            payload=cast(
                Any,
                {
                    "contract": "canonical-event-v1",
                    "event_domain": first.event_domain,
                    "previous_state": {},
                    "new_state": {"completed": True},
                    "reason": None,
                    "payload": {},
                },
            ),
        )
        repository.append(second)

        events = repository.latest(limit=10)

        self.assertEqual(
            tuple(event.event_id for event in events),
            (second.event_id, first.event_id),
        )

    def test_human_identity_cannot_impersonate_an_integration_service(self) -> None:
        response = self.client.post(
            "/api/v1/integrations/activity-events",
            data=self.event_payload,
            content_type="application/json",
            headers=bearer_headers(role="admin", actor_id="admin:v1-operator"),
        )

        self.assertEqual(response.status_code, 403)


class V1CanonicalEventConcurrencyTests(AuthenticatedTransactionTestCase):
    def test_same_correlation_is_accepted_once_under_concurrency(self) -> None:
        event = CanonicalEvent(
            event_id=str(uuid.uuid4()),
            event_type="learning_unit.completed",
            event_domain="learning_activity",
            actor_id="student:v1-concurrent",
            subject_id="learning-unit:concurrent",
            timestamp="2026-07-16T18:00:00Z",
            source_service="school-lms",
            correlation_id="v1-concurrent-correlation",
            schema_version="1.0.0",
            previous_state={"completion_percent": 25},
            new_state={"completion_percent": 100},
            reason="Concurrent idempotency verification.",
            payload={"course_code": "REC-101"},
        )
        events = (event, replace(event, event_id=str(uuid.uuid4())))
        start = Barrier(len(events))

        def append(candidate: CanonicalEvent) -> str:
            close_old_connections()
            try:
                start.wait(timeout=5)
                DjangoCanonicalEventRepository().append(candidate)
            except DuplicateCanonicalEvent:
                return "duplicate"
            finally:
                close_old_connections()
            return "accepted"

        with ThreadPoolExecutor(max_workers=2) as executor:
            outcomes = tuple(executor.map(append, events))

        self.assertCountEqual(outcomes, ("accepted", "duplicate"))
        self.assertEqual(
            LearningEvent.objects.filter(correlation_id=event.correlation_id).count(),
            1,
        )
