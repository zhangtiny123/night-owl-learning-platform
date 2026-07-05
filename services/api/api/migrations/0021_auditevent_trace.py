from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0020_submissionversion_artifact_storage"),
    ]

    operations = [
        migrations.AddField(
            model_name="auditevent",
            name="trace",
            field=models.CharField(
                default="REQ-370:immutable-academic-audit-records",
                max_length=80,
            ),
        ),
    ]
