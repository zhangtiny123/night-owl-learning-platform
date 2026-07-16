from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.cache import cache
from django.db import connection
from django.http import HttpRequest, JsonResponse


def liveness(request: HttpRequest) -> JsonResponse:
    return JsonResponse({"status": "ok", "service": "night-owl-api"})


def _database_health() -> dict[str, str | int]:
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
    except Exception:
        return {"status": "down"}
    return {"status": "up"}


def _cache_health() -> dict[str, str | int]:
    health_key = "night-owl:readiness"
    try:
        cache.set(health_key, "ready", timeout=5)
        value = cache.get(health_key)
        cache.delete(health_key)
    except Exception:
        return {"status": "down"}
    return {"status": "up" if value == "ready" else "down"}


def _http_health(url: str) -> dict[str, str | int]:
    request = Request(url, headers={"User-Agent": "night-owl-readiness/1.0"})
    try:
        with urlopen(
            request,
            timeout=settings.READINESS_DEPENDENCY_TIMEOUT_SECONDS,
        ) as response:
            status_code = response.status
    except HTTPError as exc:
        return {"status": "down", "status_code": exc.code}
    except (OSError, URLError, TimeoutError):
        return {"status": "down"}
    return {
        "status": "up" if 200 <= status_code < 400 else "down",
        "status_code": status_code,
    }


def readiness(request: HttpRequest) -> JsonResponse:
    checks: dict[str, dict[str, str | int]] = {
        "database": _database_health(),
        "cache": _cache_health(),
        **{name: _http_health(url) for name, url in settings.READINESS_DEPENDENCIES.items()},
    }
    ready = all(check["status"] == "up" for check in checks.values())
    return JsonResponse(
        {
            "status": "ready" if ready else "not_ready",
            "service": "night-owl-api",
            "checks": checks,
        },
        status=200 if ready else 503,
    )
