from __future__ import annotations

import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]


def _run(name: str, command: list[str]) -> bool:
    result = subprocess.run(command, cwd=REPO_ROOT, check=False)
    if result.returncode:
        print(f"{name} failed.", file=sys.stderr)
        return False
    print(f"{name} passed.")
    return True


def main() -> int:
    node_ok = _run(
        "JavaScript dependency audit",
        ["pnpm", "audit", "--audit-level", "moderate", "--prod=false"],
    )
    python_ok = _run(
        "Python dependency audit",
        [
            "docker",
            "compose",
            "run",
            "--rm",
            "-T",
            "--no-deps",
            "api",
            "python",
            "-m",
            "pip_audit",
            "--progress-spinner",
            "off",
            "--cache-dir",
            "/tmp/pip-audit",
            "--requirement",
            "requirements.txt",
        ],
    )
    return 0 if node_ok and python_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
