import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Course",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("code", models.CharField(max_length=24, unique=True)),
                ("title", models.CharField(max_length=180)),
                ("description", models.TextField(blank=True)),
            ],
        ),
        migrations.CreateModel(
            name="LearningEvent",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("event_id", models.UUIDField(unique=True)),
                ("event_type", models.CharField(max_length=120)),
                ("actor_id", models.CharField(max_length=120)),
                ("subject_id", models.CharField(max_length=120)),
                ("occurred_at", models.DateTimeField()),
                ("source_service", models.CharField(max_length=80)),
                ("correlation_id", models.CharField(max_length=120)),
                ("schema_version", models.CharField(default="1.0.0", max_length=20)),
                ("payload", models.JSONField(blank=True, default=dict)),
            ],
        ),
        migrations.CreateModel(
            name="AuditEvent",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("actor_id", models.CharField(max_length=120)),
                ("subject_id", models.CharField(max_length=120)),
                ("action", models.CharField(max_length=120)),
                ("occurred_at", models.DateTimeField(auto_now_add=True)),
                ("source_system", models.CharField(max_length=80)),
                ("correlation_id", models.CharField(max_length=120)),
                ("previous_state", models.JSONField(blank=True, default=dict)),
                ("new_state", models.JSONField(blank=True, default=dict)),
                ("reason", models.CharField(blank=True, max_length=240)),
            ],
        ),
        migrations.CreateModel(
            name="StudentProfile",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("program_name", models.CharField(max_length=160)),
                ("external_ref", models.CharField(max_length=80, unique=True)),
                (
                    "user",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.CASCADE, to=settings.AUTH_USER_MODEL
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="Competency",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("key", models.CharField(max_length=80, unique=True)),
                ("title", models.CharField(max_length=180)),
                ("plain_language", models.TextField()),
                (
                    "courses",
                    models.ManyToManyField(
                        blank=True, related_name="competencies", to="api.course"
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="DegreePlan",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("program_name", models.CharField(max_length=160)),
                ("active", models.BooleanField(default=True)),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="degree_plans",
                        to="api.studentprofile",
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="Assessment",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("title", models.CharField(max_length=180)),
                ("assessment_type", models.CharField(max_length=60)),
                (
                    "competencies",
                    models.ManyToManyField(
                        blank=True, related_name="assessments", to="api.competency"
                    ),
                ),
                (
                    "course",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="assessments",
                        to="api.course",
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="DegreePlanItem",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("not_started", "Not Started"),
                            ("eligible", "Eligible"),
                            ("blocked", "Blocked"),
                            ("active", "Active"),
                            ("ready_for_assessment", "Ready for Assessment"),
                            ("assessment_in_progress", "Assessment in Progress"),
                            ("completed", "Completed"),
                            ("withdrawn", "Withdrawn"),
                            ("waived", "Waived"),
                        ],
                        default="not_started",
                        max_length=40,
                    ),
                ),
                ("term_label", models.CharField(blank=True, max_length=80)),
                ("blocker_reason", models.CharField(blank=True, max_length=240)),
                (
                    "course",
                    models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to="api.course"),
                ),
                (
                    "degree_plan",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="items",
                        to="api.degreeplan",
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="AssessmentAttempt",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "state",
                    models.CharField(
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
                            ("retake_requested", "Retake Requested"),
                            ("appealed", "Appealed"),
                            ("cancelled", "Cancelled"),
                            ("expired", "Expired"),
                        ],
                        default="eligible",
                        max_length=40,
                    ),
                ),
                ("attempt_number", models.PositiveIntegerField(default=1)),
                (
                    "normalized_score",
                    models.DecimalField(blank=True, decimal_places=2, max_digits=5, null=True),
                ),
                ("result_source", models.CharField(blank=True, max_length=120)),
                (
                    "assessment",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="attempts",
                        to="api.assessment",
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="assessment_attempts",
                        to="api.studentprofile",
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="Evidence",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "state",
                    models.CharField(
                        choices=[
                            ("not_started", "Not Started"),
                            ("learning", "Learning"),
                            ("ready", "Ready"),
                            ("scheduled", "Scheduled"),
                            ("attempted", "Attempted"),
                            ("demonstrated", "Demonstrated"),
                            ("not_demonstrated", "Not Demonstrated"),
                            ("revision_needed", "Revision Needed"),
                            ("under_review", "Under Review"),
                            ("appealed", "Appealed"),
                            ("waived", "Waived"),
                        ],
                        max_length=40,
                    ),
                ),
                ("source_ref", models.CharField(max_length=160)),
                (
                    "attempt",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="evidence",
                        to="api.assessmentattempt",
                    ),
                ),
                (
                    "competencies",
                    models.ManyToManyField(related_name="evidence", to="api.competency"),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="evidence",
                        to="api.studentprofile",
                    ),
                ),
            ],
        ),
    ]
