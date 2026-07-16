import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0005_assessmentattempt_result_metadata"),
    ]

    operations = [
        migrations.CreateModel(
            name="CoachingReport",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "result_state",
                    models.CharField(
                        choices=[
                            ("not_started", "Not Started"),
                            ("eligible", "Eligible"),
                            ("scheduled", "Scheduled"),
                            ("in_progress", "In Progress"),
                            ("submitted", "Submitted"),
                            ("scoring", "Scoring"),
                            ("passed", "Passed"),
                            ("not_passed", "Not Passed"),
                            ("revision_needed", "Revision Needed"),
                            ("retake_requested", "Retake Requested"),
                            ("appealed", "Appealed"),
                            ("cancelled", "Cancelled"),
                            ("expired", "Expired"),
                        ],
                        max_length=40,
                    ),
                ),
                ("summary", models.TextField()),
                ("strengths", models.JSONField(blank=True, default=list)),
                ("next_steps", models.JSONField(blank=True, default=list)),
                ("source_system", models.CharField(max_length=80)),
                ("source_ref", models.CharField(max_length=160)),
                ("correlation_id", models.CharField(max_length=120)),
                (
                    "trace",
                    models.CharField(default="REQ-105:coaching-report-upsert", max_length=80),
                ),
                (
                    "attempt",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="coaching_report",
                        to="api.assessmentattempt",
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="coaching_reports",
                        to="api.studentprofile",
                    ),
                ),
            ],
        ),
    ]
