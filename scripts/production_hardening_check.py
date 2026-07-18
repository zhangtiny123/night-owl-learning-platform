from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
LONG_RUNNING_SERVICES = {
    "api",
    "event-bus",
    "identity",
    "mailpit",
    "object-storage",
    "otel-collector",
    "postgres",
    "redis",
    "scheduler",
    "school-mock",
    "web",
    "worker",
}


def _compose_config() -> dict[str, object]:
    result = subprocess.run(
        ["docker", "compose", "config", "--format", "json"],
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode:
        raise RuntimeError(result.stderr.strip() or "docker compose config failed")
    return json.loads(result.stdout)


def _required_source_controls() -> list[str]:
    checks = {
        "infra/docker/api.Dockerfile": (
            'ENTRYPOINT ["/bin/sh", "/app/api-entrypoint.sh"]',
            "python:3.12.13-alpine3.23@sha256:",
            '"--graceful-timeout", "30"',
            '"--access-logfile", "/dev/null"',
            '"--max-requests", "1000"',
        ),
        "infra/docker/school-mock.Dockerfile": (
            "python:3.12.13-alpine3.23@sha256:",
        ),
        "infra/docker/init/bootstrap-object-storage.sh": (
            "mc version enable",
            "mc anonymous set none",
            "ARTIFACT_RETENTION_DAYS",
            "ARTIFACT_NONCURRENT_RETENTION_DAYS",
        ),
        "infra/docker/otel-collector.yaml": ("verbosity: detailed",),
        "infra/terraform/main.tf": (
            'resource "aws_s3_bucket_versioning" "learning_artifacts"',
            'resource "aws_s3_bucket_lifecycle_configuration" "learning_artifacts"',
            "backup_retention_period",
            "storage_encrypted       = true",
        ),
        "services/api/api-entrypoint.sh": (
            'NIGHT_OWL_ENVIRONMENT:-local',
            "manage.py check --deploy --fail-level ERROR",
        ),
        "services/api/scheduler-entrypoint.sh": (
            "scheduler.shutdown_started",
            "scheduler.shutdown_completed",
            'kill -TERM "$child_pid"',
        ),
    }
    failures: list[str] = []
    for relative_path, controls in checks.items():
        content = (REPO_ROOT / relative_path).read_text(encoding="utf-8")
        for control in controls:
            if control not in content:
                failures.append(f"{relative_path} is missing {control}")
    return failures


def main() -> int:
    try:
        config = _compose_config()
    except (RuntimeError, json.JSONDecodeError) as exc:
        print(f"Production hardening check failed: {exc}", file=sys.stderr)
        return 1

    services = config.get("services", {})
    failures: list[str] = []
    if not isinstance(services, dict):
        failures.append("Compose services are missing")
    else:
        for name in sorted(LONG_RUNNING_SERVICES):
            service = services.get(name)
            if not isinstance(service, dict):
                failures.append(f"{name}: service is missing")
                continue
            required = {
                "cpus": service.get("cpus"),
                "healthcheck": service.get("healthcheck"),
                "init": service.get("init"),
                "mem_limit": service.get("mem_limit"),
                "pids_limit": service.get("pids_limit"),
                "restart": service.get("restart"),
                "stop_grace_period": service.get("stop_grace_period"),
            }
            missing = [
                key
                for key, value in required.items()
                if value is None or value is False or value == "" or value == 0
            ]
            if missing:
                failures.append(f"{name}: missing {', '.join(missing)}")
            if service.get("restart") != "unless-stopped":
                failures.append(f"{name}: restart policy must be unless-stopped")
    failures.extend(_required_source_controls())

    if failures:
        print("Production hardening check failed:", file=sys.stderr)
        for failure in failures:
            print(f"- {failure}", file=sys.stderr)
        return 1
    print(
        "Production hardening check passed: "
        f"{len(LONG_RUNNING_SERVICES)} long-running services are bounded."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
