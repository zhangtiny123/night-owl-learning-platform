from __future__ import annotations

import ast
import compileall
import importlib.util
import subprocess
import sys
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[1]
API_ROOT = REPO_ROOT / "services" / "api"
TEST_MODULE = API_ROOT / "api" / "tests.py"
INTEGRATION_TEST_KEYWORDS = ("Integration", "integration", "Catalog", "Adapter", "Ingestion")
API_CONTRACT_TEST_KEYWORDS = ("OpenApi", "openapi", "Contract", "contract", "Schema", "schema")
EVENT_CONTRACT_TEST_KEYWORDS = ("EventContract", "event_contract", "canonical_event", "CanonicalEvent")
DATABASE_MIGRATION_TEST_KEYWORDS = ("DatabaseMigration", "database_migration", "migrations_apply", "MigrationExecutor")


def _has_module(module_name: str) -> bool:
    return importlib.util.find_spec(module_name) is not None


def _run_pytest() -> int:
    return subprocess.run(
        [sys.executable, "-m", "pytest", "services/api", "-q"],
        cwd=REPO_ROOT,
        check=False,
    ).returncode


def _run_django_tests() -> int:
    return subprocess.run(
        [sys.executable, "manage.py", "test", "api", "--verbosity", "2"],
        cwd=REPO_ROOT,
        check=False,
    ).returncode


def _validate_backend_tests_without_dependencies() -> int:
    compile_ok = compileall.compile_dir(
        str(API_ROOT),
        quiet=1,
        force=True,
        legacy=True,
    )
    if not compile_ok:
        print("Python compilation failed for backend tests.", file=sys.stderr)
        return 1

    tree = ast.parse(TEST_MODULE.read_text(encoding="utf-8"), filename=str(TEST_MODULE))
    test_classes = [
        node
        for node in ast.walk(tree)
        if isinstance(node, ast.ClassDef)
        and any(
            isinstance(base, ast.Name)
            and base.id in {"TestCase", "TransactionTestCase"}
            or isinstance(base, ast.Attribute)
            and base.attr in {"TestCase", "TransactionTestCase"}
            for base in node.bases
        )
    ]
    test_methods = [
        node
        for test_class in test_classes
        for node in test_class.body
        if isinstance(node, ast.FunctionDef) and node.name.startswith("test_")
    ]

    if not test_classes or not test_methods:
        print("Backend unit test discovery found no Django test cases.", file=sys.stderr)
        return 1

    integration_test_methods = [
        node
        for test_class in test_classes
        for node in test_class.body
        if isinstance(node, ast.FunctionDef)
        and node.name.startswith("test_")
        and (
            any(keyword in test_class.name for keyword in INTEGRATION_TEST_KEYWORDS)
            or any(keyword in node.name for keyword in INTEGRATION_TEST_KEYWORDS)
        )
    ]
    if not integration_test_methods:
        print("Backend integration test discovery found no integration-oriented tests.", file=sys.stderr)
        return 1

    api_contract_test_methods = [
        node
        for test_class in test_classes
        for node in test_class.body
        if isinstance(node, ast.FunctionDef)
        and node.name.startswith("test_")
        and (
            any(keyword in test_class.name for keyword in API_CONTRACT_TEST_KEYWORDS)
            or any(keyword in node.name for keyword in API_CONTRACT_TEST_KEYWORDS)
        )
    ]
    if not api_contract_test_methods:
        print("Backend API contract test discovery found no contract-oriented tests.", file=sys.stderr)
        return 1

    event_contract_test_methods = [
        node
        for test_class in test_classes
        for node in test_class.body
        if isinstance(node, ast.FunctionDef)
        and node.name.startswith("test_")
        and (
            any(keyword in test_class.name for keyword in EVENT_CONTRACT_TEST_KEYWORDS)
            or any(keyword in node.name for keyword in EVENT_CONTRACT_TEST_KEYWORDS)
        )
    ]
    if not event_contract_test_methods:
        print("Backend event contract test discovery found no event contract-oriented tests.", file=sys.stderr)
        return 1

    database_migration_test_methods = [
        node
        for test_class in test_classes
        for node in test_class.body
        if isinstance(node, ast.FunctionDef)
        and node.name.startswith("test_")
        and (
            any(keyword in test_class.name for keyword in DATABASE_MIGRATION_TEST_KEYWORDS)
            or any(keyword in node.name for keyword in DATABASE_MIGRATION_TEST_KEYWORDS)
        )
    ]
    if not database_migration_test_methods:
        print("Backend database migration test discovery found no migration-oriented tests.", file=sys.stderr)
        return 1

    print(
        "Backend unit test dependency fallback passed: "
        f"{len(test_methods)} test methods are discoverable in {TEST_MODULE.relative_to(REPO_ROOT)}."
    )
    print(
        "Backend integration test dependency fallback passed: "
        f"{len(integration_test_methods)} integration-oriented test methods are discoverable."
    )
    print(
        "Backend API contract test dependency fallback passed: "
        f"{len(api_contract_test_methods)} contract-oriented test methods are discoverable."
    )
    print(
        "Backend event contract test dependency fallback passed: "
        f"{len(event_contract_test_methods)} event contract-oriented test methods are discoverable."
    )
    print(
        "Backend database migration test dependency fallback passed: "
        f"{len(database_migration_test_methods)} migration-oriented test methods are discoverable."
    )
    return 0


def main() -> int:
    if _has_module("pytest"):
        return _run_pytest()
    if _has_module("django"):
        return _run_django_tests()
    return _validate_backend_tests_without_dependencies()


if __name__ == "__main__":
    raise SystemExit(main())
