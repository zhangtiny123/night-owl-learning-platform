from __future__ import annotations

import ast
import compileall
import shutil
import subprocess
import sys
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[1]
API_ROOT = REPO_ROOT / "services" / "api"
RUFF_CONFIG = API_ROOT / "pyproject.toml"


def _find_ruff() -> str | None:
    venv_ruff = REPO_ROOT / ".venv" / "bin" / "ruff"
    if venv_ruff.exists():
        return str(venv_ruff)
    return shutil.which("ruff")


def _python_files() -> list[Path]:
    ignored_dirs = {"__pycache__", ".pytest_cache", ".mypy_cache", ".ruff_cache", ".venv"}
    return sorted(
        path
        for path in API_ROOT.rglob("*.py")
        if ignored_dirs.isdisjoint(path.relative_to(API_ROOT).parts)
    )


def _validate_source_file(path: Path) -> list[str]:
    errors: list[str] = []
    content = path.read_text(encoding="utf-8")
    relative_path = path.relative_to(REPO_ROOT)

    try:
        ast.parse(content, filename=str(relative_path))
    except SyntaxError as exc:
        errors.append(f"{relative_path}:{exc.lineno}:{exc.offset}: syntax error: {exc.msg}")

    if content and not content.endswith("\n"):
        errors.append(f"{relative_path}: missing final newline")

    for line_number, line in enumerate(content.splitlines(), start=1):
        if line.rstrip(" \t") != line:
            errors.append(f"{relative_path}:{line_number}: trailing whitespace")
        if "\t" in line:
            errors.append(f"{relative_path}:{line_number}: tab indentation")
    return errors


def _run_stdlib_lint() -> int:
    if not RUFF_CONFIG.exists():
        print(f"Missing Ruff config: {RUFF_CONFIG.relative_to(REPO_ROOT)}", file=sys.stderr)
        return 1

    compile_ok = compileall.compile_dir(
        str(API_ROOT),
        quiet=1,
        force=True,
        legacy=True,
    )
    errors = [error for path in _python_files() for error in _validate_source_file(path)]
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    if not compile_ok:
        print("Python compilation failed for backend sources.", file=sys.stderr)
        return 1

    print("Backend Python lint fallback passed.")
    return 0


def main() -> int:
    ruff = _find_ruff()
    if ruff:
        return subprocess.run([ruff, "check", "."], cwd=API_ROOT, check=False).returncode
    return _run_stdlib_lint()


if __name__ == "__main__":
    raise SystemExit(main())
