from dataclasses import dataclass
from typing import Protocol


class SchoolProviderError(RuntimeError):
    """A safe provider-boundary failure that may trigger persisted fallback data."""


@dataclass(frozen=True, slots=True)
class SisAcademicContext:
    enrollment_status: str
    academic_standing: str
    effective_term_id: str | None


@dataclass(frozen=True, slots=True)
class SisLearningContext:
    academic_context: SisAcademicContext
    active_course_codes: tuple[str, ...]
    source: str = "live"


@dataclass(frozen=True, slots=True)
class LearningResource:
    id: str
    title: str
    resource_type: str
    href: str


@dataclass(frozen=True, slots=True)
class LmsLearningUnit:
    key: str
    title: str
    resources: tuple[LearningResource, ...]


@dataclass(frozen=True, slots=True)
class LmsCourseOutline:
    course_code: str
    units: tuple[LmsLearningUnit, ...]
    source: str = "live"


class SisProvider(Protocol):
    def learning_context(
        self,
        student_ref: str,
        correlation_id: str,
    ) -> SisLearningContext: ...


class LmsProvider(Protocol):
    def course_outline(
        self,
        course_code: str,
        correlation_id: str,
    ) -> LmsCourseOutline: ...
