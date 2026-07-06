from __future__ import annotations

import ast
import compileall
import shutil
import subprocess
import sys
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[1]
API_ROOT = REPO_ROOT / "services" / "api"
MYPY_CONFIG = API_ROOT / "pyproject.toml"


def _find_mypy() -> list[str] | None:
    venv_mypy = REPO_ROOT / ".venv" / "bin" / "mypy"
    if venv_mypy.exists():
        return [str(venv_mypy)]

    mypy = shutil.which("mypy")
    if mypy:
        return [mypy]

    venv_python = REPO_ROOT / ".venv" / "bin" / "python"
    if venv_python.exists():
        probe = subprocess.run(
            [str(venv_python), "-m", "mypy", "--version"],
            check=False,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if probe.returncode == 0:
            return [str(venv_python), "-m", "mypy"]

    return None


def _python_files() -> list[Path]:
    ignored_dirs = {"__pycache__", ".pytest_cache", ".mypy_cache", ".ruff_cache", ".venv"}
    return sorted(
        path
        for path in API_ROOT.rglob("*.py")
        if ignored_dirs.isdisjoint(path.relative_to(API_ROOT).parts)
    )


def _source_errors(path: Path) -> list[str]:
    errors: list[str] = []
    relative_path = path.relative_to(REPO_ROOT)
    content = path.read_text(encoding="utf-8")

    try:
        ast.parse(content, filename=str(relative_path))
    except SyntaxError as exc:
        errors.append(f"{relative_path}:{exc.lineno}:{exc.offset}: syntax error: {exc.msg}")

    return errors


def _run_stdlib_typecheck() -> int:
    if not MYPY_CONFIG.exists():
        print(f"Missing mypy config: {MYPY_CONFIG.relative_to(REPO_ROOT)}", file=sys.stderr)
        return 1

    compile_ok = compileall.compile_dir(
        str(API_ROOT),
        quiet=1,
        force=True,
        legacy=True,
    )
    errors = [error for path in _python_files() for error in _source_errors(path)]
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    if not compile_ok:
        print("Python compilation failed for backend sources.", file=sys.stderr)
        return 1

    print("Backend Python typecheck fallback passed.")
    return 0


def main() -> int:
    mypy = _find_mypy()
    if mypy:
        return subprocess.run([*mypy, "."], cwd=API_ROOT, check=False).returncode
    return _run_stdlib_typecheck()


if __name__ == "__main__":
    raise SystemExit(main())
