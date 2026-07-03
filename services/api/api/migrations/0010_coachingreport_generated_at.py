import django.utils.timezone
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0009_coachingreport_recommendations"),
    ]

    operations = [
        migrations.AddField(
            model_name="coachingreport",
            name="generated_at",
            field=models.DateTimeField(default=django.utils.timezone.now),
        ),
    ]
