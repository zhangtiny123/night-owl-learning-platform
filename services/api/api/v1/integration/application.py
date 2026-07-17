from dataclasses import dataclass
from typing import Any, Protocol


class DuplicateCanonicalEvent(ValueError):
    pass


@dataclass(frozen=True, slots=True)
class CanonicalEvent:
    event_id: str
    event_type: str
    event_domain: str
    actor_id: str
    subject_id: str
    timestamp: str
    source_service: str
    correlation_id: str
    schema_version: str
    previous_state: dict[str, Any]
    new_state: dict[str, Any]
    reason: str | None
    payload: dict[str, Any]


class CanonicalEventRepository(Protocol):
    def append(self, event: CanonicalEvent) -> CanonicalEvent: ...

    def latest(self, limit: int) -> tuple[CanonicalEvent, ...]: ...


class IntegrationUseCases:
    def __init__(self, repository: CanonicalEventRepository) -> None:
        self._repository = repository

    def accept(self, event: CanonicalEvent) -> CanonicalEvent:
        return self._repository.append(event)

    def latest(self, limit: int) -> tuple[CanonicalEvent, ...]:
        return self._repository.latest(max(1, min(limit, 100)))
