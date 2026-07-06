from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0023_eventschemafoundation"),
    ]

    operations = [
        migrations.AddField(
            model_name="evidence",
            name="competency_update_actor_id",
            field=models.CharField(blank=True, max_length=120),
        ),
        migrations.AddField(
            model_name="evidence",
            name="competency_update_source_system",
            field=models.CharField(blank=True, max_length=80),
        ),
        migrations.AddField(
            model_name="evidence",
            name="competency_update_correlation_id",
            field=models.CharField(blank=True, max_length=120),
        ),
        migrations.AddField(
            model_name="evidence",
            name="competency_update_final_evaluation_state",
            field=models.CharField(blank=True, max_length=40),
        ),
        migrations.AddField(
            model_name="evidence",
            name="competency_update_trace",
            field=models.CharField(
                default="REQ-616:competency-evidence-update",
                max_length=80,
            ),
        ),
    ]
