import django.db.models.deletion
import django.utils.timezone
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0016_assessmentattempthistoryentry"),
    ]

    operations = [
        migrations.CreateModel(
            name="MentorInteraction",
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
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("mentor_id", models.CharField(max_length=120)),
                ("mentor_name", models.CharField(max_length=160)),
                ("interaction_type", models.CharField(max_length=80)),
                ("channel", models.CharField(max_length=80)),
                ("occurred_at", models.DateTimeField(default=django.utils.timezone.now)),
                ("body", models.TextField()),
                ("student_summary", models.TextField(blank=True)),
                (
                    "visibility",
                    models.CharField(
                        choices=[
                            ("mentor_private", "Mentor Private"),
                            ("student_shared", "Student Shared"),
                        ],
                        default="mentor_private",
                        max_length=40,
                    ),
                ),
                (
                    "privacy_classification",
                    models.CharField(default="student_support_private", max_length=80),
                ),
                (
                    "access_scope",
                    models.CharField(
                        default="assigned_mentor_and_authorized_support",
                        max_length=80,
                    ),
                ),
                (
                    "retention_policy",
                    models.CharField(default="mentor-interaction-retention-v1", max_length=80),
                ),
                ("source_system", models.CharField(default="night-owl-api", max_length=80)),
                ("correlation_id", models.CharField(max_length=120, unique=True)),
                (
                    "trace",
                    models.CharField(
                        default="REQ-312:mentor-interaction-storage",
                        max_length=80,
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="mentor_interactions",
                        to="api.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["-occurred_at", "-id"],
            },
        ),
    ]
