from __future__ import annotations

import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[1]

SECRET_VALUE_PATTERNS = (
    re.compile(r"(?i)(api[_-]?key|secret|token|password)\s*[:=]\s*['\"](?P<value>[^'\"\n]{16,})['\"]"),
    re.compile(r"AKIA[0-9A-Z]{16}"),
    re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----"),
)

SOURCE_FILE_SUFFIXES = {
    ".css",
    ".dockerignore",
    ".html",
    ".js",
    ".json",
    ".md",
    ".py",
    ".tf",
    ".toml",
    ".ts",
    ".tsx",
    ".txt",
    ".yaml",
    ".yml",
}

IGNORED_PARTS = {
    ".git",
    ".mypy_cache",
    ".pytest_cache",
    ".ruff_cache",
    "dist",
    "node_modules",
    "test-results",
    "coverage",
    "__pycache__",
}


@dataclass(frozen=True)
class Finding:
    path: Path
    message: str

    def format(self) -> str:
        return f"{self.path.relative_to(REPO_ROOT)}: {self.message}"


def _iter_scanned_files() -> list[Path]:
    return sorted(
        path
        for path in REPO_ROOT.rglob("*")
        if path.is_file()
        and IGNORED_PARTS.isdisjoint(path.relative_to(REPO_ROOT).parts)
        and (
            path.suffix in SOURCE_FILE_SUFFIXES
            or path.name in {"Dockerfile", ".dockerignore"}
            or path.name.endswith(".Dockerfile")
        )
    )


def _read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="ignore")


def _scan_for_secrets(path: Path, content: str) -> list[Finding]:
    if path.name == "secrets.example.yaml":
        return []
    if ".test." in path.name or path.parts[-2:] == ("tests", path.name):
        return []
    sanitized = content.replace('SECRET_KEY = "development-only-change-me"', "")
    sanitized = sanitized.replace("'<replace-with-cluster-secret>'", "''")

    findings: list[Finding] = []
    for pattern in SECRET_VALUE_PATTERNS:
        for match in pattern.finditer(sanitized):
            value = match.groupdict().get("value", "")
            if value.startswith("env:"):
                continue
            findings.append(Finding(path, "possible committed secret or credential value"))
            break
    return findings


def _scan_frontend_security(path: Path, content: str) -> list[Finding]:
    if not path.suffix in {".ts", ".tsx", ".js"}:
        return []
    if ".test." in path.name or path.parts[-2:] == ("tests", path.name):
        return []

    findings: list[Finding] = []
    if "dangerouslySetInnerHTML" in content:
        findings.append(Finding(path, "dangerouslySetInnerHTML requires explicit security review"))
    if re.search(r"\beval\s*\(", content):
        findings.append(Finding(path, "eval() is not allowed in application source"))
    if re.search(r"\bnew\s+Function\s*\(", content):
        findings.append(Finding(path, "new Function() is not allowed in application source"))
    return findings


def _scan_django_settings(path: Path, content: str) -> list[Finding]:
    if path != REPO_ROOT / "services" / "api" / "night_owl_api" / "settings.py":
        return []

    findings: list[Finding] = []
    required_controls = [
        "SECURE_PROXY_SSL_HEADER",
        "SECURE_SSL_REDIRECT",
        "SECURE_HSTS_SECONDS",
        "SESSION_COOKIE_SECURE",
        "CSRF_COOKIE_SECURE",
        "SECURE_REFERRER_POLICY",
        "SecretRedactionFilter",
    ]
    for control in required_controls:
        if control not in content:
            findings.append(Finding(path, f"missing Django security control {control}"))
    if "DEBUG = True" in content:
        findings.append(Finding(path, "DEBUG must be environment-controlled, not hard-coded true"))
    return findings


def _scan_dockerfile(path: Path, content: str) -> list[Finding]:
    if path.name != "Dockerfile" and not path.name.endswith(".Dockerfile"):
        return []

    findings: list[Finding] = []
    if "USER " not in content and "nginx-unprivileged" not in content:
        findings.append(Finding(path, "container image must switch to a non-root runtime user"))
    if "--no-cache-dir" not in content and "pip install" in content:
        findings.append(Finding(path, "pip installs in images must avoid persistent package cache"))
    return findings


def _scan_ci(path: Path, content: str) -> list[Finding]:
    if path != REPO_ROOT / ".github" / "workflows" / "ci.yml":
        return []
    if "npm run security:scan" not in content:
        return [Finding(path, "CI must run npm run security:scan for REQ-581")]
    return []


def _scan_package_scripts(path: Path, content: str) -> list[Finding]:
    if path != REPO_ROOT / "package.json":
        return []
    if '"security:scan"' not in content:
        return [Finding(path, "root package.json must expose security:scan")]
    return []


def _scan_dependency_vulnerabilities() -> list[Finding]:
    result = subprocess.run(
        ["pnpm", "audit", "--audit-level", "moderate", "--prod=false"],
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode == 0:
        return []

    details = (result.stderr or result.stdout).strip().splitlines()
    message = "dependency vulnerability scan failed"
    if details:
        message = f"{message}: {details[0]}"
    return [Finding(REPO_ROOT / "pnpm-lock.yaml", message)]


def main() -> int:
    findings: list[Finding] = []
    for path in _iter_scanned_files():
        content = _read_text(path)
        findings.extend(_scan_for_secrets(path, content))
        findings.extend(_scan_frontend_security(path, content))
        findings.extend(_scan_django_settings(path, content))
        findings.extend(_scan_dockerfile(path, content))
        findings.extend(_scan_ci(path, content))
        findings.extend(_scan_package_scripts(path, content))
    findings.extend(_scan_dependency_vulnerabilities())

    if findings:
        print("Security scan failed:", file=sys.stderr)
        for finding in findings:
            print(f"- {finding.format()}", file=sys.stderr)
        return 1

    print(f"Security scan passed: {len(_iter_scanned_files())} source files checked.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
