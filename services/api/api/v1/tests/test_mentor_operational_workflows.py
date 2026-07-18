import json
import uuid
from collections.abc import Mapping
from typing import Any, cast
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import override_settings
from django.utils import timezone

from api.integration_models import IntegrationOutboxEvent, IntegrationOutboxState
from api.models import (
    Assessment,
    AssessmentAttempt,
    AssessmentAttemptState,
    AssessmentType,
    AuditEvent,
    Course,
    CourseState,
    DegreePlan,
    DegreePlanItem,
    LearningEvent,
    MentorInteraction,
    MentorStudentAssignment,
    Program,
    StudentProfile,
)
from api.test_support import AuthenticatedTestCase, bearer_headers

from .contract_assertions import assert_openapi_response


class FakeEventPublisher:
    def __init__(self) -> None:
        self.envelopes: list[dict[str, Any]] = []
        self.received: list[Mapping[str, str]] = []
        self.deleted: list[str] = []

    def publish(self, envelope: Mapping[str, Any]) -> str:
        self.envelopes.append(dict(envelope))
        return "sns-message-m8"

    def dead_letter(self, pointer: Mapping[str, Any]) -> str:
        return "sqs-message-m8"

    def receive_dead_letters(self, limit: int) -> list[Mapping[str, str]]:
        return self.received[:limit]

    def delete_dead_letter(self, receipt_handle: str) -> None:
        self.deleted.append(receipt_handle)


class Milestone8FixtureMixin:
    assessment: Assessment
    course: Course
    program: Program

    def create_student(
        self,
        *,
        username: str,
        external_ref: str,
        first_name: str,
        attempt_state: str,
        course_status: str = CourseState.ACTIVE,
    ) -> StudentProfile:
        user = get_user_model().objects.create_user(
            username=username,
            first_name=first_name,
            last_name="Student",
        )
        student = StudentProfile.objects.create(
            user=user,
            program=self.program,
            program_name=self.program.title,
            external_ref=external_ref,
        )
        plan = DegreePlan.objects.create(
            student=student,
            program=self.program,
            program_name=self.program.title,
            active=True,
        )
        DegreePlanItem.objects.create(
            degree_plan=plan,
            course=self.course,
            status=course_status,
            term_label="Recovery term",
        )
        AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=student,
            attempt_number=1,
            state=attempt_state,
        )
        return student


class V1MentorWorkflowTests(Milestone8FixtureMixin, AuthenticatedTestCase):
    def setUp(self) -> None:
        self.program = Program.objects.create(
            code="M8-PROGRAM",
            title="Recovery Operations",
            credential="Certificate",
        )
        self.course = Course.objects.create(
            program=self.program,
            code="M801",
            title="Operational Recovery",
        )
        self.assessment = Assessment.objects.create(
            course=self.course,
            title="Recovery Check",
            assessment_type=AssessmentType.PERFORMANCE,
        )
        self.avery = self.create_student(
            username="m8-avery",
            external_ref="student:Avery",
            first_name="Avery",
            attempt_state=AssessmentAttemptState.REVISION_NEEDED,
        )
        self.jordan = self.create_student(
            username="m8-jordan",
            external_ref="student:Jordan",
            first_name="Jordan",
            attempt_state=AssessmentAttemptState.PASSED,
            course_status=CourseState.COMPLETED,
        )
        MentorStudentAssignment.objects.create(
            mentor_id="mentor:Morgan",
            mentor_name="Morgan Lee",
            student=self.avery,
        )
        MentorStudentAssignment.objects.create(
            mentor_id="mentor:Other",
            mentor_name="Other Mentor",
            student=self.jordan,
        )
        self.mentor_headers = bearer_headers(role="mentor", actor_id="mentor:Morgan")
        self.student_headers = bearer_headers(role="student", actor_id="student:Avery")
        self.admin_headers = bearer_headers(role="admin", actor_id="admin:Alex")

    def test_roster_is_assignment_scoped_and_returns_explainable_risk(self) -> None:
        response = self.client.get("/api/v1/mentor/roster", headers=self.mentor_headers)

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/mentor/roster", "get", response)
        self.assertEqual(response.json()["data"]["count"], 1)
        self.assertEqual(response.json()["data"]["queue_count"], 1)
        item = response.json()["data"]["items"][0]
        self.assertEqual(item["student_id"], self.avery.pk)
        self.assertEqual(item["risk_level"], "high")
        self.assertIn("revision", " ".join(item["risk_reasons"]).casefold())
        self.assertNotContains(response, "Jordan")

        self.assertEqual(
            self.client.get("/api/v1/mentor/roster", headers=self.student_headers).status_code,
            403,
        )
        self.assertEqual(
            self.client.get("/api/v1/mentor/roster", headers=self.admin_headers).status_code,
            403,
        )

    def test_mentor_cannot_open_or_write_an_unassigned_student(self) -> None:
        detail = self.client.get(
            f"/api/v1/mentor/students/{self.jordan.pk}",
            headers=self.mentor_headers,
        )
        mutation = self.client.post(
            f"/api/v1/mentor/students/{self.jordan.pk}/interactions",
            data={
                "interaction_type": "check_in",
                "channel": "student_portal",
                "note": "Private context for this interaction.",
                "student_summary": "We agreed on the next recovery step.",
                "visibility": "student_shared",
            },
            content_type="application/json",
            headers={**self.mentor_headers, "Idempotency-Key": "m8-unassigned-student"},
        )

        self.assertEqual(detail.status_code, 404)
        self.assertEqual(mutation.status_code, 404)
        self.assertEqual(MentorInteraction.objects.count(), 0)

    def test_interaction_recording_is_atomic_idempotent_and_student_safe(self) -> None:
        path = f"/api/v1/mentor/students/{self.avery.pk}/interactions"
        payload = {
            "interaction_type": "study_plan",
            "channel": "student_portal",
            "note": "A private note with details that must stay in the mentor workspace.",
            "student_summary": "We agreed to revise the recovery assessment this week.",
            "visibility": "student_shared",
        }
        headers = {**self.mentor_headers, "Idempotency-Key": "m8-shared-interaction"}

        created = self.client.post(
            path,
            data=payload,
            content_type="application/json",
            headers=headers,
        )
        replayed = self.client.post(
            path,
            data=payload,
            content_type="application/json",
            headers=headers,
        )
        conflict = self.client.post(
            path,
            data={**payload, "note": "A different private note."},
            content_type="application/json",
            headers=headers,
        )

        self.assertEqual(created.status_code, 201)
        self.assertEqual(replayed.status_code, 200)
        self.assertEqual(conflict.status_code, 409)
        assert_openapi_response("/mentor/students/{student_id}/interactions", "post", created)
        self.assertEqual(MentorInteraction.objects.count(), 1)
        self.assertEqual(AuditEvent.objects.filter(action="mentor.interaction_recorded").count(), 1)
        event = LearningEvent.objects.get(event_type="mentor.student_contacted")
        self.assertNotIn("note", event.payload)
        self.assertNotIn("student_summary", event.payload)
        self.assertNotIn("private note", json.dumps(event.payload).casefold())
        self.assertTrue(IntegrationOutboxEvent.objects.filter(event=event).exists())

        history = self.client.get("/api/v1/me/mentor-interactions", headers=self.student_headers)
        self.assertEqual(history.status_code, 200)
        self.assertEqual(history.json()["data"]["count"], 1)
        self.assertEqual(history.json()["data"]["items"][0]["summary"], payload["student_summary"])
        self.assertNotContains(history, payload["note"])


@override_settings(READINESS_DEPENDENCIES={}, OPTIONAL_READINESS_DEPENDENCIES={})
class V1OperationalWorkflowTests(AuthenticatedTestCase):
    def setUp(self) -> None:
        self.admin_headers = bearer_headers(role="admin", actor_id="admin:Alex")
        self.mentor_headers = bearer_headers(role="mentor", actor_id="mentor:Morgan")
        self.event = LearningEvent.objects.create(
            event_id=uuid.uuid4(),
            event_type="integration.request_failed",
            actor_id="system:integration",
            subject_id="integration:school-systems",
            occurred_at=timezone.now(),
            source_service="night-owl-api",
            correlation_id="m8-failed-event",
            schema_version="1.0.0",
            payload=cast(Any, {"event_domain": "integration", "safe_state": "failed"}),
        )
        self.outbox = IntegrationOutboxEvent.objects.create(
            event=self.event,
            state=IntegrationOutboxState.FAILED,
            attempt_count=1,
            last_error_code="timeouterror",
        )

    def test_platform_health_contains_safe_actionable_event_delivery_state(self) -> None:
        response = self.client.get(
            "/api/v1/admin/platform-health",
            headers=self.admin_headers,
        )

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/admin/platform-health", "get", response)
        delivery = response.json()["data"]["event_delivery"]
        self.assertEqual(delivery["status"], "degraded")
        self.assertEqual(delivery["counts"]["failed"], 1)
        self.assertEqual(delivery["actionable"][0]["outbox_id"], self.outbox.pk)
        self.assertNotContains(response, "safe_state")
        self.assertNotContains(response, "payload")
        self.assertEqual(
            self.client.get(
                "/api/v1/admin/platform-health",
                headers=self.mentor_headers,
            ).status_code,
            403,
        )

    @patch("api.v1.integration.outbox.SnsSqsEventPublisher.from_settings")
    def test_admin_retry_publishes_failed_row_and_records_audit(
        self, publisher_factory: Any
    ) -> None:
        publisher_factory.return_value = FakeEventPublisher()
        response = self.client.post(
            f"/api/v1/admin/integration-outbox/{self.outbox.pk}/retry",
            data={"reason": "Retry after confirming provider recovery."},
            content_type="application/json",
            headers={**self.admin_headers, "Idempotency-Key": "m8-retry-failed-event"},
        )

        self.assertEqual(response.status_code, 200)
        assert_openapi_response(
            "/admin/integration-outbox/{outbox_id}/retry",
            "post",
            response,
        )
        self.outbox.refresh_from_db()
        self.assertEqual(self.outbox.state, IntegrationOutboxState.PUBLISHED)
        audit = AuditEvent.objects.get(subject_id=f"integration-outbox:{self.outbox.pk}")
        self.assertEqual(audit.actor_id, "admin:Alex")
        self.assertEqual(audit.reason, "Retry after confirming provider recovery.")

        replay = self.client.post(
            f"/api/v1/admin/integration-outbox/{self.outbox.pk}/retry",
            data={"reason": "Retry after confirming provider recovery."},
            content_type="application/json",
            headers={**self.admin_headers, "Idempotency-Key": "m8-retry-failed-event"},
        )
        self.assertEqual(replay.status_code, 200)
        self.assertEqual(AuditEvent.objects.filter(subject_id=audit.subject_id).count(), 1)

    @patch("api.v1.integration.outbox.SnsSqsEventPublisher.from_settings")
    def test_admin_replays_dlq_pointer_with_operator_reason(self, publisher_factory: Any) -> None:
        self.outbox.state = IntegrationOutboxState.DEAD_LETTERED
        self.outbox.dead_lettered_at = timezone.now()
        self.outbox.save(update_fields=["state", "dead_lettered_at", "updated_at"])
        publisher = FakeEventPublisher()
        publisher.received = [
            {
                "body": json.dumps(
                    {
                        "outbox_id": self.outbox.pk,
                        "event_id": str(self.event.event_id),
                        "error_code": "timeouterror",
                        "attempts": 3,
                    }
                ),
                "receipt_handle": "m8-receipt",
            }
        ]
        publisher_factory.return_value = publisher

        response = self.client.post(
            "/api/v1/admin/integration-dlq/replay",
            data={"limit": 5, "reason": "Replay after resolving the school adapter incident."},
            content_type="application/json",
            headers=self.admin_headers,
        )

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/admin/integration-dlq/replay", "post", response)
        self.outbox.refresh_from_db()
        self.assertEqual(self.outbox.state, IntegrationOutboxState.PENDING)
        self.assertEqual(publisher.deleted, ["m8-receipt"])
        audit = AuditEvent.objects.get(subject_id=f"integration-outbox:{self.outbox.pk}")
        self.assertEqual(audit.reason, "Replay after resolving the school adapter incident.")

    def test_audit_search_is_bounded_and_admin_only(self) -> None:
        AuditEvent.record_admin_action(
            actor_id="admin:Alex",
            subject_id="integration-outbox:42",
            source_system="night-owl-operations",
            correlation_id="m8-search-target",
            previous_state={"state": "failed"},
            new_state={"state": "published"},
            reason="Recovered the failed integration event.",
        )
        AuditEvent.record_admin_action(
            actor_id="admin:Other",
            subject_id="integration-outbox:99",
            source_system="night-owl-operations",
            correlation_id="m8-unrelated",
            previous_state={},
            new_state={"state": "published"},
            reason="Unrelated operation.",
        )

        response = self.client.get(
            "/api/v1/admin/audit-events?q=m8-search-target&limit=20",
            headers=self.admin_headers,
        )

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/admin/audit-events", "get", response)
        self.assertEqual(response.json()["data"]["count"], 1)
        self.assertEqual(response.json()["data"]["items"][0]["correlation_id"], "m8-search-target")
        self.assertEqual(
            self.client.get(
                "/api/v1/admin/audit-events?q=m8-search-target",
                headers=self.mentor_headers,
            ).status_code,
            403,
        )
