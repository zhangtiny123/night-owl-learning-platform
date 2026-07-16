import django.db.models.deletion
import django.utils.timezone
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0010_coachingreport_generated_at"),
    ]

    operations = [
        migrations.CreateModel(
            name="SubmissionIntegrityConcern",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("source_ref", models.CharField(max_length=160)),
                ("category", models.CharField(max_length=80)),
                ("severity", models.CharField(max_length=20)),
                ("status", models.CharField(default="flagged", max_length=40)),
                ("flagged_by", models.CharField(max_length=120)),
                ("flagged_at", models.DateTimeField(default=django.utils.timezone.now)),
                ("reason", models.CharField(max_length=240)),
                ("required_action", models.CharField(max_length=240)),
                (
                    "trace",
                    models.CharField(default="REQ-153:submission-integrity-concern", max_length=80),
                ),
                (
                    "attempt",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="integrity_concerns",
                        to="api.assessmentattempt",
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="submission_integrity_concerns",
                        to="api.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["-flagged_at", "-id"],
            },
        ),
    ]
