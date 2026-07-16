from django.test import TestCase, override_settings
from django.urls import reverse


class LegacyHeaderAuthenticationTests(TestCase):
    @override_settings(NIGHT_OWL_LEGACY_HEADER_AUTH_ENABLED=True)
    def test_legacy_compatibility_allows_existing_role_headers(self):
        response = self.client.post(
            reverse("learning-activity-events"),
            data={},
            content_type="application/json",
            headers={"X-Night-Owl-Role": "student"},
        )

        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["error"]["code"], "permission_denied")

    @override_settings(NIGHT_OWL_LEGACY_HEADER_AUTH_ENABLED=False)
    def test_legacy_compatibility_is_denied_when_disabled(self):
        response = self.client.post(
            reverse("learning-activity-events"),
            data={},
            content_type="application/json",
            headers={"X-Night-Owl-Role": "integration"},
        )

        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["error"]["code"], "not_authenticated")
