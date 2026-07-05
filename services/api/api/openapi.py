REQ_416_OPENAPI_CONTRACT_TRACE = "REQ-416:openapi-contract"
REQ_416_OPENAPI_ROUTE_COVERAGE_TRACE = "REQ-416:openapi-route-coverage"
REQ_416_OPENAPI_TARGET_VALIDATION_TRACE = "REQ-416:target-validation"

OPENAPI_SPEC_PATH = "packages/schemas/openapi/night-owl-api.yaml"
OPENAPI_SOURCE_ROUTE_PATH = "services/api/api/urls.py"


def openapi_contract_config() -> dict[str, object]:
    return {
        "version": "3.1.0",
        "spec_artifact": OPENAPI_SPEC_PATH,
        "source_routes": OPENAPI_SOURCE_ROUTE_PATH,
        "served_api_prefix": "/api",
        "documented_consumers": ["web", "mobile", "staff", "integrations"],
        "trace": REQ_416_OPENAPI_CONTRACT_TRACE,
    }


def openapi_trace_evidence() -> list[dict[str, str]]:
    return [
        {
            "capability": "OpenAPI contract",
            "evidence": (
                "packages/schemas/openapi/night-owl-api.yaml declares an OpenAPI 3.1 "
                "contract for the Django /api surface shared by web, mobile, staff, and "
                "integration clients."
            ),
            "trace": REQ_416_OPENAPI_CONTRACT_TRACE,
        },
        {
            "capability": "Route-owned API documentation",
            "evidence": (
                "The OpenAPI artifact references services/api/api/urls.py as the source "
                "route surface and documents admin evidence, core REST, student, staff, "
                "and integration endpoints."
            ),
            "trace": REQ_416_OPENAPI_ROUTE_COVERAGE_TRACE,
        },
        {
            "capability": "OpenAPI target validation",
            "evidence": (
                "Target validation requires YAML structure review plus npm run typecheck, "
                "npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and "
                "npm run build before REQ-416 is complete."
            ),
            "trace": REQ_416_OPENAPI_TARGET_VALIDATION_TRACE,
        },
    ]
