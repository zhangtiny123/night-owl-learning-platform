from django.db.models import Q

from api.models import AuditEvent

from .application import AuditFilters, AuditRecord


class DjangoAuditRepository:
    def latest(self, limit: int, filters: AuditFilters) -> tuple[AuditRecord, ...]:
        events = AuditEvent.objects.all()
        if filters.query:
            events = events.filter(
                Q(actor_id__icontains=filters.query)
                | Q(subject_id__icontains=filters.query)
                | Q(action__icontains=filters.query)
                | Q(source_system__icontains=filters.query)
                | Q(correlation_id__icontains=filters.query)
            )
        if filters.action:
            events = events.filter(action=filters.action)
        if filters.source_system:
            events = events.filter(source_system=filters.source_system)
        events = events.order_by("-occurred_at", "-id")[:limit]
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
