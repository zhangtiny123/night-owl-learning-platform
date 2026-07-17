from typing import Any, cast

from django.contrib.auth import get_user_model
from django.db import connection
from django.test.utils import CaptureQueriesContext
from django.utils import timezone

from api.models import (
    Assessment,
    AssessmentAttempt,
    AuditEvent,
    CoachingReport,
    Competency,
    Course,
    DegreePlan,
    DegreePlanItem,
    Evidence,
    MasteryEvidenceTrailEntry,
    MentorInteraction,
    MentorInteractionVisibility,
    Program,
    StudentProfile,
)
from api.test_support import AuthenticatedTestCase, bearer_headers

from .contract_assertions import assert_openapi_response


class V1StudentAndStaffReadTests(AuthenticatedTestCase):
    def setUp(self) -> None:
        program = Program.objects.create(
            code="BS-V1-READS",
            title="V1 Read Models",
            credential="Bachelor of Science",
        )
        course = Course.objects.create(
            program=program,
            code="V1R-101",
            title="Versioned Read Models",
        )
        self.competency = Competency.objects.create(
            key="V1-CONTRACT",
            title="Use a stable API contract",
            plain_language="Read persisted state through a versioned contract.",
        )
        self.competency.courses.add(course)
        self.assessment = Assessment.objects.create(
            course=course,
            title="Stable Contract Assessment",
            assessment_type="Performance",
        )
        self.assessment.competencies.add(self.competency)
        self.program = program
        self.course = course

        owner_user = get_user_model().objects.create_user(username="v1-read-owner")
        self.owner = StudentProfile.objects.create(
            user=owner_user,
            program=program,
            program_name=program.title,
            external_ref="student:v1-read-owner",
        )
        plan = DegreePlan.objects.create(
            student=self.owner,
            program=program,
            program_name=program.title,
            active=True,
        )
        DegreePlanItem.objects.create(
            degree_plan=plan,
            course=course,
            status="ready_for_assessment",
        )
        self.owner_attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=self.owner,
            state="passed",
            attempt_number=1,
            normalized_score="92.00",
            result_status="passed",
            result_recorded_at=timezone.now(),
        )
        self.evidence = Evidence.objects.create(
            student=self.owner,
            attempt=self.owner_attempt,
            state="demonstrated",
            source_ref="submission:v1-assigned",
        )
        self.evidence.competencies.add(self.competency)
        MasteryEvidenceTrailEntry.create_for_demonstrated_evidence(
            evidence=self.evidence,
            actor_id="evaluator:v1-owner",
            source_system="night-owl-api",
            correlation_id="v1-mastery-proof",
        )

        other_user = get_user_model().objects.create_user(username="v1-read-other")
        self.other = StudentProfile.objects.create(
            user=other_user,
            program=program,
            program_name=program.title,
            external_ref="student:v1-read-other",
        )
        self.other_attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=self.other,
            state="submitted",
            attempt_number=1,
        )
        self.student_headers = bearer_headers(
            role="student",
            actor_id=self.owner.external_ref,
        )

    def test_mastery_returns_owned_state_and_immutable_proof(self) -> None:
        response = self.client.get("/api/v1/me/mastery", headers=self.student_headers)

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/me/mastery", "get", response)
        item = response.json()["data"]["items"][0]
        self.assertEqual(item["key"], self.competency.key)
        self.assertEqual(item["state"], "demonstrated")
        self.assertEqual(item["proof"]["correlation_id"], "v1-mastery-proof")
        self.assertEqual(len(item["proof"]["evidence_hash"]), 64)

    def test_assessment_routes_are_enrollment_and_owner_scoped(self) -> None:
        CoachingReport.objects.create(
            attempt=self.owner_attempt,
            student=self.owner,
            result_state="passed",
            summary="Review the answer key for the secure test item before sharing feedback.",
            source_system="night-owl-api",
            source_ref="coaching:v1-owner",
            correlation_id="v1-coaching-report",
        )
        list_response = self.client.get("/api/v1/assessments", headers=self.student_headers)
        owner_response = self.client.get(
            f"/api/v1/me/assessment-attempts/{self.owner_attempt.pk}",
            headers=self.student_headers,
        )
        other_response = self.client.get(
            f"/api/v1/me/assessment-attempts/{self.other_attempt.pk}",
            headers=self.student_headers,
        )

        self.assertEqual(list_response.status_code, 200)
        assert_openapi_response("/assessments", "get", list_response)
        self.assertEqual(list_response.json()["data"]["count"], 1)
        self.assertEqual(
            list_response.json()["data"]["items"][0]["latest_attempt"]["id"],
            self.owner_attempt.pk,
        )
        self.assertEqual(owner_response.status_code, 200)
        assert_openapi_response("/me/assessment-attempts/{attempt_id}", "get", owner_response)
        self.assertEqual(owner_response.json()["data"]["normalized_score"], "92.00")
        self.assertNotContains(owner_response, "answer key")
        self.assertNotContains(owner_response, "secure test item")
        self.assertContains(owner_response, "[REDACTED ASSESSMENT ITEM DETAIL]")
        self.assertEqual(other_response.status_code, 404)

    def test_assessment_list_uses_bounded_student_attempt_and_competency_queries(self) -> None:
        with CaptureQueriesContext(connection) as captured_queries:
            response = self.client.get(
                "/api/v1/assessments",
                headers=self.student_headers,
            )

        self.assertEqual(response.status_code, 200)
        attempt_queries = [
            query["sql"]
            for query in captured_queries.captured_queries
            if 'FROM "api_assessmentattempt"' in query["sql"]
        ]
        self.assertEqual(len(attempt_queries), 1)
        self.assertRegex(
            attempt_queries[0],
            rf'"student_id"\s*=\s*{self.owner.pk}\b',
        )
        competency_queries = [
            query["sql"]
            for query in captured_queries.captured_queries
            if 'FROM "api_competency"' in query["sql"]
        ]
        self.assertEqual(len(competency_queries), 1)

    def test_assessment_and_mastery_reads_require_an_active_plan_context(self) -> None:
        DegreePlan.objects.filter(student=self.owner).update(active=False)

        assessment_response = self.client.get(
            "/api/v1/assessments",
            headers=self.student_headers,
        )
        mastery_response = self.client.get(
            "/api/v1/me/mastery",
            headers=self.student_headers,
        )

        self.assertEqual(assessment_response.status_code, 404)
        self.assertEqual(mastery_response.status_code, 404)
        self.assertEqual(assessment_response["X-API-Version"], "v1")
        self.assertEqual(mastery_response["X-API-Version"], "v1")
        self.assertEqual(
            assessment_response.json()["error"]["message"],
            "Current student assessment context was not found.",
        )
        self.assertEqual(
            mastery_response.json()["error"]["message"],
            "Current student competency context was not found.",
        )

    def test_assessment_and_mastery_reads_use_only_the_latest_active_plan(self) -> None:
        replacement_course = Course.objects.create(
            program=self.program,
            code="V1R-201",
            title="Replacement Read Models",
        )
        replacement_competency = Competency.objects.create(
            key="V1-REPLACEMENT",
            title="Use the replacement plan",
            plain_language="Read only the authoritative active plan.",
        )
        self.competency.courses.add(replacement_course)
        replacement_competency.courses.add(replacement_course)
        replacement_assessment = Assessment.objects.create(
            course=replacement_course,
            title="Replacement Contract Assessment",
            assessment_type="Performance",
        )
        replacement_assessment.competencies.add(replacement_competency)
        replacement_plan = DegreePlan.objects.create(
            student=self.owner,
            program=self.program,
            program_name=self.program.title,
            active=True,
        )
        DegreePlanItem.objects.create(
            degree_plan=replacement_plan,
            course=replacement_course,
            status="active",
        )

        assessments_response = self.client.get(
            "/api/v1/assessments",
            headers=self.student_headers,
        )
        superseded_attempt_response = self.client.get(
            f"/api/v1/me/assessment-attempts/{self.owner_attempt.pk}",
            headers=self.student_headers,
        )
        mastery_response = self.client.get(
            "/api/v1/me/mastery",
            headers=self.student_headers,
        )

        self.assertEqual(assessments_response.status_code, 200)
        self.assertEqual(
            [item["id"] for item in assessments_response.json()["data"]["items"]],
            [replacement_assessment.pk],
        )
        self.assertEqual(superseded_attempt_response.status_code, 404)
        self.assertEqual(mastery_response.status_code, 200)
        self.assertEqual(
            [item["key"] for item in mastery_response.json()["data"]["items"]],
            [self.competency.key, replacement_competency.key],
        )
        reused_competency = mastery_response.json()["data"]["items"][0]
        self.assertEqual(reused_competency["state"], "not_started")
        self.assertIsNone(reused_competency["proof"])

    def test_evaluator_queue_returns_only_direct_assignments(self) -> None:
        AuditEvent.objects.create(
            actor_id="system:assignment",
            subject_id=self.evidence.source_ref,
            action="assessment.evaluator_queue_assigned",
            source_system="night-owl-api",
            correlation_id="v1-evaluator-assignment",
            previous_state=cast(Any, {}),
            new_state=cast(Any, {"assigned_evaluator_id": "evaluator:v1-owner"}),
            reason="Assigned for review.",
        )

        owner_response = self.client.get(
            "/api/v1/evaluation/queue",
            headers=bearer_headers(role="evaluator", actor_id="evaluator:v1-owner"),
        )
        other_response = self.client.get(
            "/api/v1/evaluation/queue",
            headers=bearer_headers(role="evaluator", actor_id="evaluator:v1-other"),
        )

        self.assertEqual(owner_response.status_code, 200)
        assert_openapi_response("/evaluation/queue", "get", owner_response)
        self.assertEqual(owner_response.json()["data"]["count"], 1)
        self.assertEqual(
            owner_response.json()["data"]["items"][0]["source_ref"],
            self.evidence.source_ref,
        )
        self.assertEqual(other_response.status_code, 200)
        self.assertEqual(other_response.json()["data"]["count"], 0)

    def test_evaluator_queue_honors_the_latest_reassignment(self) -> None:
        for correlation_id, evaluator_id in (
            ("v1-original-assignment", "evaluator:v1-owner"),
            ("v1-reassignment", "evaluator:v1-other"),
        ):
            AuditEvent.objects.create(
                actor_id="system:assignment",
                subject_id=self.evidence.source_ref,
                action="assessment.evaluator_queue_assigned",
                source_system="night-owl-api",
                correlation_id=correlation_id,
                previous_state=cast(Any, {}),
                new_state=cast(Any, {"assigned_evaluator_id": evaluator_id}),
                reason="Assigned for review.",
            )

        original_response = self.client.get(
            "/api/v1/evaluation/queue",
            headers=bearer_headers(role="evaluator", actor_id="evaluator:v1-owner"),
        )
        new_response = self.client.get(
            "/api/v1/evaluation/queue",
            headers=bearer_headers(role="evaluator", actor_id="evaluator:v1-other"),
        )

        self.assertEqual(original_response.json()["data"]["count"], 0)
        self.assertEqual(new_response.json()["data"]["count"], 1)

    def test_student_support_read_never_exposes_private_body(self) -> None:
        MentorInteraction.objects.create(
            student=self.owner,
            mentor_id="mentor:v1",
            mentor_name="Morgan Mentor",
            interaction_type="check_in",
            channel="student_portal",
            body="Private mentor note that must not cross the transport boundary.",
            student_summary="We agreed on the next course action.",
            visibility=MentorInteractionVisibility.STUDENT_SHARED,
            access_scope="student_visible",
            delivery_status="delivered",
            correlation_id="v1-shared-interaction",
        )
        MentorInteraction.objects.create(
            student=self.owner,
            mentor_id="mentor:v1",
            mentor_name="Morgan Mentor",
            interaction_type="internal_note",
            channel="internal",
            body="Mentor-private record.",
            visibility=MentorInteractionVisibility.MENTOR_PRIVATE,
            access_scope="assigned_mentor_and_authorized_support",
            correlation_id="v1-private-interaction",
        )
        MentorInteraction.objects.create(
            student=self.owner,
            mentor_id="mentor:v1",
            mentor_name="Morgan Mentor",
            interaction_type="legacy_inconsistent_note",
            channel="internal",
            body="Legacy row with inconsistent privacy metadata.",
            student_summary="This summary must remain private.",
            visibility=MentorInteractionVisibility.STUDENT_SHARED,
            access_scope="assigned_mentor_and_authorized_support",
            correlation_id="v1-inconsistent-shared-interaction",
        )

        response = self.client.get(
            "/api/v1/me/mentor-interactions",
            headers=self.student_headers,
        )

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/me/mentor-interactions", "get", response)
        self.assertEqual(response.json()["data"]["count"], 1)
        item = response.json()["data"]["items"][0]
        self.assertEqual(item["summary"], "We agreed on the next course action.")
        self.assertNotIn("body", item)
        self.assertNotContains(response, "Private mentor note")
        self.assertNotContains(response, "This summary must remain private")
