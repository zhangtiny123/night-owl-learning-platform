import django.db.models.deletion
from django.db import migrations, models
from django.utils import timezone


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0013_assessmentrubricdimension"),
    ]

    operations = [
        migrations.CreateModel(
            name="DegreePlanHistoryEntry",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("actor_id", models.CharField(max_length=120)),
                ("action", models.CharField(max_length=120)),
                ("source_system", models.CharField(max_length=80)),
                ("correlation_id", models.CharField(max_length=120)),
                ("previous_state", models.JSONField(blank=True, default=dict)),
                ("new_state", models.JSONField(blank=True, default=dict)),
                ("reason", models.CharField(max_length=240)),
                ("recorded_at", models.DateTimeField(default=timezone.now)),
                ("trace", models.CharField(default="REQ-297:service-plan-history", max_length=80)),
                (
                    "degree_plan",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="history_entries",
                        to="api.degreeplan",
                    ),
                ),
                (
                    "degree_plan_item",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="history_entries",
                        to="api.degreeplanitem",
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="degree_plan_history",
                        to="api.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["-recorded_at", "-id"],
            },
        ),
        migrations.AddConstraint(
            model_name="degreeplanhistoryentry",
            constraint=models.UniqueConstraint(
                fields=("degree_plan", "correlation_id"),
                name="unique_degree_plan_history_correlation",
            ),
        ),
    ]
