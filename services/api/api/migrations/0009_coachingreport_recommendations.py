from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0008_coachingreport_improvement_areas"),
    ]

    operations = [
        migrations.AddField(
            model_name="coachingreport",
            name="recommendations",
            field=models.JSONField(blank=True, default=list),
        ),
    ]
