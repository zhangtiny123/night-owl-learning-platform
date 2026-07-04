from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0014_degreeplanhistoryentry"),
    ]

    operations = [
        migrations.AlterField(
            model_name="assessment",
            name="assessment_type",
            field=models.CharField(
                choices=[
                    ("Objective", "Objective"),
                    ("Performance", "Performance"),
                    ("Pre-assessment", "Pre-assessment"),
                    ("Certification", "Certification"),
                    ("External", "External"),
                ],
                max_length=60,
            ),
        ),
    ]
