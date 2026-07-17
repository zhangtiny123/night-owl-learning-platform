from unittest.mock import patch

from django.test import override_settings

from api.test_support import AuthenticatedTestCase, bearer_headers
from api.v1.operations.application import DependencyHealth

from .contract_assertions import assert_openapi_response


class V1PlatformHealthTests(AuthenticatedTestCase):
    def setUp(self) -> None:
        self.admin_headers = bearer_headers(role="admin", actor_id="admin:v1-operator")

    @override_settings(READINESS_DEPENDENCIES={}, OPTIONAL_READINESS_DEPENDENCIES={})
    def test_admin_platform_health_reports_real_database_and_cache_checks(self) -> None:
        response = self.client.get(
            "/api/v1/admin/platform-health",
            headers=self.admin_headers,
        )

        self.assertEqual(response.status_code, 200)
        assert_openapi_response("/admin/platform-health", "get", response)
        self.assertEqual(response.json()["data"]["status"], "ready")
        checks = {check["name"]: check["status"] for check in response.json()["data"]["checks"]}
        self.assertEqual(checks, {"database": "up", "cache": "up"})

    @override_settings(
        READINESS_DEPENDENCIES={},
        OPTIONAL_READINESS_DEPENDENCIES={"school_systems": "https://school.invalid/ready"},
    )
    def test_optional_school_failure_remains_visible_in_admin_health(self) -> None:
        with patch(
            "api.v1.operations.providers.DjangoPlatformHealthProvider._http",
            return_value=DependencyHealth(name="school_systems", status="down"),
        ):
            response = self.client.get(
                "/api/v1/admin/platform-health",
                headers=self.admin_headers,
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["data"]["status"], "degraded")
        checks = {check["name"]: check["status"] for check in response.json()["data"]["checks"]}
        self.assertEqual(checks["school_systems"], "down")

    @override_settings(
        READINESS_DEPENDENCIES={},
        OPTIONAL_READINESS_DEPENDENCIES={"school_systems": "not-a-url"},
    )
    def test_malformed_optional_school_url_is_degraded_in_admin_health(self) -> None:
        response = self.client.get(
            "/api/v1/admin/platform-health",
            headers=self.admin_headers,
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["data"]["status"], "degraded")
        checks = {check["name"]: check["status"] for check in response.json()["data"]["checks"]}
        self.assertEqual(checks["school_systems"], "down")

    @override_settings(
        READINESS_DEPENDENCIES={},
        OPTIONAL_READINESS_DEPENDENCIES={"school_systems": "https://school.invalid/ready"},
    )
    def test_unfollowed_school_redirect_is_degraded_in_admin_health(self) -> None:
        with patch("api.v1.operations.providers.probe_status", return_value=302):
            response = self.client.get(
                "/api/v1/admin/platform-health",
                headers=self.admin_headers,
            )

        self.assertEqual(response.status_code, 200)
        checks = {check["name"]: check for check in response.json()["data"]["checks"]}
        self.assertEqual(checks["school_systems"]["status"], "down")
        self.assertEqual(checks["school_systems"]["status_code"], 302)
