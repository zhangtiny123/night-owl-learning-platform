import json
import time
from datetime import UTC, datetime, timedelta

from django.test import Client, TestCase, override_settings
from django.urls import reverse

from .test_support import (
    TEST_AUTH_SETTINGS,
    TEST_SERVICE_KEY,
    bearer_headers,
    signed_service_headers,
)

TEST_CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "LOCATION": "milestone-2-authentication-tests",
    }
}


@override_settings(**TEST_AUTH_SETTINGS, CACHES=TEST_CACHES)
class OidcJwtAuthenticationTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_valid_token_derives_student_identity(self):
        response = self.client.get(
            reverse("student-context-me"),
            headers=bearer_headers(role="student", actor_id="student:Avery"),
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["student"]["display_name"], "Avery Johnson")

    def test_anonymous_request_is_rejected(self):
        response = self.client.get(reverse("student-context-me"))

        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["error"]["code"], "not_authenticated")

    def test_forged_actor_and_role_headers_have_no_effect(self):
        anonymous_response = self.client.get(
            reverse("integrations"),
            headers={
                "X-Night-Owl-Role": "admin",
                "X-Night-Owl-Actor-Id": "admin:forged",
            },
        )
        authenticated_response = self.client.get(
            reverse("student-context-me"),
            headers={
                **bearer_headers(role="student", actor_id="student:Avery"),
                "X-Night-Owl-Role": "admin",
                "X-Night-Owl-Actor-Id": "student:Sam",
            },
        )

        self.assertEqual(anonymous_response.status_code, 401)
        self.assertEqual(authenticated_response.status_code, 200)
        self.assertEqual(
            authenticated_response.json()["student"]["display_name"],
            "Avery Johnson",
        )

    def test_expired_token_is_rejected(self):
        now = datetime.now(UTC)
        response = self.client.get(
            reverse("student-context-me"),
            headers=bearer_headers(
                role="student",
                actor_id="student:Avery",
                issued_at=now - timedelta(minutes=10),
                expires_at=now - timedelta(minutes=5),
            ),
        )

        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["error"]["code"], "authentication_failed")

    def test_wrong_audience_is_rejected(self):
        response = self.client.get(
            reverse("student-context-me"),
            headers=bearer_headers(audience="some-other-api"),
        )

        self.assertEqual(response.status_code, 401)

    def test_ambiguous_application_roles_are_rejected(self):
        response = self.client.get(
            reverse("student-context-me"),
            headers=bearer_headers(role="student", additional_roles=["admin"]),
        )

        self.assertEqual(response.status_code, 401)

    def test_student_cannot_use_admin_permission(self):
        response = self.client.get(
            reverse("integrations"),
            headers=bearer_headers(role="student", actor_id="student:Avery"),
        )

        self.assertEqual(response.status_code, 403)

    def test_student_cannot_read_admin_operational_evidence(self):
        response = self.client.get(
            reverse("object-storage"),
            headers=bearer_headers(role="student", actor_id="student:Avery"),
        )

        self.assertEqual(response.status_code, 403)

    def test_mentor_cannot_read_current_student_projection(self):
        response = self.client.get(
            reverse("student-context-me"),
            headers=bearer_headers(role="mentor", actor_id="mentor:Morgan"),
        )

        self.assertEqual(response.status_code, 403)


@override_settings(**TEST_AUTH_SETTINGS, CACHES=TEST_CACHES)
class SignedServiceAuthenticationTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.path = reverse("learning-activity-events")
        self.body = json.dumps({}).encode("utf-8")

    def _post(self, headers):
        return self.client.post(
            self.path,
            data=self.body,
            content_type="application/json",
            headers=headers,
        )

    def test_valid_signature_reaches_request_validation(self):
        response = self._post(signed_service_headers(method="POST", path=self.path, body=self.body))

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["error"]["code"], "invalid")

    def test_invalid_signature_is_rejected(self):
        response = self._post(
            signed_service_headers(
                method="POST",
                path=self.path,
                body=self.body,
                secret=f"{TEST_SERVICE_KEY}-wrong",
            )
        )

        self.assertEqual(response.status_code, 401)

    def test_stale_signature_is_rejected(self):
        response = self._post(
            signed_service_headers(
                method="POST",
                path=self.path,
                body=self.body,
                timestamp=int(time.time()) - 120,
            )
        )

        self.assertEqual(response.status_code, 401)

    def test_signed_nonce_cannot_be_replayed(self):
        headers = signed_service_headers(
            method="POST",
            path=self.path,
            body=self.body,
            nonce="single-use-nonce",
        )

        first_response = self._post(headers)
        second_response = self._post(headers)

        self.assertEqual(first_response.status_code, 400)
        self.assertEqual(second_response.status_code, 401)
