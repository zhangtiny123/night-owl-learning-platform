from django.db import migrations, models


def forward_external_vendor_label(apps, schema_editor):
    Assessment = apps.get_model("api", "Assessment")
    Assessment.objects.filter(assessment_type="External").update(
        assessment_type="External vendor assessment"
    )


def reverse_external_vendor_label(apps, schema_editor):
    Assessment = apps.get_model("api", "Assessment")
    Assessment.objects.filter(assessment_type="External vendor assessment").update(
        assessment_type="External"
    )


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0024_competency_evidence_update"),
    ]

    operations = [
        migrations.RunPython(forward_external_vendor_label, reverse_external_vendor_label),
        migrations.AlterField(
            model_name="assessment",
            name="assessment_type",
            field=models.CharField(
                choices=[
                    ("Objective", "Objective"),
                    ("Performance", "Performance"),
                    ("Pre-assessment", "Pre-assessment"),
                    ("Certification", "Certification"),
                    ("Lab", "Lab"),
                    ("External vendor assessment", "External vendor assessment"),
                ],
                max_length=60,
            ),
        ),
    ]
