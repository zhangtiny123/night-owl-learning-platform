# Milestone 0 Recovery Inventory

Status: complete
Recorded: 2026-07-16
Release boundary: Release 1 internal pilot

## Purpose

This inventory establishes what Night Owl will preserve, port, replace, and delete before identity
replacement begins. It converts the generated requirement catalogue into a deliberately small
Release 1 product slice and records the data, rollback, test, route, and ownership boundaries needed
for controlled recovery.

## Evidence reviewed

- BuildLoop product specification:
  `docs/superpowers/specs/2026-07-04-learning-platform-ux-workflow-design.md` in the BuildLoop host
  repository.
- BuildLoop generated implementation plan:
  `docs/superpowers/plans/2026-07-04-learning-platform-route-decomposition.md` in the BuildLoop host
  repository.
- `.buildloop/requirement-traceability.json`: 260 requirement atoms, including 126 workflow atoms,
  32 validation atoms, 28 integration atoms, and 25 `ui_quality` atoms.
- `.buildloop/workspace.json`: six frontend commands marked mandatory for feature completion.
- Current frontend route map, backend URL map, Django models, 26 migrations, OpenAPI schema,
  canonical event schema, infrastructure manifests, tests, and the running Compose database.
- Runtime baseline captured through the Milestone 1 Compose smoke test.

## Baseline facts

| Area | Current baseline | Recovery implication |
|---|---:|---|
| `apps/web/src/App.tsx` | 22,867 lines | Replace through a route-by-route strangler; do not refactor as one unit. |
| `apps/web/src/App.test.tsx` | 17,231 lines, 389 top-level tests | Classify and retain behavioral coverage; delete source/evidence assertions. |
| `apps/web/src/data/mockPlatform.ts` | 16,423 lines | Port only fixtures needed by rescued journeys. |
| `services/api/api/views.py` | 5,655 lines | Move rescued use cases behind narrow application services. |
| `services/api/api/tests.py` | 7,796 lines, 206 tests | Split by behavior and remove repository-text assertions. |
| Frontend navigation | 30 role navigation entries plus dynamic course routes | Release 1 owns only the routes listed below. |
| Django API | 58 URL patterns | Version and retain only endpoints used by rescued journeys. |
| Django domain | 27 application models | Preserve tables provisionally; validate semantics before reuse. |
| Schema history | 26 applied API migrations | Treat as forward-only until backup/restore and encryption migration are proven. |
| Generated test artifacts | Three tracked Playwright result files | Delete; test output must remain ignored. |

## Release 1 users and stories

| Story | Target user | Need | Acceptance criteria | Success evidence |
|---|---|---|---|---|
| R1-OPS-01 | Operator | Start a realistic local platform without school systems. | `docker compose up` provisions every dependency without manual initialization; health explains dependency failures. | Clean-volume Compose run and `scripts/compose_smoke.py`. |
| R1-STU-01 | Student | Sign in and see persisted academic context. | Verified identity maps to exactly one student; dashboard, current courses, degree-plan status, and mastery come from the API rather than browser mock state. | OIDC negative tests, API integration tests, student Playwright journey. |
| R1-STU-02 | Student | Open a current course and understand the next learning action. | Only enrolled courses are visible; a valid course route returns persisted units and competencies; missing dependencies show a degraded state. | API contract tests plus course-route Playwright and accessibility checks. |
| R1-STU-03 | Student | Submit assessment evidence safely. | File policy is validated, metadata is transactional, artifact bytes are stored privately, a durable processing job is accepted once, and status survives reload/restart. | Storage/queue integration test and submission Playwright journey. |
| R1-EVA-01 | Evaluator | Review assigned submissions and record an outcome. | Only assigned evidence is visible; rubric result and feedback are persisted; mastery updates atomically; duplicate decisions are idempotent. | Authorization-negative tests and evaluator end-to-end journey. |
| R1-STU-04 | Student | See the evaluator result and notification. | The student sees the persisted result and competency change; a local notification is delivered without exposing assessment content. | Result API test, Mailpit assertion, student result journey. |
| R1-OPS-02 | Operator | Diagnose platform and integration failures. | Health, correlation IDs, audit events, queue/DLQ state, and traces identify the failing dependency without logging secrets or PII. | Failure-mode integration tests and operational smoke evidence. |

Mentor, instructor, curriculum author, support, reporting warehouse, experimentation, and broad
administration workflows are outside Release 1. Their current routes remain legacy preview behavior
until a later milestone assigns a story and owning module.

## Release 1 journey

1. The operator starts the platform and receives a healthy readiness result.
2. The student authenticates with the local school identity provider.
3. The identity subject resolves to one Django user and one student profile.
4. The student opens the persisted dashboard and a current course.
5. The student creates an assessment attempt and uploads evidence.
6. The API stores metadata and artifact bytes, writes an outbox record, and dispatches processing.
7. The worker processes the accepted submission idempotently.
8. The evaluator opens the assigned queue and records a rubric decision.
9. The API commits the result, mastery evidence, audit event, and notification intent atomically.
10. The student reloads the result and receives the local notification.
11. The operator can trace the workflow by correlation ID and inspect retry/DLQ state.

## Route and API ownership

Every Release 1 route has one user story, primary action, and owning feature. Routes not listed here
cannot gain new behavior before being explicitly added to this table.

| Route | Story | Primary action | Owning feature | API contract |
|---|---|---|---|---|
| `/login` | R1-STU-01 | Sign in | `identity` | OIDC authorization-code flow and callback; no legacy role picker. |
| `/student` | R1-STU-01 | Continue next academic action | `student-dashboard` | `GET /api/v1/me/dashboard` |
| `/student/degree-plan` | R1-STU-01 | Review the next requirement | `degree-plan` | `GET /api/v1/me/degree-plan` |
| `/student/courses` | R1-STU-02 | Open a current course | `courses` | `GET /api/v1/courses` |
| `/student/courses/:courseId` | R1-STU-02 | Continue the next unit | `courses` | `GET /api/v1/courses/{courseId}` |
| `/student/assessments` | R1-STU-03 | Submit evidence or open its status | `assessments` | Assessment list, attempt, upload, and submission-status endpoints under `/api/v1`. |
| `/evaluator` | R1-EVA-01 | Open the next assigned submission | `evaluation` | `GET /api/v1/evaluation/queue` |
| `/evaluator/submissions/:submissionId` | R1-EVA-01 | Record rubric decision | `evaluation` | Evidence detail and idempotent decision endpoints under `/api/v1`. |
| `/student/assessments/:attemptId/result` | R1-STU-04 | Review result and feedback | `assessments` | `GET /api/v1/me/assessment-attempts/{attemptId}` |
| `/admin/platform-health` | R1-OPS-02 | Diagnose a failing dependency | `operations` | Health, integration, audit, queue, and trace read models under `/api/v1/admin`. |

Existing unversioned endpoints are compatibility inputs, not the target public contract. Milestone 3
will introduce `/api/v1` adapters and keep old paths only while a rescued route still depends on them.

## KEEP / PORT / REPLACE / DELETE inventory

### KEEP

| Asset | Reason | Required validation before production use |
|---|---|---|
| Django migration history `0001`–`0026` | It is the only coherent persisted schema history. | Apply against a production-shaped copy, test forward migration, restore, constraints, and encryption-key behavior. |
| Core learning tables: student, program, course, competency, learning unit, degree plan, assessment, evidence, and history/audit tables | They model the Release 1 domain and use protective/immutable patterns in several places. | Reconcile names and invariants with Release 1 contracts; add ownership and concurrency tests. |
| Immutable audit, learning-event, attempt-history, degree-plan-history, and mastery-evidence patterns | Append-only behavior is valuable and has behavioral tests. | Verify database-level enforcement and privileged maintenance path. |
| OpenAPI and canonical-event schema files | Useful contract starting points. | Remove trace-only fields, validate against real endpoints/events, and version them. |
| Shared UI primitives, design tokens, focus treatment, and contrast helpers | Smaller and more reusable than generated route code. | Keep only primitives with behavioral/accessibility coverage. |
| Milestone 1 Compose stack, school mock, health endpoints, and smoke runner | Provides deterministic recovery infrastructure. | Continue running smoke and restart gates. |

### PORT

| Asset | Destination | Porting rule |
|---|---|---|
| Focused student dashboard composition | `src/features/student-dashboard` | Port only six summary sections; data comes from the typed API client. |
| Degree-plan, course, assessment, evaluator, and platform-health views | Matching feature modules and route screens | Move one Release 1 route at a time with loading, empty, error, forbidden, and degraded states. |
| Behavioral route-density and accessibility assertions | Focused Vitest/Playwright suites | Assert user-visible behavior, not trace strings or implementation source. |
| Assessment/evidence authorization and idempotency behavior | Narrow backend use cases and tests | Preserve negative cases and transactional invariants while simplifying transport code. |
| Provider-neutral SIS/LMS/proctoring/CRM concepts | `integrations` interfaces plus HTTP mock adapters | Contract tests must work against both mock and future real provider. |
| Minimal deterministic fixture data | Test factories and bootstrap command | A fixture exists only when a retained test or demo journey consumes it. |

### REPLACE

| Asset | Replacement |
|---|---|
| `App.tsx` application, routing, role selection, and in-component workflow state | Router-owned shell, OIDC session provider, feature routes, typed API client, and server-state queries. |
| `mockPlatform.ts` and `platformServerState.ts` as runtime state | PostgreSQL/API state; small factory fixtures remain test-only. |
| Caller-controlled role/actor headers | Verified JWT claims and server-side permission objects. |
| Evidence-only admin endpoints | Operational health, audit, integration, queue, and retry endpoints. |
| Static frontend integration facades and backend integration catalog claims | Executable adapters with timeouts, retries, idempotency, redaction, and contract tests. |
| Giant `views.py`, `serializers.py`, and `tests.py` ownership | Identity, learning, assessment, evaluation, operations, audit, and integration modules. |
| Permissive Python validation wrappers | Direct Ruff, mypy, pytest, Django migration, and contract commands with correct working directory. |
| Legacy `infra/docker/docker-compose.yml` | Root `compose.yml` as the only default local stack. |

### DELETE

Deletion is permitted only when the owning replacement has passing evidence.

| Asset | Deletion trigger |
|---|---|
| Browser runtime mock state and demo role preview | Release 1 routes read real API data and OIDC negative tests pass. |
| Trace-evidence constants, hidden trace panels, requirement IDs rendered as product UI, and source-string tests | Equivalent user behavior or contract is covered by a focused test. |
| Generated Playwright screenshots and `.last-run.json` committed under `apps/web/test-results` | CI regenerates results outside Git. |
| Compiled `.pyc`, local `dist`, cache, and report output | Immediate; source and build artifacts remain reproducible. |
| README requirement-traceability inventory | Release 1 matrix and machine contracts become authoritative. |
| Duplicate compatibility endpoints and evidence endpoints | No rescued route/client consumes them. |
| Static Kubernetes/Terraform/Open edX claims that are not deployable | Replaced by tested deployment assets in Milestone 9 or explicitly archived. |

## Persisted schema and migration risk register

The running local database has all 26 migrations applied and 27 application models. Demo rows exist
only for the student, program, course, competency, learning unit, degree plan/item, assessment, and
attempt path; history, evidence, event, audit, and analytics tables are empty.

| Risk | Impact | Control |
|---|---|---|
| Migration `0019` changes existing columns to application-encrypted fields without an explicit data rewrite. | Existing plaintext rows may be unreadable or misinterpreted when opened with encrypted field logic. | Build a migration fixture containing pre-`0019` rows; test forward conversion with the actual key strategy before using legacy data. |
| Encryption uses one environment key but no recorded key identifier/version per value. | Key rotation or wrong environment key can make historical records unreadable. | Add a versioned encryption envelope and rotation procedure before production migration. |
| Immutable history is primarily enforced through Django managers/model methods. | Direct SQL or privileged code can mutate audit/history data. | Add database permissions/triggers or an append-only storage policy before compliance claims. |
| Numerous external references are free-form strings. | OIDC/SIS/LMS identity reconciliation can create duplicates or cross-student mismatches. | Define provider, tenant, subject, and external-key uniqueness before importing school data. |
| Analytics snapshot tables were added without demonstrated population/backfill. | Empty or misleading reports can be treated as authoritative. | Keep analytics out of Release 1; add separately replayable projections later. |
| No legacy production dataset has been supplied. | Cardinality, null, encoding, and constraint risks remain unknown. | Require a sanitized schema/data profile before destructive migration design. |
| Migration rollback semantics have not been demonstrated. | Reverse migration can lose encrypted or append-only records. | Treat application migrations as forward-only and restore backups for rollback. |

### Data migration and rollback policy

1. Never run a recovery migration first against the only copy of a school database.
2. Capture a database backup, object manifest, schema dump, migration table, row counts, and encryption
   key identifiers before migration.
3. Restore the backup into an isolated environment and run validation queries plus representative
   student/evaluator journeys.
4. Prefer additive tables/columns and dual-read comparison before cutover.
5. Use a transactional cutover where possible; otherwise record a replay cursor and reconciliation
   report.
6. Roll back by restoring the database and object manifest, not by reversing destructive migrations.
7. Preserve immutable audit/event identifiers across retries and migration replays.
8. Do not delete legacy columns or tables until two successful release cycles and a signed data
   reconciliation report.

## Test classification

| Class | Current examples | Decision |
|---|---|---|
| Behavioral unit/component | UI primitive semantics, route ownership, policy helpers, serializer validation, idempotency, immutable models | KEEP and split into small domain suites. |
| API/integration behavior | Student scoping, evaluator assignment, artifact workflow, result ingestion, authorization negatives | KEEP/PORT; run with PostgreSQL, Redis, MinIO, and mock providers where relevant. |
| Contract | OpenAPI/event schema parsing and school-adapter contracts | KEEP after removing trace-string assertions and fixing repository paths. |
| Browser journey/accessibility | Student navigation, submission/evaluation journey, route density, axe checks | PORT to Release 1 journeys; delete persona/route coverage outside current scope until owned. |
| Characterization | Legacy route content and generated policy behavior that may inform recovery | Quarantine under a `legacy` marker; delete after the owning route is replaced. |
| Evidence/source assertion | `readFileSync` checks, source substring checks, presence of `REQ-*`, README/manifest text assertions | DELETE. They prove generation artifacts, not product behavior. |
| Validation-wrapper assertion | Tests that only prove a script contains a command or reports “passed” | DELETE; execute the real command in CI. |
| Generated output | Screenshots, last-run JSON, compiled bytecode, build bundles | DELETE from Git and regenerate in CI artifacts. |

Milestone 0 baseline counts are recorded, not accepted as targets: 404 top-level Vitest tests across
the two unit files, 206 Django tests, 54 end-to-end tests, and 48 accessibility tests. The giant
frontend suite calls `readFileSync` 247 times, demonstrating that a substantial portion is repository
evidence inspection rather than runtime behavior.

## Temporary legacy boundary

- Existing preview behavior remains reachable only through the current legacy application until a
  Release 1 route has a passing replacement.
- No new feature may import `mockPlatform.ts`, `platformServerState.ts`, or the monolithic `App.tsx`
  state model.
- New frontend code must live under feature/route boundaries and use the typed API client.
- New backend behavior must live behind a role-specific use case, not an evidence view or static
  integration catalogue.
- A route moves out of the legacy boundary only when it has contract, behavior, authorization,
  accessibility, and browser evidence.

## Architecture decisions

- [ADR-0001: Modular monolith recovery architecture](adr/0001-modular-monolith.md)
- [ADR-0002: Frontend strangler and route ownership](adr/0002-frontend-strangler.md)
- [ADR-0003: Identity, events, and school integration boundaries](adr/0003-identity-events-integrations.md)

## Focused quality-gate disposition

Recorded after the baseline inventory on 2026-07-16:

| Gate | Result | Remaining boundary |
|---|---|---|
| Frontend runtime and evidence quality | Node 22 is declared; Web Storage is deterministic in tests; 59 generated source/evidence tests and tracked Playwright output were deleted; 348 retained tests pass. | The local verification host used Node 25 and emitted the expected engine warning; CI and developer environments must use the declared Node 22 line. |
| Backend behavioral baseline | All 208 Django/pytest tests pass against the Compose dependency stack. Contract artifacts are packaged in the API image, encrypted JSON fields serialize correctly, and environment-dependent assertions now test capabilities rather than one hard-coded endpoint. | One Django test warns when it deliberately overrides `DATABASES`; the warning is understood and non-blocking. |
| Python lint and typing | Ruff passes the full backend. Strict mypy passes 25 recovery-owned source files using Django and DRF stubs. The public npm gate commands run the real tools in the API Compose image and have no AST/compile-only success path. | Line-length alone is temporarily ignored in six generated monolith/migration modules. Nine inventoried legacy/test/settings modules use explicit mypy `ignore_errors` overrides until their behavior is ported; strict mode remains enabled for the typed perimeter. |
| Frontend bundle containment | The 1.80 MB monolithic output is now behind a lazy legacy entry. The bootstrap is 2.65 kB and fixtures, state, React, forms, Radix, icons, and TanStack are separate chunks. | `App` (872 kB) and generated fixtures (667 kB) remain over Vite's 500 kB warning. The warning is not suppressed; route-level extraction is a Milestone 4 exit gate. |

Two implementation limitations are intentionally carried forward:

- Legacy encrypted JSON/text columns cannot use ordinary database JSON or case-insensitive lookup
  operators. Correctness repairs decrypt a bounded queryset in application code. Before production
  data scale, rescued search/assignment paths need purpose-built normalized columns, keyed blind
  indexes, or projections with migration and query-plan evidence.
- `LegacyHeaderAuthentication` is a local compatibility adapter, enabled by an explicit environment
  flag in Compose and disabled by default when Django debug is off. It does not replace authorization;
  existing views still apply their RBAC/ABAC checks. Milestone 2 must replace it with verified OIDC
  claims and prove that forged legacy headers have no effect.

## Milestone 0 exit evidence

- Release 1 users, stories, journey, acceptance criteria, and success evidence are recorded above.
- Every Release 1 route and target API is mapped to one story and owner.
- KEEP/PORT/REPLACE/DELETE decisions are explicit.
- Current schema, migration state, encryption risk, data controls, and rollback strategy are recorded.
- Tests are classified by the kind of evidence they provide.
- Architecture decisions are accepted in ADRs.
- Unfinished behavior is contained behind an explicit temporary legacy boundary.
