import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0025_assessment_type_lab_external_vendor"),
    ]

    operations = [
        migrations.CreateModel(
            name="AssessmentOutcomeAnalytics",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("snapshot_date", models.DateField()),
                (
                    "attempt_state",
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
                            ("escalated", "Escalated"),
                            ("retake_requested", "Retake Requested"),
                            ("appealed", "Appealed"),
                            ("cancelled", "Cancelled"),
                            ("expired", "Expired"),
                        ],
                        default="not_started",
                        max_length=40,
                    ),
                ),
                ("attempt_number", models.PositiveIntegerField(default=1)),
                (
                    "normalized_score",
                    models.DecimalField(blank=True, decimal_places=2, max_digits=5, null=True),
                ),
                ("passed", models.BooleanField(blank=True, null=True)),
                ("result_status", models.CharField(blank=True, max_length=40)),
                ("evaluated_at", models.DateTimeField(blank=True, null=True)),
                ("source_system", models.CharField(max_length=80)),
                ("correlation_id", models.CharField(max_length=120)),
                (
                    "trace",
                    models.CharField(
                        default="REQ-196:assessment-outcome-analytics",
                        max_length=80,
                    ),
                ),
                (
                    "assessment",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="outcome_analytics",
                        to="api.assessment",
                    ),
                ),
                (
                    "attempt",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="outcome_analytics",
                        to="api.assessmentattempt",
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="assessment_outcome_analytics",
                        to="api.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["-snapshot_date", "student_id", "assessment_id", "attempt_number"],
            },
        ),
        migrations.CreateModel(
            name="CompetencyMasteryAnalytics",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("snapshot_date", models.DateField()),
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
                            ("escalated", "Escalated"),
                            ("under_review", "Under Review"),
                            ("appealed", "Appealed"),
                            ("waived", "Waived"),
                        ],
                        default="not_started",
                        max_length=40,
                    ),
                ),
                ("evidence_count", models.PositiveIntegerField(default=0)),
                ("demonstrated_evidence_count", models.PositiveIntegerField(default=0)),
                ("mastery_percent", models.DecimalField(decimal_places=2, default=0, max_digits=5)),
                ("last_demonstrated_at", models.DateTimeField(blank=True, null=True)),
                ("source_system", models.CharField(max_length=80)),
                ("correlation_id", models.CharField(max_length=120)),
                (
                    "trace",
                    models.CharField(
                        default="REQ-196:competency-mastery-analytics",
                        max_length=80,
                    ),
                ),
                (
                    "competency",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="mastery_analytics",
                        to="api.competency",
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="competency_mastery_analytics",
                        to="api.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["-snapshot_date", "student_id", "competency_id"],
            },
        ),
        migrations.CreateModel(
            name="CourseEngagementAnalytics",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("snapshot_date", models.DateField()),
                ("learning_event_count", models.PositiveIntegerField(default=0)),
                ("active_minutes", models.PositiveIntegerField(default=0)),
                ("completed_unit_count", models.PositiveIntegerField(default=0)),
                (
                    "engagement_score",
                    models.DecimalField(decimal_places=2, default=0, max_digits=5),
                ),
                ("last_activity_at", models.DateTimeField(blank=True, null=True)),
                ("source_system", models.CharField(max_length=80)),
                ("correlation_id", models.CharField(max_length=120)),
                (
                    "trace",
                    models.CharField(
                        default="REQ-196:course-engagement-analytics",
                        max_length=80,
                    ),
                ),
                (
                    "course",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="engagement_analytics",
                        to="api.course",
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="course_engagement_analytics",
                        to="api.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["-snapshot_date", "student_id", "course_id"],
            },
        ),
        migrations.CreateModel(
            name="StudentProgressAnalytics",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("snapshot_date", models.DateField()),
                ("active_course_count", models.PositiveIntegerField(default=0)),
                ("completed_course_count", models.PositiveIntegerField(default=0)),
                ("competencies_demonstrated_count", models.PositiveIntegerField(default=0)),
                (
                    "progress_percent",
                    models.DecimalField(decimal_places=2, default=0, max_digits=5),
                ),
                ("source_system", models.CharField(max_length=80)),
                ("correlation_id", models.CharField(max_length=120)),
                (
                    "trace",
                    models.CharField(
                        default="REQ-196:student-progress-analytics",
                        max_length=80,
                    ),
                ),
                (
                    "program",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="progress_analytics",
                        to="api.program",
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="progress_analytics",
                        to="api.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["-snapshot_date", "student_id"],
            },
        ),
        migrations.CreateModel(
            name="SupportActivityAnalytics",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("snapshot_date", models.DateField()),
                ("support_role", models.CharField(max_length=80)),
                ("support_channel", models.CharField(max_length=80)),
                ("interaction_count", models.PositiveIntegerField(default=0)),
                ("open_case_count", models.PositiveIntegerField(default=0)),
                ("resolved_case_count", models.PositiveIntegerField(default=0)),
                ("escalation_count", models.PositiveIntegerField(default=0)),
                ("last_activity_at", models.DateTimeField(blank=True, null=True)),
                ("source_system", models.CharField(max_length=80)),
                ("correlation_id", models.CharField(max_length=120)),
                (
                    "trace",
                    models.CharField(
                        default="REQ-196:support-activity-analytics",
                        max_length=80,
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="support_activity_analytics",
                        to="api.studentprofile",
                    ),
                ),
            ],
            options={
                "ordering": ["-snapshot_date", "student_id", "support_role", "support_channel"],
            },
        ),
        migrations.AddIndex(
            model_name="assessmentoutcomeanalytics",
            index=models.Index(
                fields=["student", "snapshot_date"],
                name="assess_outcome_student_idx",
            ),
        ),
        migrations.AddIndex(
            model_name="assessmentoutcomeanalytics",
            index=models.Index(
                fields=["assessment", "snapshot_date"],
                name="assess_outcome_assess_idx",
            ),
        ),
        migrations.AddConstraint(
            model_name="assessmentoutcomeanalytics",
            constraint=models.UniqueConstraint(
                fields=("attempt", "snapshot_date"),
                name="unique_assess_outcome_snapshot",
            ),
        ),
        migrations.AddIndex(
            model_name="competencymasteryanalytics",
            index=models.Index(
                fields=["student", "snapshot_date"],
                name="comp_mastery_student_idx",
            ),
        ),
        migrations.AddIndex(
            model_name="competencymasteryanalytics",
            index=models.Index(
                fields=["competency", "snapshot_date"],
                name="comp_mastery_comp_idx",
            ),
        ),
        migrations.AddConstraint(
            model_name="competencymasteryanalytics",
            constraint=models.UniqueConstraint(
                fields=("student", "competency", "snapshot_date"),
                name="unique_comp_mastery_snapshot",
            ),
        ),
        migrations.AddIndex(
            model_name="courseengagementanalytics",
            index=models.Index(
                fields=["student", "snapshot_date"],
                name="course_engage_student_idx",
            ),
        ),
        migrations.AddIndex(
            model_name="courseengagementanalytics",
            index=models.Index(fields=["course", "snapshot_date"], name="course_engage_course_idx"),
        ),
        migrations.AddConstraint(
            model_name="courseengagementanalytics",
            constraint=models.UniqueConstraint(
                fields=("student", "course", "snapshot_date"),
                name="unique_course_engage_snapshot",
            ),
        ),
        migrations.AddIndex(
            model_name="studentprogressanalytics",
            index=models.Index(
                fields=["student", "snapshot_date"],
                name="student_progress_student_idx",
            ),
        ),
        migrations.AddIndex(
            model_name="studentprogressanalytics",
            index=models.Index(
                fields=["program", "snapshot_date"],
                name="student_progress_program_idx",
            ),
        ),
        migrations.AddConstraint(
            model_name="studentprogressanalytics",
            constraint=models.UniqueConstraint(
                fields=("student", "program", "snapshot_date"),
                name="unique_student_progress_snapshot",
            ),
        ),
        migrations.AddIndex(
            model_name="supportactivityanalytics",
            index=models.Index(
                fields=["student", "snapshot_date"],
                name="support_activity_student_idx",
            ),
        ),
        migrations.AddIndex(
            model_name="supportactivityanalytics",
            index=models.Index(
                fields=["support_role", "snapshot_date"],
                name="support_activity_role_idx",
            ),
        ),
        migrations.AddConstraint(
            model_name="supportactivityanalytics",
            constraint=models.UniqueConstraint(
                fields=("student", "snapshot_date", "support_role", "support_channel"),
                name="unique_support_activity_snapshot",
            ),
        ),
    ]
