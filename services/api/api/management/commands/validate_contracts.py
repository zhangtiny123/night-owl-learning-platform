from django.core.management.base import BaseCommand

from api.contracts import load_event_schema_v1, validate_openapi_v1


class Command(BaseCommand):
    help = "Validate the v1 OpenAPI surface and canonical event schema."

    def handle(self, *args: object, **options: object) -> None:
        openapi = validate_openapi_v1()
        event_schema = load_event_schema_v1()
        self.stdout.write(
            self.style.SUCCESS(
                "Validated OpenAPI "
                f"{openapi['info']['version']} with {len(openapi['paths'])} paths and "
                f"canonical event schema {event_schema['$id']}."
            )
        )
