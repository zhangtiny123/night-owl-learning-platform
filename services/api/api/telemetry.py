from __future__ import annotations

import logging
import threading
from typing import Any
from urllib.parse import urlsplit, urlunsplit

from django.conf import settings

_configuration_lock = threading.Lock()
_configured_modes: set[str] = set()
logger = logging.getLogger(__name__)


def telemetry_runtime_config() -> dict[str, str | bool]:
    exporter = str(settings.OTEL_TRACES_EXPORTER).strip().lower()
    disabled = bool(settings.OTEL_SDK_DISABLED) or exporter == "none"
    return {
        "deployment_environment": str(settings.DEPLOYMENT_ENVIRONMENT),
        "enabled": not disabled,
        "endpoint": str(settings.OTEL_EXPORTER_OTLP_ENDPOINT),
        "exporter": exporter,
        "service_name": str(settings.OTEL_SERVICE_NAME),
    }


def configure_telemetry(*, django: bool = False, celery: bool = False) -> None:
    config = telemetry_runtime_config()
    if not config["enabled"]:
        return

    mode = f"django={django}:celery={celery}"
    with _configuration_lock:
        if mode in _configured_modes:
            return
        _configure_provider(config)
        _instrument_runtime(django=django, celery=celery)
        _configured_modes.add(mode)


def _configure_provider(config: dict[str, str | bool]) -> None:
    from opentelemetry import trace
    from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
    from opentelemetry.sdk.resources import Resource
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor

    current_provider = trace.get_tracer_provider()
    if isinstance(current_provider, TracerProvider):
        return
    resource = Resource.create(
        {
            "deployment.environment.name": config["deployment_environment"],
            "service.name": config["service_name"],
        }
    )
    provider = TracerProvider(resource=resource)
    endpoint = str(config["endpoint"])
    provider.add_span_processor(
        BatchSpanProcessor(
            OTLPSpanExporter(
                endpoint=endpoint,
                insecure=endpoint.startswith("http://"),
            )
        )
    )
    trace.set_tracer_provider(provider)


def _instrument_runtime(*, django: bool, celery: bool) -> None:
    from opentelemetry.instrumentation.logging import LoggingInstrumentor
    from opentelemetry.instrumentation.psycopg import PsycopgInstrumentor
    from opentelemetry.instrumentation.requests import RequestsInstrumentor

    _instrument(LoggingInstrumentor(), set_logging_format=False)
    _instrument(PsycopgInstrumentor())
    _instrument(RequestsInstrumentor(), request_hook=_sanitize_outbound_request_span)
    if django:
        from opentelemetry.instrumentation.django import DjangoInstrumentor

        _instrument(DjangoInstrumentor(), request_hook=_sanitize_django_request_span)
    if celery:
        from opentelemetry.instrumentation.celery import CeleryInstrumentor

        _instrument(CeleryInstrumentor())


def _instrument(instrumentor: Any, **kwargs: object) -> None:
    try:
        if not instrumentor.is_instrumented_by_opentelemetry:
            instrumentor.instrument(**kwargs)
    except Exception:
        logger.exception("telemetry instrumentation failed", extra={"event": "telemetry.failed"})


def _sanitize_django_request_span(span: Any, request: Any) -> None:
    if not span or not span.is_recording():
        return
    path = str(getattr(request, "path", "") or "/")
    span.set_attribute("http.target", path)
    span.set_attribute("http.url", path)
    span.set_attribute("url.path", path)
    span.set_attribute("url.full", path)
    if str(getattr(request, "META", {}).get("QUERY_STRING", "")):
        span.set_attribute("url.query", "[REDACTED]")


def _sanitize_outbound_request_span(span: Any, prepared_request: Any) -> None:
    if not span or not span.is_recording():
        return
    raw_url = str(getattr(prepared_request, "url", ""))
    split_url = urlsplit(raw_url)
    safe_url = urlunsplit((split_url.scheme, split_url.netloc, split_url.path, "", ""))
    span.set_attribute("http.url", safe_url)
    span.set_attribute("url.full", safe_url)
    if split_url.query:
        span.set_attribute("url.query", "[REDACTED]")
