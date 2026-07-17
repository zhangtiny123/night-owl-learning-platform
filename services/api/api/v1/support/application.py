from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True, slots=True)
class SharedMentorInteraction:
    id: int
    mentor_name: str
    interaction_type: str
    channel: str
    occurred_at: str
    summary: str
    delivery_status: str


class SupportRepository(Protocol):
    def student_shared_interactions(
        self, actor_id: str
    ) -> tuple[SharedMentorInteraction, ...] | None: ...


class SupportUseCases:
    def __init__(self, repository: SupportRepository) -> None:
        self._repository = repository

    def shared_interactions(self, actor_id: str) -> tuple[SharedMentorInteraction, ...]:
        interactions = self._repository.student_shared_interactions(actor_id)
        if interactions is None:
            raise LookupError("Current student support context was not found.")
        return interactions
