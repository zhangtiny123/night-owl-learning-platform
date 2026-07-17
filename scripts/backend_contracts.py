from backend_runner import run_in_api_container


def main() -> int:
    return run_in_api_container(["python", "manage.py", "validate_contracts"])


if __name__ == "__main__":
    raise SystemExit(main())
