from functools import lru_cache
from typing import Any

from openapi_schema_validator import OAS31Validator
from referencing import Registry
from referencing.jsonschema import DRAFT202012

from api.contracts import validate_openapi_v1


@lru_cache(maxsize=1)
def _contract() -> dict[str, Any]:
    return validate_openapi_v1()


def assert_openapi_response(path: str, method: str, response: Any) -> None:
    contract = _contract()
    contract_uri = "urn:night-owl:openapi:v1"
    registry = Registry().with_resource(
        contract_uri,
        DRAFT202012.create_resource(contract),
    )
    path_pointer = path.replace("~", "~0").replace("/", "~1")
    response_ref = (
        f"{contract_uri}#/paths/{path_pointer}/{method.lower()}/responses/"
        f"{response.status_code}/content/application~1json/schema"
    )
    validator = OAS31Validator(
        {"$ref": response_ref},
        registry=registry,
    )
    validator.validate(response.json())
