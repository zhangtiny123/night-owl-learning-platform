from __future__ import annotations

import argparse
import json
import os
import subprocess
import tempfile
import time
from collections.abc import Callable, Mapping, Sequence
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
NORMAL_PROJECT = "night-owl-learning-platform"
RELEASE_PROJECT = "night-owl-release-gate"

DOCUMENTED_PORTS = {
    "API_PORT": "8000",
    "KEYCLOAK_PORT": "8082",
    "LOCALSTACK_PORT": "4566",
    "MAILPIT_SMTP_PORT": "1025",
    "MAILPIT_WEB_PORT": "8025",
    "MINIO_API_PORT": "9000",
    "MINIO_CONSOLE_PORT": "9001",
    "OTEL_HEALTH_PORT": "13133",
    "OTEL_METRICS_PORT": "9464",
    "SCHOOL_MOCK_PORT": "8090",
    "WEB_PORT": "8080",
}

STATIC_GATES = (
    ("Frontend architecture", ("pnpm", "-s", "architecture:check")),
    ("Type checking", ("pnpm", "-s", "typecheck")),
    ("Lint", ("pnpm", "-s", "lint")),
    ("Unit and integration tests", ("pnpm", "-s", "test")),
    ("School mock tests", ("pnpm", "-s", "test:school-mock")),
    ("Accessibility browser tests", ("pnpm", "-s", "test:a11y")),
    ("Foundation browser tests", ("pnpm", "-s", "test:e2e")),
    ("Production build", ("pnpm", "-s", "build")),
    ("Frontend bundle budget", ("pnpm", "-s", "bundle:check")),
    ("Versioned contracts", ("pnpm", "-s", "contract:check")),
    ("Compose contract", ("pnpm", "-s", "compose:check")),
    ("Source security scan", ("pnpm", "-s", "security:scan")),
    ("Dependency vulnerability scan", ("pnpm", "-s", "dependency:scan")),
    ("Production hardening", ("pnpm", "-s", "hardening:check")),
    ("Supported database migration", ("pnpm", "-s", "migration:legacy")),
    ("Application container scan", ("pnpm", "-s", "container:scan")),
)


class ReleaseGateError(RuntimeError):
    pass


Runner = Callable[[str, Sequence[str], Mapping[str, str] | None], None]
Capture = Callable[[Sequence[str], Mapping[str, str]], str]


def normal_compose_environment(
    source: Mapping[str, str] | None = None,
) -> dict[str, str]:
    environment = dict(os.environ if source is None else source)
    environment["COMPOSE_PROJECT_NAME"] = NORMAL_PROJECT
    environment["COMPOSE_PROFILES"] = ""
    environment["COMPOSE_FILE"] = str(REPO_ROOT / "compose.yml")
    return environment


def documented_release_environment(
    source: Mapping[str, str] | None = None,
) -> dict[str, str]:
    environment = normal_compose_environment(source)
    environment.update(DOCUMENTED_PORTS)
    environment.update(
        {
            "COMPOSE_PROJECT_NAME": RELEASE_PROJECT,
            "NIGHT_OWL_WEB_URL": "http://localhost:8080",
            "VITE_OIDC_ISSUER_URL": "http://localhost:8082/realms/night-owl",
        }
    )
    return environment


def _run_command(
    name: str,
    command: Sequence[str],
    environment: Mapping[str, str] | None = None,
) -> None:
    print(f"\n==> {name}", flush=True)
    started = time.monotonic()
    result = subprocess.run(
        list(command),
        cwd=REPO_ROOT,
        env=dict(environment) if environment is not None else None,
        check=False,
    )
    if result.returncode:
        raise ReleaseGateError(f"{name} failed with exit code {result.returncode}.")
    print(f"PASS {name} ({time.monotonic() - started:.3f}s)", flush=True)


def _capture_command(command: Sequence[str], environment: Mapping[str, str]) -> str:
    result = subprocess.run(
        list(command),
        cwd=REPO_ROOT,
        env=dict(environment),
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode:
        detail = result.stderr.strip() or result.stdout.strip()
        raise ReleaseGateError(
            f"Could not inspect the normal Compose project: {detail}"
        )
    return result.stdout


def run_static_gates(run: Runner = _run_command) -> None:
    for name, command in STATIC_GATES:
        run(name, command, None)


def _clean_commands(backup_directory: Path) -> tuple[tuple[str, tuple[str, ...]], ...]:
    return (
        (
            "Compose contract on release environment",
            ("docker", "compose", "config", "--quiet"),
        ),
        (
            "Start clean Compose project",
            ("docker", "compose", "up", "--build", "-d", "--wait"),
        ),
        ("Compose smoke", ("python3", "scripts/compose_smoke.py")),
        ("Event delivery smoke", ("python3", "scripts/milestone7_event_smoke.py")),
        (
            "Real-stack role journeys",
            ("pnpm", "--filter", "@night-owl/web", "test:e2e:compose"),
        ),
        (
            "Create release backup",
            (
                "python3",
                "scripts/backup_restore.py",
                "backup",
                "--output",
                str(backup_directory),
            ),
        ),
        (
            "Verify isolated restore",
            (
                "python3",
                "scripts/backup_restore.py",
                "verify",
                "--backup",
                str(backup_directory),
            ),
        ),
        ("Graceful restart", ("python3", "scripts/restart_verify.py")),
        ("Concurrency and performance", ("python3", "scripts/performance_check.py")),
        (
            "Migration drift",
            (
                "docker",
                "compose",
                "exec",
                "-T",
                "api",
                "python",
                "manage.py",
                "makemigrations",
                "--check",
                "--dry-run",
            ),
        ),
    )


def run_clean_acceptance(
    run: Runner = _run_command,
    capture: Capture = _capture_command,
) -> None:
    normal_environment = normal_compose_environment()
    release_environment = documented_release_environment()
    running_services = capture(
        ("docker", "compose", "ps", "--services", "--filter", "status=running"),
        normal_environment,
    ).strip()
    restore_normal = bool(running_services)
    primary_error: ReleaseGateError | None = None
    cleanup_errors: list[str] = []

    try:
        run(
            "Reset disposable Compose project",
            ("docker", "compose", "down", "--volumes", "--remove-orphans"),
            release_environment,
        )
        if restore_normal:
            run(
                "Stop normal Compose project",
                ("docker", "compose", "stop"),
                normal_environment,
            )
        with tempfile.TemporaryDirectory(
            prefix="night-owl-release-backup-"
        ) as temporary:
            for name, command in _clean_commands(Path(temporary)):
                run(name, command, release_environment)
    except ReleaseGateError as exc:
        primary_error = exc
    finally:
        try:
            run(
                "Remove disposable Compose project",
                ("docker", "compose", "down", "--volumes", "--remove-orphans"),
                release_environment,
            )
        except ReleaseGateError as exc:
            cleanup_errors.append(str(exc))
        if restore_normal:
            try:
                run(
                    "Restore normal Compose project",
                    ("docker", "compose", "up", "-d", "--wait"),
                    normal_environment,
                )
            except ReleaseGateError as exc:
                cleanup_errors.append(str(exc))

    if primary_error:
        if cleanup_errors:
            raise ReleaseGateError(
                f"{primary_error} Cleanup also failed: {'; '.join(cleanup_errors)}"
            )
        raise primary_error
    if cleanup_errors:
        raise ReleaseGateError("Release cleanup failed: " + "; ".join(cleanup_errors))


def _parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Run the Night Owl production release gate."
    )
    parser.add_argument(
        "--phase",
        choices=("all", "static", "clean"),
        default="all",
        help="Run every gate (default), static checks only, or clean Compose acceptance only.",
    )
    return parser


def main() -> int:
    args = _parser().parse_args()
    started = time.monotonic()
    try:
        if args.phase in {"all", "static"}:
            run_static_gates()
        if args.phase in {"all", "clean"}:
            run_clean_acceptance()
    except ReleaseGateError as exc:
        print(f"\nRELEASE BLOCKED: {exc}", flush=True)
        return 1
    print(
        json.dumps(
            {
                "duration_seconds": round(time.monotonic() - started, 3),
                "phase": args.phase,
                "status": "release-ready",
            },
            indent=2,
            sort_keys=True,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
