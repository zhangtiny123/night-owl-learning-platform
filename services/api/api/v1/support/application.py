from dataclasses import dataclass
from typing import Protocol


class InteractionIdempotencyConflict(ValueError):
    pass


@dataclass(frozen=True, slots=True)
class SharedMentorInteraction:
    id: int
    mentor_name: str
    interaction_type: str
    channel: str
    occurred_at: str
    summary: str
    delivery_status: str


@dataclass(frozen=True, slots=True)
class MentorRosterStudent:
    student_id: int
    student_ref: str
    display_name: str
    program_name: str
    risk_level: str
    risk_reasons: tuple[str, ...]
    active_course_code: str | None
    active_course_title: str | None
    assessment_state: str | None
    last_activity_at: str | None
    last_contact_at: str | None


@dataclass(frozen=True, slots=True)
class MentorCourseContext:
    id: int
    code: str
    title: str
    status: str
    term_label: str


@dataclass(frozen=True, slots=True)
class MentorStudentContext:
    student: MentorRosterStudent
    courses: tuple[MentorCourseContext, ...]


@dataclass(frozen=True, slots=True)
class MentorInteractionRecord:
    id: int
    student_id: int
    mentor_name: str
    interaction_type: str
    channel: str
    occurred_at: str
    note: str
    student_summary: str
    visibility: str
    delivery_status: str


@dataclass(frozen=True, slots=True)
class MentorInteractionInput:
    interaction_type: str
    channel: str
    note: str
    student_summary: str
    visibility: str


@dataclass(frozen=True, slots=True)
class MentorInteractionMutation:
    interaction: MentorInteractionRecord
    replayed: bool


class SupportRepository(Protocol):
    def student_shared_interactions(
        self, actor_id: str
    ) -> tuple[SharedMentorInteraction, ...] | None: ...

    def mentor_roster(self, mentor_id: str) -> tuple[MentorRosterStudent, ...]: ...

    def mentor_student(
        self, mentor_id: str, student_id: int
    ) -> MentorStudentContext | None: ...

    def mentor_interactions(
        self, mentor_id: str, student_id: int
    ) -> tuple[MentorInteractionRecord, ...] | None: ...

    def record_mentor_interaction(
        self,
        mentor_id: str,
        student_id: int,
        idempotency_key: str,
        interaction: MentorInteractionInput,
    ) -> MentorInteractionMutation | None: ...


class SupportUseCases:
    def __init__(self, repository: SupportRepository) -> None:
        self._repository = repository

    def shared_interactions(self, actor_id: str) -> tuple[SharedMentorInteraction, ...]:
        interactions = self._repository.student_shared_interactions(actor_id)
        if interactions is None:
            raise LookupError("Current student support context was not found.")
        return interactions

    def roster(self, mentor_id: str) -> tuple[MentorRosterStudent, ...]:
        return self._repository.mentor_roster(mentor_id)

    def student(self, mentor_id: str, student_id: int) -> MentorStudentContext:
        student = self._repository.mentor_student(mentor_id, student_id)
        if student is None:
            raise LookupError("Assigned student was not found.")
        return student

    def interactions(
        self, mentor_id: str, student_id: int
    ) -> tuple[MentorInteractionRecord, ...]:
        interactions = self._repository.mentor_interactions(mentor_id, student_id)
        if interactions is None:
            raise LookupError("Assigned student was not found.")
        return interactions

    def record_interaction(
        self,
        mentor_id: str,
        student_id: int,
        idempotency_key: str,
        interaction: MentorInteractionInput,
    ) -> MentorInteractionMutation:
        mutation = self._repository.record_mentor_interaction(
            mentor_id,
            student_id,
            idempotency_key,
            interaction,
        )
        if mutation is None:
            raise LookupError("Assigned student was not found.")
        return mutation
