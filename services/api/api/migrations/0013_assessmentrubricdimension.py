import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0012_escalated_result_states"),
    ]

    operations = [
        migrations.CreateModel(
            name="AssessmentRubricDimension",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("key", models.CharField(max_length=80)),
                ("label", models.CharField(max_length=180)),
                ("description", models.TextField(blank=True)),
                (
                    "assessment",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="rubric_dimensions",
                        to="api.assessment",
                    ),
                ),
                (
                    "competencies",
                    models.ManyToManyField(
                        blank=True,
                        related_name="rubric_dimensions",
                        to="api.competency",
                    ),
                ),
            ],
            options={
                "ordering": ["assessment_id", "key"],
            },
        ),
        migrations.AddConstraint(
            model_name="assessmentrubricdimension",
            constraint=models.UniqueConstraint(
                fields=("assessment", "key"),
                name="unique_rubric_dimension_per_assessment",
            ),
        ),
    ]
