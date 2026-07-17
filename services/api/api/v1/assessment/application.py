from dataclasses import dataclass
from decimal import Decimal
from typing import Protocol


@dataclass(frozen=True, slots=True)
class AttemptSummary:
    id: int
    state: str
    attempt_number: int


@dataclass(frozen=True, slots=True)
class AssessmentSummary:
    id: int
    course_id: int
    course_code: str
    title: str
    assessment_type: str
    competency_keys: tuple[str, ...]
    latest_attempt: AttemptSummary | None


@dataclass(frozen=True, slots=True)
class ArtifactSummary:
    id: str
    display_name: str
    content_type: str
    byte_size: int
    state: str


@dataclass(frozen=True, slots=True)
class SubmissionSummary:
    id: int
    version_number: int
    state: str
    submitted_at: str
    processing_state: str
    artifacts: tuple[ArtifactSummary, ...]


@dataclass(frozen=True, slots=True)
class AssessmentAttemptDetail:
    id: int
    assessment_id: int
    assessment_title: str
    course_id: int
    course_code: str
    state: str
    attempt_number: int
    normalized_score: Decimal | None
    result_status: str
    result_recorded_at: str | None
    feedback_summary: str | None
    latest_submission: SubmissionSummary | None
    competency_state: str | None
    notification_state: str | None


class AssessmentRepository(Protocol):
    def list_for_student(self, actor_id: str) -> tuple[AssessmentSummary, ...] | None: ...

    def get_owned_attempt(
        self, actor_id: str, attempt_id: int
    ) -> AssessmentAttemptDetail | None: ...


class AssessmentUseCases:
    def __init__(self, repository: AssessmentRepository) -> None:
        self._repository = repository

    def assessments(self, actor_id: str) -> tuple[AssessmentSummary, ...]:
        assessments = self._repository.list_for_student(actor_id)
        if assessments is None:
            raise LookupError("Current student assessment context was not found.")
        return assessments

    def attempt(self, actor_id: str, attempt_id: int) -> AssessmentAttemptDetail:
        attempt = self._repository.get_owned_attempt(actor_id, attempt_id)
        if attempt is None:
            raise LookupError("Assessment attempt was not found.")
        return attempt
