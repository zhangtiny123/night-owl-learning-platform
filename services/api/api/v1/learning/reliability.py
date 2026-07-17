import hashlib
import json
import logging
from collections.abc import Mapping
from contextlib import suppress
from dataclasses import replace
from typing import Any

from django.conf import settings
from django.core.cache import cache
from django.core.cache.backends.base import BaseCache

from api.encryption import decrypt_text, encrypt_text

from .provider_contracts import (
    LearningResource,
    LmsCourseOutline,
    LmsLearningUnit,
    LmsProvider,
    SchoolProviderError,
    SisAcademicContext,
    SisLearningContext,
    SisProvider,
)
from .resource_links import is_safe_resource_href

logger = logging.getLogger(__name__)


class ResilientSchoolSystemsProvider:
    def __init__(
        self,
        *,
        sis_provider: SisProvider,
        lms_provider: LmsProvider,
        cache_backend: BaseCache = cache,
        snapshot_ttl_seconds: int,
        circuit_failure_threshold: int,
        circuit_open_seconds: int,
        allowed_resource_origins: tuple[str, ...] = (),
    ) -> None:
        if snapshot_ttl_seconds < 1:
            raise ValueError("Provider snapshot TTL must be positive.")
        if circuit_failure_threshold < 1:
            raise ValueError("Provider circuit threshold must be positive.")
        if circuit_open_seconds < 1:
            raise ValueError("Provider circuit duration must be positive.")
        self._sis = sis_provider
        self._lms = lms_provider
        self._cache = cache_backend
        self._snapshot_ttl = snapshot_ttl_seconds
        self._failure_threshold = circuit_failure_threshold
        self._circuit_open_seconds = circuit_open_seconds
        self._allowed_resource_origins = allowed_resource_origins

    @classmethod
    def from_settings(
        cls,
        *,
        sis_provider: SisProvider,
        lms_provider: LmsProvider,
    ) -> "ResilientSchoolSystemsProvider":
        return cls(
            sis_provider=sis_provider,
            lms_provider=lms_provider,
            snapshot_ttl_seconds=settings.SCHOOL_SYSTEMS_SNAPSHOT_TTL_SECONDS,
            circuit_failure_threshold=settings.SCHOOL_SYSTEMS_CIRCUIT_FAILURE_THRESHOLD,
            circuit_open_seconds=settings.SCHOOL_SYSTEMS_CIRCUIT_OPEN_SECONDS,
            allowed_resource_origins=settings.SCHOOL_SYSTEMS_ALLOWED_RESOURCE_ORIGINS,
        )

    def learning_context(self, student_ref: str, correlation_id: str) -> SisLearningContext:
        identity_hash = _identity_hash(student_ref)
        snapshot_key = self._key("snapshot", "sis", identity_hash)
        if self._is_open("sis"):
            cached = self._read_sis(snapshot_key)
            if cached is not None:
                return replace(cached, source="cached")
            raise SchoolProviderError("School provider circuit is temporarily open.")
        try:
            result = self._sis.learning_context(student_ref, correlation_id)
        except SchoolProviderError:
            self._record_failure("sis", correlation_id)
            cached = self._read_sis(snapshot_key)
            if cached is not None:
                return replace(cached, source="cached")
            raise
        self._record_success("sis", correlation_id)
        self._write(snapshot_key, _sis_to_payload(result))
        return replace(result, source="live")

    def course_outline(self, course_code: str, correlation_id: str) -> LmsCourseOutline:
        identity_hash = _identity_hash(course_code)
        snapshot_key = self._key("snapshot", "lms", identity_hash)
        if self._is_open("lms"):
            cached = self._read_lms(snapshot_key)
            if cached is not None:
                return replace(cached, source="cached")
            raise SchoolProviderError("School provider circuit is temporarily open.")
        try:
            result = self._lms.course_outline(course_code, correlation_id)
        except SchoolProviderError:
            self._record_failure("lms", correlation_id)
            cached = self._read_lms(snapshot_key)
            if cached is not None:
                return replace(cached, source="cached")
            raise
        self._record_success("lms", correlation_id)
        self._write(snapshot_key, _lms_to_payload(result))
        return replace(result, source="live")

    @staticmethod
    def _key(kind: str, provider: str, identity_hash: str = "shared") -> str:
        return f"school-provider:v1:{kind}:{provider}:{identity_hash}"

    def _is_open(self, provider: str) -> bool:
        try:
            return bool(self._cache.get(self._key("circuit-open", provider)))
        except Exception:
            return False

    def _record_failure(self, provider: str, correlation_id: str) -> None:
        failure_key = self._key("failures", provider)
        failures = 1
        try:
            if not self._cache.add(
                failure_key,
                1,
                timeout=self._circuit_open_seconds,
            ):
                failures = int(self._cache.incr(failure_key))
            if failures >= self._failure_threshold:
                self._cache.set(
                    self._key("circuit-open", provider),
                    True,
                    timeout=self._circuit_open_seconds,
                )
        except Exception:
            failures = 0
        logger.warning(
            "school_provider_failure",
            extra={
                "provider": provider,
                "provider_state": "open" if failures >= self._failure_threshold else "closed",
                "correlation_id": correlation_id,
            },
        )

    def _record_success(self, provider: str, correlation_id: str) -> None:
        with suppress(Exception):
            self._cache.delete_many(
                [
                    self._key("failures", provider),
                    self._key("circuit-open", provider),
                ]
            )
        logger.info(
            "school_provider_success",
            extra={
                "provider": provider,
                "provider_state": "closed",
                "correlation_id": correlation_id,
            },
        )

    def _write(self, key: str, payload: Mapping[str, Any]) -> None:
        try:
            serialized = json.dumps(payload, separators=(",", ":"), sort_keys=True)
            self._cache.set(key, encrypt_text(serialized), timeout=self._snapshot_ttl)
        except Exception:
            logger.warning("school_provider_snapshot_write_failed")

    def _read_sis(self, key: str) -> SisLearningContext | None:
        payload = self._read(key)
        try:
            return _sis_from_payload(payload) if payload is not None else None
        except (KeyError, TypeError, ValueError):
            self._discard(key)
            return None

    def _read_lms(self, key: str) -> LmsCourseOutline | None:
        payload = self._read(key)
        try:
            return (
                _lms_from_payload(payload, self._allowed_resource_origins)
                if payload is not None
                else None
            )
        except (KeyError, TypeError, ValueError):
            self._discard(key)
            return None

    def _read(self, key: str) -> Mapping[str, Any] | None:
        try:
            value = self._cache.get(key)
            if not isinstance(value, str):
                return None
            decoded = json.loads(decrypt_text(value))
            return decoded if isinstance(decoded, dict) else None
        except Exception:
            return None

    def _discard(self, key: str) -> None:
        with suppress(Exception):
            self._cache.delete(key)


def _identity_hash(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()[:32]


def _sis_to_payload(value: SisLearningContext) -> Mapping[str, Any]:
    return {
        "academic_context": {
            "enrollment_status": value.academic_context.enrollment_status,
            "academic_standing": value.academic_context.academic_standing,
            "effective_term_id": value.academic_context.effective_term_id,
        },
        "active_course_codes": list(value.active_course_codes),
    }


def _sis_from_payload(payload: Mapping[str, Any]) -> SisLearningContext:
    academic = payload["academic_context"]
    courses = payload["active_course_codes"]
    if not isinstance(academic, dict) or not isinstance(courses, list):
        raise ValueError("Invalid SIS snapshot.")
    enrollment_status = academic["enrollment_status"]
    academic_standing = academic["academic_standing"]
    effective_term_id = academic["effective_term_id"]
    if not isinstance(enrollment_status, str) or not isinstance(academic_standing, str):
        raise ValueError("Invalid SIS snapshot.")
    if effective_term_id is not None and not isinstance(effective_term_id, str):
        raise ValueError("Invalid SIS snapshot.")
    if not all(isinstance(code, str) for code in courses):
        raise ValueError("Invalid SIS snapshot.")
    return SisLearningContext(
        academic_context=SisAcademicContext(
            enrollment_status=enrollment_status,
            academic_standing=academic_standing,
            effective_term_id=effective_term_id,
        ),
        active_course_codes=tuple(courses),
    )


def _lms_to_payload(value: LmsCourseOutline) -> Mapping[str, Any]:
    return {
        "course_code": value.course_code,
        "units": [
            {
                "key": unit.key,
                "title": unit.title,
                "resources": [
                    {
                        "id": resource.id,
                        "title": resource.title,
                        "resource_type": resource.resource_type,
                        "href": resource.href,
                    }
                    for resource in unit.resources
                ],
            }
            for unit in value.units
        ],
    }


def _lms_from_payload(
    payload: Mapping[str, Any],
    allowed_resource_origins: tuple[str, ...],
) -> LmsCourseOutline:
    course_code = payload["course_code"]
    unit_rows = payload["units"]
    if not isinstance(course_code, str) or not isinstance(unit_rows, list):
        raise ValueError("Invalid LMS snapshot.")
    units: list[LmsLearningUnit] = []
    for row in unit_rows:
        if not isinstance(row, dict) or not isinstance(row.get("resources"), list):
            raise ValueError("Invalid LMS snapshot.")
        resources: list[LearningResource] = []
        for resource in row["resources"]:
            if not isinstance(resource, dict) or not all(
                isinstance(resource.get(key), str)
                for key in ("id", "title", "resource_type", "href")
            ):
                raise ValueError("Invalid LMS snapshot.")
            if not is_safe_resource_href(resource["href"], allowed_resource_origins):
                raise ValueError("Invalid LMS snapshot resource link.")
            resources.append(
                LearningResource(
                    id=resource["id"],
                    title=resource["title"],
                    resource_type=resource["resource_type"],
                    href=resource["href"],
                )
            )
        if not isinstance(row.get("key"), str) or not isinstance(row.get("title"), str):
            raise ValueError("Invalid LMS snapshot.")
        units.append(
            LmsLearningUnit(
                key=row["key"],
                title=row["title"],
                resources=tuple(resources),
            )
        )
    return LmsCourseOutline(course_code=course_code, units=tuple(units))
