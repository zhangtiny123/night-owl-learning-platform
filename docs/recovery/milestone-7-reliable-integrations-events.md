# Milestone 7 Reliable Integrations and Events

Status: complete
Started: 2026-07-17
Completed: 2026-07-17

## Goal and release stories

Milestone 7 makes the rescued provider and event boundaries reliable without changing the student
or evaluator frontend contracts. A student receives bounded live school data or an explicit stale
snapshot, a signed integration service can durably hand off a canonical event, and a platform
operator can recover exhausted delivery from the dead-letter queue without duplicating the domain
event.

- **R1-STU-02:** school-backed learning context remains controlled and useful during provider
  latency or failure.
- **R1-INT-01:** a signed integration callback is accepted idempotently and committed with its
  publication intent in one PostgreSQL transaction.
- **R1-OPS-01:** an operator can observe failed publication, route it to the DLQ, and replay it
  safely through provider-neutral tooling.

Target users are the seeded student (`student:Avery`), a verified integration service, and a
platform operator using authenticated infrastructure access. The student journey remains on the
Milestone 5 routes; provider substitution must not require frontend changes.

## Architecture and ownership

```text
student request
  -> normalized SIS/LMS interface
  -> bounded HTTP transport
  -> shared circuit + encrypted Redis snapshot
  -> live result | stale result | persisted database fallback

signed callback / rescued domain event
  -> PostgreSQL domain event + outbox row (one transaction)
  -> Celery beat claims due rows
  -> SNS topic -> SQS consumer queue
  -> bounded retry -> SQS DLQ
  -> operator replay -> same stable event identity -> SNS/SQS
```

Provider transport, resilience policy, domain parsing, outbox state, external publication, and
operator commands remain separate modules with narrow interfaces. Logs may contain provider,
operation, correlation, outbox, state, attempt, and safe error codes; they must not contain student
identifiers, URLs with identifiers, request/response bodies, tokens, feedback, or file names.

## Provider contract

- SIS, LMS, proctoring, and CRM adapters share one bounded JSON HTTP transport with strict response
  size, retry, method, correlation, and idempotency rules.
- SIS/LMS successful values are stored as encrypted, actor-keyed snapshots in Redis. Cache keys use
  hashes rather than student or course identifiers.
- A shared circuit opens after the configured consecutive failure threshold. Open circuits do not
  call the provider. A valid cached snapshot is returned as `degraded`/`stale: true`; without one,
  the existing persisted PostgreSQL fallback remains authoritative.
- Outbound calls use the existing daemonized, semaphore-bounded hard deadline so stuck DNS or socket
  work cannot hold a request open or create unbounded threads.
- Resource links remain fail-closed at runtime and the v1 OpenAPI pattern matches the relative or
  HTTPS forms that may be returned.
- `OPEN_EDX_ADAPTER_BASE_URL` is optional. When unset, the default deterministic school mock remains
  the LMS provider. A real Open edX deployment must sit behind a normalizing adapter that implements
  the same LMS contract.

## Transactional outbox contract

- Rescued canonical callback events and assessment-result events create one outbox row inside the
  same database transaction as the immutable learning event.
- One outbox row exists per learning event. State is `pending`, `publishing`, `failed`,
  `dead_lettered`, or `published`.
- Claims use row locks, a lease, attempt count, due time, and stable event identity. A crashed claim
  can be reclaimed after the lease. Publication is at-least-once; consumers deduplicate by
  `event_id` and `correlation_id`.
- Celery beat periodically dispatches due rows. Broker or event-bus failure never removes the
  PostgreSQL intent.
- Failed attempts use bounded configured backoff. Exhausted events are sent to the configured SQS
  DLQ as a content-free recovery pointer and marked `dead_lettered` only after SQS accepts it.
- The operator replay command reads DLQ pointers, transactionally requeues eligible rows, records an
  immutable admin audit event, and deletes a DLQ message only after the database transition.
  Repeated replay is safe.

## Acceptance and success evidence

Milestone 7 is complete only when all of the following pass:

1. Successful SIS/LMS calls populate encrypted snapshots; a subsequent provider failure returns the
   same normalized value with `degraded` and `stale: true` without exposing raw failure details.
2. Consecutive failures open the shared circuit, suppress provider calls, and recover after the
   configured interval or a successful probe.
3. A deliberately stuck outbound operation returns within its hard budget and consumes no more than
   the configured bounded capacity.
4. SIS, LMS, proctoring, and CRM contract tests reject malformed, oversized, mismatched, unsafe, or
   non-idempotent traffic and accept deterministic mock responses through interchangeable
   interfaces.
5. A signed canonical event commits the immutable event, correlation reservation, and one outbox
   row atomically; duplicate callbacks do not create another row.
6. Celery beat publishes the stable event envelope through LocalStack SNS into SQS and marks the
   outbox row `published` without including infrastructure credentials or raw error details.
7. A forced publish failure exhausts its bounded policy, reaches the real LocalStack DLQ, is replayed
   through operator tooling, reaches the consumer queue, and remains one domain event/outbox row.
8. Restarting the worker or scheduler does not lose a pending intent; stale `publishing` leases are
   reclaimable and duplicate task delivery is idempotent.
9. The default `docker compose up --build -d --wait` stack is healthy. Real Open edX remains opt-in
   through `OPEN_EDX_ADAPTER_BASE_URL`; it is not required for local acceptance.
10. Typecheck, lint, PostgreSQL tests, production build, contracts, security, Compose smoke, focused
    live integration evidence, and a policy-safe read-only review pass with no unresolved P0-P2.

## Explicitly deferred work

Milestone 8 owns browser-based administrator health, DLQ inspection, and replay controls. Milestone
9 owns production IAM policies, cross-region event recovery, long-term event retention, load tests,
backup/restore, secret rotation, and deployment-specific Open edX provisioning. This milestone
ships the reliable backend boundary and operator command, not those user interfaces or deployment
programs.

## Delivered implementation

- `ProviderJsonHttpClient` owns bounded GET/POST JSON transport, strict response size and shape,
  safe retry classification, correlation, and payload-bound idempotency keys. SIS/LMS,
  proctoring, and CRM adapters depend on that boundary rather than page or framework glue.
- `ResilientSchoolSystemsProvider` stores authenticated encrypted snapshots under hashed keys,
  shares circuit state in Redis, revalidates cached links against the current allowlist, and marks
  cached responses `degraded` and `stale` without exposing upstream failures.
- Migration `0029_integration_outbox` adds a one-to-one publication intent for immutable learning
  events. Canonical callbacks and evaluator result decisions create it in the same transaction.
- Celery beat claims due rows with row locks and expiring leases. The SNS/SQS publisher has explicit
  deadlines and bounded SDK retries; native AWS uses service discovery while Compose supplies
  separate LocalStack endpoint overrides.
- Exhausted publication sends a content-free pointer to SQS DLQ. `replay_outbox_dlq` requeues a
  valid pointer transactionally, records an immutable operator audit event, and deletes the SQS
  message only after the database transition.
- The production web proxy resolves API and school-mock service names through Docker DNS at request
  time, so Compose can replace either backend without leaving same-origin routes pinned to an old
  container address.

Operator commands for the Compose stack:

```bash
docker compose exec api python manage.py publish_outbox --limit 25
docker compose exec api python manage.py replay_outbox_dlq --actor-id operator:alex --limit 10
python3 scripts/milestone7_event_smoke.py
```

Delivery is intentionally at-least-once. Downstream consumers must deduplicate with `event_id` and
`correlation_id`; replay does not create a new learning event or outbox row.

## Completion evidence

- Full repository typecheck and lint pass; strict mypy checks 122 backend source files.
- 425 frontend tests, 315 PostgreSQL backend tests, and 8 school-mock tests pass.
- OpenAPI 1.3.0 and canonical event validation, migration drift, Django checks, security scan over
  731 source files, and the production frontend build pass. The existing legacy chunk-size warning
  remains non-blocking and is owned by later cleanup milestones.
- `docker compose up --build -d --wait` and all 27 Compose smoke checks pass with a healthy worker
  and scheduler. A forced school-mock replacement also preserves the same-origin learning-resource
  route through the unrestarted web container.
- The live LocalStack test forces SNS publication failure, verifies one DLQ pointer, replays it with
  operator audit, observes the stable event in the consumer queue, and confirms `published` state,
  one replay, one learning event, and one outbox row.
- External read-only review could not run because the installed Codex CLI rejected both the newer
  configured model and an account-incompatible fallback. The in-session read-only review fixed
  three P1/P2 findings—service-specific AWS endpoints, payload-bound mock idempotency, and cached
  link revalidation—and found no remaining P0-P2 issue.
