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


@dataclass(frozen=True, slots=True)
class AuditFilters:
    query: str = ""
    action: str = ""
    source_system: str = ""


class AuditRepository(Protocol):
    def latest(self, limit: int, filters: AuditFilters) -> tuple[AuditRecord, ...]: ...


class AuditUseCases:
    def __init__(self, repository: AuditRepository) -> None:
        self._repository = repository

    def latest_events(
        self,
        limit: int,
        filters: AuditFilters | None = None,
    ) -> tuple[AuditRecord, ...]:
        return self._repository.latest(
            max(1, min(limit, 100)),
            filters or AuditFilters(),
        )
