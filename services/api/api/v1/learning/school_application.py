from dataclasses import dataclass

from .application import (
    CompetencySummary,
    CourseDetail,
    CourseSummary,
    EnrolledCourseNotFound,
    LearningContext,
    LearningRepository,
    StudentLearningContextNotFound,
)
from .provider_contracts import (
    LearningResource,
    LmsProvider,
    SchoolProviderError,
    SisProvider,
)


@dataclass(frozen=True, slots=True)
class AcademicContext:
    enrollment_status: str | None
    academic_standing: str | None
    effective_term_id: str | None


@dataclass(frozen=True, slots=True)
class ProviderState:
    id: str
    status: str
    stale: bool
    message: str | None


@dataclass(frozen=True, slots=True)
class StudentLearningContext:
    academic_context: AcademicContext
    courses: tuple[CourseSummary, ...]
    provider: ProviderState


@dataclass(frozen=True, slots=True)
class WorkspaceLearningUnit:
    key: str
    title: str
    description: str
    competencies: tuple[CompetencySummary, ...]
    resources: tuple[LearningResource, ...]


@dataclass(frozen=True, slots=True)
class CourseWorkspace:
    course: CourseDetail
    learning_units: tuple[WorkspaceLearningUnit, ...]
    provider: ProviderState


class SchoolLearningUseCases:
    def __init__(
        self,
        repository: LearningRepository,
        sis_provider: SisProvider,
        lms_provider: LmsProvider,
    ) -> None:
        self._repository = repository
        self._sis_provider = sis_provider
        self._lms_provider = lms_provider

    def learning_context(self, actor_id: str, correlation_id: str) -> StudentLearningContext:
        local = self._required_context(actor_id)
        try:
            school = self._sis_provider.learning_context(actor_id, correlation_id)
        except SchoolProviderError:
            return StudentLearningContext(
                academic_context=AcademicContext(None, None, None),
                courses=local.degree_plan.items,
                provider=ProviderState(
                    id="school-sis",
                    status="degraded",
                    stale=False,
                    message=(
                        "School enrollment verification is temporarily unavailable. "
                        "Showing your persisted plan."
                    ),
                ),
            )

        active_codes = frozenset(school.active_course_codes)
        courses = tuple(course for course in local.degree_plan.items if course.code in active_codes)
        stale = school.source == "cached"
        return StudentLearningContext(
            academic_context=AcademicContext(
                enrollment_status=school.academic_context.enrollment_status,
                academic_standing=school.academic_context.academic_standing,
                effective_term_id=school.academic_context.effective_term_id,
            ),
            courses=courses,
            provider=ProviderState(
                id="school-sis",
                status="degraded" if stale else "available",
                stale=stale,
                message="Showing a recent school snapshot." if stale else None,
            ),
        )

    def workspace(
        self,
        actor_id: str,
        course_id: int,
        correlation_id: str,
    ) -> CourseWorkspace:
        course = self._repository.get_enrolled_course(actor_id, course_id)
        if course is None:
            raise EnrolledCourseNotFound
        try:
            outline = self._lms_provider.course_outline(course.code, correlation_id)
        except SchoolProviderError:
            return CourseWorkspace(
                course=course,
                learning_units=self._persisted_units(course),
                provider=ProviderState(
                    id="school-lms",
                    status="degraded",
                    stale=False,
                    message=(
                        "School learning resources are temporarily unavailable. "
                        "Showing the persisted course outline."
                    ),
                ),
            )

        local_by_key = {unit.key: unit for unit in course.learning_units}
        units = []
        provider_keys: set[str] = set()
        for provider_unit in outline.units:
            provider_keys.add(provider_unit.key)
            local_unit = local_by_key.get(provider_unit.key)
            units.append(
                WorkspaceLearningUnit(
                    key=provider_unit.key,
                    title=provider_unit.title,
                    description=local_unit.description if local_unit else "",
                    competencies=local_unit.competencies if local_unit else (),
                    resources=provider_unit.resources,
                )
            )
        units.extend(
            WorkspaceLearningUnit(
                key=local_unit.key,
                title=local_unit.title,
                description=local_unit.description,
                competencies=local_unit.competencies,
                resources=(),
            )
            for local_unit in course.learning_units
            if local_unit.key not in provider_keys
        )
        stale = outline.source == "cached"
        return CourseWorkspace(
            course=course,
            learning_units=tuple(units),
            provider=ProviderState(
                id="school-lms",
                status="degraded" if stale else "available",
                stale=stale,
                message="Showing a recent school snapshot." if stale else None,
            ),
        )

    def _required_context(self, actor_id: str) -> LearningContext:
        context = self._repository.get_context(actor_id)
        if context is None:
            raise StudentLearningContextNotFound
        return context

    @staticmethod
    def _persisted_units(course: CourseDetail) -> tuple[WorkspaceLearningUnit, ...]:
        return tuple(
            WorkspaceLearningUnit(
                key=unit.key,
                title=unit.title,
                description=unit.description,
                competencies=unit.competencies,
                resources=(),
            )
            for unit in course.learning_units
        )
