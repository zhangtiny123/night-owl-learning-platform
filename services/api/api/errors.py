from collections.abc import Mapping, Sequence
from typing import Any

from rest_framework import status
from rest_framework.exceptions import ErrorDetail, ValidationError
from rest_framework.response import Response
from rest_framework.views import exception_handler

REQ_342_TRACE_EVIDENCE = {
    "capability": "Consistent error response shape",
    "evidence": (
        "API exceptions are normalized through a shared DRF exception handler so "
        "validation, authorization, not-found, and other API failures return one "
        "stable error envelope."
    ),
    "trace": "REQ-342:consistent-error-response-shape",
}


def night_owl_exception_handler(exc: Exception, context: dict[str, Any]) -> Response | None:
    response = exception_handler(exc, context)
    if response is None:
        return response

    normalized = _normalize_error_detail(response.data)
    response.data = {
        "error": {
            "code": _error_code(exc, response.status_code),
            "message": _error_message(exc, response.status_code, normalized),
            "status": response.status_code,
            "details": normalized["details"],
            "field_errors": normalized["field_errors"],
            "trace": REQ_342_TRACE_EVIDENCE["trace"],
        },
        "trace_evidence": [REQ_342_TRACE_EVIDENCE],
    }
    return response


def _error_code(exc: Exception, status_code: int) -> str:
    default_code = getattr(exc, "default_code", None)
    if default_code:
        return str(default_code)

    return {
        status.HTTP_400_BAD_REQUEST: "bad_request",
        status.HTTP_403_FORBIDDEN: "permission_denied",
        status.HTTP_404_NOT_FOUND: "not_found",
    }.get(status_code, "api_error")


def _error_message(
    exc: Exception,
    status_code: int,
    normalized: dict[str, Any],
) -> str:
    if isinstance(exc, ValidationError):
        return "Request validation failed."

    if normalized["details"]:
        return str(normalized["details"][0])

    return {
        status.HTTP_400_BAD_REQUEST: "Request validation failed.",
        status.HTTP_403_FORBIDDEN: "Permission denied.",
        status.HTTP_404_NOT_FOUND: "Resource was not found.",
    }.get(status_code, "Request failed.")


def _normalize_error_detail(detail: Any) -> dict[str, Any]:
    if isinstance(detail, Mapping):
        if set(detail.keys()) == {"detail"}:
            return {"details": _string_list(detail["detail"]), "field_errors": {}}

        return {
            "details": [],
            "field_errors": {
                str(field): _string_list(messages)
                for field, messages in detail.items()
            },
        }

    return {"details": _string_list(detail), "field_errors": {}}


def _string_list(value: Any) -> list[str]:
    if isinstance(value, ErrorDetail):
        return [str(value)]

    if isinstance(value, str):
        return [value]

    if isinstance(value, Mapping):
        return [
            f"{field}: {message}"
            for field, messages in value.items()
            for message in _string_list(messages)
        ]

    if isinstance(value, Sequence) and not isinstance(value, bytes | bytearray):
        return [message for item in value for message in _string_list(item)]

    if value is None:
        return []

    return [str(value)]
