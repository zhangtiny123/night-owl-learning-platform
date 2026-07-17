from http.client import HTTPException
from urllib.error import URLError
from urllib.request import Request

from django.conf import settings
from django.core.cache import cache
from django.db import connection

from api.outbound_http import probe_status

from .application import DependencyHealth


class DjangoPlatformHealthProvider:
    def checks(self) -> tuple[DependencyHealth, ...]:
        http_dependencies = {
            **settings.READINESS_DEPENDENCIES,
            **settings.OPTIONAL_READINESS_DEPENDENCIES,
        }
        return (
            self._database(),
            self._cache(),
            *(
                self._http(
                    name,
                    url,
                    optional=name in settings.OPTIONAL_READINESS_DEPENDENCIES,
                )
                for name, url in http_dependencies.items()
            ),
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
    def _http(name: str, url: str, *, optional: bool = False) -> DependencyHealth:
        try:
            request = Request(url, headers={"User-Agent": "night-owl-operations/1.0"})
            status_code = probe_status(
                request,
                timeout_seconds=settings.READINESS_DEPENDENCY_TIMEOUT_SECONDS,
                optional=optional,
            )
        except (HTTPException, OSError, URLError, TimeoutError, ValueError):
            return DependencyHealth(name=name, status="down")
        return DependencyHealth(
            name=name,
            status="up" if 200 <= status_code < 300 else "down",
            status_code=status_code,
        )
