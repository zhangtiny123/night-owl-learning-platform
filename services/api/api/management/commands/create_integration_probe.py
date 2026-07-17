import json
import uuid
from datetime import timedelta
from typing import Any, cast

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError, CommandParser
from django.db import transaction
from django.utils import timezone

from api.integration_models import IntegrationOutboxEvent
from api.models import LearningEvent


class Command(BaseCommand):
    help = "Create a local-only safe integration event for Compose acceptance evidence."

    def add_arguments(self, parser: CommandParser) -> None:
        parser.add_argument("--defer-seconds", type=int, default=0)

    @transaction.atomic
    def handle(self, *args: object, **options: object) -> None:
        if not settings.DEBUG:
            raise CommandError("Integration probes are available only when DEBUG is enabled.")
        now = timezone.now()
        event = LearningEvent.objects.create(
            event_id=uuid.uuid4(),
            event_type="integration.probe_created",
            actor_id="system:compose-smoke",
            subject_id="integration:milestone-7",
            occurred_at=now,
            source_service="night-owl-api",
            correlation_id=f"milestone-7-probe-{uuid.uuid4()}",
            schema_version="1.0.0",
            payload=cast(
                Any,
                {"event_domain": "operations", "probe": "milestone-7"},
            ),
        )
        outbox = IntegrationOutboxEvent.objects.create(
            event=event,
            next_attempt_at=now
            + timedelta(seconds=max(0, cast(int, options["defer_seconds"]))),
        )
        self.stdout.write(
            json.dumps(
                {"event_id": str(event.event_id), "outbox_id": outbox.pk},
                sort_keys=True,
            )
        )
