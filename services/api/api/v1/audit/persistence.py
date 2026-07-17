from api.models import AuditEvent

from .application import AuditRecord


class DjangoAuditRepository:
    def latest(self, limit: int) -> tuple[AuditRecord, ...]:
        events = AuditEvent.objects.order_by("-occurred_at", "-id")[:limit]
        return tuple(
            AuditRecord(
                id=event.pk,
                actor_id=event.actor_id,
                subject_id=event.subject_id,
                action=event.action,
                timestamp=event.occurred_at.isoformat(),
                source_system=event.source_system,
                correlation_id=event.correlation_id,
                previous_state=event.previous_state,
                new_state=event.new_state,
                reason=event.reason,
            )
            for event in events
        )
