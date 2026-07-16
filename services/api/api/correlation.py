import re
import uuid
from collections.abc import Callable

from django.http import HttpRequest, HttpResponse

CORRELATION_ID_HEADER = "X-Correlation-ID"
CORRELATION_ID_META_HEADER = "HTTP_X_CORRELATION_ID"
REQ_600_CORRELATION_TRACE = "REQ-600:correlation-id-propagation"
REQ_600_CORRELATION_TARGET_VALIDATION_TRACE = "REQ-600:target-validation"
REQ_600_CORRELATION_TRACE_EVIDENCE = "REQ-600:trace-evidence"

_CORRELATION_ID_PATTERN = re.compile(r"[^A-Za-z0-9._:-]+")


def normalize_correlation_id(correlation_id: object | None) -> str:
    clean_correlation_id = _CORRELATION_ID_PATTERN.sub("-", str(correlation_id or "").strip())
    return clean_correlation_id[:120]


def get_or_create_correlation_id(correlation_id: object | None = None) -> str:
    return normalize_correlation_id(correlation_id) or f"corr-{uuid.uuid4()}"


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
        correlation_id = get_or_create_correlation_id(
            request.META.get(CORRELATION_ID_META_HEADER)
        )
        request.correlation_id = correlation_id  # type: ignore[attr-defined]
        response = self.get_response(request)
        response[CORRELATION_ID_HEADER] = correlation_id
        return response
