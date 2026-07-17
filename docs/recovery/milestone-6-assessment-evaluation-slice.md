# Milestone 6 Assessment Submission and Evaluation Slice

Status: complete
Started: 2026-07-17
Completed: 2026-07-17

## Goal and release stories

Milestone 6 rescues one complete assessment journey without importing the generated mutation
monolith. A student can submit evidence for an assessment in their active plan, an assigned
evaluator can make one durable rubric decision, and the student can see the persisted result and a
content-free notification. The journey traces to these Release 1 stories:

- **R1-STU-03:** a student safely submits assessment evidence and can reload while processing
  continues.
- **R1-EVA-01:** an evaluator sees only assigned evidence and records an idempotent rubric result.
- **R1-STU-04:** the student sees the persisted result and competency change and receives a local
  notification that does not disclose assessment content.

Target users are the seeded student (`student:Avery`) and evaluator (`evaluator:Priya`). The primary
journey is assessment list -> attempt -> evidence submission -> processing -> evaluator queue ->
rubric decision -> student result.

## Route ownership and primary actions

| Route | Owner | Primary action | Required states |
| --- | --- | --- | --- |
| `/student/assessments` | Student assessments | Start or continue an assessment | loading, empty, error, offline, available, processing, complete |
| `/student/assessments/:attemptId` | Student submission | Submit evidence | loading, invalid file, uploading, accepted, processing, failed |
| `/student/assessments/:attemptId/result` | Student result | Return to assessments | loading, pending, result, unavailable |
| `/evaluator` | Evaluation queue | Open assigned evidence | loading, empty, error, assigned |
| `/evaluator/submissions/:submissionId` | Evaluation review | Record decision | loading, forbidden/not found, validation, saving, decided |

Navigation resets scroll on route changes. Focus moves to the page heading after navigation and to
the status summary after a submission or decision. Buttons navigate exactly to the route named by
their label.

## Product and interaction thesis

The interface is a calm evidence desk: warm paper surfaces, ink typography, amber accents, ruled
dividers, and compact state labels. It avoids dashboard-card repetition and keeps the file,
processing state, and next action visually adjacent.

The student first sees assessment identity and current state, then file policy, then the upload
control. The evaluator first sees a divided assignment ledger, then a focused evidence inspector,
rubric dimensions, feedback, and the decision action. Details are progressively disclosed instead
of collecting both workflows on one page.

Motion is limited to upload/progress and small status transitions, is never required to understand
state, and is disabled under `prefers-reduced-motion`. No new imagery or icon dependency is needed
for this utility workflow.

## State, persistence, and ownership

The forward-only Milestone 6 migration adds narrow records for:

- private artifact metadata, owned by one submission version;
- one durable, idempotent processing job per submission;
- one immutable evaluator decision per evidence record;
- one student notification intent per decision.

Existing `AssessmentAttempt`, `SubmissionVersion`, `Evidence`, `CoachingReport`, immutable attempt
history, mastery trail, learning events, and audit events remain the canonical domain records. New
tables hold orchestration state rather than duplicating those aggregates. Database uniqueness
protects attempt numbers, submission idempotency, the processing job, the evidence decision, and
the notification intent.

State transitions are:

```text
eligible -> in_progress -> submitted -> scoring -> passed
                                            |----> not_passed
                                            |----> revision_needed

processing job: pending -> processing -> completed | failed
artifact: uploaded -> verified | rejected
notification: pending -> delivered | failed
```

The worker locks the job and related attempt. Re-delivery after a worker restart returns the
completed record or resumes an incomplete transaction; it never creates a second evidence record.
Redis persistence, late acknowledgement, deterministic task identifiers, and database state are
all verified in the Compose restart journey.

## File and artifact policy

- One submission contains one to three non-empty files.
- Each file is at most 5 MiB; the complete request is at most 15 MiB.
- Allowed formats are PDF, plain text, PNG, and JPEG.
- The API checks the declared content type, safe extension, and leading-byte signature where the
  format has a signature. A mismatch is rejected before persistence.
- Display names are reduced to a safe base name and never used as object keys.
- Object keys are server-generated and scoped by student, attempt, submission, and artifact.
- Bytes are stored in the private, versioned assessment bucket. The local MinIO mock uses
  authenticated client-side AES-GCM because it has no KMS; production retains the `aws:kms`
  server-side encryption default. Database rows store bucket, object key, size, content type, and
  SHA-256 digest; API responses never expose credentials or raw storage keys.
- Artifact reads are streamed by the authenticated API. Only the owning student or the evaluator
  currently assigned to the evidence can read them. Missing and unauthorized artifacts both return
  404 to prevent enumeration. Responses are `private, no-store` and set safe download headers.

## Idempotency and transaction rules

Attempt creation is repeat-safe: while a student has an active attempt for the assessment, another
request returns it. Submission and decision requests require an `Idempotency-Key` of 8-120 safe
ASCII characters. The submission key is unique within an attempt; a replay returns the original
accepted submission and does not upload or dispatch again. The decision is unique per evidence; a
replay of its original key returns the original decision, while a different decision after finality
returns `409`.

The evaluator transaction locks evidence and attempt and atomically writes the decision, attempt
result, submission result, coaching feedback, competency state, mastery evidence when demonstrated,
immutable history/audit/learning events, and notification intent. Notification delivery occurs
after commit and can be retried without duplicating the intent. The email subject and body contain
no assessment title, score, feedback, student name, or file name.

## API contract

Existing read contracts remain backward compatible. OpenAPI advances to `1.2.0` and adds:

- `POST /api/v1/assessments/{assessmentId}/attempts`
- `POST /api/v1/me/assessment-attempts/{attemptId}/submissions`
- `GET /api/v1/assessment-artifacts/{artifactId}`
- `GET /api/v1/evaluation/submissions/{submissionId}`
- `POST /api/v1/evaluation/submissions/{submissionId}/decision`

Attempt and queue reads gain additive submission, artifact, processing, rubric, result, and
notification fields. Mutation responses use the standard v1 envelope. Submission returns `202` for
new work and `200` for a replay. Attempt creation returns `201` for a new attempt and `200` for the
active attempt. A new evaluator decision returns `201`, and its exact replay returns `200`.

All request and response bodies are strictly validated at the transport boundary. Authentication
comes only from the verified OIDC principal; caller-supplied actor, student, evaluator, object key,
bucket, score source, and mastery fields are ignored because they are not part of the schema.

## Acceptance and success evidence

Milestone 6 is complete only when all of the following pass:

1. A real Keycloak student creates/continues an attempt, uploads valid evidence through the web
   proxy, reloads, and sees durable processing state.
2. Invalid type, signature mismatch, oversize, empty, excess-file, missing-key, and cross-student
   submission cases fail without persisted bytes or metadata.
3. Accepted work survives a Celery worker stop/restart and creates exactly one evidence record and
   evaluator assignment; task retry remains idempotent.
4. Only the latest assigned evaluator can list, inspect, download, and decide the evidence.
5. Unauthorized and unassigned artifact reads return 404; direct MinIO anonymous reads fail.
6. A valid rubric decision atomically updates attempt, submission, evidence/mastery, immutable
   audit/history, feedback, and notification intent. Duplicate submission and decision requests do
   not duplicate side effects.
7. The student reloads the result route and sees the persisted result and competency state.
8. Mailpit receives one generic notification with no assessment content.
9. Focused backend tests, TypeScript, ESLint, Ruff, strict mypy, all retained tests, production
   build, contract validation, security scan, Compose validation/smoke, browser journeys, keyboard
   checks, and axe checks pass.
10. A workspace-isolated Codex read-only review has no unresolved P0-P2 finding.

## Closure evidence

- OpenAPI `1.2.0` validates at 20 paths and 21 operations, and migration `0028` is the only leaf
  migration with no generated drift.
- TypeScript, strict mypy across 111 source files, ESLint, Ruff, 425 frontend tests, 300 PostgreSQL
  backend tests, 6 school-mock tests, the production build, the 717-file security scan, contract
  checks, and all 24 Compose smoke checks pass.
- `docker compose up --build -d --wait` produces a healthy web, API, PostgreSQL, Redis, MinIO,
  Celery worker, Keycloak, Mailpit, LocalStack, school mock, and telemetry stack.
- The stopped-worker recovery probe persisted one accepted job and Redis message, then produced
  exactly one evidence record and evaluator assignment after restart. Direct anonymous MinIO access
  failed, and stored local bytes had the authenticated ciphertext header without plaintext content.
- Two real Compose Playwright journeys pass. The assessment journey sends a 1.001 MiB file through
  Nginx, completes student submission, worker processing, evaluator download and decision, one
  generic Mailpit message, persisted student result, keyboard/focus behavior, and axe checks.
- External review was denied by tenant data-disclosure policy. A local in-session Codex read-only
  review inspected the complete diff, its four P2 findings were corrected with regression evidence,
  and no unresolved P0-P2 finding remains.

## Explicitly deferred work

General transactional outbox publication, DLQ/replay tooling, real assessment/proctoring provider
callbacks, generalized notification retries, malware scanning, and production antivirus/CDR belong
to Milestone 7 or deployment hardening. Milestone 6 still fails closed, stores artifacts privately,
persists accepted local work before dispatch, and records actionable failure states.
