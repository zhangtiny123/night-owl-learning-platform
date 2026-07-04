from django.db import migrations

import api.fields


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0018_mentorinteraction_delivery_status"),
    ]

    operations = [
        migrations.AlterField(
            model_name="assessmentattempthistoryentry",
            name="new_state",
            field=api.fields.EncryptedJSONField(blank=True, default=dict),
        ),
        migrations.AlterField(
            model_name="assessmentattempthistoryentry",
            name="previous_state",
            field=api.fields.EncryptedJSONField(blank=True, default=dict),
        ),
        migrations.AlterField(
            model_name="auditevent",
            name="new_state",
            field=api.fields.EncryptedJSONField(blank=True, default=dict),
        ),
        migrations.AlterField(
            model_name="auditevent",
            name="previous_state",
            field=api.fields.EncryptedJSONField(blank=True, default=dict),
        ),
        migrations.AlterField(
            model_name="auditevent",
            name="reason",
            field=api.fields.EncryptedTextField(blank=True),
        ),
        migrations.AlterField(
            model_name="coachingreport",
            name="improvement_areas",
            field=api.fields.EncryptedJSONField(blank=True, default=list),
        ),
        migrations.AlterField(
            model_name="coachingreport",
            name="next_steps",
            field=api.fields.EncryptedJSONField(blank=True, default=list),
        ),
        migrations.AlterField(
            model_name="coachingreport",
            name="recommendations",
            field=api.fields.EncryptedJSONField(blank=True, default=list),
        ),
        migrations.AlterField(
            model_name="coachingreport",
            name="strengths",
            field=api.fields.EncryptedJSONField(blank=True, default=list),
        ),
        migrations.AlterField(
            model_name="coachingreport",
            name="summary",
            field=api.fields.EncryptedTextField(),
        ),
        migrations.AlterField(
            model_name="degreeplanhistoryentry",
            name="new_state",
            field=api.fields.EncryptedJSONField(blank=True, default=dict),
        ),
        migrations.AlterField(
            model_name="degreeplanhistoryentry",
            name="previous_state",
            field=api.fields.EncryptedJSONField(blank=True, default=dict),
        ),
        migrations.AlterField(
            model_name="degreeplanhistoryentry",
            name="reason",
            field=api.fields.EncryptedTextField(),
        ),
        migrations.AlterField(
            model_name="evidence",
            name="authenticity_details",
            field=api.fields.EncryptedJSONField(blank=True, default=dict),
        ),
        migrations.AlterField(
            model_name="learningevent",
            name="payload",
            field=api.fields.EncryptedJSONField(blank=True, default=dict),
        ),
        migrations.AlterField(
            model_name="masteryevidencetrailentry",
            name="artifact_refs",
            field=api.fields.EncryptedJSONField(blank=True, default=list),
        ),
        migrations.AlterField(
            model_name="masteryevidencetrailentry",
            name="rubric_snapshot",
            field=api.fields.EncryptedJSONField(blank=True, default=dict),
        ),
        migrations.AlterField(
            model_name="mentorinteraction",
            name="body",
            field=api.fields.EncryptedTextField(),
        ),
        migrations.AlterField(
            model_name="mentorinteraction",
            name="delivery_failure_reason",
            field=api.fields.EncryptedTextField(blank=True),
        ),
        migrations.AlterField(
            model_name="mentorinteraction",
            name="student_summary",
            field=api.fields.EncryptedTextField(blank=True),
        ),
        migrations.AlterField(
            model_name="submissionintegrityconcern",
            name="reason",
            field=api.fields.EncryptedTextField(),
        ),
        migrations.AlterField(
            model_name="submissionintegrityconcern",
            name="required_action",
            field=api.fields.EncryptedTextField(),
        ),
        migrations.AlterField(
            model_name="submissionversion",
            name="artifact_refs",
            field=api.fields.EncryptedJSONField(blank=True, default=list),
        ),
    ]
