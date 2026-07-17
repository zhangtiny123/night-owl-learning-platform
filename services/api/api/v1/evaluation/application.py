from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True, slots=True)
class AssignedEvidence:
    evidence_id: int
    source_ref: str
    student_ref: str
    assessment_title: str
    course_code: str
    state: str
    updated_at: str


class EvaluationRepository(Protocol):
    def assigned_evidence(self, evaluator_id: str) -> tuple[AssignedEvidence, ...]: ...


class EvaluationUseCases:
    def __init__(self, repository: EvaluationRepository) -> None:
        self._repository = repository

    def queue(self, evaluator_id: str) -> tuple[AssignedEvidence, ...]:
        return self._repository.assigned_evidence(evaluator_id)
