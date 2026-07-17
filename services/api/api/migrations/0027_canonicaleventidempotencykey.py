import django.db.models.deletion
import django.utils.timezone
from django.db import migrations, models

CANONICAL_CONTRACT_MARKER = "canonical-event-v1"
LEGACY_ACTIVITY_DOMAIN = "completion_activity"


def backfill_canonical_event_keys(apps, schema_editor):
    LearningEvent = apps.get_model("api", "LearningEvent")
    CanonicalEventIdempotencyKey = apps.get_model("api", "CanonicalEventIdempotencyKey")
    seen_correlations: set[str] = set()
    keys = []

    for event in LearningEvent.objects.order_by("id").iterator():
        payload = event.payload
        if not isinstance(payload, dict):
            continue
        if (
            payload.get("contract") != CANONICAL_CONTRACT_MARKER
            and payload.get("event_domain") != LEGACY_ACTIVITY_DOMAIN
        ):
            continue
        if event.correlation_id in seen_correlations:
            continue
        seen_correlations.add(event.correlation_id)
        keys.append(
            CanonicalEventIdempotencyKey(
                correlation_id=event.correlation_id,
                event_id=event.pk,
                created_at=event.occurred_at,
            )
        )

    CanonicalEventIdempotencyKey.objects.bulk_create(keys)


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0026_normalized_analytics_models"),
    ]

    operations = [
        migrations.CreateModel(
            name="CanonicalEventIdempotencyKey",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("correlation_id", models.CharField(max_length=120, unique=True)),
                (
                    "created_at",
                    models.DateTimeField(default=django.utils.timezone.now),
                ),
                (
                    "event",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="canonical_idempotency_key",
                        to="api.learningevent",
                    ),
                ),
            ],
            options={"ordering": ["created_at", "id"]},
        ),
        migrations.RunPython(
            backfill_canonical_event_keys,
            reverse_code=migrations.RunPython.noop,
        ),
    ]
