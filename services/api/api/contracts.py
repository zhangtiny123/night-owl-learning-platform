import json
import re
from collections.abc import Hashable, Mapping
from functools import lru_cache
from pathlib import Path
from typing import Any, cast

import yaml
from django.conf import settings
from django.urls import URLPattern, URLResolver, get_resolver
from jsonschema import Draft202012Validator, FormatChecker
from openapi_spec_validator import validate as validate_openapi

OPENAPI_V1_PATH = Path("openapi/v1/night-owl-api.yaml")
EVENT_V1_PATH = Path("events/v1/canonical-event.schema.json")
HTTP_METHODS = frozenset({"get", "post", "put", "patch", "delete"})
PATH_PARAMETER = re.compile(r"<(?:(?:str|int|slug|uuid|path):)?([^>]+)>")


def load_openapi_v1() -> dict[str, Any]:
    path = settings.CONTRACT_SCHEMA_ROOT / OPENAPI_V1_PATH
    with path.open(encoding="utf-8") as contract_file:
        contract = yaml.safe_load(contract_file)
    if not isinstance(contract, dict):
        raise ValueError("The v1 OpenAPI contract must be a mapping.")
    return contract


def validate_openapi_v1() -> dict[str, Any]:
    contract = load_openapi_v1()
    validate_openapi(cast(Mapping[Hashable, Any], contract))
    validate_v1_route_coverage(contract)
    return contract


def load_event_schema_v1() -> dict[str, Any]:
    path = settings.CONTRACT_SCHEMA_ROOT / EVENT_V1_PATH
    with path.open(encoding="utf-8") as schema_file:
        schema = json.load(schema_file)
    if not isinstance(schema, dict):
        raise ValueError("The v1 event contract must be a mapping.")
    Draft202012Validator.check_schema(schema)
    return schema


@lru_cache(maxsize=1)
def _event_validator_v1() -> Draft202012Validator:
    """Build the immutable v1 event validator once per application process."""

    return Draft202012Validator(load_event_schema_v1(), format_checker=FormatChecker())


def validate_event_v1(event: Mapping[str, Any]) -> None:
    _event_validator_v1().validate(dict(event))


def django_v1_operations() -> set[tuple[str, str]]:
    operations: set[tuple[str, str]] = set()

    def walk(patterns: list[Any], prefix: str = "") -> None:
        for pattern in patterns:
            route = f"{prefix}{pattern.pattern}"
            if isinstance(pattern, URLResolver):
                walk(list(pattern.url_patterns), route)
                continue
            if not isinstance(pattern, URLPattern) or not route.startswith("api/v1/"):
                continue
            view_class = getattr(pattern.callback, "view_class", None) or getattr(
                pattern.callback, "cls", None
            )
            if view_class is None:
                continue
            contract_path = "/" + PATH_PARAMETER.sub(r"{\1}", route.removeprefix("api/v1/"))
            contract_path = contract_path.rstrip("/") or "/"
            for method in HTTP_METHODS:
                if callable(getattr(view_class, method, None)):
                    operations.add((contract_path, method))

    walk(list(get_resolver().url_patterns))
    return operations


def openapi_v1_operations(contract: Mapping[str, Any]) -> set[tuple[str, str]]:
    paths = contract.get("paths")
    if not isinstance(paths, Mapping):
        raise ValueError("The v1 OpenAPI contract must define paths.")
    return {
        (str(path), str(method).lower())
        for path, path_item in paths.items()
        if isinstance(path_item, Mapping)
        for method in path_item
        if str(method).lower() in HTTP_METHODS
    }


def validate_v1_route_coverage(contract: Mapping[str, Any]) -> None:
    django_operations = django_v1_operations()
    contract_operations = openapi_v1_operations(contract)
    missing = sorted(django_operations - contract_operations)
    stale = sorted(contract_operations - django_operations)
    if missing or stale:
        raise ValueError(f"V1 route contract mismatch; missing={missing!r}, stale={stale!r}.")
