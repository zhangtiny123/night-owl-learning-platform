from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0011_submissionintegrityconcern"),
    ]

    operations = [
        migrations.AlterField(
            model_name="assessmentattempt",
            name="state",
            field=models.CharField(
                choices=[
                    ("not_started", "Not Started"),
                    ("eligible", "Eligible"),
                    ("scheduled", "Scheduled"),
                    ("in_progress", "In Progress"),
                    ("submitted", "Submitted"),
                    ("scoring", "Scoring"),
                    ("passed", "Passed"),
                    ("not_passed", "Not Passed"),
                    ("revision_needed", "Revision Needed"),
                    ("escalated", "Escalated"),
                    ("retake_requested", "Retake Requested"),
                    ("appealed", "Appealed"),
                    ("cancelled", "Cancelled"),
                    ("expired", "Expired"),
                ],
                default="eligible",
                max_length=40,
            ),
        ),
        migrations.AlterField(
            model_name="coachingreport",
            name="result_state",
            field=models.CharField(
                choices=[
                    ("not_started", "Not Started"),
                    ("eligible", "Eligible"),
                    ("scheduled", "Scheduled"),
                    ("in_progress", "In Progress"),
                    ("submitted", "Submitted"),
                    ("scoring", "Scoring"),
                    ("passed", "Passed"),
                    ("not_passed", "Not Passed"),
                    ("revision_needed", "Revision Needed"),
                    ("escalated", "Escalated"),
                    ("retake_requested", "Retake Requested"),
                    ("appealed", "Appealed"),
                    ("cancelled", "Cancelled"),
                    ("expired", "Expired"),
                ],
                max_length=40,
            ),
        ),
        migrations.AlterField(
            model_name="evidence",
            name="state",
            field=models.CharField(
                choices=[
                    ("not_started", "Not Started"),
                    ("learning", "Learning"),
                    ("ready", "Ready"),
                    ("scheduled", "Scheduled"),
                    ("attempted", "Attempted"),
                    ("demonstrated", "Demonstrated"),
                    ("not_demonstrated", "Not Demonstrated"),
                    ("revision_needed", "Revision Needed"),
                    ("escalated", "Escalated"),
                    ("under_review", "Under Review"),
                    ("appealed", "Appealed"),
                    ("waived", "Waived"),
                ],
                max_length=40,
            ),
        ),
        migrations.AlterField(
            model_name="submissionversion",
            name="state",
            field=models.CharField(
                choices=[
                    ("not_started", "Not Started"),
                    ("eligible", "Eligible"),
                    ("scheduled", "Scheduled"),
                    ("in_progress", "In Progress"),
                    ("submitted", "Submitted"),
                    ("scoring", "Scoring"),
                    ("passed", "Passed"),
                    ("not_passed", "Not Passed"),
                    ("revision_needed", "Revision Needed"),
                    ("escalated", "Escalated"),
                    ("retake_requested", "Retake Requested"),
                    ("appealed", "Appealed"),
                    ("cancelled", "Cancelled"),
                    ("expired", "Expired"),
                ],
                max_length=40,
            ),
        ),
    ]
