from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
TRIVY_IMAGE = os.getenv(
    "NIGHT_OWL_TRIVY_IMAGE",
    "aquasec/trivy:0.72.0@sha256:cffe3f5161a47a6823fbd23d985795b3ed72a4c806da4c4df16266c02accdd6f",
)
APPLICATION_IMAGES = {
    "api": "night-owl-learning-platform-api:latest",
    "otel-collector": "night-owl-learning-platform-otel-collector:latest",
    "school-mock": "night-owl-learning-platform-school-mock:latest",
    "web": "night-owl-learning-platform-web:latest",
}


def _run(command: list[str]) -> int:
    return subprocess.run(command, cwd=REPO_ROOT, check=False).returncode


def main() -> int:
    services = list(APPLICATION_IMAGES)
    if _run(["docker", "compose", "build", *services]):
        print("Application image build failed before container scanning.", file=sys.stderr)
        return 1

    failures: list[str] = []
    for service, image in APPLICATION_IMAGES.items():
        result = _run(
            [
                "docker",
                "run",
                "--rm",
                "--volume",
                "/var/run/docker.sock:/var/run/docker.sock",
                "--volume",
                "night-owl-trivy-cache:/root/.cache/trivy",
                TRIVY_IMAGE,
                "image",
                "--scanners",
                "vuln",
                "--severity",
                "CRITICAL",
                "--exit-code",
                "1",
                "--no-progress",
                image,
            ]
        )
        if result:
            failures.append(service)
        else:
            print(f"Container scan passed: {service} ({image})")

    if failures:
        print(f"Critical container findings remain: {', '.join(failures)}", file=sys.stderr)
        return 1
    print("All Night Owl application containers passed the critical vulnerability gate.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
