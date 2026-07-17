from dataclasses import dataclass
from typing import Any, Protocol


@dataclass(frozen=True, slots=True)
class AuditRecord:
    id: int
    actor_id: str
    subject_id: str
    action: str
    timestamp: str
    source_system: str
    correlation_id: str
    previous_state: dict[str, Any]
    new_state: dict[str, Any]
    reason: str


class AuditRepository(Protocol):
    def latest(self, limit: int) -> tuple[AuditRecord, ...]: ...


class AuditUseCases:
    def __init__(self, repository: AuditRepository) -> None:
        self._repository = repository

    def latest_events(self, limit: int) -> tuple[AuditRecord, ...]:
        return self._repository.latest(max(1, min(limit, 100)))
