# Milestone 10 Legacy Removal

Status: complete
Started: 2026-07-18
Completed: 2026-07-18

## Goal and release stories

Milestone 10 removes the superseded BuildLoop-generated runtime after the recovered Release 1
routes have replaced it. The product behavior does not expand in this milestone: students,
evaluators, mentors, and administrators keep their persisted v1 workflows while maintainers gain a
single route-owned frontend, operators lose misleading evidence-only APIs, and release engineers
gain automated architectural limits.

- **R1-MAINT-01:** a maintainer can start at the frontend entry point and reach every production
  module without crossing an in-memory platform state, integration facade, or legacy route.
- **R1-MAINT-02:** a maintainer receives an actionable failure when a runtime module is unreachable,
  crosses a forbidden dependency boundary, becomes monolithic, or adds an unused production
  dependency.
- **R1-REL-02:** a release engineer can enforce explicit JavaScript bundle and tracked-artifact
  budgets in the same quality-gate path as typecheck, lint, tests, and build.
- **R1-OPS-05:** an operator uses the persisted v1 health and recovery APIs; endpoints that only
  asserted infrastructure requirements or returned source-code trace claims no longer exist.

Target users are product users whose journeys must remain unchanged, plus maintainers, operators,
and release engineers responsible for safely evolving the recovered system.

## User and maintainer journeys

### Continue a recovered product journey

1. A verified student, evaluator, mentor, or administrator enters through the OIDC callback or a
   direct owned URL.
2. The router authorizes the role and renders only the recovered route owner backed by the v1 API.
3. Refreshing or deep-linking preserves the journey. A removed `/legacy/*` URL renders the standard
   not-found state and never loads generated application state.

### Change the frontend safely

1. A maintainer adds or changes a route-owned module using the existing `app`, `features`, `api`,
   `auth`, and shared-component boundaries.
2. The architecture gate starts from `main.tsx`, proves every production module is reachable,
   checks dependency direction and file-size limits, and validates that declared production
   dependencies are used.
3. The production build is measured against per-chunk and total JavaScript budgets. A regression
   fails with the offending file or dependency named.

### Diagnose the platform honestly

1. An administrator opens `/admin/operations` and receives real database, cache, provider, outbox,
   and dead-letter state from the persisted v1 operational API.
2. Old admin endpoints that returned design assertions for REST, storage, event bus,
   OpenTelemetry, WAF, or OpenAPI capabilities return `404`.
3. Runtime health, telemetry, storage, event, and contract behavior remain covered by executable
   tests and operational demonstrations rather than evidence-shaped response bodies.

## Removal and architecture rules

- `main.tsx` has one production bootstrap. There is no Vite legacy-test mode or lazy import of a
  generated `App.tsx`.
- Runtime routing owns only recovered application routes, authentication routes, forbidden state,
  and not-found state. Unsupported roles fail closed at `/forbidden`.
- Frontend production code cannot import removed `legacy`, generated `data`, or integration-facade
  directories. Test setup cannot mutate process-wide platform state.
- Production frontend modules must be statically reachable from the entry point. Test files and
  explicit build configuration are outside that runtime graph.
- Runtime TypeScript/TSX files are limited to 500 physical lines. Production JavaScript has an
  explicit per-chunk and aggregate transfer-independent size budget checked after build.
- Compiled output, coverage, browser reports, screenshots, caches, and Python bytecode cannot be
  tracked in Git.
- Infrastructure capability is proved by operational code, focused behavior tests, OpenAPI
  validation, and Compose smoke checks. An API response must not exist only to claim a requirement
  is implemented.
- The supported pre-recovery database migration fixture and compatible domain APIs remain in scope
  through the release gate; removal of still-used backend domain behavior is not inferred from the
  word “legacy.”

## Acceptance and success evidence

Milestone 10 is complete only when all of the following pass:

1. The generated frontend `App.tsx`, its giant test, in-memory mock/server state, learning content
   gateway, non-operational integration adapters, resilience facade, and legacy route owner are
   deleted.
2. No production route or test bootstrap imports deleted state. `/legacy/*` renders not found,
   unsupported authenticated roles render forbidden, and all student/evaluator/mentor/admin route
   ownership tests remain green.
3. Trace/source-string browser suites are removed or replaced with concise browser assertions over
   current routes, primary actions, accessibility, responsive navigation, and removed legacy URLs.
4. Obsolete frontend packages and unused UI primitives are removed. The lockfile reflects the
   smaller production graph without adding a dependency.
5. REST/storage/event bus/OpenTelemetry/WAF/OpenAPI evidence-only endpoints and their response-only
   helpers/tests are deleted. Real liveness, readiness, operations, storage, event, telemetry,
   security, and OpenAPI behavior remains tested.
6. Redundant generated requirement-trace documentation is removed and the root README becomes a
   concise, accurate guide to the recovered architecture, identities, startup, and quality gates.
7. No compiled or test output is tracked. The architecture check rejects prohibited tracked output
   and the known removed legacy paths.
8. The frontend architecture check reports one reachable runtime graph, no forbidden boundary,
   no runtime file above 500 lines, and no unused declared production dependency.
9. The production build satisfies documented per-chunk and aggregate JavaScript budgets, and both
   architecture and bundle checks run in continuous integration.
10. Typecheck, lint, unit/integration tests, production build, contracts, migration drift, Compose
    smoke, real-browser journeys/accessibility, and read-only quality review pass with no unresolved
    P0-P2 finding.

## Explicitly deferred work

Milestone 11 owns the final clean-volume release gate and complete cross-role acceptance run.
Production deployment, live school-system credentials, and removal of backend compatibility
behavior still exercised by the supported migration/API tests remain outside this milestone.

## Completion evidence

- Removed nearly 79,000 lines of superseded generated runtime, platform state, integration facades,
  trace/source-string suites, requirement-trace output, redundant OpenAPI output, and response-only
  backend evidence code. The production frontend now has one bootstrap and 52 reachable runtime
  modules using nine declared production packages.
- Removed legacy route ownership and fail closed for unsupported authenticated roles. Current route
  tests, two accessibility browser tests, ten foundation browser tests, and two real-OIDC Compose
  journeys prove not-found behavior and the persisted student/evaluator path.
- Replaced cross-feature helper imports with stable `lib` utilities and reduced the shared UI module
  to the primitives used by recovered routes. The architecture gate enforces resolved dependency
  direction, reachability, a 500-line runtime limit, removed paths, unused dependencies, and clean
  tracked output.
- Deleted eight evidence-only API routes; each now returns `404`. The real v1 OpenAPI operation set
  still matches all 27 owned Django operations, the canonical event envelope remains validated, and
  health, storage, events, telemetry, WAF/rate limiting, Celery, and current-user caching retain
  focused behavioral coverage.
- All implementation gates pass: TypeScript, strict mypy across 126 backend files, ESLint, Ruff, 94
  frontend tests, 317 backend tests plus 43 subtests, eight school-mock tests, OpenAPI 1.4 with 25
  paths, migration drift, the supported migration fixture, a 767-file source security scan, and all
  27 Compose smoke checks.
- The production web build contains 33 JavaScript chunks totaling 406,284 raw bytes; its largest
  chunk is 143,344 bytes, below the 225 KiB per-chunk and 650 KiB aggregate budgets. Both checks run
  in CI and in the BuildLoop quality-gate manifest.
- Tenant policy blocked sending the private uncommitted diff to external Codex. The policy-safe
  local read-only review found and fixed a P2 relative-import boundary bypass and left no unresolved
  P0-P2 finding.
