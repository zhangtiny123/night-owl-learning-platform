import unittest
from http import HTTPStatus

from app import route_request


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
        outline_status, outline = route_request(
            "GET",
            "/api/v1/lms/courses/D567/outline",
        )

        self.assertEqual(health_status, HTTPStatus.OK)
        self.assertEqual(health["service"], "night-owl-school-mock")
        self.assertEqual(student_status, HTTPStatus.OK)
        self.assertEqual(student["program_code"], "BSCC-SEED")
        self.assertEqual(enrollment_status, HTTPStatus.OK)
        self.assertEqual(enrollments["enrollments"][0]["course_code"], "D567")
        self.assertEqual(outline_status, HTTPStatus.OK)
        self.assertEqual(outline["units"][0]["unit_key"], "seed-data-loading")

    def test_mutation_contracts_are_deterministic_and_validate_input(self):
        payload = {"student_ref": "student:Avery", "assessment_ref": "assessment:D567"}
        first_status, first = route_request("POST", "/api/v1/proctoring/sessions", payload)
        second_status, second = route_request("POST", "/api/v1/proctoring/sessions", payload)
        invalid_status, invalid = route_request(
            "POST",
            "/api/v1/proctoring/sessions",
            {"student_ref": "student:Avery"},
        )

        self.assertEqual(first_status, HTTPStatus.CREATED)
        self.assertEqual(second_status, HTTPStatus.CREATED)
        self.assertEqual(first["session_ref"], second["session_ref"])
        self.assertEqual(invalid_status, HTTPStatus.BAD_REQUEST)
        self.assertIn("assessment_ref", invalid["error"])


if __name__ == "__main__":
    unittest.main()
