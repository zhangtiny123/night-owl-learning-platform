from backend_runner import run_in_api_container


def main() -> int:
    return run_in_api_container(
        [
            "pytest",
            "-q",
            "-p",
            "no:cacheprovider",
            "api/v1/tests/test_contracts_and_migrations.py::V1ForwardMigrationTests::test_release_one_rows_survive_forward_migration_and_feed_v1_repository",
        ],
        with_dependencies=True,
    )


if __name__ == "__main__":
    raise SystemExit(main())
