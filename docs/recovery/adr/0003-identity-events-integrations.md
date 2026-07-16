# ADR-0003: Identity, Events, and School Integration Boundaries

Status: accepted
Date: 2026-07-16

## Context

The preview trusts caller-provided role/actor headers and describes integrations largely through
static catalogues. Release 1 must work locally without school systems while remaining replaceable by
real school identity, SIS, LMS, assessment/proctoring, CRM, and notification providers.

## Decision

- Browser identity uses OIDC Authorization Code with PKCE.
- The API validates issuer, audience, signature, expiry, and subject against provider JWKS.
- Authorization derives from verified claims plus server-side assignments; actor/role headers have
  no authority.
- School systems are accessed only through provider-neutral, role-specific interfaces.
- The deterministic local school mock implements the same HTTP contracts as real adapters.
- Adapters use explicit timeouts, bounded retries, idempotency keys, correlation IDs, and redacted
  structured logging.
- Domain changes and event intent commit together in PostgreSQL through an outbox.
- SNS/SQS is a delivery mechanism, not the source of truth; consumers are idempotent and failed
  messages go to a DLQ with controlled replay.
- Provider callbacks require signed service authentication and replay protection.

## Consequences

- Identity replacement can occur without rewriting learning workflows.
- Frontend code never switches behavior based on unverified headers.
- Mock and real provider implementations share contract tests.
- Eventual delivery is explicit, observable, and recoverable; synchronous domain integrity remains
  transactional.
