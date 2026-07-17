import json
from typing import cast

from django.core.management.base import BaseCommand, CommandError, CommandParser

from api.v1.integration.outbox import replay_dead_letters


class Command(BaseCommand):
    help = "Requeue valid integration outbox pointers from the configured SQS DLQ."

    def add_arguments(self, parser: CommandParser) -> None:
        parser.add_argument("--actor-id", required=True)
        parser.add_argument("--limit", type=int, default=10)

    def handle(self, *args: object, **options: object) -> None:
        actor_id = str(options["actor_id"]).strip()
        if not actor_id or len(actor_id) > 120:
            raise CommandError("--actor-id must be 1-120 characters.")
        stats = replay_dead_letters(
            actor_id=actor_id,
            limit=max(1, min(cast(int, options["limit"]), 100)),
        )
        self.stdout.write(json.dumps(stats, sort_keys=True))
