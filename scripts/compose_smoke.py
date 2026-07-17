from __future__ import annotations

import json
import os
import subprocess
import sys
import time
from collections.abc import Callable
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

HTTP_TIMEOUT_SECONDS = 5
STARTUP_TIMEOUT_SECONDS = int(os.getenv("NIGHT_OWL_SMOKE_TIMEOUT_SECONDS", "240"))


def _port(name: str, default: str) -> str:
    return os.getenv(name, default)


ENDPOINTS = {
    "web": f"http://127.0.0.1:{_port('WEB_PORT', '8080')}/healthz",
    "web_api_proxy": (
        f"http://127.0.0.1:{_port('WEB_PORT', '8080')}/api/health/live/"
    ),
    "api_readiness": (
        f"http://127.0.0.1:{_port('API_PORT', '8000')}/api/health/ready/"
    ),
    "identity": (
        f"http://127.0.0.1:{_port('KEYCLOAK_PORT', '8082')}"
        "/realms/night-owl/.well-known/openid-configuration"
    ),
    "school_mock": (
        f"http://127.0.0.1:{_port('SCHOOL_MOCK_PORT', '8090')}/health/ready"
    ),
    "object_storage": (
        f"http://127.0.0.1:{_port('MINIO_API_PORT', '9000')}/minio/health/ready"
    ),
    "event_bus": (
        f"http://127.0.0.1:{_port('LOCALSTACK_PORT', '4566')}/_localstack/health"
    ),
    "email": f"http://127.0.0.1:{_port('MAILPIT_WEB_PORT', '8025')}/livez",
    "telemetry": f"http://127.0.0.1:{_port('OTEL_HEALTH_PORT', '13133')}/",
}

SCHOOL_MOCK_BASE_URL = f"http://127.0.0.1:{_port('SCHOOL_MOCK_PORT', '8090')}"
WEB_BASE_URL = f"http://127.0.0.1:{_port('WEB_PORT', '8080')}"
EXPECTED_SCHOOL_COURSE = {
    "course_code": "D567",
    "title": "Seed Data Validation",
    "status": "active",
    "provider": "mock-lms",
}
EXPECTED_SCHOOL_RESOURCE = {
    "resource_id": "mock-resource:D567:seed-data-loading",
    "title": "Seed data loading guide",
    "resource_type": "reading",
    "href": "/school-content/D567/seed-data-loading",
}
SCHOOL_CONTRACTS = {
    "SIS student contract": (
        f"{SCHOOL_MOCK_BASE_URL}/api/v1/sis/students/student%3AAvery",
        {
            "student_ref": "student:Avery",
            "display_name": "Avery Johnson",
            "program_code": "BSCC-SEED",
            "academic_standing": "good",
            "effective_term_id": "demo-term",
            "status": "active",
        },
    ),
    "SIS enrollment contract": (
        f"{SCHOOL_MOCK_BASE_URL}/api/v1/sis/students/student%3AAvery/enrollments",
        {
            "student_ref": "student:Avery",
            "enrollments": [EXPECTED_SCHOOL_COURSE],
        },
    ),
    "LMS course contract": (
        f"{SCHOOL_MOCK_BASE_URL}/api/v1/lms/courses/D567",
        EXPECTED_SCHOOL_COURSE,
    ),
    "LMS outline contract": (
        f"{SCHOOL_MOCK_BASE_URL}/api/v1/lms/courses/D567/outline",
        {
            "course_code": "D567",
            "units": [
                {
                    "unit_key": "seed-data-loading",
                    "title": "Seed data loading",
                    "resources": [EXPECTED_SCHOOL_RESOURCE],
                }
            ],
        },
    ),
}


def _get(url: str) -> tuple[int, bytes]:
    request = Request(url, headers={"User-Agent": "night-owl-compose-smoke/1.0"})
    with urlopen(request, timeout=HTTP_TIMEOUT_SECONDS) as response:
        return response.status, response.read()


def _post_json(url: str, payload: dict[str, object], idempotency_key: str) -> tuple[int, bytes]:
    request = Request(
        url,
        data=json.dumps(payload, separators=(",", ":"), sort_keys=True).encode(),
        headers={
            "Content-Type": "application/json",
            "Idempotency-Key": idempotency_key,
            "User-Agent": "night-owl-compose-smoke/1.0",
        },
        method="POST",
    )
    with urlopen(request, timeout=HTTP_TIMEOUT_SECONDS) as response:
        return response.status, response.read()


def _wait_for(name: str, check: Callable[[], None]) -> None:
    deadline = time.monotonic() + STARTUP_TIMEOUT_SECONDS
    last_error: Exception | None = None
    while time.monotonic() < deadline:
        try:
            check()
            print(f"PASS {name}")
            return
        except (AssertionError, HTTPError, OSError, URLError, ValueError) as exc:
            last_error = exc
            time.sleep(2)
    raise RuntimeError(f"Timed out waiting for {name}: {last_error}")


def _check_http(name: str, url: str) -> None:
    def check() -> None:
        status, _ = _get(url)
        if not 200 <= status < 400:
            raise AssertionError(f"{url} returned {status}")

    _wait_for(name, check)


def _check_api_readiness() -> None:
    def check() -> None:
        status, body = _get(ENDPOINTS["api_readiness"])
        payload = json.loads(body)
        if status != 200 or payload.get("status") != "ready":
            raise AssertionError(payload)
        unavailable = {
            name: result
            for name, result in payload.get("checks", {}).items()
            if result.get("status") != "up"
        }
        if unavailable:
            raise AssertionError(unavailable)

    _wait_for("api readiness and dependencies", check)


def _check_json_contract(name: str, url: str, expected: dict[str, object]) -> None:
    def check() -> None:
        status, body = _get(url)
        payload = json.loads(body)
        if status != 200:
            raise AssertionError(f"{url} returned {status}")
        if payload != expected:
            raise AssertionError({"expected": expected, "actual": payload})

    _wait_for(name, check)


def _check_learning_resource(name: str, url: str) -> None:
    def check() -> None:
        status, body = _get(url)
        content = body.decode("utf-8")
        if status != 200:
            raise AssertionError(f"{url} returned {status}")
        if '<html lang="en">' not in content or "<h1>Seed data loading</h1>" not in content:
            raise AssertionError(f"{url} did not return the deterministic learning resource")
        if "<script" in content.lower():
            raise AssertionError(f"{url} returned an unsafe scripted learning resource")

    _wait_for(name, check)


def _check_school_mutation_contract() -> None:
    def check() -> None:
        status, body = _post_json(
            f"{SCHOOL_MOCK_BASE_URL}/api/v1/proctoring/sessions",
            {"student_ref": "student:Avery", "assessment_ref": "assessment:D567"},
            "compose-proctoring-session",
        )
        payload = json.loads(body)
        if status != 201 or payload.get("status") != "scheduled":
            raise AssertionError(payload)
        if not str(payload.get("session_ref", "")).startswith("mock-proctoring-"):
            raise AssertionError(payload)

    _wait_for("idempotent proctoring adapter contract", check)


def _run(name: str, command: list[str]) -> None:
    result = subprocess.run(command, check=False, text=True, capture_output=True)
    if result.returncode:
        detail = result.stderr.strip() or result.stdout.strip()
        raise RuntimeError(f"FAIL {name}: {detail}")
    print(f"PASS {name}")


def main() -> int:
    try:
        for name in (
            "web",
            "web_api_proxy",
            "identity",
            "school_mock",
            "object_storage",
            "event_bus",
            "email",
            "telemetry",
        ):
            _check_http(name, ENDPOINTS[name])
        _check_api_readiness()
        for name, (url, expected) in SCHOOL_CONTRACTS.items():
            _check_json_contract(name, url, expected)
        _check_learning_resource(
            "direct school learning resource",
            f"{SCHOOL_MOCK_BASE_URL}/learn/D567/seed-data-loading",
        )
        _check_learning_resource(
            "same-origin school learning resource",
            f"{WEB_BASE_URL}/school-content/D567/seed-data-loading",
        )
        _check_school_mutation_contract()

        _run(
            "PostgreSQL",
            ["docker", "compose", "exec", "-T", "postgres", "pg_isready"],
        )
        _run(
            "Redis",
            ["docker", "compose", "exec", "-T", "redis", "redis-cli", "ping"],
        )
        _run(
            "persisted demo data",
            [
                "docker",
                "compose",
                "exec",
                "-T",
                "api",
                "python",
                "manage.py",
                "shell",
                "-c",
                (
                    "from django.contrib.auth import get_user_model; "
                    "assert get_user_model().objects.filter("
                    "username='student.avery').count() == 1"
                ),
            ],
        )
        _run(
            "persisted object-storage bucket",
            [
                "docker",
                "compose",
                "exec",
                "-T",
                "object-storage",
                "sh",
                "-c",
                """
set -eu
mc alias set smoke http://127.0.0.1:9000 \
  "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null
mc stat smoke/night-owl-encrypted-artifacts
""",
            ],
        )
        _run(
            "event queue",
            [
                "docker",
                "compose",
                "exec",
                "-T",
                "event-bus",
                "awslocal",
                "sqs",
                "get-queue-url",
                "--queue-name",
                "night-owl-platform-events-consumer",
            ],
        )
        _run(
            "event topic",
            [
                "docker",
                "compose",
                "exec",
                "-T",
                "event-bus",
                "awslocal",
                "sns",
                "list-topics",
            ],
        )
        _run(
            "event dead-letter queue",
            [
                "docker",
                "compose",
                "exec",
                "-T",
                "event-bus",
                "awslocal",
                "sqs",
                "get-queue-url",
                "--queue-name",
                "night-owl-platform-events-dlq",
            ],
        )
        _run(
            "idempotent object-storage bootstrap",
            ["docker", "compose", "run", "--rm", "object-storage-init"],
        )
        _run(
            "idempotent application bootstrap",
            ["docker", "compose", "run", "--rm", "bootstrap"],
        )
        _run(
            "Celery worker",
            [
                "docker",
                "compose",
                "exec",
                "-T",
                "worker",
                "celery",
                "-A",
                "night_owl_api",
                "inspect",
                "ping",
                "--timeout",
                "5",
            ],
        )
        _run(
            "Celery scheduler",
            [
                "docker",
                "compose",
                "exec",
                "-T",
                "scheduler",
                "sh",
                "-c",
                "test -f /tmp/celerybeat-schedule",
            ],
        )
    except RuntimeError as exc:
        print(exc, file=sys.stderr)
        return 1

    print("Night Owl Compose smoke test passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
