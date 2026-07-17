# Milestone 3 Backend Contract

Status: complete
Completed: 2026-07-17
Compatibility boundary: unversioned `/api/*` routes remain available until their owning frontend
workflow is rescued; new clients may depend only on `/api/v1/*`.

## Goal and users

Milestone 3 gives the Release 1 student, evaluator, integration service, and operator journeys one
small, versioned backend contract. It creates maintainable module seams without moving generated
behavior that has not yet been accepted into Release 1.

The milestone implements these already-approved stories from the recovery inventory:

- **R1-STU-01:** an authenticated student reads their own persisted identity, dashboard, degree
  plan, and mastery.
- **R1-STU-02:** a student lists only courses on their active plan and opens one enrolled course.
- **R1-STU-03/R1-STU-04 read boundary:** a student lists assessments on enrolled courses and reads
  only their own attempt/result state. Submission mutations remain Milestone 6.
- **R1-EVA-01 read boundary:** an evaluator reads evidence assigned directly to them. Recording a
  decision remains Milestone 6.
- **R1-OPS-02:** an administrator reads dependency health and immutable audit events.
- **R1 integration boundary:** a signed integration service submits and lists schema-valid learning
  activity events. Reliable outbox publication remains Milestone 7.

Mentor interaction reads are retained as the narrow support-module boundary required by ADR-0001;
new mentor mutations are outside Release 1 until Milestone 8.

## Stable `/api/v1` surface

| Method and path | Owner | Use case | Authorization |
|---|---|---|---|
| `GET /api/v1/me` | `identity` | Read the verified principal | Any verified human identity |
| `GET /api/v1/me/dashboard` | `learning` | Read student and active-plan summary | Student |
| `GET /api/v1/me/degree-plan` | `learning` | Read the active persisted degree plan | Student |
| `GET /api/v1/courses` | `learning` | List courses on the active plan | Student |
| `GET /api/v1/courses/{courseId}` | `learning` | Read one enrolled course structure | Student |
| `GET /api/v1/me/mastery` | `competency` | Read competency state and proof summary | Student |
| `GET /api/v1/assessments` | `assessment` | List assessments for enrolled courses | Student |
| `GET /api/v1/me/assessment-attempts/{attemptId}` | `assessment` | Read an owned attempt/result | Student |
| `GET /api/v1/evaluation/queue` | `evaluation` | Read directly assigned evidence | Evaluator |
| `GET /api/v1/me/mentor-interactions` | `support` | Read student-shared support records | Student |
| `GET /api/v1/admin/audit-events` | `audit` | Read immutable audit records | Administrator |
| `GET /api/v1/admin/platform-health` | `operations` | Diagnose configured dependencies | Administrator |
| `GET /api/v1/integrations/activity-events` | `integration` | Inspect accepted canonical events | Administrator or integration service |
| `POST /api/v1/integrations/activity-events` | `integration` | Idempotently accept a canonical event | Signed integration service |

Every response carries `X-API-Version: v1`. Identity- or role-scoped responses are `private,
no-store`. Errors use the existing stable API error envelope.

## Module and dependency rule

Each route is declared by exactly one package under `api.v1`. Transport views and serializers call
an application use case. Application code depends on a narrow repository/provider protocol.
Django ORM persistence and external dependency probes implement those protocols at the outside of
the module. New modules may import shared verified-principal and error primitives, but must not
import generated `api.views`, `api.serializers`, or frontend trace fixtures.

The unversioned URL table is a compatibility adapter. It is not included in the v1 OpenAPI
contract and remains frozen except for security fixes or removal after replacement evidence.

## Contract and data compatibility policy

- The OpenAPI 3.1 artifact is `packages/schemas/openapi/v1/night-owl-api.yaml` and is validated with
  an OpenAPI validator plus exact Django route/method coverage.
- The canonical domain-event artifact is
  `packages/schemas/events/v1/canonical-event.schema.json` and is validated as JSON Schema Draft
  2020-12. Event `schema_version` is `1.0.0`; additive optional fields are backward compatible,
  while removals or semantic changes require a new major schema path.
- Existing table names, columns, primary keys, and migrations `0001`–`0026` remain unchanged.
- Forward-only migration `0027` adds the database-unique canonical correlation reservation and
  backfills canonical and legacy completion events while preserving original event chronology.
- A forward-migration fixture proves representative Release 1 rows survive the existing migration
  history and remain readable through v1 repositories.
- Rollback is database restore, not reversal of destructive migrations, as recorded in Milestone 0.

## Acceptance and success evidence

Milestone 3 is complete only when:

1. the v1 route inventory has one owning module and no imports from the generated transport
   monolith;
2. current-student and evaluator-assignment isolation tests include forbidden cross-user cases;
3. OpenAPI and event contracts pass structural, route, method, and example validation;
4. a representative persisted student, plan, course, assessment, attempt, evidence, and audit row
   survive forward migration and are readable through the v1 surface;
5. strict mypy includes all new modules, Ruff passes, all retained backend/frontend tests pass, the
   production build and security scan pass, and the complete Compose smoke test passes;
6. a live Keycloak token can call `/api/v1/me/dashboard`, a forged header remains unauthorized,
   and a signed canonical event is accepted exactly once.

All six criteria passed on 2026-07-17. Verification evidence:

- strict backend mypy passed for 91 files; Ruff format/lint passed;
- 258 backend and 348 frontend tests passed, including negative tenant isolation, PostgreSQL
  concurrent idempotency, forward migration, OpenAPI response parity, PII rejection, validator
  caching, and bounded-query regressions;
- the production frontend and backend images built, Django reported no issues or pending model
  changes, OpenAPI 1.0.0 validated with 14 operations across 13 paths, and the event schema
  validated as JSON Schema Draft 2020-12;
- the 630-file security scan, Compose configuration validation, and all 18 live Compose smoke
  checks passed;
- real Keycloak student/admin tokens, forged-header rejection, and signed-event duplicate handling
  passed against the running stack; and
- the user explicitly authorized external Codex read-only review. Successive findings were fixed,
  regression-tested, and re-reviewed; the final focused review reported no blocking finding. The
  underlying tenant policy was not changed.

## Deferred follow-up

- Browser OIDC Authorization Code with PKCE and typed frontend consumption: Milestone 4.
- SIS/LMS adapters and explicit degraded course states: Milestone 5.
- Artifact upload, submission processing, evaluator decision, mastery transaction, and notification:
  Milestone 6.
- Transactional outbox, bounded retries, DLQ replay, and real provider adapters: Milestone 7.
- Mentor/support mutations and operational workbenches: Milestone 8.
