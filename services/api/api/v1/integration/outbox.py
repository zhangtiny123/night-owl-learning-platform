import hashlib
import json
import logging
import re
from collections.abc import Mapping
from datetime import timedelta
from typing import Any, Protocol

import boto3
from botocore.config import Config
from django.conf import settings
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from api.integration_models import IntegrationOutboxEvent, IntegrationOutboxState
from api.models import AuditEvent

logger = logging.getLogger(__name__)
SAFE_ERROR_CODE = re.compile(r"[^a-z0-9_.-]+")


class OutboxRetryNotAllowed(ValueError):
    pass


class OutboxRetryIdempotencyConflict(ValueError):
    pass


class EventPublisher(Protocol):
    def publish(self, envelope: Mapping[str, Any]) -> str: ...

    def dead_letter(self, pointer: Mapping[str, Any]) -> str: ...

    def receive_dead_letters(self, limit: int) -> list[Mapping[str, str]]: ...

    def delete_dead_letter(self, receipt_handle: str) -> None: ...


class SnsSqsEventPublisher:
    def __init__(
        self,
        *,
        topic_arn: str,
        dlq_url: str,
        region: str,
        sns_endpoint_url: str | None,
        sqs_endpoint_url: str | None,
        request_timeout_seconds: float,
        sdk_max_attempts: int,
    ) -> None:
        self._topic_arn = topic_arn
        self._dlq_url = dlq_url
        client_options: dict[str, Any] = {
            "region_name": region,
            "config": Config(
                connect_timeout=request_timeout_seconds,
                read_timeout=request_timeout_seconds,
                retries={"max_attempts": sdk_max_attempts, "mode": "standard"},
            ),
        }
        sns_options = dict(client_options)
        sqs_options = dict(client_options)
        if sns_endpoint_url:
            sns_options["endpoint_url"] = sns_endpoint_url
        if sqs_endpoint_url:
            sqs_options["endpoint_url"] = sqs_endpoint_url
        self._sns = boto3.client("sns", **sns_options)
        self._sqs = boto3.client("sqs", **sqs_options)

    @classmethod
    def from_settings(cls) -> "SnsSqsEventPublisher":
        return cls(
            topic_arn=settings.EVENT_BUS_TOPIC_ARN,
            dlq_url=settings.EVENT_BUS_DLQ_URL,
            region=settings.EVENT_BUS_REGION,
            sns_endpoint_url=settings.EVENT_BUS_SNS_ENDPOINT_URL or None,
            sqs_endpoint_url=settings.EVENT_BUS_SQS_ENDPOINT_URL or None,
            request_timeout_seconds=settings.EVENT_BUS_REQUEST_TIMEOUT_SECONDS,
            sdk_max_attempts=settings.EVENT_BUS_SDK_MAX_ATTEMPTS,
        )

    def publish(self, envelope: Mapping[str, Any]) -> str:
        if not self._topic_arn:
            raise RuntimeError("event_bus_topic_not_configured")
        response = self._sns.publish(
            TopicArn=self._topic_arn,
            Message=_canonical_json(envelope),
        )
        return str(response.get("MessageId") or "")

    def dead_letter(self, pointer: Mapping[str, Any]) -> str:
        if not self._dlq_url:
            raise RuntimeError("event_bus_dlq_not_configured")
        response = self._sqs.send_message(
            QueueUrl=self._dlq_url,
            MessageBody=_canonical_json(pointer),
        )
        return str(response.get("MessageId") or "")

    def receive_dead_letters(self, limit: int) -> list[Mapping[str, str]]:
        if not self._dlq_url:
            raise RuntimeError("event_bus_dlq_not_configured")
        response = self._sqs.receive_message(
            QueueUrl=self._dlq_url,
            MaxNumberOfMessages=min(max(limit, 1), 10),
            WaitTimeSeconds=0,
            VisibilityTimeout=settings.EVENT_BUS_VISIBILITY_TIMEOUT_SECONDS,
        )
        return [
            {
                "body": str(row.get("Body") or ""),
                "receipt_handle": str(row.get("ReceiptHandle") or ""),
            }
            for row in response.get("Messages", [])
        ]

    def delete_dead_letter(self, receipt_handle: str) -> None:
        if not self._dlq_url:
            raise RuntimeError("event_bus_dlq_not_configured")
        self._sqs.delete_message(QueueUrl=self._dlq_url, ReceiptHandle=receipt_handle)


def publish_outbox_batch(
    *,
    publisher: EventPublisher | None = None,
    limit: int | None = None,
    outbox_id: int | None = None,
    force: bool = False,
) -> dict[str, int]:
    active_publisher = publisher or SnsSqsEventPublisher.from_settings()
    batch_limit = limit or settings.EVENT_OUTBOX_BATCH_SIZE
    stats = {"claimed": 0, "published": 0, "failed": 0, "dead_lettered": 0}
    for _ in range(batch_limit):
        row = _claim_next(outbox_id=outbox_id, force=force)
        if row is None:
            break
        stats["claimed"] += 1
        try:
            message_id = active_publisher.publish(_event_envelope(row))
        except Exception as exc:
            outcome = _record_failure(row, active_publisher, _safe_error_code(exc))
            stats[outcome] += 1
        else:
            _record_published(row, message_id)
            stats["published"] += 1
        if outbox_id is not None:
            break
    return stats


def replay_dead_letters(
    *,
    actor_id: str,
    publisher: EventPublisher | None = None,
    limit: int = 10,
    reason: str = "Operator replayed a dead-lettered integration event.",
) -> dict[str, Any]:
    active_publisher = publisher or SnsSqsEventPublisher.from_settings()
    stats: dict[str, Any] = {
        "received": 0,
        "requeued": 0,
        "discarded": 0,
        "invalid": 0,
        "audit_ids": [],
    }
    for message in active_publisher.receive_dead_letters(limit):
        stats["received"] += 1
        receipt_handle = message.get("receipt_handle", "")
        pointer = _parse_dead_letter(message.get("body", ""))
        if pointer is None or not receipt_handle:
            stats["invalid"] += 1
            continue
        with transaction.atomic():
            row = (
                IntegrationOutboxEvent.objects.select_for_update()
                .select_related("event")
                .filter(pk=pointer["outbox_id"], event__event_id=pointer["event_id"])
                .first()
            )
            if row is None:
                stats["invalid"] += 1
                continue
            if row.state == IntegrationOutboxState.DEAD_LETTERED:
                previous_state = row.state
                row.state = IntegrationOutboxState.PENDING
                row.attempt_count = 0
                row.replay_count += 1
                row.next_attempt_at = timezone.now()
                row.locked_at = None
                row.dead_lettered_at = None
                row.last_error_code = ""
                row.save(
                    update_fields=[
                        "state",
                        "attempt_count",
                        "replay_count",
                        "next_attempt_at",
                        "locked_at",
                        "dead_lettered_at",
                        "last_error_code",
                        "updated_at",
                    ]
                )
                audit = AuditEvent.record_admin_action(
                    actor_id=actor_id,
                    subject_id=f"integration-outbox:{row.pk}",
                    source_system="night-owl-operator",
                    correlation_id=f"outbox-replay-{row.pk}-{row.replay_count}",
                    previous_state={"state": previous_state},
                    new_state={"state": row.state, "replay_count": row.replay_count},
                    reason=reason,
                )
                stats["audit_ids"].append(audit.pk)
                stats["requeued"] += 1
            else:
                stats["discarded"] += 1
        active_publisher.delete_dead_letter(receipt_handle)
    return stats


def retry_failed_outbox(
    *,
    actor_id: str,
    outbox_id: int,
    idempotency_key: str,
    reason: str,
    publisher: EventPublisher | None = None,
) -> tuple[IntegrationOutboxEvent, AuditEvent, bool]:
    correlation_id = _retry_correlation(actor_id, outbox_id, idempotency_key)
    with transaction.atomic():
        row = (
            IntegrationOutboxEvent.objects.select_for_update()
            .select_related("event")
            .filter(pk=outbox_id)
            .first()
        )
        if row is None:
            raise LookupError("Integration outbox event was not found.")
        existing_audit = AuditEvent.objects.filter(
            action="admin.action_recorded",
            subject_id=f"integration-outbox:{row.pk}",
            correlation_id=correlation_id,
        ).first()
        if existing_audit is not None:
            if existing_audit.reason != reason:
                raise OutboxRetryIdempotencyConflict(
                    "Idempotency-Key is already bound to another retry request."
                )
            replayed = True
            audit = existing_audit
        else:
            if row.state != IntegrationOutboxState.FAILED:
                raise OutboxRetryNotAllowed(
                    "Only a failed integration outbox event can be retried."
                )
            replayed = False
            audit = AuditEvent.record_admin_action(
                actor_id=actor_id,
                subject_id=f"integration-outbox:{row.pk}",
                source_system="night-owl-operations",
                correlation_id=correlation_id,
                previous_state={"state": row.state, "attempt_count": row.attempt_count},
                new_state={"retry_requested": True},
                reason=reason,
            )
    row.refresh_from_db()
    if row.state == IntegrationOutboxState.FAILED:
        publish_outbox_batch(
            publisher=publisher or SnsSqsEventPublisher.from_settings(),
            outbox_id=row.pk,
            force=True,
        )
        row.refresh_from_db()
    return row, audit, replayed


@transaction.atomic
def _claim_next(*, outbox_id: int | None, force: bool) -> IntegrationOutboxEvent | None:
    now = timezone.now()
    lease_expired_before = now - timedelta(seconds=settings.EVENT_OUTBOX_LEASE_SECONDS)
    eligible = Q(
        state__in=[IntegrationOutboxState.PENDING, IntegrationOutboxState.FAILED],
        next_attempt_at__lte=now,
    ) | Q(
        state=IntegrationOutboxState.PUBLISHING,
        locked_at__lt=lease_expired_before,
    )
    if force:
        eligible = Q(state__in=[IntegrationOutboxState.PENDING, IntegrationOutboxState.FAILED]) | Q(
            state=IntegrationOutboxState.PUBLISHING,
            locked_at__lt=lease_expired_before,
        )
    query = IntegrationOutboxEvent.objects.select_for_update(skip_locked=True).select_related(
        "event"
    )
    if outbox_id is not None:
        query = query.filter(pk=outbox_id)
    row = query.filter(eligible).order_by("next_attempt_at", "id").first()
    if row is None:
        return None
    row.state = IntegrationOutboxState.PUBLISHING
    row.attempt_count += 1
    row.locked_at = now
    row.save(update_fields=["state", "attempt_count", "locked_at", "updated_at"])
    return row


def _event_envelope(row: IntegrationOutboxEvent) -> Mapping[str, Any]:
    event = row.event
    return {
        "event_id": str(event.event_id),
        "event_type": event.event_type,
        "occurred_at": event.occurred_at.isoformat(),
        "source_service": event.source_service,
        "correlation_id": event.correlation_id,
        "schema_version": event.schema_version,
        "payload": event.payload,
    }


def _record_published(row: IntegrationOutboxEvent, message_id: str) -> None:
    IntegrationOutboxEvent.objects.filter(
        pk=row.pk,
        state=IntegrationOutboxState.PUBLISHING,
        locked_at=row.locked_at,
    ).update(
        state=IntegrationOutboxState.PUBLISHED,
        locked_at=None,
        published_at=timezone.now(),
        provider_message_id=message_id[:160],
        last_error_code="",
        updated_at=timezone.now(),
    )


def _record_failure(
    row: IntegrationOutboxEvent,
    publisher: EventPublisher,
    error_code: str,
) -> str:
    if row.attempt_count >= settings.EVENT_OUTBOX_MAX_PUBLISH_ATTEMPTS:
        try:
            provider_message_id = publisher.dead_letter(
                {
                    "outbox_id": row.pk,
                    "event_id": str(row.event.event_id),
                    "error_code": error_code,
                    "attempts": row.attempt_count,
                }
            )
        except Exception as dlq_exc:
            logger.error(
                "event_outbox_dead_letter_failed",
                extra={"outbox_id": row.pk, "error_code": _safe_error_code(dlq_exc)},
            )
        else:
            IntegrationOutboxEvent.objects.filter(
                pk=row.pk,
                state=IntegrationOutboxState.PUBLISHING,
                locked_at=row.locked_at,
            ).update(
                state=IntegrationOutboxState.DEAD_LETTERED,
                locked_at=None,
                dead_lettered_at=timezone.now(),
                provider_message_id=provider_message_id[:160],
                last_error_code=error_code,
                updated_at=timezone.now(),
            )
            return "dead_lettered"

    backoff = settings.EVENT_OUTBOX_RETRY_BACKOFF_SECONDS
    delay = backoff[min(max(row.attempt_count - 1, 0), len(backoff) - 1)]
    IntegrationOutboxEvent.objects.filter(
        pk=row.pk,
        state=IntegrationOutboxState.PUBLISHING,
        locked_at=row.locked_at,
    ).update(
        state=IntegrationOutboxState.FAILED,
        locked_at=None,
        next_attempt_at=timezone.now() + timedelta(seconds=delay),
        last_error_code=error_code,
        updated_at=timezone.now(),
    )
    return "failed"


def _parse_dead_letter(body: str) -> dict[str, Any] | None:
    try:
        payload = json.loads(body)
    except (TypeError, ValueError, RecursionError):
        return None
    if not isinstance(payload, dict) or set(payload) != {
        "outbox_id",
        "event_id",
        "error_code",
        "attempts",
    }:
        return None
    if not isinstance(payload["outbox_id"], int) or not isinstance(payload["event_id"], str):
        return None
    if not isinstance(payload["error_code"], str) or not isinstance(payload["attempts"], int):
        return None
    return payload


def _retry_correlation(actor_id: str, outbox_id: int, idempotency_key: str) -> str:
    digest = hashlib.sha256(f"{actor_id}:{idempotency_key}".encode()).hexdigest()[:40]
    return f"admin-outbox-retry:{outbox_id}:{digest}"


def _safe_error_code(exc: Exception) -> str:
    response = getattr(exc, "response", None)
    code = ""
    if isinstance(response, dict):
        error = response.get("Error")
        if isinstance(error, dict):
            code = str(error.get("Code") or "")
    candidate = code or exc.__class__.__name__
    return SAFE_ERROR_CODE.sub("_", candidate.casefold()).strip("_")[:80] or "publish_failed"


def _canonical_json(payload: Mapping[str, Any]) -> str:
    return json.dumps(payload, separators=(",", ":"), sort_keys=True)
