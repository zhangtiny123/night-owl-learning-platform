from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0007_submissionversion"),
    ]

    operations = [
        migrations.AddField(
            model_name="coachingreport",
            name="improvement_areas",
            field=models.JSONField(blank=True, default=list),
        ),
    ]
