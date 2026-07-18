import json
import logging
import threading
import time
from io import StringIO
from types import SimpleNamespace
from typing import Any, cast
from unittest.mock import MagicMock, patch

from django.core.management import call_command
from django.http import JsonResponse
from django.test import RequestFactory, override_settings
from django.urls import reverse
from opentelemetry import trace
from opentelemetry.trace import NonRecordingSpan, SpanContext, TraceFlags

from api.checks import check_production_configuration
from api.correlation import CorrelationIdMiddleware
from api.health import _cache_health
from api.logging import StructuredJsonFormatter
from api.telemetry import _sanitize_django_request_span, telemetry_runtime_config
from api.test_support import AuthenticatedTestCase


class ProductionHealthTests(AuthenticatedTestCase):
    @patch("api.health.cache")
    def test_concurrent_cache_probes_use_isolated_keys(self, mocked_cache: MagicMock) -> None:
        values: dict[str, str] = {}
        seen_keys: list[str] = []

        def set_value(key: str, value: str, *, timeout: int) -> None:
            self.assertEqual(timeout, 5)
            seen_keys.append(key)
            values[key] = value

        mocked_cache.set.side_effect = set_value
        mocked_cache.get.side_effect = values.get
        mocked_cache.delete.side_effect = values.pop

        self.assertEqual(_cache_health(), {"status": "up"})
        self.assertEqual(_cache_health(), {"status": "up"})
        self.assertEqual(len(set(seen_keys)), 2)

    @patch("api.health._http_health")
    @patch("api.health._cache_health")
    @patch("api.health._database_health")
    def test_liveness_never_probes_dependencies(
        self,
        database_health: MagicMock,
        cache_health: MagicMock,
        http_health: MagicMock,
    ) -> None:
        response = self.client.get(reverse("health-live"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok", "service": "night-owl-api"})
        database_health.assert_not_called()
        cache_health.assert_not_called()
        http_health.assert_not_called()

    @override_settings(
        READINESS_DEPENDENCIES={
            "identity": "http://identity/ready",
            "event_bus": "http://event-bus/ready",
            "object_storage": "http://object-storage/ready",
        },
        OPTIONAL_READINESS_DEPENDENCIES={"school_systems": "http://school/ready"},
    )
    @patch("api.health._cache_health", return_value={"status": "up"})
    @patch("api.health._database_health", return_value={"status": "up"})
    def test_readiness_probes_http_dependencies_concurrently(
        self,
        _database_health: MagicMock,
        _cache_health: MagicMock,
    ) -> None:
        active = 0
        maximum_active = 0
        lock = threading.Lock()

        def probe(_url: str, *, optional: bool = False) -> dict[str, str | int]:
            nonlocal active, maximum_active
            with lock:
                active += 1
                maximum_active = max(maximum_active, active)
            time.sleep(0.03)
            with lock:
                active -= 1
            return {"status": "up", "status_code": 200}

        with patch("api.health._http_health", side_effect=probe):
            response = self.client.get(reverse("health-ready"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(maximum_active, 4)
        self.assertEqual(response.json()["status"], "ready")
        self.assertEqual(response.json()["checks"]["school_systems"]["critical"], False)
        self.assertEqual(response.json()["checks"]["identity"]["critical"], True)
        self.assertGreaterEqual(response.json()["duration_ms"], 0)

    @override_settings(
        READINESS_DEPENDENCIES={"identity": "http://identity/ready"},
        OPTIONAL_READINESS_DEPENDENCIES={"school_systems": "http://school/ready"},
    )
    @patch("api.health._cache_health", return_value={"status": "up"})
    @patch("api.health._database_health", return_value={"status": "up"})
    def test_only_critical_dependency_failure_removes_readiness(
        self,
        _database_health: MagicMock,
        _cache_health: MagicMock,
    ) -> None:
        def optional_down(_url: str, *, optional: bool = False) -> dict[str, str | int]:
            return {"status": "down" if optional else "up", "status_code": 503}

        with patch("api.health._http_health", side_effect=optional_down):
            optional_response = self.client.get(reverse("health-ready"))

        self.assertEqual(optional_response.status_code, 200)
        self.assertEqual(optional_response.json()["status"], "ready")

        with patch("api.health._http_health", return_value={"status": "down"}):
            critical_response = self.client.get(reverse("health-ready"))

        self.assertEqual(critical_response.status_code, 503)
        self.assertEqual(critical_response.json()["status"], "not_ready")


class RequestCorrelationTests(AuthenticatedTestCase):
    def test_inbound_trace_attributes_do_not_retain_query_values(self) -> None:
        span = MagicMock()
        span.is_recording.return_value = True
        request = RequestFactory().get("/api/v1/mentor/students/?token=raw-token")

        _sanitize_django_request_span(span, request)

        attributes = dict(call.args for call in span.set_attribute.call_args_list)
        self.assertEqual(attributes["http.target"], "/api/v1/mentor/students/")
        self.assertEqual(attributes["http.url"], "/api/v1/mentor/students/")
        self.assertEqual(attributes["url.path"], "/api/v1/mentor/students/")
        self.assertEqual(attributes["url.full"], "/api/v1/mentor/students/")
        self.assertEqual(attributes["url.query"], "[REDACTED]")
        self.assertNotIn("raw-token", json.dumps(attributes))

    def test_request_completion_log_uses_safe_route_metadata(self) -> None:
        request = RequestFactory().get(
            "/api/v1/mentor/students/learner@example.test?token=raw-token",
            headers={"X-Correlation-ID": " hardening request/1 "},
        )
        request.resolver_match = cast(
            Any,
            SimpleNamespace(route="api/v1/mentor/students/<int:student_id>"),
        )
        middleware = CorrelationIdMiddleware(
            lambda _request: JsonResponse({"status": "ok"}, status=200)
        )

        with patch("api.correlation.request_logger.info") as log:
            response = middleware(request)

        self.assertEqual(response["X-Correlation-ID"], "hardening-request-1")
        log.assert_called_once()
        _message = log.call_args.args[0]
        metadata = log.call_args.kwargs["extra"]
        self.assertEqual(metadata["event"], "http.request_completed")
        self.assertEqual(metadata["correlation_id"], "hardening-request-1")
        self.assertEqual(metadata["route"], "api/v1/mentor/students/<int:student_id>")
        self.assertEqual(metadata["method"], "GET")
        self.assertEqual(metadata["status_code"], 200)
        self.assertNotIn("learner@example.test", json.dumps(metadata))
        self.assertNotIn("raw-token", json.dumps(metadata))

    def test_request_correlation_hashes_direct_pii_before_logging(self) -> None:
        request = RequestFactory().get(
            "/api/health/live/",
            headers={"X-Correlation-ID": "call-212-555-1234"},
        )
        request.resolver_match = cast(Any, SimpleNamespace(route="api/health/live/"))
        middleware = CorrelationIdMiddleware(lambda _request: JsonResponse({"status": "ok"}))

        with patch("api.correlation.request_logger.info") as log:
            response = middleware(request)

        correlation_id = response["X-Correlation-ID"]
        self.assertRegex(correlation_id, r"^corr-[0-9a-f]{24}$")
        self.assertEqual(log.call_args.kwargs["extra"]["correlation_id"], correlation_id)
        self.assertNotIn("212-555-1234", json.dumps(log.call_args.kwargs))

    def test_structured_formatter_adds_active_trace_and_correlation(self) -> None:
        span_context = SpanContext(
            trace_id=int("12345678901234567890123456789012", 16),
            span_id=int("1234567890123456", 16),
            is_remote=False,
            trace_flags=TraceFlags(TraceFlags.SAMPLED),
        )
        middleware = CorrelationIdMiddleware(lambda _request: JsonResponse({"status": "ok"}))
        request = RequestFactory().get("/api/health/live/", headers={"X-Correlation-ID": "m9-log"})
        request.resolver_match = cast(Any, SimpleNamespace(route="api/health/live/"))
        record = logging.LogRecord(
            name="api",
            level=logging.INFO,
            pathname=__file__,
            lineno=1,
            msg="safe message",
            args=None,
            exc_info=None,
        )

        with trace.use_span(NonRecordingSpan(span_context), end_on_exit=False):
            with patch("api.correlation.request_logger.info"):
                middleware(request)
            rendered = json.loads(StructuredJsonFormatter().format(record))

        self.assertEqual(rendered["trace_id"], "12345678901234567890123456789012")
        self.assertEqual(rendered["span_id"], "1234567890123456")


class ProductionConfigurationTests(AuthenticatedTestCase):
    @override_settings(
        DEBUG=True,
        DEPLOYMENT_ENVIRONMENT="production",
        SECRET_KEY="production-secret-key-material-at-least-32-bytes",
        DATA_AT_REST_ENCRYPTION_KEY="production-data-key-material-at-least-32-bytes",
        SECURE_SSL_REDIRECT=True,
        ALLOWED_HOSTS=["learning.example.edu"],
        OIDC_ISSUER_URL="https://identity.example.edu/realms/night-owl",
        OIDC_JWKS_URL="https://identity.example.edu/certs",
        ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL="https://s3.us-east-1.amazonaws.com",
        NIGHT_OWL_SERVICE_SIGNING_KEYS={
            "svc:school": "production-service-key-material-at-least-32-bytes"
        },
    )
    def test_production_configuration_rejects_debug_mode(self) -> None:
        errors = check_production_configuration(None)

        self.assertEqual([error.id for error in errors], ["night_owl.E000"])

    @override_settings(
        DEBUG=False,
        DEPLOYMENT_ENVIRONMENT="production",
        SECRET_KEY="development-only-change-me",
        DATA_AT_REST_ENCRYPTION_KEY="short",
        SECURE_SSL_REDIRECT=False,
        ALLOWED_HOSTS=["*"],
        OIDC_ISSUER_URL="http://identity/realms/night-owl",
        OIDC_JWKS_URL="http://identity/certs",
        ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL="http://object-storage:9000",
        NIGHT_OWL_SERVICE_SIGNING_KEYS={"svc:school": "short"},
    )
    def test_production_configuration_rejects_local_and_undersized_security_values(self) -> None:
        errors = check_production_configuration(None)
        error_ids = {error.id for error in errors}

        self.assertEqual(
            error_ids,
            {
                "night_owl.E001",
                "night_owl.E002",
                "night_owl.E003",
                "night_owl.E004",
                "night_owl.E005",
                "night_owl.E006",
                "night_owl.E007",
            },
        )

    @override_settings(
        DEBUG=False,
        DEPLOYMENT_ENVIRONMENT="production",
        SECRET_KEY="production-secret-key-material-at-least-32-bytes",
        DATA_AT_REST_ENCRYPTION_KEY="production-data-key-material-at-least-32-bytes",
        SECURE_SSL_REDIRECT=True,
        ALLOWED_HOSTS=[""],
        OIDC_ISSUER_URL="https://identity.example.edu/realms/night-owl",
        OIDC_JWKS_URL="https://identity.example.edu/certs",
        ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL="https://s3.us-east-1.amazonaws.com",
        NIGHT_OWL_SERVICE_SIGNING_KEYS={},
    )
    def test_production_configuration_rejects_empty_hosts_and_signing_keys(self) -> None:
        errors = check_production_configuration(None)

        self.assertEqual(
            {error.id for error in errors},
            {"night_owl.E004", "night_owl.E007"},
        )

    @override_settings(
        DEBUG=False,
        DEPLOYMENT_ENVIRONMENT="production",
        SECRET_KEY="production-secret-key-material-at-least-32-bytes",
        DATA_AT_REST_ENCRYPTION_KEY="production-data-key-material-at-least-32-bytes",
        SECURE_SSL_REDIRECT=True,
        ALLOWED_HOSTS=["learning.example.edu"],
        OIDC_ISSUER_URL="https://identity.example.edu/realms/night-owl",
        OIDC_JWKS_URL="https://identity.example.edu/certs",
        ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL="https://s3.us-east-1.amazonaws.com",
        NIGHT_OWL_SERVICE_SIGNING_KEYS={
            "svc:school": "production-service-key-material-at-least-32-bytes"
        },
    )
    def test_production_configuration_accepts_hardened_values(self) -> None:
        self.assertEqual(check_production_configuration(None), [])

    @override_settings(
        DEBUG=False,
        DEPLOYMENT_ENVIRONMENT="production",
        SECRET_KEY="production-secret-key-material-at-least-32-bytes",
        DATA_AT_REST_ENCRYPTION_KEY="production-data-key-material-at-least-32-bytes",
        SECURE_SSL_REDIRECT=True,
        ALLOWED_HOSTS=["learning.example.edu"],
        OIDC_ISSUER_URL="https://identity.example.edu/realms/night-owl",
        OIDC_JWKS_URL="https://identity.example.edu/certs",
        ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL="https://s3.us-east-1.amazonaws.com",
        NIGHT_OWL_SERVICE_SIGNING_KEYS={
            "svc:school": "production-service-key-material-at-least-32-bytes"
        },
    )
    def test_django_deployment_check_registry_accepts_hardened_values(self) -> None:
        call_command(
            "check",
            deploy=True,
            fail_level="ERROR",
            stdout=StringIO(),
            stderr=StringIO(),
        )

    @override_settings(
        DEBUG=False,
        DEPLOYMENT_ENVIRONMENT="local",
        SECRET_KEY="development-only-change-me",
        DATA_AT_REST_ENCRYPTION_KEY="short",
        SECURE_SSL_REDIRECT=False,
        ALLOWED_HOSTS=["*"],
        OIDC_ISSUER_URL="http://identity/realms/night-owl",
        OIDC_JWKS_URL="http://identity/certs",
        ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL="http://object-storage:9000",
        NIGHT_OWL_SERVICE_SIGNING_KEYS={},
    )
    def test_local_configuration_is_explicitly_exempt_from_deployment_gate(self) -> None:
        self.assertEqual(check_production_configuration(None), [])

    @override_settings(
        OTEL_SERVICE_NAME="night-owl-api",
        OTEL_EXPORTER_OTLP_ENDPOINT="http://otel-collector:4317",
        OTEL_TRACES_EXPORTER="otlp",
        OTEL_SDK_DISABLED=False,
        DEPLOYMENT_ENVIRONMENT="local",
    )
    def test_telemetry_runtime_configuration_is_explicit_and_secret_free(self) -> None:
        self.assertEqual(
            telemetry_runtime_config(),
            {
                "deployment_environment": "local",
                "enabled": True,
                "endpoint": "http://otel-collector:4317",
                "exporter": "otlp",
                "service_name": "night-owl-api",
            },
        )
