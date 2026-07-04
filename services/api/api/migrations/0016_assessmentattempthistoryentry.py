import django.db.models.deletion
import django.utils.timezone
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0015_assessment_type_choices"),
    ]

    operations = [
        migrations.CreateModel(
            name="AssessmentAttemptHistoryEntry",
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
                ("actor_id", models.CharField(max_length=120)),
                ("source_system", models.CharField(max_length=80)),
                ("correlation_id", models.CharField(max_length=120)),
                ("attempt_number", models.PositiveIntegerField()),
                ("previous_state", models.JSONField(blank=True, default=dict)),
                ("new_state", models.JSONField(blank=True, default=dict)),
                ("result_source", models.CharField(blank=True, max_length=120)),
                ("raw_result_ref", models.CharField(blank=True, max_length=160)),
                ("result_status", models.CharField(blank=True, max_length=40)),
                ("recorded_at", models.DateTimeField(default=django.utils.timezone.now)),
                (
                    "trace",
                    models.CharField(default="REQ-306:immutable-attempt-history", max_length=80),
                ),
                (
                    "assessment",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="attempt_history_entries",
                        to="api.assessment",
                    ),
                ),
                (
                    "attempt",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="history_entries",
                        to="api.assessmentattempt",
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="assessment_attempt_history",
                        to="api.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["-recorded_at", "-id"],
            },
        ),
        migrations.AddConstraint(
            model_name="assessmentattempthistoryentry",
            constraint=models.UniqueConstraint(
                fields=("attempt", "correlation_id"),
                name="unique_attempt_history_correlation",
            ),
        ),
    ]
