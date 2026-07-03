from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0003_masteryevidencetrailentry"),
    ]

    operations = [
        migrations.AddField(
            model_name="evidence",
            name="authenticity_method",
            field=models.CharField(blank=True, max_length=40),
        ),
        migrations.AddField(
            model_name="evidence",
            name="authenticity_source",
            field=models.CharField(blank=True, max_length=160),
        ),
        migrations.AddField(
            model_name="evidence",
            name="authenticity_verified_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="evidence",
            name="authenticity_details",
            field=models.JSONField(blank=True, default=dict),
        ),
    ]
