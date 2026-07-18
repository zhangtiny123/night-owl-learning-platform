# Milestone 9 Production Hardening

Status: complete
Started: 2026-07-18
Completed: 2026-07-18

## Goal and release stories

Milestone 9 turns the recovered application into an operable release candidate. It does not add a
new learning workflow. It makes the existing student, evaluator, mentor, and administrator paths
diagnosable, recoverable, bounded, and safe to configure in a non-local environment.

- **R1-OPS-01:** an operator can distinguish a live process from a ready service and can identify a
  failing critical dependency without receiving secrets, payloads, or learner PII.
- **R1-OPS-02:** an operator can follow one request through structured logs, outbound calls, async
  work, and OpenTelemetry using a normalized correlation identifier and trace context.
- **R1-OPS-04:** an operator can create a database/object backup, verify it through an isolated
  restore, and gracefully restart application workloads without losing persisted demo data.
- **R1-REL-01:** a release engineer can prove the supported legacy schema migrates forward, exercise
  concurrent traffic against the Compose runtime, and enforce explicit latency/error budgets.
- **R1-SEC-01:** a security engineer can run source, JavaScript, Python, and application-container
  scans and block the release on critical vulnerabilities.
- **R1-CFG-01:** a deployment owner can configure local, staging, and production environments and
  rotate each secret class using a documented, verifiable procedure.

Target users are operators, release engineers, security engineers, and deployment owners. The
administrator UI remains the human-facing operational surface; this milestone adds runtime and
release controls rather than another application route.

## Operator journeys

### Diagnose a dependency failure

1. The orchestrator calls liveness to decide whether the API process should be restarted. Liveness
   performs no network, database, cache, or object-storage operation.
2. The orchestrator calls readiness to decide whether traffic should be routed. Readiness checks
   critical dependencies within one bounded time budget and returns `503` if any critical check is
   down. Optional school systems remain visible but do not remove the API from service.
3. The operator uses the returned safe check name, a correlation identifier, structured runtime
   logs, and trace identifiers to locate the failure without exposing dependency URLs or errors.

### Back up, restore, and restart

1. The operator creates a PostgreSQL custom-format dump and an object-storage mirror plus a
   checksummed manifest. The backup directory is treated as restricted sensitive material.
2. Verification restores the dump into a uniquely named temporary database and the object mirror
   into a uniquely named temporary bucket. Counts, migrations, object sizes, and checksums are
   compared before both temporary targets are removed.
3. The operator sends normal termination to the API, worker, and scheduler through Compose. The
   workloads drain within their configured grace periods, restart, become healthy, and continue to
   see persisted demo data.

### Approve a release candidate

1. The release engineer validates production configuration and Compose resource/shutdown policy.
2. The legacy migration test creates rows at the supported pre-recovery schema and migrates them to
   the current leaf while checking identifiers, audit/event history, and v1 reads.
3. Concurrent liveness and readiness traffic runs against the built Compose stack. The gate reports
   request count, errors, throughput, and p50/p95/p99 latency and fails on the defined budgets.
4. Source/secret, JavaScript dependency, Python dependency, and application-container scans run.
   Any critical finding blocks completion.

## Architecture and operational rules

- W3C trace context is accepted by the OpenTelemetry Django instrumentation and propagated by the
  existing requests and Celery instrumentation. `X-Correlation-ID` remains the product-level
  identifier and is attached to the active span and safe structured request-completion log.
- Logs use stable event names and route templates. They never log authorization, cookies, query
  values, request/response bodies, learner names, email addresses, object contents, or private audit
  reasons. Trace and span identifiers are added only when valid span context exists.
- Readiness checks database and cache locally, probes external critical dependencies concurrently,
  and completes inside the configured readiness budget. Liveness is constant and dependency-free.
- Compose services have explicit CPU, memory, process, restart, and stop-grace policies. Gunicorn
  and the Celery worker receive termination signals directly through an init process; the scheduler
  wrapper forwards the signal to Celery Beat. Workloads use bounded worker, request, and task
  lifetimes.
- The artifact bucket is private, versioned, and governed by configurable current/noncurrent object
  lifecycle retention. Production S3 and database resources enable versioning, encryption, backup
  retention, and deletion protection.
- Backup manifests contain operational identifiers and checksums but no credentials. Restore
  verification is isolated and never overwrites the live database or artifact bucket.
- Production configuration fails closed when development secrets, missing encryption/signing keys,
  insecure transport, empty/wildcard hosts, or non-HTTPS OIDC/object endpoints are used outside the
  explicit local profile.

## Acceptance and success evidence

Milestone 9 is complete only when all of the following pass:

1. Liveness remains `200` while dependency probes are forced down. Readiness returns `503`, marks
   the failing critical check, and stays within one configured timeout budget rather than summing
   dependency timeouts.
2. A request with a normalized correlation identifier returns that identifier, emits one
   structured completion log containing route/status/duration plus trace/span identifiers, and
   produces an exported span carrying the same correlation identifier.
3. Redaction tests cover nested mappings, exception text, bearer credentials, cookies, email,
   phone, direct PII fields, and request metadata. No raw protected test value reaches JSON logs.
4. A backup manifest validates every file checksum. PostgreSQL and object-storage restore into
   isolated temporary targets succeeds and proves migration state, required row counts, object
   count, and object sizes without modifying live state.
5. API, worker, and scheduler accept normal termination, honor explicit grace periods, return to
   healthy state, and retain seeded PostgreSQL/object-storage data.
6. Every long-running Compose service has CPU, memory, process, health, restart, and shutdown
   policy appropriate to its role. Artifact lifecycle retention is active and idempotent.
7. Production configuration checks reject known local/default secrets, missing encryption keys,
   disabled HTTPS, non-HTTPS external endpoints, and undersized service signing keys. Local Compose
   remains deterministic under its explicit development profile.
8. Source/secret scanning, `pnpm audit`, Python dependency audit, and Trivy scans for the API, web,
   school mock, and telemetry application images report no critical finding.
9. The supported legacy fixture migrates from schema `0025` to the current leaf and remains usable
   through the v1 repository. Migration drift remains empty.
10. Against the Compose proxy, 100 concurrent liveness requests complete with zero errors and p95
    at or below 500 ms; 20 concurrent readiness requests complete with zero errors and p95 at or
    below 3,000 ms on the local acceptance profile.
11. Environment configuration, backup/restore, graceful restart, incident correlation, object
    retention, and secret rotation are documented with verification and rollback steps.
12. Typecheck, lint, unit/integration tests, production build, contracts, Compose smoke, hardening
    gates, operational demonstrations, and read-only quality review pass with no unresolved P0-P2.

## Completion evidence

- Thirteen focused backend tests prove dependency-free liveness, one-pool concurrent readiness,
  critical/optional semantics, isolated cache probes, safe request correlation, query-free trace
  attributes, explicit telemetry setup, and fail-closed production configuration.
- A live request with correlation `m9-final-trace-proof` produced matching structured-log and
  exported-span context. The completion log used the route template, the span exported
  `url.query=[REDACTED]`, and the protected test query was absent from API/collector output.
- The final concurrency gate completed 100 liveness requests with zero errors and 43.331 ms p95,
  then 20 readiness requests with zero errors and 164.069 ms p95. Both were well inside the 500 ms
  and 3,000 ms local acceptance budgets.
- Backup created a checksummed PostgreSQL custom dump plus five current artifact objects. Isolated
  verification validated six files, 48 migration rows at leaf `0030_mentor_student_assignment`,
  five users, one student, 12 learning events, five objects, and 1,049,979 object bytes.
- API, worker, and scheduler restarted through their configured Compose grace periods in 11.622
  seconds. Graceful-shutdown markers were present and persisted evidence remained five users, one
  student, six outbox rows, five objects, and 1,049,979 bytes.
- The hardening gate validates CPU, memory, process, health, restart, and shutdown controls for all
  12 long-running services. Compose and Terraform validation pass; AWS provider 5.100.0 is locked,
  database backup/encryption controls are enabled, and object versioning/lifecycle policy is
  idempotent.
- Source scanning checked 780 files. JavaScript and Python audits found no known vulnerability.
  Digest-pinned Trivy 0.72.0 scans found zero critical vulnerabilities in the API, web, school mock,
  and OpenTelemetry collector images.
- The supported legacy fixture migrated from schema `0025` to current leaf `0030`; the v1
  repository remained usable and Django reports no migration drift. OpenAPI 1.4.0 validates 25
  paths with the canonical event schema.
- Final required gates pass: TypeScript, strict mypy over 128 backend source files, ESLint, Ruff,
  437 frontend tests, 337 backend tests plus 35 subtests, eight school-mock tests, production build,
  YAML/JSON validation, all 27 Compose smoke checks, and diff validation.
- Tenant policy blocked transmitting the uncommitted private workspace diff to the external Codex
  service. The policy-safe in-session read-only review inspected the complete local change, found
  and fixed backup-path escape, restart-grace override, split readiness timeout budgets, incomplete
  trace URL redaction, permissive empty production settings, and the stale scanner pin. No
  unresolved P0-P2 finding remains.

## Explicitly deferred work

Milestone 10 owns legacy frontend deletion, generated evidence removal, dead-code analysis, bundle
budgets, and dependency-boundary enforcement. Milestone 11 owns the final clean-volume release gate
and full cross-role product acceptance. Production cloud provisioning and real school-system
credentials remain deployment activities; Milestone 9 defines and validates their configuration
contract but does not deploy them.
