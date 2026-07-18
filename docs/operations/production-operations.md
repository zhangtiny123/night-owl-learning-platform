# Night Owl Production Operations

This runbook is the deployment and recovery contract for the Release 1 internal pilot. Local
Compose is deterministic test infrastructure; it is not a production configuration template.
Production changes require an owner, a change record, a current verified backup, and an explicit
rollback decision.

## Environment contract

Use a secret manager or workload identity to supply secret values. Never put them in an image,
source-controlled environment file, log, backup manifest, or support ticket.

| Control | Local Compose | Staging | Production |
| --- | --- | --- | --- |
| `NIGHT_OWL_ENVIRONMENT` | `local` | `staging` | `production` |
| `DJANGO_DEBUG` | `true` | `false` | `false` |
| `NIGHT_OWL_ENFORCE_HTTPS` | `false` | `true` | `true` |
| `DJANGO_ALLOWED_HOSTS` | local service names | explicit staging hosts | explicit production hosts |
| PostgreSQL | local password, TLS disabled | managed credential, TLS required | managed credential, TLS required |
| Redis/Celery | local Redis | private managed endpoint | private managed endpoint with failover |
| OIDC issuer/JWKS | local Keycloak | school staging HTTPS | school production HTTPS |
| Object storage | local MinIO/client AES-GCM | private versioned bucket | private versioned KMS bucket |
| School systems | deterministic mock | school sandbox or mock | approved school HTTPS endpoints |
| Telemetry | local collector debug exporter | encrypted collector/exporter | encrypted collector/exporter |

The API image runs `python manage.py check --deploy --fail-level ERROR` before every API, worker,
scheduler, migration, or bootstrap process outside `local`. Startup is blocked when debug mode is
enabled, a development/short Django or data-encryption key is used, HTTPS enforcement is disabled,
hosts are empty or wildcarded, OIDC/object endpoints are not HTTPS, or service signing keys are
missing or too short.

Required secret classes are `DJANGO_SECRET_KEY`, `NIGHT_OWL_DATA_AT_REST_ENCRYPTION_KEY`,
`POSTGRES_PASSWORD`, object-storage workload credentials, service HMAC keys in
`NIGHT_OWL_SERVICE_SIGNING_KEYS`, and identity-provider administrative credentials when Night Owl
owns that deployment. Prefer short-lived workload credentials for cloud resources. Configure
`ARTIFACT_OBJECT_STORAGE_ENCRYPTION_ALGORITHM=aws:kms` and an approved
`ARTIFACT_OBJECT_STORAGE_KMS_KEY_REF` in production.

Before release, run:

```sh
docker compose run --rm \
  -e NIGHT_OWL_ENVIRONMENT=production \
  -e DJANGO_DEBUG=false \
  api python manage.py check --deploy --fail-level ERROR
npm run hardening:check
```

Supply real values through the deployment secret mechanism, not on a shared shell command line.
Rollback is to the last known-good environment revision and image digest. A failed deployment check
must not be overridden by changing the failure level.

## Health, logs, and traces

- `/api/health/live/` proves only that the API process can answer. It performs no dependency I/O.
  Restart a repeatedly failing process, but do not use this route to admit traffic.
- `/api/health/ready/` checks PostgreSQL, Redis, identity, object storage, event bus, and email.
  Critical failure returns `503`; school systems are optional and remain visible as degraded.
- Readiness exposes only stable dependency names, state, criticality, and safe status metadata. It
  does not expose URLs, credentials, payloads, or raw exceptions.

For an incident, send or copy a safe correlation identifier:

```sh
curl -fsS -H 'X-Correlation-ID: incident-CHANGE-1234' \
  http://127.0.0.1:8080/api/health/ready/
docker compose logs --since 15m api worker scheduler otel-collector
```

Search structured logs for `correlation_id=incident-CHANGE-1234` or the returned `trace_id`, then
follow the trace through the collector/exporter. The safe `http.request_completed` event contains
method, route template, status, duration, correlation, trace, and span identifiers. Do not add raw
URLs, query strings, headers, bodies, learner attributes, email addresses, phone numbers, artifacts,
or audit state to incident logs. Increase collector or application verbosity only through a
time-bounded, reviewed configuration change and restore it afterward.

## Backup and isolated restore verification

The supported backup unit is a PostgreSQL custom-format dump plus a mirror of the artifact bucket's
current objects and a checksummed manifest. It contains protected data even though the manifest contains only
counts, migration state, keys, sizes, and hashes. Store it encrypted, deny public access, restrict
readers, copy it off-host, and apply the institution's retention and legal-hold rules.

Create a backup in an empty restricted directory:

```sh
npm run backup -- --output /restricted/night-owl/backup-YYYYMMDDTHHMMSSZ
```

Verify it immediately and on the scheduled restore-test cadence:

```sh
npm run restore:verify -- \
  --backup /restricted/night-owl/backup-YYYYMMDDTHHMMSSZ
```

Verification validates every checksum, restores PostgreSQL into a uniquely named temporary
database, restores artifacts into a uniquely named temporary bucket, compares row counts, current
API migration, object keys, and sizes, and removes both temporary targets. It never overwrites live
state. A backup is not successful until this command passes and the resulting evidence is attached
to the change record without copying PII.

For a real recovery, restore into new database and bucket resources, validate them with the same
checks, run the application smoke suite against those resources, and atomically switch deployment
references. Keep the prior resources read-only until the recovery owner accepts the result. Roll
back by switching the references to those prior resources; never restore destructively over the
only known-good copy. The pilot target is a 24-hour RPO and four-hour RTO; deployment owners must
configure a tighter policy if the school's classification requires it.

Production Terraform retains database backups for 35 days by default, encrypts storage, copies
tags to snapshots, enables bucket versioning, retains current artifacts for 2,555 days, and removes
noncurrent versions after 90 days while keeping the two newest. Change retention variables only
after privacy, records-management, and legal review.

## Graceful restart and rollback

Normal termination must reach Gunicorn and the Celery worker directly; the scheduler's minimal
wrapper forwards it to Celery Beat and records completion. Compose uses an init process and explicit
stop grace periods; Gunicorn drains requests for 30 seconds, the worker receives up to 90 seconds,
and the scheduler receives up to 45 seconds.

Demonstrate restart safety on the release candidate:

```sh
npm run restart:verify
```

The check records bounded database/object counts, sends normal termination to API, worker, and
scheduler, waits for health, proves persistence is unchanged, and requires graceful-shutdown log
evidence. If draining exceeds the grace period, cancel the rollout, inspect long-running requests or
tasks by correlation/trace identifier, and return to the previous image digest. Do not reduce grace
periods to make a failed rollout appear healthy.

## Secret rotation

Every rotation starts with a verified backup and ends by proving readiness, authentication, one
role journey, async event delivery, and absence of the old credential. Never print a secret while
testing it.

| Secret | Safe sequence | Rollback |
| --- | --- | --- |
| Django signing key | Schedule session invalidation, deploy the new value, restart workloads, authenticate again. | Redeploy the prior secret while it remains authorized. |
| OIDC signing key | Add the new IdP key, keep the old public key through maximum token lifetime, switch issuance, verify JWKS/token validation, then retire old key. | Resume issuance with the still-published old key. |
| Service HMAC key | Add a new versioned service identity/key, deploy consumers, switch callers, verify callbacks, then remove the old identity/key after replay window. | Switch callers back while the old identity remains configured. |
| PostgreSQL credential | Create a new least-privilege credential, deploy it, verify migrations/readiness, then revoke the old credential. | Redeploy the old credential before revocation. |
| Object-storage credential | Create a new scoped workload credential, deploy it, verify upload/download and readiness, then revoke the old credential. | Restore the old credential before revocation. |
| KMS key | Enable a new KMS key/version, grant the workload, switch new writes, verify reads of old/new objects, retain the old decrypt grant for retained data. | Switch the write key reference back; keep both decrypt grants. |
| Data-at-rest application key | Do not hot-rotate. The current database/client-artifact envelope has one active key identifier. Keep the key in the approved secret manager and use backup/restore for rollback. | Restore the old key and the pre-change backup. |

The last row is an explicit release constraint: rotating
`NIGHT_OWL_DATA_AT_REST_ENCRYPTION_KEY` requires an offline, separately reviewed re-encryption job
covering every encrypted database field and locally encrypted artifact before the old key is
removed. Until a versioned multi-key envelope and tested re-encryption command are delivered, key
compromise requires an incident-led maintenance recovery and this pilot must not claim zero-downtime
application-key rotation.

## Release gates and incident rollback

Run these after the final image build and before promoting an image digest:

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run contract:check
npm run security:scan
npm run dependency:scan
npm run container:scan
npm run migration:legacy
npm run performance:check
npm run compose:smoke
```

The container gate covers application-owned API, web, school-mock, and collector images and blocks
on any critical finding. Dependency scanning blocks on critical JavaScript advisories and any known
Python vulnerability. Source scanning blocks committed credential/secret patterns. A critical
finding, migration mismatch, restore mismatch, restart failure, readiness failure, performance
budget breach, or unresolved P0-P2 review finding stops promotion.

For rollback, preserve evidence, stop the rollout, select the last known-good image and environment
revision, and redeploy normally. If schema or persisted data changed, use the new-resource recovery
procedure rather than reversing forward-only migrations in place. Record the failure, correlation
or trace identifiers, selected rollback point, data decision, and follow-up owner without recording
secrets or learner PII.
