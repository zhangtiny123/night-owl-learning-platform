from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True, slots=True)
class DependencyHealth:
    name: str
    status: str
    status_code: int | None = None


@dataclass(frozen=True, slots=True)
class OperationalOutboxItem:
    outbox_id: int
    event_id: str
    event_type: str
    state: str
    attempt_count: int
    replay_count: int
    next_attempt_at: str
    last_error_code: str


@dataclass(frozen=True, slots=True)
class EventDeliveryHealth:
    status: str
    counts: dict[str, int]
    actionable: tuple[OperationalOutboxItem, ...]


@dataclass(frozen=True, slots=True)
class PlatformHealth:
    status: str
    checked_at: str
    checks: tuple[DependencyHealth, ...]
    event_delivery: EventDeliveryHealth


class PlatformHealthProvider(Protocol):
    def checks(self) -> tuple[DependencyHealth, ...]: ...


class EventDeliveryRepository(Protocol):
    def health(self) -> EventDeliveryHealth: ...

    def item(self, outbox_id: int) -> OperationalOutboxItem | None: ...


class OperationsUseCases:
    def __init__(
        self,
        provider: PlatformHealthProvider,
        event_delivery: EventDeliveryRepository,
    ) -> None:
        self._provider = provider
        self._event_delivery = event_delivery

    def platform_health(self, *, checked_at: str) -> PlatformHealth:
        checks = self._provider.checks()
        delivery = self._event_delivery.health()
        return PlatformHealth(
            status=(
                "ready"
                if all(check.status == "up" for check in checks)
                and delivery.status == "healthy"
                else "degraded"
            ),
            checked_at=checked_at,
            checks=checks,
            event_delivery=delivery,
        )

    def outbox_item(self, outbox_id: int) -> OperationalOutboxItem:
        item = self._event_delivery.item(outbox_id)
        if item is None:
            raise LookupError("Integration outbox event was not found.")
        return item
