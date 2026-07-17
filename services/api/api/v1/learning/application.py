from dataclasses import dataclass
from typing import Protocol


class StudentLearningContextNotFound(LookupError):
    pass


class EnrolledCourseNotFound(LookupError):
    pass


@dataclass(frozen=True, slots=True)
class StudentSnapshot:
    external_ref: str
    display_name: str
    program_code: str | None
    program_title: str


@dataclass(frozen=True, slots=True)
class CompetencySummary:
    key: str
    title: str
    plain_language: str


@dataclass(frozen=True, slots=True)
class LearningUnitSummary:
    key: str
    title: str
    description: str
    competencies: tuple[CompetencySummary, ...]


@dataclass(frozen=True, slots=True)
class AssessmentSummary:
    id: int
    title: str
    assessment_type: str


@dataclass(frozen=True, slots=True)
class CourseSummary:
    id: int
    code: str
    title: str
    description: str
    status: str
    term_label: str
    blocker_reason: str


@dataclass(frozen=True, slots=True)
class CourseDetail:
    id: int
    code: str
    title: str
    description: str
    status: str
    term_label: str
    competencies: tuple[CompetencySummary, ...]
    learning_units: tuple[LearningUnitSummary, ...]
    assessments: tuple[AssessmentSummary, ...]


@dataclass(frozen=True, slots=True)
class DegreePlanSnapshot:
    id: int
    program_code: str | None
    program_title: str
    active: bool
    items: tuple[CourseSummary, ...]


@dataclass(frozen=True, slots=True)
class LearningContext:
    student: StudentSnapshot
    degree_plan: DegreePlanSnapshot


@dataclass(frozen=True, slots=True)
class ProgressSnapshot:
    completed_courses: int
    total_courses: int
    completion_percent: int


@dataclass(frozen=True, slots=True)
class NextAction:
    kind: str
    label: str
    href: str


@dataclass(frozen=True, slots=True)
class DashboardSnapshot:
    student: StudentSnapshot
    degree_plan: DegreePlanSnapshot
    progress: ProgressSnapshot
    next_action: NextAction | None


class LearningRepository(Protocol):
    def get_context(self, actor_id: str) -> LearningContext | None: ...

    def get_enrolled_course(self, actor_id: str, course_id: int) -> CourseDetail | None: ...


class LearningUseCases:
    def __init__(self, repository: LearningRepository) -> None:
        self._repository = repository

    def dashboard(self, actor_id: str) -> DashboardSnapshot:
        context = self._required_context(actor_id)
        items = context.degree_plan.items
        completed = sum(item.status in {"completed", "waived"} for item in items)
        total = len(items)
        progress = ProgressSnapshot(
            completed_courses=completed,
            total_courses=total,
            completion_percent=round(completed / total * 100) if total else 0,
        )
        next_course = next(
            (
                item
                for item in items
                if item.status not in {"completed", "withdrawn", "waived", "blocked"}
            ),
            None,
        )
        next_action = (
            NextAction(
                kind="continue_course",
                label=f"Continue {next_course.code}",
                href=f"/student/courses/{next_course.id}",
            )
            if next_course
            else None
        )
        return DashboardSnapshot(
            student=context.student,
            degree_plan=context.degree_plan,
            progress=progress,
            next_action=next_action,
        )

    def degree_plan(self, actor_id: str) -> DegreePlanSnapshot:
        return self._required_context(actor_id).degree_plan

    def courses(self, actor_id: str) -> tuple[CourseSummary, ...]:
        return self._required_context(actor_id).degree_plan.items

    def course(self, actor_id: str, course_id: int) -> CourseDetail:
        course = self._repository.get_enrolled_course(actor_id, course_id)
        if course is None:
            raise EnrolledCourseNotFound
        return course

    def _required_context(self, actor_id: str) -> LearningContext:
        context = self._repository.get_context(actor_id)
        if context is None:
            raise StudentLearningContextNotFound
        return context
