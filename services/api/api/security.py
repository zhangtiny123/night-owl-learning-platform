import re
import time
from collections.abc import Callable

from django.conf import settings
from django.core.cache import cache
from django.http import HttpRequest, HttpResponseBase, JsonResponse

REQ_425_WAF_TRACE = "REQ-425:waf-managed-rule-protection"
REQ_425_RATE_LIMIT_TRACE = "REQ-425:api-rate-limiting"
REQ_425_TARGET_VALIDATION_TRACE = "REQ-425:target-validation"

_DEFAULT_BLOCKED_QUERY_PATTERN = (
    r"(?i)(<script|union(?:\s|\+|%20)+select|/\*|\*/|"
    r"\bor\b(?:\s|\+|%20)+1=1|drop(?:\s|\+|%20)+table)"
)


def waf_rate_limit_trace_evidence() -> list[dict[str, str]]:
    return [
        {
            "capability": "Edge WAF managed rules",
            "evidence": (
                "AWS WAFv2 managed common and known-bad-input rule groups are associated "
                "with the public ALB ingress before requests reach the application."
            ),
            "trace": REQ_425_WAF_TRACE,
        },
        {
            "capability": "Per-client API rate limiting",
            "evidence": (
                "The API middleware applies an environment-configured per-client request "
                "budget and returns HTTP 429 with Retry-After when the budget is exceeded."
            ),
            "trace": REQ_425_RATE_LIMIT_TRACE,
        },
        {
            "capability": "WAF and rate limiting target validation",
            "evidence": (
                "Target validation verifies backend blocking behavior, rate-limit "
                "responses, edge infrastructure configuration, browser-visible evidence, "
                "and requirement traceability."
            ),
            "trace": REQ_425_TARGET_VALIDATION_TRACE,
        },
    ]


def _client_identifier(request: HttpRequest) -> str:
    forwarded_for = str(request.META.get("HTTP_X_FORWARDED_FOR", ""))
    if forwarded_for:
        return forwarded_for.split(",", 1)[0].strip()
    return str(request.META.get("REMOTE_ADDR", "unknown"))


def _request_fingerprint(request: HttpRequest) -> str:
    return f"{request.method}:{request.path}:{request.META.get('QUERY_STRING', '')}"


class WafRateLimitMiddleware:
    def __init__(self, get_response: Callable[[HttpRequest], HttpResponseBase]) -> None:
        self.get_response = get_response
        self.enabled = getattr(settings, "NIGHT_OWL_WAF_RATE_LIMIT_ENABLED", True)
        self.limit = int(getattr(settings, "NIGHT_OWL_RATE_LIMIT_REQUESTS", 120))
        self.window_seconds = int(getattr(settings, "NIGHT_OWL_RATE_LIMIT_WINDOW_SECONDS", 60))
        self.blocked_query_pattern = re.compile(
            getattr(settings, "NIGHT_OWL_WAF_BLOCKED_QUERY_PATTERN", _DEFAULT_BLOCKED_QUERY_PATTERN)
        )

    def __call__(self, request: HttpRequest) -> HttpResponseBase:
        if not self.enabled:
            return self.get_response(request)

        if self.blocked_query_pattern.search(_request_fingerprint(request)):
            return JsonResponse(
                {
                    "detail": "Request blocked by application WAF policy.",
                    "trace": REQ_425_WAF_TRACE,
                },
                status=403,
            )

        rate_response = self._rate_limit_response(request)
        if rate_response is not None:
            return rate_response

        return self.get_response(request)

    def _rate_limit_response(self, request: HttpRequest) -> JsonResponse | None:
        if self.limit <= 0 or self.window_seconds <= 0:
            return None

        client_id = _client_identifier(request)
        window_id = int(time.time() // self.window_seconds)
        cache_key = f"req425:rate-limit:{client_id}:{window_id}"
        request_count = int(cache.get(cache_key, 0) or 0) + 1
        cache.set(cache_key, request_count, self.window_seconds)

        if request_count <= self.limit:
            return None

        response = JsonResponse(
            {
                "detail": "Too many requests.",
                "trace": REQ_425_RATE_LIMIT_TRACE,
            },
            status=429,
        )
        response["Retry-After"] = str(self.window_seconds)
        response["X-RateLimit-Limit"] = str(self.limit)
        return response
