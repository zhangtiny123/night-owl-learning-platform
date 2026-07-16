# Milestone 2 identity and authorization contract

Status: accepted implementation contract

## Scope

Milestone 2 establishes the API trust boundary. It does not implement the browser sign-in flow;
Authorization Code with PKCE and the new frontend shell remain Milestone 4 work.

## User stories

### M2-STU-01 — Student-owned data

As a student, I can call the API with a valid Night Owl access token and can read or change only
records associated with my verified actor identifier.

Acceptance evidence:

- the API validates signature, issuer, audience, lifetime, and required claims against the
  configured Keycloak JWKS;
- the API derives the `student` role and actor identifier from verified claims;
- changing `X-Night-Owl-Role` or `X-Night-Owl-Actor-Id` cannot change authorization;
- anonymous, expired-token, and cross-student requests are rejected.

### M2-STAFF-01 — Narrow staff permissions

As an evaluator, mentor, support specialist, or administrator, I can access only the API workflows
granted to my verified role and assignment scope.

Acceptance evidence:

- application permissions are server-owned mappings from verified roles;
- assignment checks use the verified actor identifier;
- shared curriculum-catalog mutations are administrator-only until Milestone 3 introduces their
  owning application use cases;
- tokens with no supported application role, or with ambiguous application roles, are rejected;
- administrator academic-outcome overrides require the verified
  `academic_outcome_override` entitlement.

### M2-SVC-01 — Signed callbacks

As an approved school-system integration, I can call an internal callback using a signed request
without impersonating a human user.

Acceptance evidence:

- the signature covers method, path, API audience, timestamp, nonce, and body digest;
- unknown services, wrong audiences, invalid signatures, stale timestamps, and replayed nonces are
  rejected;
- service credentials grant only the server-owned `integration` permission set.

### M2-OPS-01 — Fail-closed configuration

As an operator, I can rotate identity and service credentials through environment configuration,
and a missing production identity configuration cannot silently enable a compatibility path.

Acceptance evidence:

- no runtime authentication class trusts the former caller-provided role or actor headers;
- OIDC issuer, audience, and JWKS configuration are supplied through the environment;
- service signing keys are supplied through the environment and are absent from source code;
- invalid or incomplete credentials fail authentication without falling back to session or basic
  authentication.

## Access-token claim contract

The API accepts only bearer access tokens with this verified contract:

| Claim | Requirement | Use |
| --- | --- | --- |
| `iss` | Exact configured issuer | Identity-provider boundary |
| `aud` | Contains configured API audience | Prevents tokens for other clients being reused |
| `sub` | Non-empty string | Stable identity-provider subject |
| `exp` | Future timestamp | Token lifetime |
| `iat` | Timestamp | Token issuance validation |
| `night_owl_actor_id` | Non-empty string | Application ownership and assignment scope |
| `realm_access.roles` | Exactly one supported human role | Server-owned RBAC selection |
| `night_owl_permissions` | Optional string array | Narrow entitlements; never replaces RBAC |

Supported human roles are `student`, `mentor`, `instructor`, `author`, `evaluator`, `support`, and
`admin`. The latter two content roles remain supported for backward-compatible staff workflows;
Milestone 2 demo and negative-authorization evidence focuses on student, evaluator, mentor, support,
and administrator access. The `integration` role cannot be obtained through a human bearer token.

## Signed-service request contract

Approved internal services send:

- `X-Night-Owl-Service-Id`
- `X-Night-Owl-Service-Audience`
- `X-Night-Owl-Service-Timestamp` as Unix seconds
- `X-Night-Owl-Service-Nonce`
- `X-Night-Owl-Service-Signature` as `sha256=<hex digest>`

The HMAC-SHA256 canonical value is the newline-separated sequence:

1. uppercase HTTP method;
2. request path, including query string when present;
3. service audience;
4. timestamp;
5. nonce;
6. lowercase SHA-256 body digest.

The server permits a bounded clock skew and records the service/nonce pair in the configured cache
for the same interval. Service keys are configured as a JSON object keyed by service identifier.

## Explicit non-goals

- browser redirects, token storage, refresh, logout, and PKCE;
- redesigning API routes or decomposing the generated backend monolith;
- replacing the legacy frontend preview;
- implementing school-system business workflows beyond authenticating their callbacks.
