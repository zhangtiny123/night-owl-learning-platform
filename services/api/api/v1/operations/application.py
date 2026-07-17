from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True, slots=True)
class DependencyHealth:
    name: str
    status: str
    status_code: int | None = None


@dataclass(frozen=True, slots=True)
class PlatformHealth:
    status: str
    checks: tuple[DependencyHealth, ...]


class PlatformHealthProvider(Protocol):
    def checks(self) -> tuple[DependencyHealth, ...]: ...


class OperationsUseCases:
    def __init__(self, provider: PlatformHealthProvider) -> None:
        self._provider = provider

    def platform_health(self) -> PlatformHealth:
        checks = self._provider.checks()
        return PlatformHealth(
            status="ready" if all(check.status == "up" for check in checks) else "degraded",
            checks=checks,
        )
