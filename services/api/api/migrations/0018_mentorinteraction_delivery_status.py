from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0017_mentorinteraction"),
    ]

    operations = [
        migrations.AddField(
            model_name="mentorinteraction",
            name="delivery_status",
            field=models.CharField(
                choices=[
                    ("recorded", "Recorded"),
                    ("delivered", "Delivered"),
                    ("failed", "Failed"),
                ],
                default="recorded",
                max_length=40,
            ),
        ),
        migrations.AddField(
            model_name="mentorinteraction",
            name="delivery_failure_reason",
            field=models.CharField(blank=True, max_length=240),
        ),
    ]
