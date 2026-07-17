from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.cache import cache
from django.db import connection

from .application import DependencyHealth


class DjangoPlatformHealthProvider:
    def checks(self) -> tuple[DependencyHealth, ...]:
        return (
            self._database(),
            self._cache(),
            *(self._http(name, url) for name, url in settings.READINESS_DEPENDENCIES.items()),
        )

    @staticmethod
    def _database() -> DependencyHealth:
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        except Exception:
            return DependencyHealth(name="database", status="down")
        return DependencyHealth(name="database", status="up")

    @staticmethod
    def _cache() -> DependencyHealth:
        key = "night-owl:v1:platform-health"
        try:
            cache.set(key, "ready", timeout=5)
            value = cache.get(key)
            cache.delete(key)
        except Exception:
            return DependencyHealth(name="cache", status="down")
        return DependencyHealth(name="cache", status="up" if value == "ready" else "down")

    @staticmethod
    def _http(name: str, url: str) -> DependencyHealth:
        request = Request(url, headers={"User-Agent": "night-owl-operations/1.0"})
        try:
            with urlopen(
                request,
                timeout=settings.READINESS_DEPENDENCY_TIMEOUT_SECONDS,
            ) as response:
                status_code = response.status
        except HTTPError as exc:
            return DependencyHealth(name=name, status="down", status_code=exc.code)
        except (OSError, URLError, TimeoutError):
            return DependencyHealth(name=name, status="down")
        return DependencyHealth(
            name=name,
            status="up" if 200 <= status_code < 400 else "down",
            status_code=status_code,
        )
