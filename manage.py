#!/usr/bin/env python
import os
import sys
from pathlib import Path


def main() -> None:
    api_dir = Path(__file__).resolve().parent / "services" / "api"
    sys.path.insert(0, str(api_dir))
    os.chdir(api_dir)
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "night_owl_api.settings")

    from django.core.management import execute_from_command_line

    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
