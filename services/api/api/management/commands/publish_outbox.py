import json
from typing import cast

from django.core.management.base import BaseCommand, CommandParser

from api.v1.integration.outbox import publish_outbox_batch


class Command(BaseCommand):
    help = "Publish due transactional outbox events through the configured SNS topic."

    def add_arguments(self, parser: CommandParser) -> None:
        parser.add_argument("--limit", type=int, default=None)
        parser.add_argument("--outbox-id", type=int, default=None)
        parser.add_argument("--force", action="store_true")

    def handle(self, *args: object, **options: object) -> None:
        stats = publish_outbox_batch(
            limit=cast(int | None, options["limit"]),
            outbox_id=cast(int | None, options["outbox_id"]),
            force=bool(options["force"]),
        )
        self.stdout.write(json.dumps(stats, sort_keys=True))
