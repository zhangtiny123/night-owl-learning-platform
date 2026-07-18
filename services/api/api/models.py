import hashlib
import json
import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models, transaction
from django.utils import timezone

from .artifact_storage import build_encrypted_artifact_storage_records
from .fields import EncryptedJSONField, EncryptedTextField


class TimestampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class DatabaseSchemaFoundation(TimestampedModel):
    FOUNDATION_TRACE = "REQ-611:database-schema-foundation"
    FOUNDATION_FIELDS = (
        "schema_name",
        "app_label",
        "model_name",
        "table_name",
        "data_domain",
        "classification",
        "retention_policy",
        "source_of_record",
        "owner",
        "active",
        "trace",
    )

    schema_name = models.CharField(max_length=80, default="night_owl_core")
    app_label = models.CharField(max_length=80)
    model_name = models.CharField(max_length=120)
    table_name = models.CharField(max_length=120, unique=True)
    data_domain = models.CharField(max_length=80)
    classification = models.CharField(max_length=80)
    retention_policy = models.CharField(max_length=120)
    source_of_record = models.BooleanField(default=True)
    owner = models.CharField(max_length=120)
    active = models.BooleanField(default=True)
    trace = models.CharField(max_length=80, default=FOUNDATION_TRACE)

    class Meta:
        ordering = ["schema_name", "table_name"]
        indexes = [
            models.Index(fields=["data_domain"], name="schema_foundation_domain_idx"),
            models.Index(fields=["classification"], name="schema_foundation_class_idx"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["schema_name", "app_label", "model_name"],
                name="unique_schema_foundation_model",
            )
        ]

    def __str__(self) -> str:
        return f"{self.schema_name}.{self.table_name}"


class EventSchemaFoundation(TimestampedModel):
    FOUNDATION_TRACE = "REQ-612:event-schema-foundation"
    FOUNDATION_FIELDS = (
        "schema_id",
        "schema_name",
        "schema_version",
        "version_pattern",
        "definition_root",
        "event_type_catalog",
        "event_domain_catalog",
        "required_fields",
        "protected_field_policy",
        "compatibility_policy",
        "owner",
        "active",
        "trace",
    )

    schema_id = models.URLField(max_length=240, unique=True)
    schema_name = models.CharField(max_length=120)
    schema_version = models.CharField(max_length=20, default="1.0.0")
    version_pattern = models.CharField(max_length=40, default="major.minor.patch")
    definition_root = models.CharField(max_length=240)
    event_type_catalog = models.JSONField(default=list)
    event_domain_catalog = models.JSONField(default=list)
    required_fields = models.JSONField(default=list)
    protected_field_policy = models.CharField(max_length=120)
    compatibility_policy = models.CharField(max_length=240)
    owner = models.CharField(max_length=120)
    active = models.BooleanField(default=True)
    trace = models.CharField(max_length=80, default=FOUNDATION_TRACE)

    class Meta:
        ordering = ["schema_name", "schema_version"]
        indexes = [
            models.Index(fields=["schema_name"], name="event_schema_name_idx"),
            models.Index(fields=["schema_version"], name="event_schema_version_idx"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["schema_name", "schema_version"],
                name="unique_event_schema_foundation_version",
            )
        ]

    def __str__(self) -> str:
        return f"{self.schema_name}@{self.schema_version}"


class CompetencyState(models.TextChoices):
    NOT_STARTED = "not_started", "Not Started"
    LEARNING = "learning", "Learning"
    READY = "ready", "Ready"
    SCHEDULED = "scheduled", "Scheduled"
    ATTEMPTED = "attempted", "Attempted"
    DEMONSTRATED = "demonstrated", "Demonstrated"
    NOT_DEMONSTRATED = "not_demonstrated", "Not Demonstrated"
    REVISION_NEEDED = "revision_needed", "Revision Needed"
    ESCALATED = "escalated", "Escalated"
    UNDER_REVIEW = "under_review", "Under Review"
    APPEALED = "appealed", "Appealed"
    WAIVED = "waived", "Waived"


class CourseState(models.TextChoices):
    NOT_STARTED = "not_started", "Not Started"
    ELIGIBLE = "eligible", "Eligible"
    BLOCKED = "blocked", "Blocked"
    ACTIVE = "active", "Active"
    READY_FOR_ASSESSMENT = "ready_for_assessment", "Ready for Assessment"
    ASSESSMENT_IN_PROGRESS = "assessment_in_progress", "Assessment in Progress"
    COMPLETED = "completed", "Completed"
    WITHDRAWN = "withdrawn", "Withdrawn"
    WAIVED = "waived", "Waived"


class AssessmentAttemptState(models.TextChoices):
    NOT_STARTED = "not_started", "Not Started"
    ELIGIBLE = "eligible", "Eligible"
    SCHEDULED = "scheduled", "Scheduled"
    IN_PROGRESS = "in_progress", "In Progress"
    SUBMITTED = "submitted", "Submitted"
    SCORING = "scoring", "Scoring"
    PASSED = "passed", "Passed"
    NOT_PASSED = "not_passed", "Not Passed"
    REVISION_NEEDED = "revision_needed", "Revision Needed"
    ESCALATED = "escalated", "Escalated"
    RETAKE_REQUESTED = "retake_requested", "Retake Requested"
    APPEALED = "appealed", "Appealed"
    CANCELLED = "cancelled", "Cancelled"
    EXPIRED = "expired", "Expired"


class AssessmentType(models.TextChoices):
    OBJECTIVE = "Objective", "Objective"
    PERFORMANCE = "Performance", "Performance"
    PRE_ASSESSMENT = "Pre-assessment", "Pre-assessment"
    CERTIFICATION = "Certification", "Certification"
    LAB = "Lab", "Lab"
    EXTERNAL_VENDOR = "External vendor assessment", "External vendor assessment"


class StudentProfile(TimestampedModel):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    program = models.ForeignKey(
        "Program",
        on_delete=models.PROTECT,
        related_name="students",
        null=True,
        blank=True,
    )
    program_name = models.CharField(max_length=160)
    external_ref = models.CharField(max_length=80, unique=True)

    def __str__(self) -> str:
        return f"{self.user.get_full_name()} - {self.program_name}"


class Program(TimestampedModel):
    code = models.CharField(max_length=40, unique=True)
    title = models.CharField(max_length=160)
    credential = models.CharField(max_length=80)
    description = models.TextField(blank=True)

    def __str__(self) -> str:
        return self.title


class Course(TimestampedModel):
    program = models.ForeignKey(
        Program,
        on_delete=models.PROTECT,
        related_name="courses",
        null=True,
        blank=True,
    )
    code = models.CharField(max_length=24, unique=True)
    title = models.CharField(max_length=180)
    description = models.TextField(blank=True)

    def __str__(self) -> str:
        return f"{self.code} {self.title}"


class Competency(TimestampedModel):
    key = models.CharField(max_length=80, unique=True)
    title = models.CharField(max_length=180)
    plain_language = models.TextField()
    courses = models.ManyToManyField(Course, related_name="competencies", blank=True)

    def __str__(self) -> str:
        return self.title


class LearningUnit(TimestampedModel):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="learning_units")
    key = models.CharField(max_length=80, unique=True)
    title = models.CharField(max_length=180)
    description = models.TextField(blank=True)
    competencies = models.ManyToManyField(Competency, related_name="learning_units", blank=True)

    def __str__(self) -> str:
        return self.title


class DegreePlan(TimestampedModel):
    student = models.ForeignKey(
        StudentProfile, on_delete=models.CASCADE, related_name="degree_plans"
    )
    program = models.ForeignKey(
        Program,
        on_delete=models.PROTECT,
        related_name="degree_plans",
        null=True,
        blank=True,
    )
    program_name = models.CharField(max_length=160)
    active = models.BooleanField(default=True)


class DegreePlanItem(TimestampedModel):
    degree_plan = models.ForeignKey(DegreePlan, on_delete=models.CASCADE, related_name="items")
    course = models.ForeignKey(Course, on_delete=models.PROTECT)
    status = models.CharField(
        max_length=40, choices=CourseState.choices, default=CourseState.NOT_STARTED
    )
    term_label = models.CharField(max_length=80, blank=True)
    blocker_reason = models.CharField(max_length=240, blank=True)


class ImmutableDegreePlanHistoryQuerySet(models.QuerySet):
    def update(self, **kwargs):
        raise ValidationError("Degree plan history entries are immutable after creation.")

    def delete(self):
        raise ValidationError("Degree plan history entries cannot be deleted.")


class DegreePlanHistoryEntry(models.Model):
    objects = ImmutableDegreePlanHistoryQuerySet.as_manager()

    degree_plan = models.ForeignKey(
        DegreePlan, on_delete=models.PROTECT, related_name="history_entries"
    )
    degree_plan_item = models.ForeignKey(
        DegreePlanItem,
        on_delete=models.PROTECT,
        related_name="history_entries",
        null=True,
        blank=True,
    )
    student = models.ForeignKey(
        StudentProfile, on_delete=models.PROTECT, related_name="degree_plan_history"
    )
    actor_id = models.CharField(max_length=120)
    action = models.CharField(max_length=120)
    source_system = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    previous_state = EncryptedJSONField(default=dict, blank=True)
    new_state = EncryptedJSONField(default=dict, blank=True)
    reason = EncryptedTextField()
    recorded_at = models.DateTimeField(default=timezone.now)
    trace = models.CharField(max_length=80, default="REQ-297:service-plan-history")

    class Meta:
        ordering = ["-recorded_at", "-id"]
        constraints = [
            models.UniqueConstraint(
                fields=["degree_plan", "correlation_id"],
                name="unique_degree_plan_history_correlation",
            )
        ]

    @classmethod
    def record_change(
        cls,
        *,
        degree_plan: DegreePlan,
        actor_id: str,
        action: str,
        source_system: str,
        correlation_id: str,
        previous_state: dict,
        new_state: dict,
        reason: str,
        degree_plan_item: DegreePlanItem | None = None,
    ) -> "DegreePlanHistoryEntry":
        if degree_plan_item and degree_plan_item.degree_plan_id != degree_plan.id:
            raise ValidationError("Degree plan history item must belong to the degree plan.")

        history_entry = cls.objects.create(
            degree_plan=degree_plan,
            degree_plan_item=degree_plan_item,
            student=degree_plan.student,
            actor_id=actor_id.strip(),
            action=action.strip(),
            source_system=source_system.strip(),
            correlation_id=correlation_id.strip(),
            previous_state=previous_state,
            new_state=new_state,
            reason=reason.strip(),
        )
        AuditEvent.record_domain_event(
            actor_id=history_entry.actor_id,
            subject_id=f"degree-plan:{degree_plan.pk}",
            action=history_entry.action,
            event_category="degree_plan_change",
            source_system=history_entry.source_system,
            correlation_id=history_entry.correlation_id,
            previous_state=previous_state,
            new_state={
                **new_state,
                "history_entry_id": history_entry.pk,
                "degree_plan_item_id": degree_plan_item.pk if degree_plan_item else None,
                "trace": history_entry.trace,
            },
            reason=history_entry.reason,
        )
        return history_entry

    def save(self, *args, **kwargs):
        if self.pk:
            raise ValidationError("Degree plan history entries are immutable after creation.")
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValidationError("Degree plan history entries cannot be deleted.")


class MentorInteractionVisibility(models.TextChoices):
    MENTOR_PRIVATE = "mentor_private", "Mentor Private"
    STUDENT_SHARED = "student_shared", "Student Shared"


class MentorInteractionDeliveryStatus(models.TextChoices):
    RECORDED = "recorded", "Recorded"
    DELIVERED = "delivered", "Delivered"
    FAILED = "failed", "Failed"


class MentorStudentAssignment(TimestampedModel):
    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="mentor_assignments",
    )
    mentor_id = models.CharField(max_length=120)
    mentor_name = models.CharField(max_length=160)
    active = models.BooleanField(default=True)
    assigned_at = models.DateTimeField(default=timezone.now)
    source_system = models.CharField(max_length=80, default="night-owl-api")

    class Meta:
        ordering = ["mentor_id", "student_id"]
        indexes = [
            models.Index(fields=["mentor_id", "active"], name="mentor_assignment_scope_idx"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["mentor_id", "student"],
                name="unique_mentor_student_assignment",
            )
        ]

    def clean(self):
        self.mentor_id = self.mentor_id.strip()
        self.mentor_name = self.mentor_name.strip()
        self.source_system = self.source_system.strip()
        if not self.mentor_id:
            raise ValidationError("Mentor identity is required.")
        if not self.mentor_name:
            raise ValidationError("Mentor display name is required.")
        if not self.source_system:
            raise ValidationError("Mentor assignment source system is required.")


class MentorInteraction(TimestampedModel):
    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="mentor_interactions",
    )
    mentor_id = models.CharField(max_length=120)
    mentor_name = models.CharField(max_length=160)
    interaction_type = models.CharField(max_length=80)
    channel = models.CharField(max_length=80)
    occurred_at = models.DateTimeField(default=timezone.now)
    body = EncryptedTextField()
    student_summary = EncryptedTextField(blank=True)
    visibility = models.CharField(
        max_length=40,
        choices=MentorInteractionVisibility.choices,
        default=MentorInteractionVisibility.MENTOR_PRIVATE,
    )
    privacy_classification = models.CharField(
        max_length=80,
        default="student_support_private",
    )
    access_scope = models.CharField(
        max_length=80,
        default="assigned_mentor_and_authorized_support",
    )
    retention_policy = models.CharField(
        max_length=80,
        default="mentor-interaction-retention-v1",
    )
    delivery_status = models.CharField(
        max_length=40,
        choices=MentorInteractionDeliveryStatus.choices,
        default=MentorInteractionDeliveryStatus.RECORDED,
    )
    delivery_failure_reason = EncryptedTextField(blank=True)
    source_system = models.CharField(max_length=80, default="night-owl-api")
    correlation_id = models.CharField(max_length=120, unique=True)
    trace = models.CharField(max_length=80, default="REQ-312:mentor-interaction-storage")

    class Meta:
        ordering = ["-occurred_at", "-id"]

    @classmethod
    @transaction.atomic
    def record_interaction(
        cls,
        *,
        student: StudentProfile,
        mentor_id: str,
        mentor_name: str,
        interaction_type: str,
        channel: str,
        body: str,
        correlation_id: str,
        occurred_at=None,
        student_summary: str = "",
        visibility: str = MentorInteractionVisibility.MENTOR_PRIVATE,
        delivery_status: str | None = None,
        delivery_failure_reason: str = "",
        source_system: str = "night-owl-api",
    ) -> "MentorInteraction":
        access_scope = (
            "student_visible"
            if visibility == MentorInteractionVisibility.STUDENT_SHARED
            else "assigned_mentor_and_authorized_support"
        )
        resolved_delivery_status = delivery_status or (
            MentorInteractionDeliveryStatus.DELIVERED
            if visibility == MentorInteractionVisibility.STUDENT_SHARED
            else MentorInteractionDeliveryStatus.RECORDED
        )
        interaction = cls(
            student=student,
            mentor_id=mentor_id.strip(),
            mentor_name=mentor_name.strip(),
            interaction_type=interaction_type.strip(),
            channel=channel.strip(),
            occurred_at=occurred_at or timezone.now(),
            body=body.strip(),
            student_summary=student_summary.strip(),
            visibility=visibility,
            access_scope=access_scope,
            delivery_status=resolved_delivery_status,
            delivery_failure_reason=delivery_failure_reason.strip(),
            source_system=source_system.strip(),
            correlation_id=correlation_id.strip(),
        )
        interaction.full_clean()
        interaction.save()
        AuditEvent.record_domain_event(
            actor_id=interaction.mentor_id,
            subject_id=interaction.student.external_ref,
            action="mentor.interaction_recorded",
            event_category="mentor_approval",
            source_system=interaction.source_system,
            correlation_id=interaction.correlation_id,
            previous_state={},
            new_state={
                "interaction_id": interaction.pk,
                "interaction_type": interaction.interaction_type,
                "channel": interaction.channel,
                "visibility": interaction.visibility,
                "privacy_classification": interaction.privacy_classification,
                "access_scope": interaction.access_scope,
                "retention_policy": interaction.retention_policy,
                "delivery_status": interaction.delivery_status,
                "delivery_status_trace": "REQ-316:service-records-delivery-status",
                "trace": interaction.trace,
            },
            reason="Mentor interaction stored with privacy controls.",
        )
        interaction.mentor_interaction_event = LearningEvent.objects.create(
            event_id=uuid.uuid4(),
            event_type="mentor.student_contacted",
            actor_id=interaction.mentor_id,
            subject_id=interaction.student.external_ref,
            occurred_at=interaction.occurred_at,
            source_service=interaction.source_system,
            correlation_id=interaction.correlation_id,
            schema_version="1.0.0",
            payload={
                "event_domain": "mentor_interaction",
                "interaction_id": interaction.pk,
                "interaction_type": interaction.interaction_type,
                "channel": interaction.channel,
                "visibility": interaction.visibility,
                "privacy_classification": interaction.privacy_classification,
                "access_scope": interaction.access_scope,
                "retention_policy": interaction.retention_policy,
                "delivery_status": interaction.delivery_status,
                "delivery_status_trace": "REQ-316:service-records-delivery-status",
                "previous_state": {},
                "new_state": {
                    "interaction_recorded": True,
                    "visibility": interaction.visibility,
                    "access_scope": interaction.access_scope,
                    "delivery_status": interaction.delivery_status,
                },
                "reason": "Mentor interaction was recorded by the mentor support service.",
                "trace": "REQ-313:mentor-interaction-events",
            },
        )
        IntegrationOutboxEvent.objects.create(event=interaction.mentor_interaction_event)
        return interaction

    def clean(self):
        if not self.mentor_id.strip():
            raise ValidationError("Mentor identity is required.")
        if not self.mentor_name.strip():
            raise ValidationError("Mentor display name is required.")
        if not self.interaction_type.strip():
            raise ValidationError("Mentor interaction type is required.")
        if not self.channel.strip():
            raise ValidationError("Mentor interaction channel is required.")
        if not self.body.strip():
            raise ValidationError("Mentor interaction body is required.")
        if not self.correlation_id.strip():
            raise ValidationError("Mentor interaction correlation ID is required.")
        if (
            self.visibility == MentorInteractionVisibility.STUDENT_SHARED
            and not self.student_summary.strip()
        ):
            raise ValidationError("Student-shared mentor interactions require a student summary.")
        expected_access_scope = (
            "student_visible"
            if self.visibility == MentorInteractionVisibility.STUDENT_SHARED
            else "assigned_mentor_and_authorized_support"
        )
        if self.access_scope != expected_access_scope:
            raise ValidationError("Mentor interaction access scope must match visibility.")
        if (
            self.delivery_status == MentorInteractionDeliveryStatus.FAILED
            and not self.delivery_failure_reason.strip()
        ):
            raise ValidationError("Failed mentor interaction delivery requires a failure reason.")
        if (
            self.delivery_status != MentorInteractionDeliveryStatus.FAILED
            and self.delivery_failure_reason.strip()
        ):
            raise ValidationError(
                "Only failed mentor interaction delivery can include a failure reason."
            )


class StudentProgressAnalytics(TimestampedModel):
    ANALYTICS_TRACE = "REQ-196:student-progress-analytics"
    ANALYTICS_FIELDS = (
        "student",
        "program",
        "snapshot_date",
        "active_course_count",
        "completed_course_count",
        "competencies_demonstrated_count",
        "progress_percent",
        "source_system",
        "correlation_id",
        "trace",
    )

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="progress_analytics",
    )
    program = models.ForeignKey(
        Program,
        on_delete=models.PROTECT,
        related_name="progress_analytics",
    )
    snapshot_date = models.DateField()
    active_course_count = models.PositiveIntegerField(default=0)
    completed_course_count = models.PositiveIntegerField(default=0)
    competencies_demonstrated_count = models.PositiveIntegerField(default=0)
    progress_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    source_system = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    trace = models.CharField(max_length=80, default=ANALYTICS_TRACE)

    class Meta:
        ordering = ["-snapshot_date", "student_id"]
        indexes = [
            models.Index(fields=["student", "snapshot_date"], name="student_progress_student_idx"),
            models.Index(fields=["program", "snapshot_date"], name="student_progress_program_idx"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "program", "snapshot_date"],
                name="unique_student_progress_snapshot",
            )
        ]


class CourseEngagementAnalytics(TimestampedModel):
    ANALYTICS_TRACE = "REQ-196:course-engagement-analytics"
    ANALYTICS_FIELDS = (
        "student",
        "course",
        "snapshot_date",
        "learning_event_count",
        "active_minutes",
        "completed_unit_count",
        "engagement_score",
        "last_activity_at",
        "source_system",
        "correlation_id",
        "trace",
    )

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="course_engagement_analytics",
    )
    course = models.ForeignKey(
        Course,
        on_delete=models.PROTECT,
        related_name="engagement_analytics",
    )
    snapshot_date = models.DateField()
    learning_event_count = models.PositiveIntegerField(default=0)
    active_minutes = models.PositiveIntegerField(default=0)
    completed_unit_count = models.PositiveIntegerField(default=0)
    engagement_score = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    last_activity_at = models.DateTimeField(null=True, blank=True)
    source_system = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    trace = models.CharField(max_length=80, default=ANALYTICS_TRACE)

    class Meta:
        ordering = ["-snapshot_date", "student_id", "course_id"]
        indexes = [
            models.Index(fields=["student", "snapshot_date"], name="course_engage_student_idx"),
            models.Index(fields=["course", "snapshot_date"], name="course_engage_course_idx"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "course", "snapshot_date"],
                name="unique_course_engage_snapshot",
            )
        ]


class CompetencyMasteryAnalytics(TimestampedModel):
    ANALYTICS_TRACE = "REQ-196:competency-mastery-analytics"
    ANALYTICS_FIELDS = (
        "student",
        "competency",
        "snapshot_date",
        "state",
        "evidence_count",
        "demonstrated_evidence_count",
        "mastery_percent",
        "last_demonstrated_at",
        "source_system",
        "correlation_id",
        "trace",
    )

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="competency_mastery_analytics",
    )
    competency = models.ForeignKey(
        Competency,
        on_delete=models.PROTECT,
        related_name="mastery_analytics",
    )
    snapshot_date = models.DateField()
    state = models.CharField(
        max_length=40,
        choices=CompetencyState.choices,
        default=CompetencyState.NOT_STARTED,
    )
    evidence_count = models.PositiveIntegerField(default=0)
    demonstrated_evidence_count = models.PositiveIntegerField(default=0)
    mastery_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    last_demonstrated_at = models.DateTimeField(null=True, blank=True)
    source_system = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    trace = models.CharField(max_length=80, default=ANALYTICS_TRACE)

    class Meta:
        ordering = ["-snapshot_date", "student_id", "competency_id"]
        indexes = [
            models.Index(fields=["student", "snapshot_date"], name="comp_mastery_student_idx"),
            models.Index(fields=["competency", "snapshot_date"], name="comp_mastery_comp_idx"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "competency", "snapshot_date"],
                name="unique_comp_mastery_snapshot",
            )
        ]


class AssessmentOutcomeAnalytics(TimestampedModel):
    ANALYTICS_TRACE = "REQ-196:assessment-outcome-analytics"
    ANALYTICS_FIELDS = (
        "student",
        "assessment",
        "attempt",
        "snapshot_date",
        "attempt_state",
        "attempt_number",
        "normalized_score",
        "passed",
        "result_status",
        "evaluated_at",
        "source_system",
        "correlation_id",
        "trace",
    )

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="assessment_outcome_analytics",
    )
    assessment = models.ForeignKey(
        "Assessment",
        on_delete=models.PROTECT,
        related_name="outcome_analytics",
    )
    attempt = models.ForeignKey(
        "AssessmentAttempt",
        on_delete=models.PROTECT,
        related_name="outcome_analytics",
    )
    snapshot_date = models.DateField()
    attempt_state = models.CharField(
        max_length=40,
        choices=AssessmentAttemptState.choices,
        default=AssessmentAttemptState.NOT_STARTED,
    )
    attempt_number = models.PositiveIntegerField(default=1)
    normalized_score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    passed = models.BooleanField(null=True, blank=True)
    result_status = models.CharField(max_length=40, blank=True)
    evaluated_at = models.DateTimeField(null=True, blank=True)
    source_system = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    trace = models.CharField(max_length=80, default=ANALYTICS_TRACE)

    class Meta:
        ordering = ["-snapshot_date", "student_id", "assessment_id", "attempt_number"]
        indexes = [
            models.Index(fields=["student", "snapshot_date"], name="assess_outcome_student_idx"),
            models.Index(fields=["assessment", "snapshot_date"], name="assess_outcome_assess_idx"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["attempt", "snapshot_date"],
                name="unique_assess_outcome_snapshot",
            )
        ]


class SupportActivityAnalytics(TimestampedModel):
    ANALYTICS_TRACE = "REQ-196:support-activity-analytics"
    ANALYTICS_FIELDS = (
        "student",
        "snapshot_date",
        "support_role",
        "support_channel",
        "interaction_count",
        "open_case_count",
        "resolved_case_count",
        "escalation_count",
        "last_activity_at",
        "source_system",
        "correlation_id",
        "trace",
    )

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="support_activity_analytics",
    )
    snapshot_date = models.DateField()
    support_role = models.CharField(max_length=80)
    support_channel = models.CharField(max_length=80)
    interaction_count = models.PositiveIntegerField(default=0)
    open_case_count = models.PositiveIntegerField(default=0)
    resolved_case_count = models.PositiveIntegerField(default=0)
    escalation_count = models.PositiveIntegerField(default=0)
    last_activity_at = models.DateTimeField(null=True, blank=True)
    source_system = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    trace = models.CharField(max_length=80, default=ANALYTICS_TRACE)

    class Meta:
        ordering = ["-snapshot_date", "student_id", "support_role", "support_channel"]
        indexes = [
            models.Index(fields=["student", "snapshot_date"], name="support_activity_student_idx"),
            models.Index(
                fields=["support_role", "snapshot_date"],
                name="support_activity_role_idx",
            ),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "snapshot_date", "support_role", "support_channel"],
                name="unique_support_activity_snapshot",
            )
        ]


class Assessment(TimestampedModel):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="assessments")
    title = models.CharField(max_length=180)
    assessment_type = models.CharField(max_length=60, choices=AssessmentType.choices)
    competencies = models.ManyToManyField(Competency, related_name="assessments", blank=True)


class AssessmentRubricDimension(TimestampedModel):
    assessment = models.ForeignKey(
        Assessment,
        on_delete=models.CASCADE,
        related_name="rubric_dimensions",
    )
    key = models.CharField(max_length=80)
    label = models.CharField(max_length=180)
    description = models.TextField(blank=True)
    competencies = models.ManyToManyField(Competency, related_name="rubric_dimensions", blank=True)

    class Meta:
        ordering = ["assessment_id", "key"]
        constraints = [
            models.UniqueConstraint(
                fields=["assessment", "key"],
                name="unique_rubric_dimension_per_assessment",
            )
        ]

    def __str__(self) -> str:
        return f"{self.assessment.title} - {self.label}"


class AssessmentAttempt(TimestampedModel):
    assessment = models.ForeignKey(Assessment, on_delete=models.PROTECT, related_name="attempts")
    student = models.ForeignKey(
        StudentProfile, on_delete=models.CASCADE, related_name="assessment_attempts"
    )
    state = models.CharField(
        max_length=40,
        choices=AssessmentAttemptState.choices,
        default=AssessmentAttemptState.ELIGIBLE,
    )
    attempt_number = models.PositiveIntegerField(default=1)
    normalized_score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    result_source = models.CharField(max_length=120, blank=True)
    raw_result_ref = models.CharField(max_length=160, blank=True)
    result_status = models.CharField(max_length=40, blank=True)
    result_recorded_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["assessment", "student", "attempt_number"],
                name="unique_student_assessment_attempt_number",
            )
        ]


class ImmutableAssessmentAttemptHistoryQuerySet(models.QuerySet):
    def update(self, **kwargs):
        raise ValidationError("Assessment attempt history entries are immutable after creation.")

    def delete(self):
        raise ValidationError("Assessment attempt history entries cannot be deleted.")


class AssessmentAttemptHistoryEntry(models.Model):
    objects = ImmutableAssessmentAttemptHistoryQuerySet.as_manager()

    attempt = models.ForeignKey(
        AssessmentAttempt,
        on_delete=models.PROTECT,
        related_name="history_entries",
    )
    assessment = models.ForeignKey(
        Assessment,
        on_delete=models.PROTECT,
        related_name="attempt_history_entries",
    )
    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="assessment_attempt_history",
    )
    actor_id = models.CharField(max_length=120)
    source_system = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    attempt_number = models.PositiveIntegerField()
    previous_state = EncryptedJSONField(default=dict, blank=True)
    new_state = EncryptedJSONField(default=dict, blank=True)
    result_source = models.CharField(max_length=120, blank=True)
    raw_result_ref = models.CharField(max_length=160, blank=True)
    result_status = models.CharField(max_length=40, blank=True)
    recorded_at = models.DateTimeField(default=timezone.now)
    trace = models.CharField(max_length=80, default="REQ-306:immutable-attempt-history")

    class Meta:
        ordering = ["-recorded_at", "-id"]
        constraints = [
            models.UniqueConstraint(
                fields=["attempt", "correlation_id"],
                name="unique_attempt_history_correlation",
            )
        ]

    @classmethod
    def record_result_change(
        cls,
        *,
        attempt: AssessmentAttempt,
        actor_id: str,
        source_system: str,
        correlation_id: str,
        previous_state: dict,
        new_state: dict,
        recorded_at,
    ) -> "AssessmentAttemptHistoryEntry":
        return cls.objects.create(
            attempt=attempt,
            assessment=attempt.assessment,
            student=attempt.student,
            actor_id=actor_id.strip(),
            source_system=source_system.strip(),
            correlation_id=correlation_id.strip(),
            attempt_number=attempt.attempt_number,
            previous_state=previous_state,
            new_state=new_state,
            result_source=attempt.result_source,
            raw_result_ref=attempt.raw_result_ref,
            result_status=attempt.result_status,
            recorded_at=recorded_at,
        )

    def save(self, *args, **kwargs):
        if self.pk:
            raise ValidationError(
                "Assessment attempt history entries are immutable after creation."
            )
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValidationError("Assessment attempt history entries cannot be deleted.")


class CoachingReport(TimestampedModel):
    attempt = models.OneToOneField(
        AssessmentAttempt,
        on_delete=models.CASCADE,
        related_name="coaching_report",
    )
    student = models.ForeignKey(
        StudentProfile, on_delete=models.CASCADE, related_name="coaching_reports"
    )
    result_state = models.CharField(max_length=40, choices=AssessmentAttemptState.choices)
    summary = EncryptedTextField()
    strengths = EncryptedJSONField(default=list, blank=True)
    improvement_areas = EncryptedJSONField(default=list, blank=True)
    next_steps = EncryptedJSONField(default=list, blank=True)
    recommendations = EncryptedJSONField(default=list, blank=True)
    generated_at = models.DateTimeField(default=timezone.now)
    source_system = models.CharField(max_length=80)
    source_ref = models.CharField(max_length=160)
    correlation_id = models.CharField(max_length=120)
    trace = models.CharField(max_length=80, default="REQ-105:coaching-report-upsert")


class Evidence(TimestampedModel):
    UPDATE_TRACE = "REQ-616:competency-evidence-update"
    UPDATE_FIELDS = (
        "competency_update_actor_id",
        "competency_update_source_system",
        "competency_update_correlation_id",
        "competency_update_final_evaluation_state",
        "competency_update_trace",
    )

    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name="evidence")
    attempt = models.ForeignKey(
        AssessmentAttempt, on_delete=models.PROTECT, related_name="evidence"
    )
    competencies = models.ManyToManyField(Competency, related_name="evidence")
    state = models.CharField(max_length=40, choices=CompetencyState.choices)
    source_ref = models.CharField(max_length=160)
    authenticity_method = models.CharField(max_length=40, blank=True)
    authenticity_source = models.CharField(max_length=160, blank=True)
    authenticity_verified_at = models.DateTimeField(null=True, blank=True)
    authenticity_details = EncryptedJSONField(default=dict, blank=True)
    competency_update_actor_id = models.CharField(max_length=120, blank=True)
    competency_update_source_system = models.CharField(max_length=80, blank=True)
    competency_update_correlation_id = models.CharField(max_length=120, blank=True)
    competency_update_final_evaluation_state = models.CharField(max_length=40, blank=True)
    competency_update_trace = models.CharField(max_length=80, default=UPDATE_TRACE)


class SubmissionVersion(TimestampedModel):
    attempt = models.ForeignKey(
        AssessmentAttempt,
        on_delete=models.PROTECT,
        related_name="submission_versions",
    )
    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="submission_versions",
    )
    version_number = models.PositiveIntegerField()
    state = models.CharField(max_length=40, choices=AssessmentAttemptState.choices)
    source_ref = models.CharField(max_length=160)
    submitted_at = models.DateTimeField(default=timezone.now)
    submitted_by = models.CharField(max_length=120)
    source_system = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    artifact_refs = EncryptedJSONField(default=list, blank=True)
    artifact_storage = EncryptedJSONField(default=list, blank=True)
    result_ref = models.CharField(max_length=160, blank=True)
    result_state = models.CharField(max_length=40, blank=True)
    trace = models.CharField(max_length=80, default="REQ-117:submission-version-history")

    class Meta:
        ordering = ["version_number", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["attempt", "version_number"],
                name="unique_submission_version_per_attempt",
            ),
            models.UniqueConstraint(
                fields=["attempt", "correlation_id"],
                name="unique_submission_idempotency_per_attempt",
            ),
        ]

    @classmethod
    def create_next_for_attempt(
        cls,
        *,
        attempt: AssessmentAttempt,
        submitted_by: str,
        source_system: str,
        correlation_id: str,
        source_ref: str,
        artifact_refs: list[str] | None = None,
        state: str | None = None,
        result_ref: str = "",
        result_state: str = "",
    ) -> "SubmissionVersion":
        latest_version = (
            cls.objects.filter(attempt=attempt)
            .order_by("-version_number")
            .values_list(
                "version_number",
                flat=True,
            )
            .first()
            or 0
        )
        return cls.objects.create(
            attempt=attempt,
            student=attempt.student,
            version_number=latest_version + 1,
            state=state or attempt.state,
            source_ref=source_ref,
            submitted_by=submitted_by,
            source_system=source_system,
            correlation_id=correlation_id,
            artifact_refs=artifact_refs or [],
            artifact_storage=build_encrypted_artifact_storage_records(
                artifact_refs=artifact_refs or [],
                source_system=source_system,
                correlation_id=correlation_id,
            ),
            result_ref=result_ref,
            result_state=result_state,
        )


class SubmissionIntegrityConcern(TimestampedModel):
    attempt = models.ForeignKey(
        AssessmentAttempt,
        on_delete=models.PROTECT,
        related_name="integrity_concerns",
    )
    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="submission_integrity_concerns",
    )
    source_ref = models.CharField(max_length=160)
    category = models.CharField(max_length=80)
    severity = models.CharField(max_length=20)
    status = models.CharField(max_length=40, default="flagged")
    flagged_by = models.CharField(max_length=120)
    flagged_at = models.DateTimeField(default=timezone.now)
    reason = EncryptedTextField()
    required_action = EncryptedTextField()
    trace = models.CharField(max_length=80, default="REQ-153:submission-integrity-concern")

    class Meta:
        ordering = ["-flagged_at", "-id"]

    @classmethod
    def flag_for_attempt(
        cls,
        *,
        attempt: AssessmentAttempt,
        source_ref: str,
        category: str,
        severity: str,
        flagged_by: str,
        reason: str,
        required_action: str,
    ) -> "SubmissionIntegrityConcern":
        concern = cls.objects.create(
            attempt=attempt,
            student=attempt.student,
            source_ref=source_ref,
            category=category.strip(),
            severity=severity.strip(),
            flagged_by=flagged_by.strip(),
            reason=reason.strip(),
            required_action=required_action.strip(),
        )
        AuditEvent.record_domain_event(
            actor_id=concern.flagged_by,
            subject_id=concern.source_ref,
            action="assessment.integrity_concern_flagged",
            event_category="admin_action",
            source_system="night-owl-api",
            correlation_id=f"integrity-concern-{concern.pk}",
            previous_state={"attempt_state": attempt.state},
            new_state={
                "integrity_concern_status": concern.status,
                "severity": concern.severity,
            },
            reason=concern.reason,
        )
        return concern


class ImmutableEvidenceTrailQuerySet(models.QuerySet):
    def update(self, **kwargs):
        raise ValidationError("Mastery evidence trail entries are immutable after creation.")

    def delete(self):
        raise ValidationError("Mastery evidence trail entries cannot be deleted.")


class MasteryEvidenceTrailEntry(models.Model):
    objects = ImmutableEvidenceTrailQuerySet.as_manager()

    evidence = models.ForeignKey(Evidence, on_delete=models.PROTECT, related_name="mastery_trail")
    student = models.ForeignKey(
        StudentProfile, on_delete=models.PROTECT, related_name="mastery_trail"
    )
    attempt = models.ForeignKey(
        AssessmentAttempt, on_delete=models.PROTECT, related_name="mastery_trail"
    )
    competency = models.ForeignKey(
        Competency, on_delete=models.PROTECT, related_name="mastery_trail"
    )
    source_ref = models.CharField(max_length=160)
    demonstrated_at = models.DateTimeField(default=timezone.now)
    actor_id = models.CharField(max_length=120)
    source_system = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    artifact_refs = EncryptedJSONField(default=list, blank=True)
    rubric_snapshot = EncryptedJSONField(default=dict, blank=True)
    evidence_hash = models.CharField(max_length=64, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-demonstrated_at", "-id"]

    @classmethod
    def create_for_demonstrated_evidence(
        cls,
        *,
        evidence: Evidence,
        actor_id: str,
        source_system: str,
        correlation_id: str,
        artifact_refs: list[str] | None = None,
        rubric_snapshot: dict | None = None,
    ) -> list["MasteryEvidenceTrailEntry"]:
        if evidence.state != CompetencyState.DEMONSTRATED:
            raise ValidationError("Mastery evidence trail entries require demonstrated evidence.")

        demonstrated_at = timezone.now()
        entries = []
        for competency in evidence.competencies.all():
            entry = cls(
                evidence=evidence,
                student=evidence.student,
                attempt=evidence.attempt,
                competency=competency,
                source_ref=evidence.source_ref,
                demonstrated_at=demonstrated_at,
                actor_id=actor_id,
                source_system=source_system,
                correlation_id=correlation_id,
                artifact_refs=artifact_refs or [],
                rubric_snapshot=rubric_snapshot or {},
            )
            entry.evidence_hash = entry._calculate_hash()
            entry.save()
            entries.append(entry)
        return entries

    def save(self, *args, **kwargs):
        if self.pk:
            raise ValidationError("Mastery evidence trail entries are immutable after creation.")
        if not self.evidence_hash:
            self.evidence_hash = self._calculate_hash()
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValidationError("Mastery evidence trail entries cannot be deleted.")

    def _calculate_hash(self) -> str:
        payload = {
            "evidence_id": self.evidence_id,
            "student_id": self.student_id,
            "attempt_id": self.attempt_id,
            "competency_id": self.competency_id,
            "source_ref": self.source_ref,
            "demonstrated_at": self.demonstrated_at.isoformat(),
            "actor_id": self.actor_id,
            "source_system": self.source_system,
            "correlation_id": self.correlation_id,
            "artifact_refs": self.artifact_refs,
            "rubric_snapshot": self.rubric_snapshot,
        }
        encoded_payload = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode()
        return hashlib.sha256(encoded_payload).hexdigest()


class AppendOnlyLearningEventQuerySet(models.QuerySet):
    def update(self, **kwargs):
        raise ValidationError("Raw learning events are append-only and cannot be updated.")

    def delete(self):
        raise ValidationError("Raw learning events are append-only and cannot be deleted.")


class LearningEvent(models.Model):
    FOUNDATION_TRACE = "REQ-504:event-model-foundation"
    FOUNDATION_FIELDS = (
        "event_id",
        "event_type",
        "actor_id",
        "subject_id",
        "occurred_at",
        "source_service",
        "correlation_id",
        "schema_version",
        "payload",
    )

    objects = AppendOnlyLearningEventQuerySet.as_manager()

    event_id = models.UUIDField(unique=True)
    event_type = models.CharField(max_length=120)
    actor_id = models.CharField(max_length=120)
    subject_id = models.CharField(max_length=120)
    occurred_at = models.DateTimeField()
    source_service = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    schema_version = models.CharField(max_length=20, default="1.0.0")
    payload = EncryptedJSONField(default=dict, blank=True)

    def save(self, *args, **kwargs):
        if self.pk:
            raise ValidationError("Raw learning events are append-only and cannot be updated.")
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValidationError("Raw learning events are append-only and cannot be deleted.")


class CanonicalEventIdempotencyKey(models.Model):
    """Database-enforced correlation reservation for accepted activity events."""

    correlation_id = models.CharField(max_length=120, unique=True)
    event = models.OneToOneField(
        LearningEvent,
        on_delete=models.PROTECT,
        related_name="canonical_idempotency_key",
    )
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ["created_at", "id"]


class ImmutableAuditEventQuerySet(models.QuerySet):
    def update(self, **kwargs):
        raise ValidationError(
            "Audit events are immutable and cannot be updated by application users."
        )

    def delete(self):
        raise ValidationError(
            "Audit events are immutable and cannot be deleted by application users."
        )


class AuditEvent(models.Model):
    FOUNDATION_TRACE = "REQ-502:audit-log-foundation"
    REQ_223_TRACE = "REQ-223:audited-domain-actions"
    REQ_223_REQUIRED_EVENT_CATEGORIES = {
        "degree_plan_change": "degree-plan changes",
        "assessment_eligibility_decision": "assessment eligibility decisions",
        "assessment_submission": "assessment submissions",
        "assessment_result": "assessment results",
        "competency_state_change": "competency state changes",
        "mentor_approval": "mentor approvals",
        "retake_approval": "retake approvals",
        "appeal": "appeals",
        "role_change": "role changes",
        "admin_action": "admin actions",
    }
    REQ_223_REQUIRED_EVENT_ACTIONS = {
        "degree_plan_change": (
            "degree_plan.created",
            "degree_plan.updated",
            "degree_plan.deleted",
            "degree_plan.item_created",
            "degree_plan.item_updated",
            "degree_plan.item_deleted",
            "degree_plan.item_status_changed",
        ),
        "assessment_eligibility_decision": ("assessment.eligibility_decided",),
        "assessment_submission": ("assessment.submission_created",),
        "assessment_result": ("assessment.result.ingested",),
        "competency_state_change": ("competency.state_changed",),
        "mentor_approval": ("mentor.approval_recorded",),
        "retake_approval": ("assessment.retake_requested", "assessment.retake_approved"),
        "appeal": ("assessment.appeal_requested", "assessment.appeal_decided"),
        "role_change": ("identity.role_changed", "role.changed"),
        "admin_action": ("admin.action_performed", "admin.action_recorded"),
    }
    REQ_223_CANONICAL_EVENT_TYPES = {
        "degree_plan_change": (
            "degree_plan.course_added",
            "degree_plan.course_completed",
            "degree_plan.acceleration_requested",
            "degree_plan.acceleration_approved",
            "degree_plan.acceleration_denied",
            "degree_plan.acceleration_modified",
            "degree_plan.term_plan_modified",
        ),
        "assessment_eligibility_decision": ("assessment.eligibility_checked",),
        "assessment_submission": ("assessment.submitted",),
        "assessment_result": ("assessment.result_received",),
        "competency_state_change": ("competency.state_changed",),
        "mentor_approval": ("mentor.approval_recorded",),
        "retake_approval": ("assessment.retake_requested", "assessment.retake_approved"),
        "appeal": ("assessment.appeal_requested", "assessment.appeal_decided"),
        "role_change": ("role.changed",),
        "admin_action": ("admin.action_recorded",),
    }
    FOUNDATION_FIELDS = (
        "actor_id",
        "subject_id",
        "action",
        "occurred_at",
        "source_system",
        "correlation_id",
        "previous_state",
        "new_state",
        "reason",
        "trace",
    )

    objects = ImmutableAuditEventQuerySet.as_manager()

    actor_id = models.CharField(max_length=120)
    subject_id = models.CharField(max_length=120)
    action = models.CharField(max_length=120)
    occurred_at = models.DateTimeField(auto_now_add=True)
    source_system = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    previous_state = EncryptedJSONField(default=dict, blank=True)
    new_state = EncryptedJSONField(default=dict, blank=True)
    reason = EncryptedTextField(blank=True)
    trace = models.CharField(
        max_length=80,
        default="REQ-370:immutable-academic-audit-records",
    )

    def save(self, *args, **kwargs):
        if self.pk:
            raise ValidationError(
                "Audit events are immutable and cannot be updated by application users."
            )
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValidationError(
            "Audit events are immutable and cannot be deleted by application users."
        )

    @classmethod
    def record_domain_event(
        cls,
        *,
        actor_id: str,
        subject_id: str,
        action: str,
        event_category: str,
        source_system: str,
        correlation_id: str,
        previous_state: dict | None = None,
        new_state: dict | None = None,
        reason: str = "",
    ) -> "AuditEvent":
        normalized_category = event_category.strip()
        if normalized_category not in cls.REQ_223_REQUIRED_EVENT_CATEGORIES:
            raise ValidationError("Audit event category is not covered by REQ-223.")

        recorded_new_state = {
            **(new_state or {}),
            "event_category": normalized_category,
            "event_category_label": cls.REQ_223_REQUIRED_EVENT_CATEGORIES[normalized_category],
            "canonical_event_types": list(cls.REQ_223_CANONICAL_EVENT_TYPES[normalized_category]),
            "requirement": "REQ-223",
        }
        return cls.objects.create(
            actor_id=actor_id.strip(),
            subject_id=subject_id.strip(),
            action=action.strip(),
            source_system=source_system.strip(),
            correlation_id=correlation_id.strip(),
            previous_state=previous_state or {},
            new_state=recorded_new_state,
            reason=reason.strip(),
            trace=cls.REQ_223_TRACE,
        )

    @classmethod
    def record_mentor_approval(
        cls,
        *,
        actor_id: str,
        subject_id: str,
        approval_type: str,
        source_system: str,
        correlation_id: str,
        previous_state: dict | None = None,
        new_state: dict | None = None,
        reason: str = "",
    ) -> "AuditEvent":
        return cls.record_domain_event(
            actor_id=actor_id,
            subject_id=subject_id,
            action="mentor.approval_recorded",
            event_category="mentor_approval",
            source_system=source_system,
            correlation_id=correlation_id,
            previous_state=previous_state or {},
            new_state={
                **(new_state or {}),
                "approval_type": approval_type.strip(),
            },
            reason=reason,
        )

    @classmethod
    def record_retake_approval(
        cls,
        *,
        actor_id: str,
        subject_id: str,
        source_system: str,
        correlation_id: str,
        previous_state: dict | None = None,
        new_state: dict | None = None,
        reason: str = "",
    ) -> "AuditEvent":
        return cls.record_domain_event(
            actor_id=actor_id,
            subject_id=subject_id,
            action="assessment.retake_approved",
            event_category="retake_approval",
            source_system=source_system,
            correlation_id=correlation_id,
            previous_state=previous_state or {},
            new_state=new_state or {},
            reason=reason,
        )

    @classmethod
    def record_retake_request(
        cls,
        *,
        actor_id: str,
        subject_id: str,
        source_system: str,
        correlation_id: str,
        previous_state: dict | None = None,
        new_state: dict | None = None,
        reason: str = "",
    ) -> "AuditEvent":
        return cls.record_domain_event(
            actor_id=actor_id,
            subject_id=subject_id,
            action="assessment.retake_requested",
            event_category="retake_approval",
            source_system=source_system,
            correlation_id=correlation_id,
            previous_state=previous_state or {},
            new_state={
                **(new_state or {}),
                "approval_status": "requested",
            },
            reason=reason,
        )

    @classmethod
    def record_appeal(
        cls,
        *,
        actor_id: str,
        subject_id: str,
        source_system: str,
        correlation_id: str,
        action: str = "assessment.appeal_decided",
        previous_state: dict | None = None,
        new_state: dict | None = None,
        reason: str = "",
    ) -> "AuditEvent":
        return cls.record_domain_event(
            actor_id=actor_id,
            subject_id=subject_id,
            action=action,
            event_category="appeal",
            source_system=source_system,
            correlation_id=correlation_id,
            previous_state=previous_state or {},
            new_state=new_state or {},
            reason=reason,
        )

    @classmethod
    def record_role_change(
        cls,
        *,
        actor_id: str,
        subject_id: str,
        source_system: str,
        correlation_id: str,
        previous_state: dict | None = None,
        new_state: dict | None = None,
        reason: str = "",
    ) -> "AuditEvent":
        return cls.record_domain_event(
            actor_id=actor_id,
            subject_id=subject_id,
            action="role.changed",
            event_category="role_change",
            source_system=source_system,
            correlation_id=correlation_id,
            previous_state=previous_state or {},
            new_state=new_state or {},
            reason=reason,
        )

    @classmethod
    def record_admin_action(
        cls,
        *,
        actor_id: str,
        subject_id: str,
        source_system: str,
        correlation_id: str,
        previous_state: dict | None = None,
        new_state: dict | None = None,
        reason: str = "",
    ) -> "AuditEvent":
        return cls.record_domain_event(
            actor_id=actor_id,
            subject_id=subject_id,
            action="admin.action_recorded",
            event_category="admin_action",
            source_system=source_system,
            correlation_id=correlation_id,
            previous_state=previous_state or {},
            new_state=new_state or {},
            reason=reason,
        )


from .assessment_models import (  # noqa: E402,F401
    AssessmentArtifact,
    AssessmentArtifactState,
    AssessmentProcessingJob,
    AssessmentProcessingState,
    EvaluationDecision,
    StudentNotification,
    StudentNotificationState,
)
from .integration_models import (  # noqa: E402,F401
    IntegrationOutboxEvent,
    IntegrationOutboxState,
)
