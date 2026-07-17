from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import override_settings

from api.models import (
    Competency,
    Course,
    DegreePlan,
    DegreePlanItem,
    LearningUnit,
    Program,
    StudentProfile,
)
from api.test_support import AuthenticatedTestCase, bearer_headers
from api.v1.learning.persistence import DjangoLearningRepository
from api.v1.learning.provider_contracts import (
    LearningResource,
    LmsCourseOutline,
    LmsLearningUnit,
    SchoolProviderError,
    SisAcademicContext,
    SisLearningContext,
)
from api.v1.learning.school_application import SchoolLearningUseCases

from .contract_assertions import assert_openapi_response


class StubSchoolProvider:
    def __init__(self) -> None:
        self.sis_result = SisLearningContext(
            academic_context=SisAcademicContext("active", "good", "term-2026-07"),
            active_course_codes=("SL-101",),
        )
        self.lms_result = LmsCourseOutline(
            course_code="SL-101",
            units=(
                LmsLearningUnit(
                    key="school-unit",
                    title="School unit",
                    resources=(
                        LearningResource(
                            id="resource:school-unit",
                            title="School reading",
                            resource_type="reading",
                            href="/school-content/SL-101/school-unit",
                        ),
                    ),
                ),
            ),
        )
        self.sis_error = False
        self.lms_error = False
        self.sis_calls: list[tuple[str, str]] = []
        self.lms_calls: list[tuple[str, str]] = []

    def learning_context(self, student_ref: str, correlation_id: str) -> SisLearningContext:
        self.sis_calls.append((student_ref, correlation_id))
        if self.sis_error:
            raise SchoolProviderError("private SIS detail")
        return self.sis_result

    def course_outline(self, course_code: str, correlation_id: str) -> LmsCourseOutline:
        self.lms_calls.append((course_code, correlation_id))
        if self.lms_error:
            raise SchoolProviderError("private LMS detail")
        return self.lms_result


class StudentSchoolLearningApiTests(AuthenticatedTestCase):
    def setUp(self) -> None:
        program = Program.objects.create(
            code="SL-PROGRAM",
            title="School Learning",
            credential="Certificate",
        )
        user = get_user_model().objects.create_user(username="school-learning-owner")
        self.student = StudentProfile.objects.create(
            user=user,
            program=program,
            program_name=program.title,
            external_ref="student:school-learning-owner",
        )
        self.course = Course.objects.create(
            program=program,
            code="SL-101",
            title="Owned School Course",
            description="Persisted course detail.",
        )
        competency = Competency.objects.create(
            key="SL-COMPETENCY",
            title="Use school content",
            plain_language="Open a normalized school resource.",
        )
        competency.courses.add(self.course)
        unit = LearningUnit.objects.create(
            course=self.course,
            key="school-unit",
            title="Persisted unit title",
            description="Persisted unit description.",
        )
        unit.competencies.add(competency)
        second_course = Course.objects.create(
            program=program,
            code="SL-102",
            title="Owned but not SIS active",
        )
        unowned_course = Course.objects.create(
            program=program,
            code="SL-999",
            title="Unowned course",
        )
        self.unowned_course_id = unowned_course.pk
        plan = DegreePlan.objects.create(
            student=self.student,
            program=program,
            program_name=program.title,
            active=True,
        )
        for course in (self.course, second_course):
            DegreePlanItem.objects.create(
                degree_plan=plan,
                course=course,
                status="active",
                term_label="Current term",
            )
        self.headers = bearer_headers(role="student", actor_id=self.student.external_ref)
        self.provider = StubSchoolProvider()

    def school_use_cases(self) -> SchoolLearningUseCases:
        return SchoolLearningUseCases(
            DjangoLearningRepository(),
            self.provider,
            self.provider,
        )

    def test_learning_context_intersects_owned_plan_with_active_sis_enrollment(self) -> None:
        with patch(
            "api.v1.learning.views._school_use_cases",
            return_value=self.school_use_cases(),
        ):
            response = self.client.get(
                "/api/v1/me/learning-context",
                headers={**self.headers, "X-Correlation-ID": "m5-learning-context"},
            )

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/me/learning-context", "get", response)
        data = response.json()["data"]
        self.assertEqual([course["code"] for course in data["courses"]], ["SL-101"])
        self.assertEqual(data["academic_context"]["academic_standing"], "good")
        self.assertEqual(data["provider"]["status"], "available")
        self.assertEqual(
            self.provider.sis_calls,
            [(self.student.external_ref, "m5-learning-context")],
        )

    def test_sis_failure_returns_owned_persisted_plan_without_raw_error(self) -> None:
        self.provider.sis_error = True
        with patch(
            "api.v1.learning.views._school_use_cases",
            return_value=self.school_use_cases(),
        ):
            response = self.client.get("/api/v1/me/learning-context", headers=self.headers)

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/me/learning-context", "get", response)
        data = response.json()["data"]
        self.assertEqual([course["code"] for course in data["courses"]], ["SL-101", "SL-102"])
        self.assertEqual(data["academic_context"]["academic_standing"], None)
        self.assertEqual(data["provider"]["status"], "degraded")
        self.assertNotContains(response, "private SIS detail")

    def test_healthy_sis_with_no_active_enrollment_is_available_and_empty(self) -> None:
        self.provider.sis_result = SisLearningContext(
            academic_context=SisAcademicContext("active", "good", "term-2026-07"),
            active_course_codes=(),
        )
        with patch(
            "api.v1.learning.views._school_use_cases",
            return_value=self.school_use_cases(),
        ):
            response = self.client.get("/api/v1/me/learning-context", headers=self.headers)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["data"]["courses"], [])
        self.assertEqual(response.json()["data"]["provider"]["status"], "available")

    def test_cached_sis_result_is_explicitly_degraded_and_stale(self) -> None:
        self.provider.sis_result = SisLearningContext(
            academic_context=SisAcademicContext("active", "good", "term-2026-07"),
            active_course_codes=("SL-101",),
            source="cached",
        )
        with patch(
            "api.v1.learning.views._school_use_cases",
            return_value=self.school_use_cases(),
        ):
            response = self.client.get("/api/v1/me/learning-context", headers=self.headers)

        provider = response.json()["data"]["provider"]
        self.assertEqual(provider["status"], "degraded")
        self.assertTrue(provider["stale"])
        self.assertEqual(provider["message"], "Showing a recent school snapshot.")

    @override_settings(SCHOOL_SYSTEMS_BASE_URL="")
    def test_unconfigured_optional_provider_degrades_instead_of_raising(self) -> None:
        response = self.client.get("/api/v1/me/learning-context", headers=self.headers)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["data"]["provider"]["status"], "degraded")

    @override_settings(SCHOOL_SYSTEMS_BASE_URL="not-a-url")
    def test_malformed_optional_provider_url_degrades_instead_of_raising(self) -> None:
        response = self.client.get("/api/v1/me/learning-context", headers=self.headers)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["data"]["provider"]["status"], "degraded")

    def test_workspace_merges_lms_resources_with_persisted_competencies(self) -> None:
        with patch(
            "api.v1.learning.views._school_use_cases",
            return_value=self.school_use_cases(),
        ):
            response = self.client.get(
                f"/api/v1/courses/{self.course.pk}/workspace",
                headers={**self.headers, "X-Correlation-ID": "m5-workspace"},
            )

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/courses/{course_id}/workspace", "get", response)
        data = response.json()["data"]
        self.assertEqual(data["course"]["code"], "SL-101")
        self.assertEqual(data["learning_units"][0]["description"], "Persisted unit description.")
        self.assertEqual(data["learning_units"][0]["competencies"][0]["key"], "SL-COMPETENCY")
        self.assertEqual(
            data["learning_units"][0]["resources"][0]["href"],
            "/school-content/SL-101/school-unit",
        )
        self.assertEqual(self.provider.lms_calls, [("SL-101", "m5-workspace")])

    def test_lms_failure_returns_persisted_outline_without_raw_error(self) -> None:
        self.provider.lms_error = True
        with patch(
            "api.v1.learning.views._school_use_cases",
            return_value=self.school_use_cases(),
        ):
            response = self.client.get(
                f"/api/v1/courses/{self.course.pk}/workspace",
                headers=self.headers,
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["data"]["provider"]["status"], "degraded")
        self.assertEqual(response.json()["data"]["learning_units"][0]["resources"], [])
        self.assertNotContains(response, "private LMS detail")

    def test_unowned_workspace_returns_not_found_before_lms_call(self) -> None:
        with patch(
            "api.v1.learning.views._school_use_cases",
            return_value=self.school_use_cases(),
        ):
            response = self.client.get(
                f"/api/v1/courses/{self.unowned_course_id}/workspace",
                headers=self.headers,
            )

        self.assertEqual(response.status_code, 404)
        self.assertEqual(self.provider.lms_calls, [])

    def test_missing_student_context_returns_not_found_before_sis_call(self) -> None:
        with patch(
            "api.v1.learning.views._school_use_cases",
            return_value=self.school_use_cases(),
        ):
            response = self.client.get(
                "/api/v1/me/learning-context",
                headers=bearer_headers(role="student", actor_id="student:missing"),
            )

        self.assertEqual(response.status_code, 404)
        self.assertEqual(self.provider.sis_calls, [])

    def test_school_learning_routes_reject_wrong_role(self) -> None:
        evaluator_headers = bearer_headers(role="evaluator", actor_id="evaluator:m5")

        context_response = self.client.get(
            "/api/v1/me/learning-context",
            headers=evaluator_headers,
        )
        workspace_response = self.client.get(
            f"/api/v1/courses/{self.course.pk}/workspace",
            headers=evaluator_headers,
        )

        self.assertEqual(context_response.status_code, 403)
        self.assertEqual(workspace_response.status_code, 403)
