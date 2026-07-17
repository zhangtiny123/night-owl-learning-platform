import json
from collections.abc import Callable, Mapping
from http.client import HTTPException
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request

from django.conf import settings

from api.correlation import get_or_create_correlation_id
from api.outbound_http import get_bounded_body

from .provider_contracts import (
    LearningResource,
    LmsCourseOutline,
    LmsLearningUnit,
    SchoolProviderError,
    SisAcademicContext,
    SisLearningContext,
)
from .resource_links import is_safe_resource_href

RESOURCE_TYPES = frozenset({"reading", "video", "lab", "practice", "other"})
RETRYABLE_STATUS_CODES = frozenset({408, 429, 500, 502, 503, 504})


class SchoolSystemsHttpProvider:
    def __init__(
        self,
        *,
        base_url: str,
        timeout_seconds: float,
        max_attempts: int,
        max_response_bytes: int,
        allowed_resource_origins: tuple[str, ...] = (),
        http_get_impl: Callable[..., bytes] = get_bounded_body,
    ) -> None:
        if not 0 < timeout_seconds <= 10:
            raise ValueError("School systems timeout must be between 0 and 10 seconds.")
        if max_attempts not in {1, 2}:
            raise ValueError("School systems attempts must be one or two.")
        if not 1_024 <= max_response_bytes <= 1_048_576:
            raise ValueError("School systems response limit must be between 1 KiB and 1 MiB.")

        self._base_url = base_url.rstrip("/")
        self._timeout_seconds = timeout_seconds
        self._max_attempts = max_attempts
        self._max_response_bytes = max_response_bytes
        self._allowed_resource_origins = frozenset(
            origin.rstrip("/") for origin in allowed_resource_origins if origin.strip()
        )
        self._http_get = http_get_impl

    @classmethod
    def from_settings(cls) -> "SchoolSystemsHttpProvider":
        return cls(
            base_url=settings.SCHOOL_SYSTEMS_BASE_URL,
            timeout_seconds=settings.SCHOOL_SYSTEMS_TIMEOUT_SECONDS,
            max_attempts=settings.SCHOOL_SYSTEMS_MAX_ATTEMPTS,
            max_response_bytes=settings.SCHOOL_SYSTEMS_MAX_RESPONSE_BYTES,
            allowed_resource_origins=settings.SCHOOL_SYSTEMS_ALLOWED_RESOURCE_ORIGINS,
        )

    def learning_context(
        self,
        student_ref: str,
        correlation_id: str,
    ) -> SisLearningContext:
        encoded_ref = quote(student_ref, safe="")
        safe_correlation_id = get_or_create_correlation_id(correlation_id)
        student = self._get_object(f"/sis/students/{encoded_ref}", safe_correlation_id)
        enrollments = self._get_object(
            f"/sis/students/{encoded_ref}/enrollments",
            safe_correlation_id,
        )
        return self._parse_sis_context(student_ref, student, enrollments)

    def course_outline(
        self,
        course_code: str,
        correlation_id: str,
    ) -> LmsCourseOutline:
        encoded_code = quote(course_code, safe="")
        safe_correlation_id = get_or_create_correlation_id(correlation_id)
        course = self._get_object(f"/lms/courses/{encoded_code}", safe_correlation_id)
        outline = self._get_object(
            f"/lms/courses/{encoded_code}/outline",
            safe_correlation_id,
        )
        self._validate_lms_course(course_code, course)
        return self._parse_lms_outline(course_code, outline)

    def _get_object(self, path: str, correlation_id: str) -> Mapping[str, Any]:
        if not self._base_url:
            raise SchoolProviderError("School provider is not configured.")
        try:
            request = Request(
                f"{self._base_url}{path}",
                headers={
                    "Accept": "application/json",
                    "User-Agent": "night-owl-learning/1.1",
                    "X-Correlation-ID": correlation_id,
                },
            )
        except ValueError as exc:
            raise SchoolProviderError("School provider configuration was invalid.") from exc
        body: bytes | None = None
        for attempt in range(self._max_attempts):
            try:
                body = self._http_get(
                    request,
                    timeout_seconds=self._timeout_seconds,
                    max_response_bytes=self._max_response_bytes,
                )
                break
            except HTTPError as exc:
                if exc.code not in RETRYABLE_STATUS_CODES or attempt + 1 >= self._max_attempts:
                    raise SchoolProviderError("School provider request failed.") from exc
            except (HTTPException, OSError, TimeoutError, URLError) as exc:
                if attempt + 1 >= self._max_attempts:
                    raise SchoolProviderError("School provider request failed.") from exc
            except ValueError as exc:
                raise SchoolProviderError("School provider configuration was invalid.") from exc

        if body is None:
            raise SchoolProviderError("School provider request failed.")
        if len(body) > self._max_response_bytes:
            raise SchoolProviderError("School provider response exceeded the size limit.")
        try:
            payload = json.loads(body.decode("utf-8"))
        except (UnicodeDecodeError, ValueError, RecursionError) as exc:
            raise SchoolProviderError("School provider returned invalid JSON.") from exc
        if not isinstance(payload, dict):
            raise SchoolProviderError("School provider returned an invalid object.")
        return payload

    @staticmethod
    def _parse_sis_context(
        student_ref: str,
        student: Mapping[str, Any],
        enrollment_payload: Mapping[str, Any],
    ) -> SisLearningContext:
        _expect_keys(
            student,
            required={"student_ref", "status", "academic_standing"},
            optional={"display_name", "program_code", "effective_term_id"},
        )
        _expect_keys(enrollment_payload, required={"student_ref", "enrollments"})
        if _required_text(student, "student_ref") != student_ref:
            raise SchoolProviderError("SIS student identity did not match the request.")
        if _required_text(enrollment_payload, "student_ref") != student_ref:
            raise SchoolProviderError("SIS enrollment identity did not match the request.")

        effective_term = student.get("effective_term_id")
        if effective_term is not None and not isinstance(effective_term, str):
            raise SchoolProviderError("SIS effective term was invalid.")
        for optional_text in ("display_name", "program_code"):
            if optional_text in student and not isinstance(student[optional_text], str):
                raise SchoolProviderError("SIS student metadata was invalid.")

        enrollment_rows = enrollment_payload["enrollments"]
        if not isinstance(enrollment_rows, list):
            raise SchoolProviderError("SIS enrollments were invalid.")
        active_codes: list[str] = []
        for row in enrollment_rows:
            if not isinstance(row, dict):
                raise SchoolProviderError("SIS enrollment was invalid.")
            _expect_keys(
                row,
                required={"course_code", "status"},
                optional={"title", "provider"},
            )
            for optional_text in ("title", "provider"):
                if optional_text in row and not isinstance(row[optional_text], str):
                    raise SchoolProviderError("SIS enrollment metadata was invalid.")
            code = _required_text(row, "course_code")
            if _required_text(row, "status").casefold() == "active" and code not in active_codes:
                active_codes.append(code)

        return SisLearningContext(
            academic_context=SisAcademicContext(
                enrollment_status=_required_text(student, "status"),
                academic_standing=_required_text(student, "academic_standing"),
                effective_term_id=effective_term.strip() if effective_term else None,
            ),
            active_course_codes=tuple(active_codes),
        )

    @staticmethod
    def _validate_lms_course(course_code: str, course: Mapping[str, Any]) -> None:
        _expect_keys(
            course,
            required={"course_code", "title", "status", "provider"},
        )
        if _required_text(course, "course_code") != course_code:
            raise SchoolProviderError("LMS course identity did not match the request.")
        for key in ("title", "status", "provider"):
            _required_text(course, key)

    def _parse_lms_outline(
        self,
        course_code: str,
        outline: Mapping[str, Any],
    ) -> LmsCourseOutline:
        _expect_keys(outline, required={"course_code", "units"})
        if _required_text(outline, "course_code") != course_code:
            raise SchoolProviderError("LMS outline identity did not match the request.")
        rows = outline["units"]
        if not isinstance(rows, list):
            raise SchoolProviderError("LMS outline units were invalid.")

        units: list[LmsLearningUnit] = []
        seen_unit_keys: set[str] = set()
        for row in rows:
            if not isinstance(row, dict):
                raise SchoolProviderError("LMS outline unit was invalid.")
            _expect_keys(row, required={"unit_key", "title", "resources"})
            unit_key = _required_text(row, "unit_key")
            if unit_key in seen_unit_keys:
                raise SchoolProviderError("LMS outline contained a duplicate unit.")
            seen_unit_keys.add(unit_key)
            resource_rows = row["resources"]
            if not isinstance(resource_rows, list):
                raise SchoolProviderError("LMS resources were invalid.")
            resources = tuple(self._parse_resource(resource) for resource in resource_rows)
            if len({resource.id for resource in resources}) != len(resources):
                raise SchoolProviderError("LMS outline contained a duplicate resource.")
            units.append(
                LmsLearningUnit(
                    key=unit_key,
                    title=_required_text(row, "title"),
                    resources=resources,
                )
            )
        return LmsCourseOutline(course_code=course_code, units=tuple(units))

    def _parse_resource(self, resource: Any) -> LearningResource:
        if not isinstance(resource, dict):
            raise SchoolProviderError("LMS resource was invalid.")
        _expect_keys(
            resource,
            required={"resource_id", "title", "resource_type", "href"},
        )
        resource_type = _required_text(resource, "resource_type").casefold()
        if resource_type not in RESOURCE_TYPES:
            raise SchoolProviderError("LMS resource type was invalid.")
        href = _required_text(resource, "href")
        if not self._safe_resource_href(href):
            raise SchoolProviderError("LMS resource link was not allowed.")
        return LearningResource(
            id=_required_text(resource, "resource_id"),
            title=_required_text(resource, "title"),
            resource_type=resource_type,
            href=href,
        )

    def _safe_resource_href(self, href: str) -> bool:
        return is_safe_resource_href(href, self._allowed_resource_origins)


def _expect_keys(
    payload: Mapping[str, Any],
    *,
    required: set[str],
    optional: set[str] | None = None,
) -> None:
    keys = set(payload)
    if not required.issubset(keys) or keys - required - (optional or set()):
        raise SchoolProviderError("School provider response fields were invalid.")


def _required_text(payload: Mapping[str, Any], key: str) -> str:
    value = payload.get(key)
    if not isinstance(value, str) or not value.strip():
        raise SchoolProviderError("School provider text field was invalid.")
    return value.strip()
