# Night Owl Learning Platform

Night Owl is a recovered competency-based learning platform with persisted student, evaluator,
mentor, and administrator workflows. The complete local system runs with Docker Compose and uses
deterministic school-system mocks and demo identities.

## Run the complete system

Start the application and all dependencies in the foreground:

```bash
docker compose up
```

For a rebuild and a bounded health wait:

```bash
docker compose up --build -d --wait
```

Compose starts the React web application, Django API, PostgreSQL, Redis, Celery worker and
scheduler, Keycloak, MinIO-compatible object storage, LocalStack SNS/SQS, Mailpit, the school SIS/LMS
mock, and the OpenTelemetry collector. Migrations and deterministic seed data are applied
automatically.

Local endpoints:

- Web and reverse proxy: <http://localhost:8080>
- API readiness: <http://localhost:8000/api/health/ready/>
- Keycloak: <http://localhost:8082>
- School-system mock: <http://localhost:8090/health/ready>
- Mailpit: <http://localhost:8025>
- MinIO console: <http://localhost:9001>

Demo identities:

| Role | Username | Owned workflow |
| --- | --- | --- |
| Student | `student.avery` | Dashboard, courses, progress, assessments, support history |
| Evaluator | `evaluator.priya` | Submission queue and rubric evaluation |
| Mentor | `mentor.morgan` | Assigned roster, student context, mentor interactions |
| Administrator | `admin.alex` | Platform operations, event recovery, audit search |

The local-only password is `NightOwl123!`. These credentials and all Compose defaults are test
data and must never be reused in a shared or production environment.

Verify the running stack:

```bash
python3 scripts/compose_smoke.py
python3 scripts/milestone7_event_smoke.py
```

Stop it with `docker compose down`. Use `docker compose down -v` only when intentionally deleting
all local database, identity, queue, email, cache, and object-storage data.

## Architecture

Night Owl is a modular monolith with one route-owned frontend and one persisted API boundary:

```text
Browser
  └─ React/Vite route owners
       ├─ OIDC/PKCE identity (Keycloak locally)
       └─ typed /api/v1 client
            └─ Django REST Framework
                 ├─ PostgreSQL domain, audit, event, and outbox records
                 ├─ Redis cache and Celery broker
                 ├─ MinIO/S3 assessment artifacts
                 ├─ LocalStack SNS/SQS and dead-letter queue
                 └─ school SIS/LMS adapter → deterministic local mock
```

The frontend entry point reaches every production module through `app`, `features`, `api`, `auth`,
`components`, and `lib` boundaries. There is no generated `App.tsx`, frontend platform-state
singleton, legacy preview, or test-only runtime mode. Removed `/legacy/*` addresses resolve to the
standard not-found state.

The additive v1 API contract is
[`packages/schemas/openapi/v1/night-owl-api.yaml`](packages/schemas/openapi/v1/night-owl-api.yaml).
Infrastructure behavior is proved through executable health, storage, event, telemetry, security,
contract, and Compose checks; the API does not expose endpoints whose only purpose is to claim that
a requirement is implemented.

Architecture decisions and milestone evidence live in:

- [`docs/recovery/night-owl-recovery-plan.md`](docs/recovery/night-owl-recovery-plan.md)
- [`docs/recovery/adr/0001-modular-monolith.md`](docs/recovery/adr/0001-modular-monolith.md)
- [`docs/recovery/adr/0002-frontend-strangler.md`](docs/recovery/adr/0002-frontend-strangler.md)
- [`docs/recovery/adr/0003-identity-events-integrations.md`](docs/recovery/adr/0003-identity-events-integrations.md)
- [`docs/recovery/milestone-10-legacy-removal.md`](docs/recovery/milestone-10-legacy-removal.md)

## Technology stack

- Frontend: React 18, TypeScript, Vite, TanStack Query, Tailwind CSS, Zod, Radix Progress
- Backend: Python 3.12, Django, Django REST Framework, Gunicorn
- Persistence and async: PostgreSQL, Redis, Celery, transactional outbox
- Identity and integrations: OIDC/PKCE, Keycloak, S3-compatible storage, SNS/SQS-compatible events
- Operations: Docker Compose, OpenTelemetry, Terraform/Kubernetes configuration, GitHub Actions
- Testing: Vitest, Testing Library, Playwright, axe, Django tests, pytest, Ruff, mypy

## Repository layout

```text
apps/web/                  Route-owned React application and browser tests
services/api/              Django API, migrations, workers, and backend tests
services/school-mock/      Deterministic SIS/LMS-compatible mock
packages/schemas/          v1 OpenAPI and canonical event schemas
infra/                     Compose, container, Kubernetes, and Terraform assets
scripts/                   Quality, contract, smoke, recovery, and operational gates
docs/recovery/             Recovery plan, ADRs, and milestone acceptance evidence
```

## Quality gates

Install the pinned workspace dependencies, then run the required gates in order:

```bash
pnpm install --frozen-lockfile
pnpm architecture:check
pnpm typecheck
pnpm lint
pnpm test
pnpm test:a11y
pnpm test:e2e
pnpm build
pnpm bundle:check
pnpm contract:check
pnpm compose:check
```

The architecture gate rejects unreachable production modules, removed paths, forbidden dependency
direction, cross-feature coupling, runtime files over 500 physical lines, unused frontend
production dependencies, and tracked generated output. The post-build bundle gate caps a raw
JavaScript chunk at 225 KiB and aggregate raw JavaScript at 650 KiB.

Additional release and operational checks:

```bash
pnpm security:scan
pnpm dependency:scan
pnpm hardening:check
pnpm migration:legacy
pnpm compose:smoke
pnpm backup
pnpm restore:verify
pnpm restart:verify
pnpm performance:check
```

Run the final fail-fast release decision from a dependency-installed checkout with:

```bash
pnpm release:gate
```

The command runs the complete static gate, then rebuilds and accepts a fixed disposable Compose
project from fresh volumes. It temporarily stops a running normal Night Owl stack to free the
documented ports, preserves its volumes, removes only the disposable release volumes, and restores
the normal stack before returning. Do not approve a release from either partial `--phase` alone.
The full contract and exclusions are recorded in
[`docs/recovery/milestone-11-release-gate.md`](docs/recovery/milestone-11-release-gate.md).

`.buildloop/workspace.json` marks typecheck, lint, unit, accessibility, browser, build,
architecture, bundle, and final platform release validation as required for feature completion. A
failed required gate is a release blocker unless an explicit human override is recorded.

## Configuration and operations

Local Compose uses an explicit development profile. Non-local configuration fails closed on
development secrets, insecure transport, missing encryption/signing keys, wildcard hosts, or
insecure OIDC/object endpoints. Environment guidance, secret rotation, backup/restore, graceful
restart, correlation, retention, and incident procedures are documented under
[`docs/operations`](docs/operations).

Production provisioning and real school-system credentials are deployment activities. The local
school mock preserves the same adapter boundary so those providers can be replaced without
rewriting learning-domain code.
