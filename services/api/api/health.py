import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPException
from urllib.error import URLError
from urllib.request import Request

from django.conf import settings
from django.core.cache import cache
from django.db import connection
from django.http import HttpRequest, JsonResponse

from api.outbound_http import probe_status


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
    health_key = f"night-owl:readiness:{uuid.uuid4().hex}"
    try:
        cache.set(health_key, "ready", timeout=5)
        value = cache.get(health_key)
        cache.delete(health_key)
    except Exception:
        return {"status": "down"}
    return {"status": "up" if value == "ready" else "down"}


def _http_health(url: str, *, optional: bool = False) -> dict[str, str | int]:
    try:
        request = Request(url, headers={"User-Agent": "night-owl-readiness/1.0"})
        status_code = probe_status(
            request,
            timeout_seconds=settings.READINESS_DEPENDENCY_TIMEOUT_SECONDS,
            optional=optional,
        )
    except (HTTPException, OSError, URLError, TimeoutError, ValueError):
        return {"status": "down"}
    return {
        "status": "up" if 200 <= status_code < 300 else "down",
        "status_code": status_code,
    }


def _external_health(
    critical_dependencies: dict[str, str],
    optional_dependencies: dict[str, str],
) -> dict[str, dict[str, str | int | bool]]:
    dependencies = {
        name: (url, False) for name, url in critical_dependencies.items()
    }
    dependencies.update(
        {
            name: (url, True)
            for name, url in optional_dependencies.items()
            if name not in dependencies
        }
    )
    if not dependencies:
        return {}
    with ThreadPoolExecutor(max_workers=min(len(dependencies), 8)) as executor:
        futures = {
            name: executor.submit(_http_health, url, optional=optional)
            for name, (url, optional) in dependencies.items()
        }
        return {
            name: {**futures[name].result(), "critical": not optional}
            for name, (_url, optional) in dependencies.items()
        }


def readiness(request: HttpRequest) -> JsonResponse:
    started_at = time.monotonic()
    checks: dict[str, dict[str, str | int | bool]] = {
        "database": {**_database_health(), "critical": True},
        "cache": {**_cache_health(), "critical": True},
        **_external_health(
            settings.READINESS_DEPENDENCIES,
            settings.OPTIONAL_READINESS_DEPENDENCIES,
        ),
    }
    ready = all(
        check["status"] == "up"
        for check in checks.values()
        if check["critical"] is True
    )
    return JsonResponse(
        {
            "status": "ready" if ready else "not_ready",
            "service": "night-owl-api",
            "checks": checks,
            "duration_ms": round((time.monotonic() - started_at) * 1000, 3),
        },
        status=200 if ready else 503,
    )
