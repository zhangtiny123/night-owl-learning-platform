import json
import re
from collections.abc import Callable, Mapping
from http.client import HTTPException
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request

from api.correlation import get_or_create_correlation_id
from api.outbound_http import get_bounded_body

RETRYABLE_STATUS_CODES = frozenset({408, 429, 500, 502, 503, 504})
IDEMPOTENCY_KEY_PATTERN = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$")


class ProviderTransportError(RuntimeError):
    """A safe failure from the shared outbound provider transport."""


class ProviderJsonHttpClient:
    def __init__(
        self,
        *,
        base_url: str,
        timeout_seconds: float,
        max_attempts: int,
        max_response_bytes: int,
        max_request_bytes: int = 65_536,
        http_impl: Callable[..., bytes] = get_bounded_body,
    ) -> None:
        if not 0 < timeout_seconds <= 10:
            raise ValueError("Provider timeout must be between 0 and 10 seconds.")
        if max_attempts not in {1, 2}:
            raise ValueError("Provider attempts must be one or two.")
        if not 1_024 <= max_response_bytes <= 1_048_576:
            raise ValueError("Provider response limit must be between 1 KiB and 1 MiB.")
        if not 1_024 <= max_request_bytes <= 1_048_576:
            raise ValueError("Provider request limit must be between 1 KiB and 1 MiB.")
        self._base_url = base_url.rstrip("/")
        self._timeout_seconds = timeout_seconds
        self._max_attempts = max_attempts
        self._max_response_bytes = max_response_bytes
        self._max_request_bytes = max_request_bytes
        self._http = http_impl

    def request_object(
        self,
        path: str,
        correlation_id: str,
        *,
        method: str = "GET",
        payload: Mapping[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> Mapping[str, Any]:
        normalized_method = method.upper()
        if normalized_method not in {"GET", "POST"}:
            raise ProviderTransportError("Provider request method was not allowed.")
        if normalized_method == "GET" and (payload is not None or idempotency_key is not None):
            raise ProviderTransportError("Provider GET request fields were invalid.")
        if normalized_method == "POST" and not self._valid_idempotency_key(idempotency_key):
            raise ProviderTransportError("Provider mutation requires a valid idempotency key.")
        if not path.startswith("/") or path.startswith("//"):
            raise ProviderTransportError("Provider request path was invalid.")
        if not self._base_url:
            raise ProviderTransportError("Provider is not configured.")

        body = self._encode_payload(payload) if normalized_method == "POST" else None
        headers = {
            "Accept": "application/json",
            "User-Agent": "night-owl-learning/1.2",
            "X-Correlation-ID": get_or_create_correlation_id(correlation_id),
        }
        if body is not None:
            headers["Content-Type"] = "application/json"
            assert idempotency_key is not None
            headers["Idempotency-Key"] = idempotency_key
        try:
            request = Request(
                f"{self._base_url}{path}",
                data=body,
                headers=headers,
                method=normalized_method,
            )
        except ValueError as exc:
            raise ProviderTransportError("Provider configuration was invalid.") from exc

        response_body: bytes | None = None
        for attempt in range(self._max_attempts):
            try:
                response_body = self._http(
                    request,
                    timeout_seconds=self._timeout_seconds,
                    max_response_bytes=self._max_response_bytes,
                )
                break
            except HTTPError as exc:
                if exc.code not in RETRYABLE_STATUS_CODES or attempt + 1 >= self._max_attempts:
                    raise ProviderTransportError("Provider request failed.") from exc
            except (HTTPException, OSError, TimeoutError, URLError) as exc:
                if attempt + 1 >= self._max_attempts:
                    raise ProviderTransportError("Provider request failed.") from exc
            except ValueError as exc:
                raise ProviderTransportError("Provider configuration was invalid.") from exc

        if response_body is None:
            raise ProviderTransportError("Provider request failed.")
        if len(response_body) > self._max_response_bytes:
            raise ProviderTransportError("Provider response exceeded the size limit.")
        try:
            decoded = json.loads(response_body.decode("utf-8"))
        except (UnicodeDecodeError, ValueError, RecursionError) as exc:
            raise ProviderTransportError("Provider returned invalid JSON.") from exc
        if not isinstance(decoded, dict):
            raise ProviderTransportError("Provider returned an invalid object.")
        return decoded

    def _encode_payload(self, payload: Mapping[str, Any] | None) -> bytes:
        if payload is None:
            raise ProviderTransportError("Provider mutation payload was required.")
        try:
            body = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
        except (TypeError, ValueError, RecursionError) as exc:
            raise ProviderTransportError("Provider mutation payload was invalid.") from exc
        if len(body) > self._max_request_bytes:
            raise ProviderTransportError("Provider request exceeded the size limit.")
        return body

    @staticmethod
    def _valid_idempotency_key(value: str | None) -> bool:
        return isinstance(value, str) and bool(IDEMPOTENCY_KEY_PATTERN.fullmatch(value))
