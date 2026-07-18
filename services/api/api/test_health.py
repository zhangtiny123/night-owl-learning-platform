from unittest.mock import patch

from django.test import TestCase, override_settings


@override_settings(
    CACHES={"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}},
)
class ReadinessClassificationTests(TestCase):
    @override_settings(
        READINESS_DEPENDENCIES={},
        OPTIONAL_READINESS_DEPENDENCIES={"school_systems": "https://school.invalid/ready"},
    )
    def test_optional_school_failure_does_not_disable_api_readiness(self) -> None:
        with patch("api.health._http_health", return_value={"status": "down"}):
            response = self.client.get("/api/health/ready/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ready")
        self.assertEqual(response.json()["checks"]["school_systems"]["status"], "down")

    @override_settings(
        READINESS_DEPENDENCIES={"identity": "https://identity.invalid/ready"},
        OPTIONAL_READINESS_DEPENDENCIES={},
    )
    def test_critical_dependency_failure_still_disables_readiness(self) -> None:
        with patch("api.health._http_health", return_value={"status": "down"}):
            response = self.client.get("/api/health/ready/")

        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()["status"], "not_ready")

    @override_settings(
        READINESS_DEPENDENCIES={},
        OPTIONAL_READINESS_DEPENDENCIES={"school_systems": "not-a-url"},
    )
    def test_malformed_optional_health_url_stays_visible_without_disabling_readiness(self) -> None:
        response = self.client.get("/api/health/ready/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ready")
        self.assertEqual(response.json()["checks"]["school_systems"]["status"], "down")

    @override_settings(
        READINESS_DEPENDENCIES={},
        OPTIONAL_READINESS_DEPENDENCIES={"school_systems": "https://school.invalid/ready"},
    )
    def test_unfollowed_optional_redirect_is_reported_down(self) -> None:
        with patch("api.health.probe_status", return_value=302):
            response = self.client.get("/api/health/ready/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ready")
        check = response.json()["checks"]["school_systems"]
        self.assertEqual(
            check,
            {"status": "down", "status_code": 302, "critical": False},
        )
