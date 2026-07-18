from django.db.models import Count

from api.integration_models import IntegrationOutboxEvent, IntegrationOutboxState

from .application import EventDeliveryHealth, OperationalOutboxItem


class DjangoEventDeliveryRepository:
    def health(self) -> EventDeliveryHealth:
        counts = {state: 0 for state in IntegrationOutboxState.values}
        counts.update(
            {
                row["state"]: row["count"]
                for row in IntegrationOutboxEvent.objects.values("state").annotate(
                    count=Count("id")
                )
            }
        )
        actionable_rows = (
            IntegrationOutboxEvent.objects.select_related("event")
            .filter(
                state__in=(
                    IntegrationOutboxState.FAILED,
                    IntegrationOutboxState.DEAD_LETTERED,
                )
            )
            .order_by("next_attempt_at", "id")[:20]
        )
        return EventDeliveryHealth(
            status=(
                "degraded"
                if counts[IntegrationOutboxState.FAILED]
                or counts[IntegrationOutboxState.DEAD_LETTERED]
                else "healthy"
            ),
            counts=counts,
            actionable=tuple(self._item(row) for row in actionable_rows),
        )

    def item(self, outbox_id: int) -> OperationalOutboxItem | None:
        row = (
            IntegrationOutboxEvent.objects.select_related("event")
            .filter(pk=outbox_id)
            .first()
        )
        return self._item(row) if row else None

    @staticmethod
    def _item(row: IntegrationOutboxEvent) -> OperationalOutboxItem:
        return OperationalOutboxItem(
            outbox_id=row.pk,
            event_id=str(row.event.event_id),
            event_type=row.event.event_type,
            state=row.state,
            attempt_count=row.attempt_count,
            replay_count=row.replay_count,
            next_attempt_at=row.next_attempt_at.isoformat(),
            last_error_code=row.last_error_code,
        )
