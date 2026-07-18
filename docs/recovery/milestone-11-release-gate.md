# Milestone 11 Release Gate

Status: complete
Started: 2026-07-18
Completed: 2026-07-18

## Goal and release stories

Milestone 11 turns the recovered Night Owl platform into a release candidate with one repeatable,
fail-fast acceptance path. It does not add product capability. It proves that the supported product
journeys, security boundaries, persistence, dependencies, and recovery controls work together from
fresh infrastructure state.

- **R1-REL-03:** a release engineer can run one documented command that executes every required
  static, behavioral, security, build, and operational gate and returns a non-zero status at the
  first failure.
- **R1-REL-04:** a release engineer can prove clean-volume startup without deleting the developer's
  normal Night Owl volumes; the disposable stack is always removed and a previously running normal
  stack is restored.
- **R1-REL-05:** a product owner can see real OIDC browser evidence for the student, evaluator,
  mentor, and administrator route owners, including an authorization-negative check.
- **R1-OPS-06:** an operator can prove that PostgreSQL, object storage, queues, worker, scheduler,
  email, school mocks, identity, and telemetry are healthy and that persisted state survives a
  graceful application restart and isolated restore verification.

Target users are release engineers making a release decision, operators responsible for recovery,
and product owners accepting the complete Release 1 journey.

## Release journeys

### Make a release decision

1. The release engineer runs `pnpm release:gate` from a dependency-installed checkout.
2. Static gates validate architecture, types, lint, unit/integration behavior, accessibility,
   contracts, security, dependencies, migration compatibility, production build, and bundle size.
3. The clean acceptance phase builds a disposable Compose project from fresh volumes, waits for
   health, and runs infrastructure and product journeys.
4. The command verifies backup/restore, graceful restart, migration drift, and bounded performance,
   cleans the disposable project, and restores the normal local stack if it was running.
5. Any failed command blocks release and names the failed gate. Cleanup still runs.

### Accept the product across roles

1. Avery signs in through Keycloak, uses the persisted learning workspace, submits assessment
   evidence, and later sees the evaluator's result.
2. Priya opens the assigned evaluation, downloads the private artifact, records a rubric decision,
   and triggers a privacy-safe notification.
3. Morgan is denied the administrator route, opens only the assigned roster, and records a bounded
   mentor interaction for Avery.
4. Alex inspects dependency and event-delivery health, then opens the immutable audit trail.
5. Browser checks include WCAG A/AA assertions on the owned workflow screens.

### Prove restart and recovery

1. The gate records database and object-storage evidence after the product journeys.
2. It creates a checksummed PostgreSQL/object backup and verifies it in isolated database and bucket
   targets.
3. It gracefully restarts API, worker, and scheduler, then proves row/object evidence is unchanged
   and termination logs contain the expected shutdown signals.
4. The disposable environment is removed with its volumes. The developer's named project and
   volumes are never passed to a destructive command.

## Gate architecture and safety rules

- Release orchestration uses the Python standard library and existing package scripts; it adds no
  product dependency and does not duplicate the implementation of individual gates.
- The clean environment uses the fixed `night-owl-release-gate` Compose project and documented
  localhost ports. A stale disposable project is deleted before use.
- The normal `night-owl-learning-platform` project is stopped only when required to free ports. Its
  volumes are preserved, and it is restarted in a `finally` path when it was initially running.
- Only the disposable project is removed with `--volumes`.
- Static and clean phases may be selected independently for CI composition, but the default release
  command always runs both and a release cannot be approved from a partial phase.
- Evidence artifacts and backups use temporary paths outside the repository and are removed after
  verification. Secrets, tokens, PII, and private evidence content are not written to reports.
- Existing unit/integration authorization tests remain the comprehensive permission matrix; the
  real browser suite adds one representative wrong-role denial at the route boundary.

## Acceptance and success evidence

Milestone 11 is complete only when all of the following pass:

1. `pnpm release:gate` exposes a fail-fast default covering both static and clean acceptance phases,
   while CI can invoke the clean phase after its existing static jobs.
2. Unit tests prove disposable-project selection, documented port normalization, cleanup after a
   failed gate, and restoration of a previously running normal stack.
3. TypeScript typecheck, strict Python mypy, ESLint, Ruff, frontend/backend/school-mock tests,
   architecture, contracts, production build, and bundle checks pass.
4. Accessibility and foundation browser suites pass without blocking WCAG findings.
5. Source, JavaScript, Python, and application-container vulnerability checks pass without a
   critical release-blocking finding.
6. A disposable Compose project starts from absent volumes using `up --build -d --wait`; all smoke
   checks cover database, cache, identity, storage, event bus/DLQ, worker, scheduler, email, school
   mocks, and telemetry.
7. Real-stack browser checks pass for student, evaluator, mentor, and administrator route owners;
   the student/evaluator journey persists its result and a wrong-role administrator request is
   denied.
8. The backup manifest and checksums validate through isolated database/object restoration, and
   migration drift plus the supported pre-recovery migration fixture pass.
9. API/worker/scheduler restart preserves measured database and object evidence and produces
   graceful termination signals; concurrency/performance budgets pass.
10. No runtime module depends on frontend mock state, the working tree contains no generated test
    output, and read-only review leaves no unresolved P0-P2 finding.

## Completion evidence

- The actual default `pnpm release:gate` command completed both phases with `release-ready` status in
  308.929 seconds. Its fail-fast static phase passed the 52-module architecture boundary,
  TypeScript and strict mypy across 126 backend files, ESLint, Ruff, 94 frontend tests, 317 backend
  tests plus 43 subtests, eight school-mock tests, and three release-orchestrator tests.
- Two accessibility and ten foundation browser tests passed. The production frontend contains 33
  JavaScript chunks totaling 406,284 raw bytes, with a largest chunk of 143,344 bytes. OpenAPI 1.4
  with 25 paths, Compose configuration, 772-file source security, JavaScript/Python dependency,
  supported migration, production-hardening, and all four application-container critical
  vulnerability gates passed.
- The disposable project started from six newly created volumes in 66.822 seconds. All 27 Compose
  dependency checks passed, including PostgreSQL, Redis, Keycloak, object storage, SNS/SQS and DLQ,
  worker, scheduler, email, school mocks, and telemetry; event delivery and DLQ replay also passed.
- Three real-Keycloak Playwright journeys passed for student, evaluator, mentor, and administrator
  route owners, including the mentor-to-administrator denial. WCAG A/AA assertions passed on the
  owned release screens. The browser gate found a transient contrast defect in the original route
  opacity animation; removing that opacity transition made the production-rendered states stable.
- The checksummed backup restored 48 migrations, five users, one student profile, four learning
  events, and one 1,049,633-byte private assessment artifact into isolated targets. API, worker,
  and scheduler restarted gracefully in 12.154 seconds with all measured rows and the artifact
  preserved. Liveness/readiness completed with zero errors and p95 latencies of 75.422 ms and
  127.793 ms respectively; migration drift reported no changes.
- Failure-path and success-path runs both removed only the disposable containers, network, and six
  volumes and restored the previously running normal stack with its volumes healthy. A local
  read-only review found and fixed one P2 inherited-Compose-environment hazard by pinning both
  project names, this repository's Compose file, and an empty profile set. Tenant policy denied
  external Codex review because it would transmit the private uncommitted diff; the policy-safe
  local review left no unresolved P0-P2 finding.

## Explicitly outside the local release gate

Production deployment approval, DNS/TLS, cloud account policy, live school-system credentials,
production secret values, disaster-recovery infrastructure, and organizational change-management
records remain deployment responsibilities. The gate proves the production-shaped local release
candidate and the replaceable integration boundaries, not access to those external systems.
