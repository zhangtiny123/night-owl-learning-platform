# ADR-0001: Modular Monolith Recovery Architecture

Status: accepted
Date: 2026-07-16

## Context

Night Owl currently has a Django application with a useful relational domain model but highly
coupled transport, evidence, integration, and test modules. Splitting it into independently deployed
services would multiply operational and consistency risk before the core student/evaluator journey
is trustworthy.

## Decision

Recover the backend as a modular Django monolith plus a separately running Celery worker.

- Modules own identity, learning, competency, assessment, evaluation, operations, audit, and
  integrations.
- Transport code calls narrow application use cases.
- Use cases depend on repository and provider interfaces, not Django views or vendor clients.
- Cross-module state changes remain in one PostgreSQL transaction.
- Asynchronous publication uses a transactional outbox; Celery handles delivery and retries.
- PostgreSQL remains the system of record; Redis is cache/broker, not authoritative state.
- Module boundaries are enforced in tests before physical service extraction is considered.

## Consequences

- Release 1 can preserve useful tables and transactional behavior.
- The worker can scale and restart independently without creating distributed write transactions.
- Giant modules must be decomposed as workflows are rescued.
- A future service extraction requires measured ownership/load needs and a stable event contract; it
  is not a default recovery activity.
