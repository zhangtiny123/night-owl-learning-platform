# Night Owl Learning Platform Recovery Plan

Status: approved for incremental execution
Decision: controlled rebuild within the existing repository
Primary local-runtime acceptance command: `docker compose up`

## Recovery objective

Recover Night Owl as a production-shaped, maintainable learning platform without attempting to refactor the generated frontend in place. Preserve trustworthy domain models, migration history, requirements, accessibility foundations, and behavioral tests. Replace the in-memory frontend runtime, insecure authentication, non-operational integration facades, oversized modules, and incomplete deployment bootstrap in independently reviewable milestones.

The first release targets a production-ready internal pilot rather than every generated requirement.

## Release 1 users and journey

Target users:

- Student
- Evaluator
- Platform administrator/operator
- Mentor after the student/evaluator journey is stable

Primary journey:

1. An operator starts the complete platform with `docker compose up`.
2. A student signs in through a mock school identity provider.
3. The student sees persisted enrollment, courses, competency progress, and assessments.
4. The student submits assessment evidence.
5. The artifact is stored in object storage and a background job is dispatched.
6. An evaluator reviews the submission and records a result.
7. Competency progress is updated transactionally.
8. The student sees the result and receives a test notification.
9. An operator can inspect audit events, queue processing, health, and traces.

## Target architecture

The recovered application remains a modular Django monolith with a separate worker. School-owned dependencies stay behind provider-neutral adapters and use deterministic local mocks.

```mermaid
flowchart LR
    Browser["Browser"] --> Web["React/Vite frontend\nNginx"]
    Browser --> Identity["Keycloak\nMock school IdP"]
    Web -->|"Same-origin /api"| API["Django REST API"]
    API --> Identity
    API --> DB["PostgreSQL"]
    API --> Cache["Redis"]
    API --> Storage["MinIO"]
    API --> Events["LocalStack SNS/SQS"]
    API --> School["School systems mock\nSIS, LMS, proctoring, CRM"]
    API --> Mail["Mailpit"]
    API --> Worker["Celery worker"]
    Worker --> DB
    Worker --> Cache
    Worker --> Storage
    Worker --> Events
    Worker --> School
    API --> Telemetry["OpenTelemetry collector"]
    Worker --> Telemetry
    Bootstrap["Migration and bootstrap jobs"] --> DB
    Bootstrap --> Storage
    Bootstrap --> Events
    Bootstrap --> Identity
```

## Milestone 0 — Recovery baseline and scope

Status: complete

- Record Release 1 stories, route ownership, primary actions, and acceptance criteria.
- Create a `KEEP / PORT / REPLACE / DELETE` inventory.
- Capture the current schema, migrations, runtime behavior, and data-migration risks.
- Record architecture decisions for the modular monolith, frontend boundaries, OIDC, events, and integration adapters.
- Classify tests as behavioral evidence or generated-claim assertions.
- Preserve unfinished legacy behavior behind an explicit temporary boundary.

Exit evidence:

- Every Release 1 route and API traces to a user story.
- Data migration and rollback approaches are documented.
- No legacy code is deleted before replacement evidence exists.

Recorded evidence:

- [Milestone 0 recovery inventory](milestone-0-inventory.md)
- [ADR-0001: Modular monolith](adr/0001-modular-monolith.md)
- [ADR-0002: Frontend strangler](adr/0002-frontend-strangler.md)
- [ADR-0003: Identity, events, and integrations](adr/0003-identity-events-integrations.md)

## Milestone 1 — Deterministic local infrastructure

Status: complete; inherited quality debt is either resolved or explicitly contained below

- Add a canonical root `compose.yml` so `docker compose up` is sufficient.
- Pin all container images.
- Add health checks and dependency-aware startup conditions.
- Run Django migrations through an idempotent one-shot service.
- Provision PostgreSQL demo data, MinIO buckets, SNS/SQS resources, and Keycloak identities automatically.
- Add a lightweight school-system mock for SIS, LMS, assessment/proctoring, and CRM boundaries.
- Add Mailpit and OpenTelemetry services.
- Add API liveness/readiness endpoints and a complete-stack smoke test.
- Run containers as non-root where practical.
- Keep full Open edX services out of the default profile.

Exit evidence:

- A fresh checkout reaches a healthy state using only `docker compose up`.
- Initialization requires no interactive or manual commands.
- Application data and artifacts survive restart.
- `docker compose down -v` intentionally resets local state.
- Bootstrap is safe to run more than once.

Implementation evidence recorded on 2026-07-16:

- `docker compose up --build -d --wait` built the production images and reached a healthy state.
- The complete Compose smoke test passed for the web/API proxy, API dependencies, identity,
  school mock, PostgreSQL, Redis, MinIO, SNS/SQS, Mailpit, OpenTelemetry, and Celery.
- Demo-data, object-storage, and event-resource checks passed after ordinary service restarts.
- Migration, application bootstrap, bucket bootstrap, and event bootstrap completed repeatedly.
- Focused Django tests passed (`2 passed`), and the new Python modules passed Ruff format/lint.
- TypeScript typecheck, the existing project lint wrapper, and the production frontend build passed.

Inherited quality blockers and their closure disposition:

- **QF-01 — Frontend test runtime (resolved 2026-07-16):** Node 22 is declared in `.nvmrc` and
  `package.json`; the test environment supplies deterministic Web Storage; 59 generated
  source/evidence tests and tracked Playwright output were removed; all 348 retained behavioral and
  contract tests pass.
- **QF-02 — Backend test baseline (resolved 2026-07-16):** repaired encrypted-field serialization
  and query behavior, production-image contract packaging, authorization/test-contract drift,
  environment-hard-coded assertions, and actual runtime defects. All 208 backend tests pass against
  the Compose dependency stack.
- **QF-03 — Real Python gates (resolved 2026-07-16):** backend npm commands now execute Ruff, strict
  mypy, and pytest in the reproducible API Compose image and fail when the toolchain is unavailable.
  Ruff passes the full backend. Mypy passes a 25-file typed perimeter; generated monolith modules are
  explicitly inventoried in temporary overrides instead of receiving a false clean result.
- **QF-04 — Frontend bundle boundary (contained 2026-07-16):** the legacy application is lazy-loaded
  behind a 2.65 kB bootstrap, and its generated fixtures, state, and major vendors are separate
  chunks. The remaining 872 kB application and 667 kB fixture warnings stay visible and must be
  eliminated through route-level extraction in Milestone 4; warning thresholds may not be raised.

## Milestone 2 — Identity and authorization

Status: complete

- Implement OIDC/JWT validation against the identity provider JWKS.
- Derive user and role from verified claims.
- Remove authorization decisions based on caller-provided Night Owl headers.
- Add narrow student, evaluator, mentor, support, and administrator permissions.
- Move secrets to environment configuration and fail closed outside development.
- Add negative authorization, token-expiration, and cross-student tests.
- Add signed service-to-service authentication for callbacks.

Exit evidence:

- Forged actor and role headers have no authorization effect.
- Anonymous, wrong-user, wrong-role, and expired-token tests pass.
- One student cannot read or mutate another student's records.

Implementation evidence recorded on 2026-07-16:

- [The Milestone 2 identity contract](milestone-2-identity-contract.md) records the user stories,
  verified access-token claims, signed-callback protocol, acceptance evidence, and the explicit
  Milestone 4 boundary for browser Authorization Code with PKCE.
- The API validates asymmetric JWT signatures against configured Keycloak JWKS, plus issuer,
  audience, lifetime, subject, actor, and unambiguous application-role claims. Missing or invalid
  identity configuration fails closed without session, basic, or legacy-header fallback.
- Runtime RBAC and ABAC derive actor, role, and elevated entitlement only from the verified
  principal. Forged `X-Night-Owl-Role`, actor, elevation, and transport headers no longer influence
  authorization, and authenticated response caches vary on `Authorization` rather than those
  removed identity assertions. Current-student projections require the student role, generic
  student records allow only the owning student or an administrator, and operational evidence plus
  shared curriculum mutations require an administrator.
- Internal callbacks use HMAC-SHA256 signatures bound to method, path, API audience, timestamp,
  nonce, and request-body digest. Unknown service keys, invalid signatures, stale timestamps, and
  replayed nonces fail authentication.
- The checked-in Keycloak realm emits the API audience, `night_owl_actor_id`, and optional
  `night_owl_permissions` claims and provisions deterministic student, evaluator, mentor, support,
  and administrator identities. The Django bootstrap provisions the matching five demo accounts.
- Thirteen focused identity and callback tests pass, including anonymous, forged-header,
  wrong-audience, ambiguous-role, expired-token, invalid-signature, stale-signature, and replay
  cases. Existing signed-credential regression tests prove cross-student list/detail isolation and
  mutation denial.
- All 221 backend and 348 frontend tests pass. Strict backend mypy, frontend typecheck, Ruff
  format/lint, the production frontend build, and the 560-file security scan pass.
- `docker compose up --build -d --wait` reaches a healthy stack and the complete Compose smoke
  suite passes. A real Keycloak-issued student token successfully traversed live JWKS validation
  and returned only the verified student's API context; a live forged-header request returned 401.

## Milestone 3 — Backend modules and stable contracts

Status: complete

- Introduce versioned `/api/v1` endpoints and a validated OpenAPI contract.
- Separate identity, learning, competency, assessment, support, audit, and integration responsibilities.
- Move code only when its workflow is rescued.
- Preserve trustworthy table names and migration history.
- Separate transport serializers, application use cases, permissions, persistence, and external adapters.
- Replace evidence-only endpoints with operational behavior.
- Define versioned domain-event contracts.

Exit evidence:

- Each route and use case has one owning module.
- API and event contracts are machine-validated.
- Existing persisted data has a tested forward migration.

Implementation and review evidence recorded on 2026-07-17:

- [The Milestone 3 backend contract](milestone-3-backend-contract.md) traces the rescued Release 1
  stories to 14 operations across 13 `/api/v1` paths and records the frozen unversioned
  compatibility boundary.
- Identity, learning, competency, assessment, evaluation, support, audit, operations, and
  integration packages separate transport serializers/views, application use cases, narrow
  protocols, ORM repositories, dependency providers, and permissions. An AST boundary test rejects
  imports from the generated `api.views` and `api.serializers` monoliths.
- The OpenAPI 3.1 artifact is structurally validated and compared exactly with Django route/method
  discovery. The canonical event artifact is validated as JSON Schema Draft 2020-12 and rejects
  secret/PII fields and values recursively. Its PII-key policy matches the established legacy
  denylist, rejects generic person-name keys, and permits only explicitly approved non-person name
  fields; the steady-state ingestion path reuses a process-cached validator.
- Student records are restricted to the verified current actor and latest active plan; enrolled
  courses, assessment attempts, mastery, shared mentor interactions, and evaluator assignments have
  negative cross-user tests. Secure assessment-item detail remains redacted.
- Signed integration events are body-bound, schema-validated, append-only, and idempotent by event
  and correlation identity. A PostgreSQL concurrent-write test proves that one correlation is
  accepted exactly once; event listing no longer materializes the full encrypted event table.
- A transactional fixture migrates representative Release 1 rows from migration `0025` through
  `0027`, proves the rows survive, and reads the result through the v1 learning repository. The new
  forward-only `0027` migration adds a database-unique canonical correlation reservation and
  backfills both legacy completion events and v1 events without losing their original chronology;
  migrations `0001` through `0026` remain unchanged.
- Learning dashboard reads are bounded at three queries and enrolled course detail at no more than
  seven queries in regression fixtures, including nested unit, competency, and assessment data.
- All 258 backend and 348 frontend tests pass. Strict backend mypy covers 91 files; frontend
  typecheck, ESLint, Ruff format/lint, production build, Django checks, contract validation,
  Compose validation, the 630-file security scan, and all 18 Compose smoke checks pass.
- A real Keycloak student token returned the persisted v1 dashboard, a real administrator token
  returned ready platform health, forged identity headers returned 401, and a live signed canonical
  event returned 201 while a fresh-signature duplicate returned 400. Temporary verification grants
  and keys were removed afterward; the local runtime remains fail closed by default.
- Local inspection and explicitly authorized external Codex read-only reviews found and closed
  active-plan isolation, evaluator/support scope, concurrent idempotency, legacy-event backfill,
  OpenAPI/runtime parity, recursive PII handling, query-bound, and validator hot-path findings. The
  final focused external review reported no blocking finding. The tenant policy was not weakened;
  the user supplied scoped authorization for this Milestone 3 review.

## Milestone 4 — Frontend runtime foundation

Status: complete

Implementation contract: [Milestone 4 Frontend Runtime Foundation](./milestone-4-frontend-foundation.md)

- Add a route-based application shell and explicit route ownership.
- Implement OIDC Authorization Code with PKCE.
- Add one typed API client and use React Query only for server state.
- Create feature-focused modules with loading, empty, error, forbidden, and offline states.
- Preserve trustworthy accessible UI primitives.
- Enforce component-size and dependency boundaries.
- Keep incomplete legacy routes behind a temporary `/legacy` boundary.
- Proxy `/api` through the frontend container.

Exit evidence:

- The new shell authenticates and reads a real API response.
- Reloading does not reset application data.
- No new feature imports the in-memory platform state.

Implementation and review evidence recorded on 2026-07-17:

- The default browser entry is now a route-owned React runtime with narrow `app`, `auth`, `api`, and
  feature boundaries. New modules are size-limited and cannot import generated application state;
  compatibility workflows are authenticated, same-role, lazy routes below `/legacy`.
- Authorization Code with S256 PKCE performs state validation, callback scrubbing, safe internal
  returns, renewable session-storage persistence, bounded refresh, and Keycloak logout. The strict
  v1 client validates principal and dashboard responses instead of trusting browser identity.
- `/student` renders the persisted degree plan, progress, next action, and accessible loading, empty,
  forbidden, offline, error, and stale-refresh states. Cached academic data is retained only for
  transient failures and removed on permission revocation.
- All 387 frontend and 258 backend tests pass. Frontend typecheck, strict mypy over 91 backend files,
  ESLint, Ruff, production build, 13-path API/event contract validation, 666-file security scan,
  Compose validation, and all 18 Compose smoke checks pass.
- Browser validation passes for 4 new foundation journeys, 54 retained legacy journeys, and 75
  accessibility journeys. A live Compose journey proves real Keycloak login, persisted dashboard
  reads through the web proxy, token refresh, reload, storage policy, and provider logout.
- The initial entry is 22.05 kB and dashboard route 9.56 kB before gzip. The 667.33 kB generated
  fixtures and 835.44 kB generated application remain visible only as lazy `/legacy` warnings and
  will shrink as Milestone 5 rescues their student routes.
- Tenant policy prohibited the requested external process from receiving private repository code.
  The policy was preserved and the authorized review ran through a separate read-only Codex reviewer
  isolated to the workspace. All initial and follow-up P2 findings were fixed; final review reported
  no P0-P2 blocking finding.

## Milestone 5 — Student learning vertical slice

Status: complete

Implementation contract: [Milestone 5 Student Learning Vertical Slice](./milestone-5-student-learning-slice.md)

- Extend the persisted student dashboard foundation with school-backed learning context.
- Read enrollment and standing through the SIS adapter.
- Read course outline and resources through the LMS adapter.
- Deliver course workspace and competency progress routes.
- Add responsive, keyboard, accessibility, degraded-state, and end-to-end verification.

Exit evidence:

- A seeded student signs in, sees only their courses, opens a course, and sees persisted progress.
- SIS/LMS failures produce explicit degraded states.
- The journey passes Playwright and axe verification.

Implementation evidence:

- Added strict v1 learning-context and course-workspace operations with local ownership before LMS
  access, SIS/local-plan intersection, typed provider validation, safe resource links, and degraded
  persisted fallbacks. OpenAPI `1.1.0` validates at 15 paths and 16 operations.
- Added deterministic SIS/LMS and learning-resource mocks, same-origin web proxying, optional school
  readiness, and administrator-visible dependency degradation. All 24 Compose smoke checks pass;
  stopping the school mock leaves readiness HTTP 200/`ready` while reporting it down.
- Rescued dashboard, Courses, Course workspace, and Progress routes with actor-scoped query state,
  global late-401/403 cleanup, explicit provider/empty/stale/blocked/missing states, responsive
  navigation, and lazy legacy containment.
- Final gates pass: 414 frontend tests, 290 backend tests, 6 school-mock tests, strict mypy across 101
  files, TypeScript, ESLint, Ruff, build, security, contract, Compose, CI YAML, and diff validation.
  Browser evidence passes 10 rescued, 54 retained, 75 axe, and 1 live Keycloak Compose journey.
- The initial entry is 24,926 bytes raw; Courses is 4,786 bytes, Progress 4,666 bytes, and Course
  workspace 9,214 bytes. Generated application and fixture chunks remain lazy behind `/legacy`.
- Workspace-isolated read-only review found no unresolved P0-P2. OpenAPI resource-link precision and
  uninterruptible OS DNS resolution are recorded as non-blocking Milestone 7 hardening work.

## Milestone 6 — Assessment submission and evaluation

Status: complete

Implementation contract: [Milestone 6 Assessment Submission and Evaluation Slice](./milestone-6-assessment-evaluation-slice.md)

- Create assessment attempts and upload evidence to MinIO.
- Validate content and store artifact metadata in PostgreSQL.
- Process submissions through Celery.
- Deliver evaluator assignment, review queue, rubric result, and feedback.
- Update competency mastery transactionally.
- Notify the student through the notification adapter.
- Record immutable audit events.

Exit evidence:

- Submission, processing, review, result, and notification work end to end.
- Unauthorized artifact access fails.
- Worker restart does not lose accepted work.
- Duplicate callbacks and retries are idempotent.

Implementation evidence:

- Added OpenAPI `1.2.0` assessment-attempt, multipart submission, private artifact download,
  evaluator-detail, and decision operations. The validated contract has 20 paths and 21 operations;
  strict frontend decoders and role-owned routes consume only the rescued v1 boundary.
- Added migration `0028` with private artifact metadata, one durable processing job per submission,
  immutable evaluator decisions, notification intents, and database uniqueness for attempt,
  submission, processing, decision, and notification idempotency.
- File validation rejects empty, excess, oversized, extension/MIME/signature-mismatched, duplicate,
  missing-key, and cross-student requests. Local MinIO bytes use authenticated AES-GCM with a
  required key; production defaults to KMS-backed S3 encryption. Anonymous object access returns
  403 and API artifact access is owner/latest-assignment scoped with enumeration-safe 404s.
- A stopped-worker submission persisted as one pending database job and one Redis message. After
  worker restart it completed as exactly one evidence record and one evaluator assignment, with an
  empty queue; replaying processing, submission, and evaluator decisions did not duplicate effects.
- The real Keycloak student/evaluator journey accepts a 1.001 MiB same-origin upload through the
  bounded Nginx proxy, processes it through Celery, downloads it through the authenticated API,
  records the rubric result transactionally, updates mastery, sends one content-free Mailpit
  notification, and reloads the persisted student result. Both Compose Playwright journeys and axe
  checks pass.
- Final gates pass: TypeScript, strict mypy across 111 backend source files, ESLint, Ruff, 425
  frontend tests, 300 PostgreSQL backend tests, 6 school-mock tests, production build, security scan
  over 717 source files, contract validation, migration/system checks, Compose validation, all 24
  Compose smoke checks, and diff validation.
- Tenant policy blocked disclosure of private uncommitted code to the external reviewer. The safer
  in-session Codex read-only inspection reviewed the complete local diff and found four P2 issues;
  stable manual-retry idempotency, fail-closed local encryption, the proxy upload envelope, and ORM
  decision immutability were fixed and regressed. No unresolved P0-P2 finding remains.

## Milestone 7 — Reliable integrations and events

Status: complete

Implementation contract: [Milestone 7 Reliable Integrations and Events](./milestone-7-reliable-integrations-events.md)

- Extend and generalize the Milestone 5 SIS/LMS HTTP adapters across proctoring/assessment, CRM, and
  signed callbacks.
- Add cached provider snapshots, circuit breaking, idempotency, and generalized redacted telemetry.
- Harden bounded provider execution around stuck OS DNS resolution and narrow the OpenAPI
  resource-link contract to match the fail-closed runtime validators.
- Add a transactional outbox for reliable event publication.
- Publish to SNS/SQS with DLQ behavior and replay tooling.
- Add reusable adapter contract tests.
- Keep real Open edX behind an optional profile.

Exit evidence:

- Dependency failures produce controlled, observable behavior.
- Failed events reach the DLQ and can be replayed safely.
- Replacing a mock adapter does not require frontend changes.

Completion evidence:

- SIS and LMS reads use one bounded JSON transport behind encrypted Redis snapshots, hashed cache
  keys, shared circuits, explicit stale state, and current-policy resource-link validation. Typed
  proctoring and CRM adapters use the same transport; mutation retries require a payload-bound
  idempotency key. Open edX remains an optional normalized adapter override.
- Signed canonical callbacks and assessment decisions atomically create one immutable learning
  event and one outbox row. Lease-based Celery beat dispatch uses bounded AWS client deadlines and
  retries, distinct native SNS/SQS endpoint discovery, stable event identity, safe error codes,
  content-free DLQ pointers, and audited idempotent replay commands.
- `docker compose up --build -d --wait` is healthy across the API, web, PostgreSQL, Redis, MinIO,
  LocalStack, Keycloak, Mailpit, school mock, worker, scheduler, and telemetry. The live Milestone 7
  acceptance forces SNS failure, observes the real SQS DLQ, replays it, receives the event from the
  consumer queue, and proves one domain event/outbox row remains.
- Final gates pass: TypeScript, strict mypy across 122 backend source files, ESLint, Ruff, 425
  frontend tests, 315 PostgreSQL backend tests, 8 school-mock tests, production build, OpenAPI
  1.3.0 and event contracts, migration drift/system checks, security scan over 731 source files,
  Compose validation, all 27 Compose smoke checks, focused LocalStack replay, and diff validation.
- External `codex review --uncommitted` was attempted twice, but Codex CLI 0.139 rejected the
  configured model as requiring a newer client and rejected the compatible override for this
  account. The policy-safe in-session read-only review found and fixed distinct native AWS
  endpoints, mock idempotency-key payload binding, and cached-link policy revalidation. No
  unresolved P0-P2 finding remains.

## Milestone 8 — Mentor and operational workflows

Status: complete

Implementation contract: [Milestone 8 Mentor and Operational Workflows](./milestone-8-mentor-operational-workflows.md)

- Add mentor roster, student-risk queue, interaction recording, and student-visible history.
- Add administrator integration health and audit-event search.
- Add authorized retry and replay controls.

Exit evidence:

- Mentor and administrator permissions are distinct.
- Operational actions produce immutable audit records.
- Every route has a focused primary action.

Completion evidence:

- Added active mentor assignments, deterministic explainable risk projection, assignment-scoped
  roster/student/interaction repositories, and atomic interaction persistence across the encrypted
  record, immutable audit, canonical learning event, and transactional outbox. Exact idempotent
  replays return the original interaction; request mismatches return `409`.
- Student support responses and the rescued `/student/support` route expose only explicitly shared
  summaries. Focused API tests, DOM tests, and a real Keycloak browser journey prove a newly
  persisted mentor-private note remains absent from the student transport and screen.
- Extended administrator health with safe dependency checks, bounded outbox counts, and payload-free
  actionable rows. Failed retry and DLQ replay require explicit bounded reasons, preserve safe
  Milestone 7 publication behavior, and create immutable administrator audit references.
- Added bounded administrator audit search over actor, subject, action, source, and correlation
  identifiers only. The `/admin/audit` route does not display encrypted previous/new state and a
  real browser search reduced 26 records to the one matching seeded correlation.
- OpenAPI `1.4.0` validates with 25 paths and 27 operations; migration `0030` has no model drift.
  Final automated gates pass: strict TypeScript and mypy across 125 backend files, ESLint, Ruff, 437
  frontend tests, 322 PostgreSQL backend tests, 8 school-mock tests, production build, security scan
  over 747 source files, contract validation, Compose validation, all 27 Compose smoke checks, and
  the Milestone 7 LocalStack DLQ/replay regression smoke.
- `docker compose up --build -d --wait` is healthy across the web, API, PostgreSQL, Redis, MinIO,
  LocalStack, Keycloak, Mailpit, school mock, worker, scheduler, and telemetry. Real desktop and
  390px browser evidence covers mentor roster/detail/private interaction, student-safe history,
  administrator health, bounded audit search, focus ownership, and mobile role navigation.
- Tenant policy blocked sending uncommitted private workspace code to the external Codex service.
  The safer in-session read-only review inspected the complete local diff, found and regressed one
  P2 misleading retry-success state plus two lower-severity contract/validation inconsistencies,
  and left no unresolved P0-P2 finding.

## Milestone 9 — Production hardening

Status: complete

Implementation contract: [Milestone 9 Production Hardening](./milestone-9-production-hardening.md)

- Complete tracing, structured logging, correlation, and PII redaction.
- Define correct liveness and readiness semantics.
- Add backup/restore, object retention, resource limits, and graceful shutdown.
- Add dependency, container, and security scanning.
- Test legacy database migration.
- Add concurrency and performance checks.
- Document secret rotation and environment-specific configuration.

Exit evidence:

- Backup restore and graceful restart are demonstrated.
- No critical security findings remain.
- Dependency failures are diagnosable through health, logs, and traces.

Completion evidence:

- Added dependency-free liveness and one-budget concurrent readiness; correlation-aware structured
  logging; PII/credential/query redaction; Django, requests, PostgreSQL, Celery, and logging traces;
  and fail-closed non-local deployment checks. A real request produced matching safe log/trace
  context with no protected query value.
- Bounded all 12 long-running Compose services, hardened Gunicorn/Celery shutdown and work limits,
  enabled private versioned artifact retention, and added encrypted/versioned Terraform storage and
  database backup controls. Compose starts the entire system and school dependencies with one
  `docker compose up --build -d --wait` command.
- Demonstrated a checksummed PostgreSQL/object backup and isolated restore at migration leaf `0030`
  with five objects/1,049,979 bytes. Demonstrated an 11.622-second API/worker/scheduler graceful
  restart with database, outbox, and object evidence unchanged.
- Added source, JavaScript, Python, and digest-pinned container vulnerability gates. Source scanning
  checked 780 files; dependency audits found no known vulnerability; Trivy 0.72.0 reported zero
  critical findings across the API, web, school mock, and collector application images.
- Migrated the supported schema `0025` fixture through current `0030` without drift. Concurrent
  liveness/readiness checks completed with zero errors at 43.331 ms and 164.069 ms p95 respectively.
- Final gates pass: TypeScript, strict mypy across 128 backend files, ESLint, Ruff, 437 frontend
  tests, 337 backend tests plus 35 subtests, eight school-mock tests, production build, OpenAPI 1.4
  with 25 paths, Terraform/Compose/YAML/JSON validation, and all 27 Compose smoke checks.
- Tenant policy blocked sending the uncommitted private diff to external Codex. The policy-safe
  in-session read-only review found and fixed six focused production-hardening issues and left no
  unresolved P0-P2 finding. The legacy bundle-size warning remains explicitly owned by Milestone 10.

## Milestone 10 — Legacy removal

Status: complete

Implementation contract: [Milestone 10 Legacy Removal](./milestone-10-legacy-removal.md)

- Remove the giant frontend application module and in-memory platform state after route replacement.
- Remove non-operational frontend integration facades.
- Remove source-string and trace-claim tests that do not prove behavior.
- Remove fake infrastructure-evidence endpoints and committed compiled files.
- Consolidate redundant generated documentation.
- Add size, dead-code, and dependency-boundary checks.

Exit evidence:

- No runtime route references legacy state.
- Dead-code and dependency checks pass.
- Architectural checks prevent a return to monolithic modules.

Completion evidence:

- Deleted nearly 79,000 lines of generated frontend runtime, process-wide mock state, integration
  facades, trace/source-string tests, redundant generated documentation, and response-only backend
  evidence code. Removed legacy URLs now render the standard not-found state and all eight retired
  evidence-only API routes return `404`.
- The enforced runtime graph contains 52 reachable modules, nine used production dependencies, no
  forbidden dependency crossing, no tracked generated output, and no runtime TypeScript/TSX file
  above 500 lines. CI and the BuildLoop manifest now require this architecture gate.
- The production build contains 33 JavaScript chunks totaling 406,284 raw bytes; the largest is
  143,344 bytes against 225 KiB per-chunk and 650 KiB aggregate budgets enforced after every CI
  build.
- Full gates pass: TypeScript, strict mypy across 126 backend files, ESLint, Ruff, 94 frontend tests,
  317 backend tests plus 43 subtests, eight school-mock tests, OpenAPI 1.4 with 25 paths, migration
  drift and supported migration checks, a 767-file source scan, all 27 Compose smoke checks, two
  accessibility tests, ten foundation browser tests, and two real-OIDC Compose journeys.
- Tenant policy blocked export of the private uncommitted diff to external Codex. The policy-safe
  local read-only review found and fixed one P2 boundary-gate bypass and left no unresolved P0-P2
  finding. Milestone 11 retains ownership of clean-volume final acceptance.

## Milestone 11 — Release gate

Status: complete

Implementation contract: [Milestone 11 Release Gate](./milestone-11-release-gate.md)

Required verification:

1. TypeScript typecheck and frontend lint.
2. Python formatting, linting, and typecheck.
3. Unit and integration tests.
4. Compose contract and clean-volume smoke tests.
5. Playwright journeys and accessibility tests.
6. Security and dependency scans.
7. Production frontend build.
8. Backup/restore and restart verification.
9. Read-only quality review with no blocking findings.

Final acceptance:

- `docker compose up` starts a healthy system on a clean machine.
- Demo identities and data are deterministic and documented.
- The complete student/evaluator journey passes.
- Data survives restart.
- Authorization-negative tests pass.
- Queue, worker, storage, email, school mocks, and telemetry are exercised.
- No runtime path depends on frontend mock state.

Completion evidence:

- The default `pnpm release:gate` completed both fail-fast phases with `release-ready` status in
  308.929 seconds. Architecture, types, lint, 94 frontend tests, 317 backend tests plus 43 subtests,
  browser/accessibility suites, production build and bundle, contracts, source/dependency/container
  security, hardening, and supported migration gates all passed.
- A fixed disposable Compose project started from six fresh volumes. All 27 infrastructure checks,
  SNS/SQS DLQ replay, and three real-OIDC Playwright journeys passed across student, evaluator,
  mentor, and administrator owners, including wrong-role denial.
- Isolated restore reproduced all measured database state and the checksummed 1,049,633-byte private
  assessment artifact. Graceful restart preserved them, zero-error performance budgets passed, and
  migration drift reported no changes.
- The gate removed only its disposable project and volumes and restored the normal stack healthy.
  Tenant policy blocked external private-diff review; a policy-safe local review fixed the inherited
  Compose-environment P2 and left no unresolved P0-P2 finding.

## Execution policy

- Changes remain small, reviewable, and traceable to this plan or an approved follow-up.
- Correctness precedes maintainability, which precedes performance.
- Every meaningful change includes focused verification and an explicit risk note.
- A milestone cannot close with blocking security, integrity, build, or end-to-end findings.
- Legacy code is deleted only after replacement behavior has passing evidence.
- Production deployment is separate from the Compose-based local acceptance environment.

## Progress log

| Date | Milestone | Result |
|---|---|---|
| 2026-07-16 | Recovery plan | Approved; document created |
| 2026-07-16 | Milestone 1 | Implementation started |
| 2026-07-16 | Milestone 1 | Functional acceptance and restart-safe smoke test passed |
| 2026-07-16 | Quality gate | Formal closure held for QF-01 through QF-04 |
| 2026-07-16 | Milestone 0 | Inventory, Release 1 traceability, data controls, test classification, and ADRs completed |
| 2026-07-16 | QF-01 | Frontend runtime fixed; generated source assertions removed; 348 tests pass |
| 2026-07-16 | QF-02 | Backend encrypted-field, contract-image, and environment drift repaired; 208 tests pass |
| 2026-07-16 | QF-03 | Ruff passes; strict mypy perimeter passes 25 files; false fallback gates removed |
| 2026-07-16 | QF-04 | Lazy legacy bootstrap and explicit chunks added; oversize legacy chunks remain a Milestone 4 gate |
| 2026-07-16 | Milestone 1 | Closed after QF-01 through QF-03 resolution and explicit QF-04 containment |
| 2026-07-17 | Milestone 3 | Stable v1 backend contract, migration 0027, full gates, live Compose acceptance, and external review completed |
| 2026-07-17 | Milestone 4 | Route-owned frontend, PKCE identity, typed persisted dashboard, full gates, live Compose acceptance, and isolated review completed |
| 2026-07-17 | Milestone 5 | Student learning slice, SIS/LMS mock boundary, degraded behavior, full gates, live Compose acceptance, and isolated review completed |
| 2026-07-17 | Milestone 6 | Assessment/evaluation slice, encrypted private artifacts, restart-safe processing, full gates, live Compose acceptance, and policy-safe local review completed |
| 2026-07-17 | Milestone 7 | Reliable adapters, encrypted stale snapshots, transactional outbox, real SNS/SQS DLQ replay, full gates, and policy-safe local review completed |
| 2026-07-17 | Milestone 8 | Mentor, support, audit, and operational workflows completed with full gates, live Compose acceptance, and policy-safe local review |
| 2026-07-18 | Milestone 9 | Production observability, backup/restore, graceful restart, security, migration, and performance hardening completed |
| 2026-07-18 | Milestone 10 | Legacy runtime and evidence-only APIs removed; architecture, bundle, full verification, Compose, browser, and policy-safe review gates passed |
| 2026-07-18 | Milestone 11 | One-command release gate, clean-volume acceptance, cross-role browser journeys, recovery, persistence, performance, security, and policy-safe review gates passed |
