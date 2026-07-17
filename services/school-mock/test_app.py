import unittest
from http import HTTPStatus

from app import LEARNING_RESOURCE_HEADERS, route_learning_resource, route_request


class SchoolMockContractTests(unittest.TestCase):
    def test_health_and_seeded_school_contracts(self):
        health_status, health = route_request("GET", "/health/ready")
        student_status, student = route_request(
            "GET",
            "/api/v1/sis/students/student%3AAvery",
        )
        enrollment_status, enrollments = route_request(
            "GET",
            "/api/v1/sis/students/student%3AAvery/enrollments",
        )
        course_status, course = route_request(
            "GET",
            "/api/v1/lms/courses/D567",
        )
        outline_status, outline = route_request(
            "GET",
            "/api/v1/lms/courses/D567/outline",
        )

        self.assertEqual(health_status, HTTPStatus.OK)
        self.assertEqual(health["service"], "night-owl-school-mock")
        self.assertEqual(student_status, HTTPStatus.OK)
        self.assertEqual(
            student,
            {
                "student_ref": "student:Avery",
                "display_name": "Avery Johnson",
                "program_code": "BSCC-SEED",
                "academic_standing": "good",
                "effective_term_id": "demo-term",
                "status": "active",
            },
        )
        self.assertEqual(enrollment_status, HTTPStatus.OK)
        self.assertEqual(
            enrollments,
            {
                "student_ref": "student:Avery",
                "enrollments": [
                    {
                        "course_code": "D567",
                        "title": "Seed Data Validation",
                        "status": "active",
                        "provider": "mock-lms",
                    }
                ],
            },
        )
        self.assertEqual(course_status, HTTPStatus.OK)
        self.assertEqual(
            course,
            {
                "course_code": "D567",
                "title": "Seed Data Validation",
                "status": "active",
                "provider": "mock-lms",
            },
        )
        self.assertEqual(outline_status, HTTPStatus.OK)
        self.assertEqual(
            outline,
            {
                "course_code": "D567",
                "units": [
                    {
                        "unit_key": "seed-data-loading",
                        "title": "Seed data loading",
                        "resources": [
                            {
                                "resource_id": "mock-resource:D567:seed-data-loading",
                                "title": "Seed data loading guide",
                                "resource_type": "reading",
                                "href": "/school-content/D567/seed-data-loading",
                            }
                        ],
                    }
                ],
            },
        )

    def test_advertised_learning_resource_is_real_safe_html(self):
        resource = route_learning_resource(
            "GET",
            "/learn/D567/seed-data-loading",
        )

        self.assertIsNotNone(resource)
        assert resource is not None
        status, body = resource
        self.assertEqual(status, HTTPStatus.OK)
        self.assertIn('<html lang="en">', body)
        self.assertIn("<h1>Seed data loading</h1>", body)
        self.assertNotIn("<script", body.lower())

    def test_learning_resource_declares_safe_content_headers(self):
        self.assertEqual(LEARNING_RESOURCE_HEADERS["Cache-Control"], "no-store")
        self.assertEqual(LEARNING_RESOURCE_HEADERS["X-Content-Type-Options"], "nosniff")
        self.assertEqual(LEARNING_RESOURCE_HEADERS["Referrer-Policy"], "no-referrer")
        self.assertIn(
            "frame-ancestors 'none'",
            LEARNING_RESOURCE_HEADERS["Content-Security-Policy"],
        )

    def test_unknown_school_records_and_resources_are_not_found(self):
        paths = (
            "/api/v1/sis/students/student%3AUnknown",
            "/api/v1/sis/students/student%3AUnknown/enrollments",
            "/api/v1/lms/courses/UNKNOWN",
            "/api/v1/lms/courses/UNKNOWN/outline",
            "/learn/D567/unknown",
        )

        for path in paths[:-1]:
            with self.subTest(path=path):
                status, payload = route_request("GET", path)
                self.assertEqual(status, HTTPStatus.NOT_FOUND)
                self.assertEqual(payload, {"error": "route_not_found"})
        self.assertIsNone(route_learning_resource("GET", paths[-1]))

    def test_learning_resource_rejects_non_get_methods(self):
        self.assertIsNone(
            route_learning_resource("POST", "/learn/D567/seed-data-loading")
        )

    def test_mutation_contracts_are_deterministic_and_validate_input(self):
        payload = {"student_ref": "student:Avery", "assessment_ref": "assessment:D567"}
        headers = {"Idempotency-Key": "m7-proctoring-schedule"}
        first_status, first = route_request(
            "POST", "/api/v1/proctoring/sessions", payload, headers
        )
        second_status, second = route_request(
            "POST", "/api/v1/proctoring/sessions", payload, headers
        )
        invalid_status, invalid = route_request(
            "POST",
            "/api/v1/proctoring/sessions",
            {"student_ref": "student:Avery"},
            headers,
        )

        self.assertEqual(first_status, HTTPStatus.CREATED)
        self.assertEqual(second_status, HTTPStatus.CREATED)
        self.assertEqual(first["session_ref"], second["session_ref"])
        self.assertEqual(invalid_status, HTTPStatus.BAD_REQUEST)
        self.assertIn("assessment_ref", invalid["error"])

    def test_mutations_require_idempotency_keys(self):
        status, payload = route_request(
            "POST",
            "/api/v1/crm/cases",
            {"student_ref": "student:Avery", "summary": "Needs help"},
        )

        self.assertEqual(status, HTTPStatus.BAD_REQUEST)
        self.assertEqual(payload, {"error": "idempotency_key_required"})

    def test_idempotency_key_cannot_be_reused_for_a_different_payload(self):
        headers = {"Idempotency-Key": "m7-crm-case-create"}
        first_status, _ = route_request(
            "POST",
            "/api/v1/crm/cases",
            {"student_ref": "student:Avery", "summary": "First summary"},
            headers,
        )
        conflict_status, conflict = route_request(
            "POST",
            "/api/v1/crm/cases",
            {"student_ref": "student:Avery", "summary": "Different summary"},
            headers,
        )

        self.assertEqual(first_status, HTTPStatus.CREATED)
        self.assertEqual(conflict_status, HTTPStatus.CONFLICT)
        self.assertEqual(conflict, {"error": "idempotency_key_payload_mismatch"})


if __name__ == "__main__":
    unittest.main()
