# Night Owl Learning Platform

Cloud-native, accessibility-first scaffold for a WGU-style competency-based learning platform.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Radix-oriented component patterns
- Backend: Python, Django, Django REST Framework
- Data: PostgreSQL-ready Django models, event schema foundations, OpenAPI contract
- Platform: Docker, Kubernetes manifests, Terraform skeleton, GitHub Actions validation

## Project Layout

```text
apps/web/          React student, faculty, evaluator, and admin shell
services/api/      Django API skeleton and domain models
packages/schemas/  OpenAPI and canonical event schemas
infra/             Docker Compose, Kubernetes, and Terraform placeholders
```

## Run Locally

```bash
pnpm install
pnpm dev
```

In another terminal:

```bash
cd services/api
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8000
```

## Verification

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:a11y
pnpm test:e2e
pnpm build

cd services/api
python manage.py check
python manage.py test
ruff check .
mypy .
pytest
```

BuildLoop metadata in `.buildloop/workspace.json` marks all frontend validation targets as required for feature completion. Do not mark feature work complete when any required target is skipped.

The scaffold avoids hard-coded secrets and keeps vendor integrations behind adapters so Open edX, assessment, proctoring, SIS, CRM, and notification providers can be replaced without rewriting core domain logic.
