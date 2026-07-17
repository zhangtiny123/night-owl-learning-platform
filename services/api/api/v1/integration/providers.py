from collections.abc import Mapping
from typing import Any
from urllib.parse import urlsplit

from django.conf import settings

from .http import ProviderJsonHttpClient, ProviderTransportError
from .provider_contracts import CrmCase, ProctoringSession, SchoolOperationsProviderError


class SchoolOperationsHttpProvider:
    def __init__(self, transport: ProviderJsonHttpClient) -> None:
        self._transport = transport

    @classmethod
    def from_settings(cls) -> "SchoolOperationsHttpProvider":
        return cls(
            ProviderJsonHttpClient(
                base_url=settings.SCHOOL_SYSTEMS_BASE_URL,
                timeout_seconds=settings.SCHOOL_SYSTEMS_TIMEOUT_SECONDS,
                max_attempts=settings.SCHOOL_SYSTEMS_MAX_ATTEMPTS,
                max_response_bytes=settings.SCHOOL_SYSTEMS_MAX_RESPONSE_BYTES,
            )
        )

    def schedule_session(
        self,
        *,
        student_ref: str,
        assessment_ref: str,
        correlation_id: str,
        idempotency_key: str,
    ) -> ProctoringSession:
        payload = self._post(
            "/proctoring/sessions",
            {
                "student_ref": _required_input(student_ref),
                "assessment_ref": _required_input(assessment_ref),
            },
            correlation_id,
            idempotency_key,
        )
        _expect_keys(payload, {"session_ref", "status", "launch_url"})
        launch_url = _required_text(payload, "launch_url")
        parsed = urlsplit(launch_url)
        if parsed.scheme not in {"http", "https"} or not parsed.hostname:
            raise SchoolOperationsProviderError("Proctoring launch URL was invalid.")
        if parsed.username or parsed.password or parsed.fragment:
            raise SchoolOperationsProviderError("Proctoring launch URL was invalid.")
        return ProctoringSession(
            session_ref=_required_text(payload, "session_ref"),
            status=_required_text(payload, "status"),
            launch_url=launch_url,
        )

    def create_case(
        self,
        *,
        student_ref: str,
        summary: str,
        correlation_id: str,
        idempotency_key: str,
    ) -> CrmCase:
        payload = self._post(
            "/crm/cases",
            {
                "student_ref": _required_input(student_ref),
                "summary": _required_input(summary),
            },
            correlation_id,
            idempotency_key,
        )
        _expect_keys(payload, {"case_ref", "status"})
        return CrmCase(
            case_ref=_required_text(payload, "case_ref"),
            status=_required_text(payload, "status"),
        )

    def _post(
        self,
        path: str,
        payload: Mapping[str, Any],
        correlation_id: str,
        idempotency_key: str,
    ) -> Mapping[str, Any]:
        try:
            return self._transport.request_object(
                path,
                correlation_id,
                method="POST",
                payload=payload,
                idempotency_key=idempotency_key,
            )
        except ProviderTransportError as exc:
            raise SchoolOperationsProviderError(str(exc)) from exc


def _required_input(value: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise SchoolOperationsProviderError("Provider input was invalid.")
    return value.strip()


def _expect_keys(payload: Mapping[str, Any], required: set[str]) -> None:
    if set(payload) != required:
        raise SchoolOperationsProviderError("Provider response fields were invalid.")


def _required_text(payload: Mapping[str, Any], key: str) -> str:
    value = payload.get(key)
    if not isinstance(value, str) or not value.strip():
        raise SchoolOperationsProviderError("Provider response text was invalid.")
    return value.strip()
