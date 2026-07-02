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


class StaffWorkbenchAuthorizationTests(TestCase):
    def test_staff_role_can_access_own_workbench(self):
        response = self.client.get(reverse("staff-workbench", kwargs={"role": "mentor"}), headers={"X-Night-Owl-Role": "mentor"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["role"], "mentor")
        self.assertIn("risk", response.json()["filters"])

    def test_staff_role_cannot_access_another_workbench(self):
        response = self.client.get(reverse("staff-workbench", kwargs={"role": "instructor"}), headers={"X-Night-Owl-Role": "support"})

        self.assertEqual(response.status_code, 403)

    def test_admin_can_access_staff_workbench(self):
        response = self.client.get(reverse("staff-workbench", kwargs={"role": "support"}), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(response.status_code, 200)
        self.assertIn("knowledge_base", response.json()["scope"])

    def test_audit_events_are_admin_scoped(self):
        support_response = self.client.get(reverse("audit-events"), headers={"X-Night-Owl-Role": "support"})
        admin_response = self.client.get(reverse("audit-events"), headers={"X-Night-Owl-Role": "admin"})

        self.assertEqual(support_response.status_code, 403)
        self.assertEqual(admin_response.status_code, 200)
