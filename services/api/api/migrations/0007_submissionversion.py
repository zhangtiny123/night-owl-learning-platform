import django.db.models.deletion
import django.utils.timezone
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0006_coachingreport"),
    ]

    operations = [
        migrations.CreateModel(
            name="SubmissionVersion",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("version_number", models.PositiveIntegerField()),
                (
                    "state",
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
                ("source_ref", models.CharField(max_length=160)),
                ("submitted_at", models.DateTimeField(default=django.utils.timezone.now)),
                ("submitted_by", models.CharField(max_length=120)),
                ("source_system", models.CharField(max_length=80)),
                ("correlation_id", models.CharField(max_length=120)),
                ("artifact_refs", models.JSONField(blank=True, default=list)),
                ("result_ref", models.CharField(blank=True, max_length=160)),
                ("result_state", models.CharField(blank=True, max_length=40)),
                (
                    "trace",
                    models.CharField(default="REQ-117:submission-version-history", max_length=80),
                ),
                (
                    "attempt",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="submission_versions",
                        to="api.assessmentattempt",
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="submission_versions",
                        to="api.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["version_number", "id"],
            },
        ),
        migrations.AddConstraint(
            model_name="submissionversion",
            constraint=models.UniqueConstraint(
                fields=("attempt", "version_number"),
                name="unique_submission_version_per_attempt",
            ),
        ),
    ]
