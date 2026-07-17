from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True, slots=True)
class AssignedEvidence:
    evidence_id: int
    submission_id: int
    source_ref: str
    student_ref: str
    assessment_title: str
    course_code: str
    state: str
    updated_at: str
    artifact_count: int
    decision_outcome: str | None


@dataclass(frozen=True, slots=True)
class EvaluationArtifact:
    id: str
    display_name: str
    content_type: str
    byte_size: int
    download_url: str


@dataclass(frozen=True, slots=True)
class EvaluationRubricDimension:
    key: str
    label: str
    description: str


@dataclass(frozen=True, slots=True)
class EvaluationSubmissionDetail:
    submission_id: int
    evidence_id: int
    student_ref: str
    assessment_title: str
    course_code: str
    state: str
    artifacts: tuple[EvaluationArtifact, ...]
    rubric: tuple[EvaluationRubricDimension, ...]
    decision_outcome: str | None
    decision_score: str | None
    feedback: str | None


class EvaluationRepository(Protocol):
    def assigned_evidence(self, evaluator_id: str) -> tuple[AssignedEvidence, ...]: ...

    def assigned_submission(
        self, evaluator_id: str, submission_id: int
    ) -> EvaluationSubmissionDetail | None: ...


class EvaluationUseCases:
    def __init__(self, repository: EvaluationRepository) -> None:
        self._repository = repository

    def queue(self, evaluator_id: str) -> tuple[AssignedEvidence, ...]:
        return self._repository.assigned_evidence(evaluator_id)

    def submission(self, evaluator_id: str, submission_id: int) -> EvaluationSubmissionDetail:
        submission = self._repository.assigned_submission(evaluator_id, submission_id)
        if submission is None:
            raise LookupError("Evaluation submission was not found.")
        return submission
