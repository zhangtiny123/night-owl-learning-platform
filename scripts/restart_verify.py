from __future__ import annotations

import json
import subprocess
import sys
import time
from datetime import UTC, datetime
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]


def _run(command: list[str], *, capture: bool = False) -> str:
    result = subprocess.run(
        command,
        cwd=REPO_ROOT,
        capture_output=capture,
        text=True,
        check=False,
    )
    if result.returncode:
        detail = result.stderr.strip() or result.stdout.strip()
        raise RuntimeError(f"Command failed: {detail}")
    return result.stdout if capture else ""


def _compose(*args: str, capture: bool = False) -> str:
    return _run(["docker", "compose", *args], capture=capture)


def _database_evidence() -> dict[str, int]:
    script = (
        "from django.contrib.auth import get_user_model; "
        "from api.models import StudentProfile; "
        "from api.integration_models import IntegrationOutboxEvent; "
        "import json; "
        "print(json.dumps({'users': get_user_model().objects.count(), "
        "'students': StudentProfile.objects.count(), "
        "'outbox': IntegrationOutboxEvent.objects.count()}, sort_keys=True))"
    )
    output = _compose(
        "exec",
        "-T",
        "api",
        "python",
        "manage.py",
        "shell",
        "-c",
        script,
        capture=True,
    )
    return json.loads(output.splitlines()[-1])


def _object_evidence() -> dict[str, int]:
    output = _compose(
        "exec",
        "-T",
        "object-storage",
        "sh",
        "-c",
        """
set -eu
mc alias set verify http://127.0.0.1:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null
mc ls --recursive --json verify/night-owl-encrypted-artifacts
""",
        capture=True,
    )
    items = [json.loads(line) for line in output.splitlines() if line.strip()]
    files = [item for item in items if item.get("type") == "file"]
    return {"bytes": sum(int(item["size"]) for item in files), "objects": len(files)}


def _assert_graceful_logs(logs: str) -> None:
    lowered = logs.lower()
    expected = {
        "api": ("handling signal: term", "worker exiting"),
        "worker": ("warm shutdown",),
        "scheduler": ("scheduler.shutdown_completed",),
    }
    missing = [
        service
        for service, patterns in expected.items()
        if not any(pattern in lowered for pattern in patterns)
    ]
    if missing:
        raise RuntimeError(f"Graceful termination evidence missing for: {', '.join(missing)}")


def main() -> int:
    started_iso = datetime.now(UTC).isoformat()
    started = time.monotonic()
    try:
        before = {"database": _database_evidence(), "object_storage": _object_evidence()}
        _compose("restart", "api", "worker", "scheduler")
        _compose("up", "-d", "--wait", "api", "worker", "scheduler")
        after = {"database": _database_evidence(), "object_storage": _object_evidence()}
        if after != before:
            raise RuntimeError(f"Persisted evidence changed across restart: {before} != {after}")
        logs = _compose(
            "logs",
            "--no-color",
            "--since",
            started_iso,
            "api",
            "worker",
            "scheduler",
            capture=True,
        )
        _assert_graceful_logs(logs)
    except (RuntimeError, json.JSONDecodeError) as exc:
        print(f"Graceful restart verification failed: {exc}", file=sys.stderr)
        return 1

    print(
        json.dumps(
            {
                "duration_seconds": round(time.monotonic() - started, 3),
                "persisted": after,
                "services": ["api", "worker", "scheduler"],
                "status": "verified",
            },
            indent=2,
            sort_keys=True,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
