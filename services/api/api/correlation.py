import hashlib
import logging
import re
import time
import uuid
from collections.abc import Callable

from django.http import HttpRequest, HttpResponse
from opentelemetry import trace

from api.logging import (
    bind_log_correlation_id,
    redact_sensitive_log_text,
    reset_log_correlation_id,
)

CORRELATION_ID_HEADER = "X-Correlation-ID"
CORRELATION_ID_META_HEADER = "HTTP_X_CORRELATION_ID"
REQ_600_CORRELATION_TRACE = "REQ-600:correlation-id-propagation"
REQ_600_CORRELATION_TARGET_VALIDATION_TRACE = "REQ-600:target-validation"
REQ_600_CORRELATION_TRACE_EVIDENCE = "REQ-600:trace-evidence"

_CORRELATION_ID_PATTERN = re.compile(r"[^A-Za-z0-9._:-]+")
request_logger = logging.getLogger("api.request")


def normalize_correlation_id(correlation_id: object | None) -> str:
    clean_correlation_id = _CORRELATION_ID_PATTERN.sub("-", str(correlation_id or "").strip())
    clean_correlation_id = clean_correlation_id[:120]
    if redact_sensitive_log_text(clean_correlation_id) != clean_correlation_id:
        digest = hashlib.sha256(clean_correlation_id.encode("utf-8")).hexdigest()[:24]
        return f"corr-{digest}"
    return clean_correlation_id


def get_or_create_correlation_id(correlation_id: object | None = None) -> str:
    return normalize_correlation_id(correlation_id) or f"corr-{uuid.uuid4().hex}"


def correlation_headers(correlation_id: object | None = None) -> dict[str, str]:
    return {CORRELATION_ID_HEADER: get_or_create_correlation_id(correlation_id)}


def correlation_trace_evidence() -> list[dict[str, str]]:
    return [
        {
            "capability": "Frontend-to-backend correlation ID propagation",
            "evidence": (
                "Clients send X-Correlation-ID and the API middleware preserves or "
                "generates that ID on the request and response."
            ),
            "trace": REQ_600_CORRELATION_TRACE,
        },
        {
            "capability": "Integration and event pipeline correlation",
            "evidence": (
                "Integration request metadata and event bus envelopes reuse the same "
                "correlation ID so downstream calls, canonical events, and durable "
                "event messages can be reconstructed as one trace."
            ),
            "trace": REQ_600_CORRELATION_TRACE_EVIDENCE,
        },
        {
            "capability": "Correlation ID target validation",
            "evidence": (
                "Target validation confirms correlation IDs are normalized, propagated "
                "through HTTP headers, and required on event bus envelopes."
            ),
            "trace": REQ_600_CORRELATION_TARGET_VALIDATION_TRACE,
        },
    ]


class CorrelationIdMiddleware:
    def __init__(self, get_response: Callable[[HttpRequest], HttpResponse]) -> None:
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        correlation_id = get_or_create_correlation_id(request.META.get(CORRELATION_ID_META_HEADER))
        request.correlation_id = correlation_id  # type: ignore[attr-defined]
        log_token = bind_log_correlation_id(correlation_id)
        started_at = time.monotonic()
        status_code = 500
        try:
            span = trace.get_current_span()
            if span.is_recording():
                span.set_attribute("night_owl.correlation_id", correlation_id)
            response = self.get_response(request)
            status_code = response.status_code
            response[CORRELATION_ID_HEADER] = correlation_id
            return response
        finally:
            resolver_match = getattr(request, "resolver_match", None)
            route = str(getattr(resolver_match, "route", "unresolved") or "unresolved")
            request_logger.info(
                "request completed",
                extra={
                    "correlation_id": correlation_id,
                    "duration_ms": round((time.monotonic() - started_at) * 1000, 3),
                    "event": "http.request_completed",
                    "method": (request.method or "UNKNOWN").upper(),
                    "route": route,
                    "status_code": status_code,
                },
            )
            reset_log_correlation_id(log_token)
