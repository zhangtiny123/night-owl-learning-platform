# Milestone 8 Mentor and Operational Workflows

Status: complete
Started: 2026-07-18
Completed: 2026-07-18

## Goal and release stories

Milestone 8 replaces the remaining mentor and administrator legacy previews with focused, persisted
v1 workflows. A mentor works only with assigned students, a student sees only explicitly shared
support history, and an administrator can diagnose and recover event delivery without shell access.

- **R1-MEN-01:** an assigned mentor can triage their roster, open one student context, and record an
  idempotent privacy-classified interaction.
- **R1-STU-05:** a student can review the safe summary of interactions explicitly shared with them;
  mentor-private notes never cross the student transport boundary.
- **R1-OPS-02:** an administrator can inspect dependency and event-delivery health, retry a failed
  outbox item, and replay dead letters through audited controls.
- **R1-OPS-03:** an administrator can search immutable audit events by bounded operational
  identifiers without searching decrypted private fields.

Target users are the seeded mentor (`mentor:Morgan`), student (`student:Avery`), and administrator
(`admin:Alex`). Mentor and administrator authorization remain distinct at the API and route levels.

## User journeys and route ownership

### Mentor

1. `/mentor` owns the mentor roster and risk queue. Its primary action opens the highest-priority
   assigned student.
2. `/mentor/students/:studentId` owns one assigned student context and interaction history. Its
   primary action records an interaction.
3. The mentor chooses `mentor_private` or `student_shared`. Shared records require a separate
   student-safe summary; the private note is never substituted for that summary.

### Student

1. `/student/support` owns student-visible mentor history.
2. Only `student_shared` records with `student_visible` access scope appear.
3. The route's primary action returns the student to their current learning work.

### Administrator

1. `/admin/operations` owns integration health and event-delivery recovery. Refresh is the primary
   action; failed retry and DLQ replay remain contextual actions with explicit reasons.
2. `/admin/audit` owns bounded audit search. Search is the primary action.
3. Operational mutations return their persisted state and immutable audit reference.

## API contract

Milestone 8 advances the additive v1 OpenAPI artifact to `1.4.0` with:

- `GET /mentor/roster`
- `GET /mentor/students/{student_id}`
- `GET|POST /mentor/students/{student_id}/interactions`
- existing `GET /me/mentor-interactions`
- extended `GET /admin/platform-health`
- `POST /admin/integration-outbox/{outbox_id}/retry`
- `POST /admin/integration-dlq/replay`
- extended `GET /admin/audit-events`

Mentor interaction POST and administrator retry POST require `Idempotency-Key`. Mutation bodies are
strict and bounded. A reused key with the same normalized request returns the original result; a
reused key with a different request is a conflict.

## Persistence, privacy, and audit rules

- Active mentor assignments are persisted and indexed by mentor identity. Roster, student detail,
  and interaction queries start from that assignment boundary.
- Risk is a deterministic projection of persisted plan, assessment, activity, and contact state.
  The ordered levels are `critical`, `high`, `watch`, and `stable`; the API returns the reasons it
  used rather than an opaque score.
- Mentor note bodies and student summaries use the existing encrypted fields. Student responses
  contain the summary only. Audit and event payloads contain classification and state metadata, not
  the note body or student summary.
- Recording an interaction atomically persists the encrypted record, immutable audit event,
  canonical learning event, and transactional outbox row.
- Failed-outbox retry is allowed only from `failed`. Dead-lettered rows use DLQ replay. Published,
  pending, or actively publishing rows cannot be retried through the administrator endpoint.
- Retry and replay reasons are stored in encrypted immutable audit records and never logged.
- Audit search is limited to actor, subject, action, source system, and correlation identifiers.
  It does not perform substring search over decrypted previous state, new state, or reason.

## UI thesis and quality checks

Visual thesis: a calm nocturnal operations workspace with slate structure, amber action, teal
health, rigorous spacing, and compact divided rows rather than a dashboard-card mosaic.

Content plan:

1. mentor roster and risk orientation;
2. focused student context and interaction form;
3. administrator health and actionable event delivery;
4. bounded audit search and immutable results;
5. student-safe support timeline.

Interaction thesis: a restrained route entrance, clear row hover/focus transitions, and inline
pending/success/error state for every mutation. Reduced-motion preferences disable nonessential
motion. Navigation resets scroll intentionally through the existing route owner.

Each screen must pass hierarchy, progressive disclosure, consistency, contrast, accessibility,
proximity, alignment, responsive stability, and label-to-destination checks. Every screen has one
clear primary action.

## Acceptance and success evidence

Milestone 8 is complete only when all of the following pass:

1. Mentor Morgan sees only active assignments for `mentor:Morgan`; another mentor and every other
   role receive no roster data.
2. The risk queue is deterministically ordered and each non-stable row has at least one persisted
   reason. A mentor cannot open or write against an unassigned student.
3. Interaction recording is atomic and idempotent. It creates one encrypted interaction, one audit
   event, one learning event, and one outbox row. A mismatched idempotency replay returns `409`.
4. A student-shared interaction appears on `/student/support`; mentor-private note content is absent
   from the student API response, browser DOM, logs, audit projection, and event envelope.
5. Platform health reports database/cache/provider checks plus bounded outbox counts and safe
   actionable metadata. It exposes no event payload, credentials, or private failure text.
6. Admin retry transitions only an eligible failed row and records an immutable audit event. DLQ
   replay uses the safe Milestone 7 pointer flow and records the administrator-provided reason.
7. Audit search filters bounded identifier fields, rejects unsupported/oversized input, and remains
   administrator-only.
8. Mentor, student, and administrator routes enforce distinct verified roles in both frontend and
   backend negative tests. Route navigation, focus, mobile layout, and primary actions are verified
   in a real browser.
9. The default `docker compose up --build -d --wait` stack remains healthy and the seeded identities
   complete the mentor, student history, and administrator journeys against PostgreSQL and
   LocalStack.
10. Typecheck, lint, tests, production build, contracts, migrations, security scan, Compose smoke,
    browser accessibility, and read-only quality review pass with no unresolved P0-P2 finding.

## Completion evidence

- The validated OpenAPI `1.4.0` contract has 25 paths and 27 operations. Migration `0030` persists
  and indexes the active mentor/student boundary; `makemigrations --check --dry-run` reports no
  drift.
- Focused API tests prove assignment isolation, distinct mentor/admin/student authorization,
  explainable risk, enumeration-safe missing students, atomic interaction side effects, exact
  idempotent replay, mismatched-key conflict, payload-free operational health, audited retry/replay,
  and bounded administrator-only audit search.
- Six focused frontend workflow tests cover the mentor queue/detail mutation, student-safe history,
  successful and unsuccessful persisted retry states, and bounded audit search. Route ownership
  tests cover all five new URLs and invalid mentor identifiers.
- Real Keycloak verification at `http://localhost:8080` covered mentor Morgan's roster and assigned
  student context, persisted a new private interaction through the real API/PostgreSQL/outbox path,
  then verified as student Avery that the private text was absent while the seeded shared summary
  remained visible. Admin Alex verified all dependency checks, empty recovery state, correlation
  search, route focus, and the 390px navigation.
- The full stack reaches healthy state with `docker compose up --build -d --wait`; all 27 Compose
  smoke checks and the existing LocalStack SNS/SQS/DLQ replay smoke pass.
- Final quality gates pass: TypeScript, strict mypy across 125 backend files, ESLint, Ruff, 437 web
  tests, 322 backend tests, 8 school-mock tests, OpenAPI validation, migration drift, security scan
  over 747 source files, production build, Compose validation, and diff validation.
- External read-only review was denied by tenant data-export policy. The policy-safe in-session
  read-only review inspected the full diff, fixed a P2 false “Event published” UI state and two
  lower-severity metadata/validation issues, and found no remaining P0-P2 issue.

## Explicitly deferred work

Milestone 9 owns production IAM policy, long-term audit retention/export, tracing completeness,
backup/restore, load testing, secret rotation, and deployment-specific provider provisioning.
Milestone 10 owns deletion of the legacy mentor/admin modules and generated frontend state after all
remaining routes are replaced. Milestone 8 does not add support-agent case management or change
academic outcomes.
