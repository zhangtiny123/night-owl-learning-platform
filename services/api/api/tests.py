from django.test import TestCase
from django.urls import reverse


class HealthTests(TestCase):
    def test_health_endpoint(self):
        response = self.client.get(reverse("health"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")


class StudentContextTests(TestCase):
    def test_student_context_endpoint_returns_next_action(self):
        response = self.client.get(reverse("student-context"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["next_best_action"]["type"], "assessment.submit")
