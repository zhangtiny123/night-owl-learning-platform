from django.contrib.auth import get_user_model
from django.db import connection
from django.test.utils import CaptureQueriesContext

from api.models import (
    Assessment,
    Competency,
    Course,
    DegreePlan,
    DegreePlanItem,
    LearningUnit,
    Program,
    StudentProfile,
)
from api.test_support import AuthenticatedTestCase, bearer_headers

from .contract_assertions import assert_openapi_response


class V1IdentityAndLearningTests(AuthenticatedTestCase):
    def setUp(self) -> None:
        program = Program.objects.create(
            code="BS-RECOVERY",
            title="Recovery Engineering",
            credential="Bachelor of Science",
        )
        user = get_user_model().objects.create_user(
            username="v1-student",
            first_name="Avery",
            last_name="Johnson",
        )
        self.student = StudentProfile.objects.create(
            user=user,
            program=program,
            program_name=program.title,
            external_ref="student:v1-owner",
        )
        self.enrolled_course = Course.objects.create(
            program=program,
            code="REC-101",
            title="Recover a Generated System",
            description="Use stable boundaries to rescue a generated application.",
        )
        competency = Competency.objects.create(
            key="RECOVERY-BOUNDARY",
            title="Create a stable boundary",
            plain_language="Separate transport, application, and persistence responsibilities.",
        )
        competency.courses.add(self.enrolled_course)
        unit = LearningUnit.objects.create(
            course=self.enrolled_course,
            key="modular-monolith",
            title="Modular monolith",
            description="Define one owner for each use case.",
        )
        unit.competencies.add(competency)
        Assessment.objects.create(
            course=self.enrolled_course,
            title="Recovery boundary review",
            assessment_type="Performance",
        ).competencies.add(competency)
        self.plan = DegreePlan.objects.create(
            student=self.student,
            program=program,
            program_name=program.title,
            active=True,
        )
        DegreePlanItem.objects.create(
            degree_plan=self.plan,
            course=self.enrolled_course,
            status="active",
            term_label="Current term",
        )
        self.other_course = Course.objects.create(
            program=program,
            code="REC-999",
            title="Unenrolled Course",
        )
        self.student_headers = bearer_headers(
            role="student",
            actor_id=self.student.external_ref,
        )

    def test_verified_identity_is_exposed_on_the_v1_contract(self) -> None:
        response = self.client.get("/api/v1/me", headers=self.student_headers)

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/me", "get", response)
        self.assertEqual(response.headers["X-API-Version"], "v1")
        self.assertEqual(response.headers["Cache-Control"], "private, no-store")
        self.assertEqual(response.json()["api_version"], "v1")
        self.assertEqual(response.json()["data"]["actor_id"], self.student.external_ref)
        self.assertEqual(response.json()["data"]["role"], "student")

    def test_dashboard_is_composed_from_the_owned_persisted_plan(self) -> None:
        response = self.client.get("/api/v1/me/dashboard", headers=self.student_headers)

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/me/dashboard", "get", response)
        data = response.json()["data"]
        self.assertEqual(data["student"]["display_name"], "Avery Johnson")
        self.assertEqual(data["student"]["program_code"], "BS-RECOVERY")
        self.assertEqual(data["degree_plan"]["items"][0]["code"], "REC-101")
        self.assertEqual(data["progress"]["total_courses"], 1)
        self.assertEqual(data["next_action"]["href"], f"/student/courses/{self.enrolled_course.pk}")

    def test_course_routes_expose_only_courses_on_the_active_plan(self) -> None:
        list_response = self.client.get("/api/v1/courses", headers=self.student_headers)
        enrolled_response = self.client.get(
            f"/api/v1/courses/{self.enrolled_course.pk}",
            headers=self.student_headers,
        )
        other_response = self.client.get(
            f"/api/v1/courses/{self.other_course.pk}",
            headers=self.student_headers,
        )

        self.assertEqual(list_response.status_code, 200)
        assert_openapi_response("/courses", "get", list_response)
        self.assertEqual(list_response.json()["data"]["count"], 1)
        self.assertEqual(list_response.json()["data"]["items"][0]["code"], "REC-101")
        self.assertEqual(enrolled_response.status_code, 200)
        assert_openapi_response("/courses/{course_id}", "get", enrolled_response)
        self.assertEqual(
            enrolled_response.json()["data"]["learning_units"][0]["key"],
            "modular-monolith",
        )
        self.assertEqual(other_response.status_code, 404)

    def test_course_routes_use_only_the_latest_active_plan_and_course_snapshot(self) -> None:
        DegreePlanItem.objects.create(
            degree_plan=self.plan,
            course=self.enrolled_course,
            status="completed",
            term_label="Retake completed",
        )

        list_response = self.client.get("/api/v1/courses", headers=self.student_headers)
        detail_response = self.client.get(
            f"/api/v1/courses/{self.enrolled_course.pk}",
            headers=self.student_headers,
        )

        self.assertEqual(list_response.status_code, 200)
        self.assertEqual(list_response.json()["data"]["count"], 1)
        self.assertEqual(list_response.json()["data"]["items"][0]["status"], "completed")
        self.assertEqual(detail_response.status_code, 200)
        self.assertEqual(detail_response.json()["data"]["status"], "completed")

        DegreePlan.objects.create(
            student=self.student,
            program=self.student.program,
            program_name=self.student.program_name,
            active=True,
        )
        stale_detail_response = self.client.get(
            f"/api/v1/courses/{self.enrolled_course.pk}",
            headers=self.student_headers,
        )

        self.assertEqual(stale_detail_response.status_code, 404)

    def test_learning_reads_keep_query_counts_bounded_as_relations_grow(self) -> None:
        for index in range(3):
            extra_course = Course.objects.create(
                program=self.student.program,
                code=f"REC-20{index}",
                title=f"Recovery Extension {index}",
            )
            DegreePlanItem.objects.create(
                degree_plan=self.plan,
                course=extra_course,
                status="not_started",
                term_label="Current term",
            )
            extra_unit = LearningUnit.objects.create(
                course=self.enrolled_course,
                key=f"bounded-query-{index}",
                title=f"Bounded query unit {index}",
            )
            extra_unit.competencies.add(
                self.enrolled_course.competencies.get(key="RECOVERY-BOUNDARY")
            )

        with CaptureQueriesContext(connection) as dashboard_queries:
            dashboard_response = self.client.get(
                "/api/v1/me/dashboard",
                headers=self.student_headers,
            )
        with CaptureQueriesContext(connection) as detail_queries:
            detail_response = self.client.get(
                f"/api/v1/courses/{self.enrolled_course.pk}",
                headers=self.student_headers,
            )

        self.assertEqual(dashboard_response.status_code, 200)
        self.assertEqual(len(dashboard_queries), 3)
        self.assertEqual(detail_response.status_code, 200)
        self.assertLessEqual(len(detail_queries), 7)
        learning_unit_competency_queries = [
            query["sql"]
            for query in detail_queries.captured_queries
            if '"api_learningunit_competencies"' in query["sql"]
        ]
        self.assertEqual(len(learning_unit_competency_queries), 1)

    def test_student_routes_reject_the_wrong_verified_role(self) -> None:
        response = self.client.get(
            "/api/v1/me/dashboard",
            headers=bearer_headers(role="evaluator", actor_id="evaluator:v1"),
        )

        self.assertEqual(response.status_code, 403)

    def test_forged_legacy_headers_cannot_authenticate_v1(self) -> None:
        response = self.client.get(
            "/api/v1/me/dashboard",
            headers={
                "X-Night-Owl-Role": "student",
                "X-Night-Owl-Actor-Id": self.student.external_ref,
                "Authorization": "",
            },
        )

        self.assertEqual(response.status_code, 401)

    def test_another_student_actor_cannot_read_the_owner_plan(self) -> None:
        response = self.client.get(
            "/api/v1/me/degree-plan",
            headers=bearer_headers(role="student", actor_id="student:v1-other"),
        )

        self.assertEqual(response.status_code, 404)
