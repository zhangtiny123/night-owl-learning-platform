from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0004_evidence_authenticity"),
    ]

    operations = [
        migrations.AddField(
            model_name="assessmentattempt",
            name="raw_result_ref",
            field=models.CharField(blank=True, max_length=160),
        ),
        migrations.AddField(
            model_name="assessmentattempt",
            name="result_status",
            field=models.CharField(blank=True, max_length=40),
        ),
        migrations.AddField(
            model_name="assessmentattempt",
            name="result_recorded_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
    ]
