from datetime import datetime
from typing import Any, cast

from django.db import IntegrityError, transaction
from django.utils.dateparse import parse_datetime

from api.integration_models import IntegrationOutboxEvent
from api.models import CanonicalEventIdempotencyKey, LearningEvent

from .application import CanonicalEvent, DuplicateCanonicalEvent

CONTRACT_MARKER = "canonical-event-v1"
LEGACY_ACTIVITY_DOMAIN = "completion_activity"


class DjangoCanonicalEventRepository:
    def append(self, event: CanonicalEvent) -> CanonicalEvent:
        occurred_at = parse_datetime(event.timestamp)
        if occurred_at is None:
            raise ValueError("Canonical event timestamp is invalid.")
        try:
            with transaction.atomic():
                if CanonicalEventIdempotencyKey.objects.filter(
                    correlation_id=event.correlation_id
                ).exists():
                    raise DuplicateCanonicalEvent("Event correlation ID was already accepted.")
                stored_event = LearningEvent.objects.create(
                    event_id=event.event_id,
                    event_type=event.event_type,
                    actor_id=event.actor_id,
                    subject_id=event.subject_id,
                    occurred_at=occurred_at,
                    source_service=event.source_service,
                    correlation_id=event.correlation_id,
                    schema_version=event.schema_version,
                    payload=cast(
                        Any,
                        {
                            "contract": CONTRACT_MARKER,
                            "event_domain": event.event_domain,
                            "previous_state": event.previous_state,
                            "new_state": event.new_state,
                            "reason": event.reason,
                            "payload": event.payload,
                        },
                    ),
                )
                CanonicalEventIdempotencyKey.objects.create(
                    correlation_id=event.correlation_id,
                    event=stored_event,
                )
                IntegrationOutboxEvent.objects.create(event=stored_event)
        except IntegrityError as exc:
            if LearningEvent.objects.filter(event_id=event.event_id).exists():
                raise DuplicateCanonicalEvent("Event ID was already accepted.") from exc
            if CanonicalEventIdempotencyKey.objects.filter(
                correlation_id=event.correlation_id
            ).exists():
                raise DuplicateCanonicalEvent(
                    "Event correlation ID was already accepted."
                ) from exc
            raise
        return event

    def latest(self, limit: int) -> tuple[CanonicalEvent, ...]:
        reservations = (
            CanonicalEventIdempotencyKey.objects.select_related("event")
            .order_by("-created_at", "-id")[:limit]
        )
        return tuple(self._to_contract(reservation.event) for reservation in reservations)

    @staticmethod
    def _to_contract(row: LearningEvent) -> CanonicalEvent:
        payload = row.payload
        occurred_at: datetime = row.occurred_at
        is_legacy_activity = (
            payload.get("contract") != CONTRACT_MARKER
            and payload.get("event_domain") == LEGACY_ACTIVITY_DOMAIN
        )
        return CanonicalEvent(
            event_id=str(row.event_id),
            event_type=row.event_type,
            event_domain=(
                "learning_activity" if is_legacy_activity else str(payload["event_domain"])
            ),
            actor_id=row.actor_id,
            subject_id=row.subject_id,
            timestamp=occurred_at.isoformat(),
            source_service=row.source_service,
            correlation_id=row.correlation_id,
            schema_version="1.0.0" if is_legacy_activity else row.schema_version,
            previous_state=(
                {} if is_legacy_activity else dict(payload.get("previous_state") or {})
            ),
            new_state={} if is_legacy_activity else dict(payload.get("new_state") or {}),
            reason=None if is_legacy_activity else payload.get("reason"),
            payload={} if is_legacy_activity else dict(payload.get("payload") or {}),
        )
