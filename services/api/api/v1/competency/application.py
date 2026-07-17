from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True, slots=True)
class MasteryProof:
    evidence_id: int
    source_ref: str
    demonstrated_at: str
    source_system: str
    correlation_id: str
    evidence_hash: str


@dataclass(frozen=True, slots=True)
class CompetencyMastery:
    key: str
    title: str
    state: str
    proof: MasteryProof | None


class CompetencyRepository(Protocol):
    def list_mastery(self, actor_id: str) -> tuple[CompetencyMastery, ...] | None: ...


class CompetencyUseCases:
    def __init__(self, repository: CompetencyRepository) -> None:
        self._repository = repository

    def mastery(self, actor_id: str) -> tuple[CompetencyMastery, ...]:
        mastery = self._repository.list_mastery(actor_id)
        if mastery is None:
            raise LookupError("Current student competency context was not found.")
        return mastery
