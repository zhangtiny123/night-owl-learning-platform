from __future__ import annotations

import shutil
import subprocess
import sys
from collections.abc import Sequence
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[1]
API_ROOT = REPO_ROOT / "services" / "api"
SCHEMA_ROOT = REPO_ROOT / "packages" / "schemas"


def run_in_api_container(command: Sequence[str], *, with_dependencies: bool = False) -> int:
    """Run one real backend gate in the reproducible API toolchain image."""

    if shutil.which("docker") is None:
        print(
            "Docker is required for backend quality gates; no reduced fallback is allowed.",
            file=sys.stderr,
        )
        return 1

    compose_command = [
        "docker",
        "compose",
        "run",
        "--rm",
        "--build",
        "-T",
    ]
    if not with_dependencies:
        compose_command.append("--no-deps")

    compose_command.extend(
        [
            "--volume",
            f"{API_ROOT}:/app",
            "--volume",
            f"{SCHEMA_ROOT}:/app/packages/schemas:ro",
            "api",
            *command,
        ]
    )
    return subprocess.run(compose_command, cwd=REPO_ROOT, check=False).returncode
