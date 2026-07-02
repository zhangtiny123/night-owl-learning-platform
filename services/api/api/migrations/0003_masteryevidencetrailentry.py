import django.db.models.deletion
import django.utils.timezone
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0002_program_learningunit"),
    ]

    operations = [
        migrations.CreateModel(
            name="MasteryEvidenceTrailEntry",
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
                ("source_ref", models.CharField(max_length=160)),
                ("demonstrated_at", models.DateTimeField(default=django.utils.timezone.now)),
                ("actor_id", models.CharField(max_length=120)),
                ("source_system", models.CharField(max_length=80)),
                ("correlation_id", models.CharField(max_length=120)),
                ("artifact_refs", models.JSONField(blank=True, default=list)),
                ("rubric_snapshot", models.JSONField(blank=True, default=dict)),
                ("evidence_hash", models.CharField(max_length=64, unique=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "attempt",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="mastery_trail",
                        to="api.assessmentattempt",
                    ),
                ),
                (
                    "competency",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="mastery_trail",
                        to="api.competency",
                    ),
                ),
                (
                    "evidence",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="mastery_trail",
                        to="api.evidence",
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="mastery_trail",
                        to="api.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["-demonstrated_at", "-id"],
            },
        ),
    ]
