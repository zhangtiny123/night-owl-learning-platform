from backend_runner import run_in_api_container


def main() -> int:
    return run_in_api_container(
        ["pytest", "-q", "-p", "no:cacheprovider"],
        with_dependencies=True,
    )


if __name__ == "__main__":
    raise SystemExit(main())
