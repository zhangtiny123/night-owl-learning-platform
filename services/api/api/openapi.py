REQ_416_OPENAPI_CONTRACT_TRACE = "REQ-416:openapi-contract"
REQ_416_OPENAPI_ROUTE_COVERAGE_TRACE = "REQ-416:openapi-route-coverage"
REQ_416_OPENAPI_TARGET_VALIDATION_TRACE = "REQ-416:target-validation"
REQ_564_OPENAPI_GENERATION_DEPENDENCIES_TRACE = "REQ-564:openapi-generation-dependencies"
REQ_564_OPENAPI_SCHEMA_GENERATION_TRACE = "REQ-564:openapi-schema-generation"
REQ_564_OPENAPI_TARGET_VALIDATION_TRACE = "REQ-564:target-validation"
REQ_577_API_CONTRACT_TESTS_TRACE = "REQ-577:api-contract-tests-pass"
REQ_577_API_CONTRACT_TARGET_VALIDATION_TRACE = "REQ-577:target-validation"
REQ_578_EVENT_CONTRACT_TESTS_TRACE = "REQ-578:event-contract-tests-pass"
REQ_578_EVENT_CONTRACT_TARGET_VALIDATION_TRACE = "REQ-578:target-validation"

OPENAPI_SPEC_PATH = "packages/schemas/openapi/night-owl-api.yaml"
OPENAPI_SOURCE_ROUTE_PATH = "services/api/api/urls.py"
OPENAPI_GENERATION_COMMAND = "python manage.py generateschema --format openapi-json"


def openapi_contract_config() -> dict[str, object]:
    return {
        "version": "3.1.0",
        "spec_artifact": OPENAPI_SPEC_PATH,
        "source_routes": OPENAPI_SOURCE_ROUTE_PATH,
        "served_api_prefix": "/api",
        "documented_consumers": ["web", "mobile", "staff", "integrations"],
        "generation_command": OPENAPI_GENERATION_COMMAND,
        "generation_dependencies": ["inflection", "uritemplate"],
        "trace": REQ_416_OPENAPI_CONTRACT_TRACE,
        "generation_trace": REQ_564_OPENAPI_SCHEMA_GENERATION_TRACE,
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
        {
            "capability": "OpenAPI schema generation dependencies",
            "evidence": (
                "services/api/requirements.txt declares the DRF OpenAPI generator runtime "
                "dependencies inflection and uritemplate so python manage.py generateschema "
                "can emit an OpenAPI artifact."
            ),
            "trace": REQ_564_OPENAPI_GENERATION_DEPENDENCIES_TRACE,
        },
        {
            "capability": "OpenAPI schema generation",
            "evidence": (
                f"{OPENAPI_GENERATION_COMMAND} is the target command for generating the "
                "Django REST Framework OpenAPI schema from the route-owned API surface."
            ),
            "trace": REQ_564_OPENAPI_SCHEMA_GENERATION_TRACE,
        },
        {
            "capability": "OpenAPI generation target validation",
            "evidence": (
                "REQ-564 target validation requires OpenAPI schema generation plus npm run "
                "typecheck, npm run lint, npm run test, npm run test:a11y, npm run "
                "test:e2e, and npm run build before completion."
            ),
            "trace": REQ_564_OPENAPI_TARGET_VALIDATION_TRACE,
        },
        {
            "capability": "API contract tests",
            "evidence": (
                "services/api/api/tests.py verifies the OpenAPI artifact metadata, documented "
                "API consumers, route-owned admin evidence endpoints, mobile-ready contract "
                "surface, and contract trace evidence before backend validation can pass."
            ),
            "trace": REQ_577_API_CONTRACT_TESTS_TRACE,
        },
        {
            "capability": "API contract test target validation",
            "evidence": (
                "REQ-577 target validation requires npm run test to include backend API "
                "contract tests plus npm run typecheck, npm run lint, npm run test:a11y, "
                "npm run test:e2e, and npm run build before completion."
            ),
            "trace": REQ_577_API_CONTRACT_TARGET_VALIDATION_TRACE,
        },
        {
            "capability": "Event contract tests",
            "evidence": (
                "services/api/api/tests.py and apps/web/src/App.test.tsx verify canonical "
                "event schema metadata, required fields, event type/domain enumerations, "
                "schema versioning, secret-free fields, and seeded canonical event records."
            ),
            "trace": REQ_578_EVENT_CONTRACT_TESTS_TRACE,
        },
        {
            "capability": "Event contract test target validation",
            "evidence": (
                "REQ-578 target validation requires npm run test to include event contract "
                "tests plus npm run typecheck, npm run lint, npm run test:a11y, npm run "
                "test:e2e, and npm run build before completion."
            ),
            "trace": REQ_578_EVENT_CONTRACT_TARGET_VALIDATION_TRACE,
        },
    ]
