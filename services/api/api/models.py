from django.conf import settings
from django.db import models


class TimestampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class CompetencyState(models.TextChoices):
    NOT_STARTED = "not_started", "Not Started"
    LEARNING = "learning", "Learning"
    READY = "ready", "Ready"
    SCHEDULED = "scheduled", "Scheduled"
    ATTEMPTED = "attempted", "Attempted"
    DEMONSTRATED = "demonstrated", "Demonstrated"
    NOT_DEMONSTRATED = "not_demonstrated", "Not Demonstrated"
    REVISION_NEEDED = "revision_needed", "Revision Needed"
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
    RETAKE_REQUESTED = "retake_requested", "Retake Requested"
    APPEALED = "appealed", "Appealed"
    CANCELLED = "cancelled", "Cancelled"
    EXPIRED = "expired", "Expired"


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
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name="degree_plans")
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
    status = models.CharField(max_length=40, choices=CourseState.choices, default=CourseState.NOT_STARTED)
    term_label = models.CharField(max_length=80, blank=True)
    blocker_reason = models.CharField(max_length=240, blank=True)


class Assessment(TimestampedModel):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="assessments")
    title = models.CharField(max_length=180)
    assessment_type = models.CharField(max_length=60)
    competencies = models.ManyToManyField(Competency, related_name="assessments", blank=True)


class AssessmentAttempt(TimestampedModel):
    assessment = models.ForeignKey(Assessment, on_delete=models.PROTECT, related_name="attempts")
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name="assessment_attempts")
    state = models.CharField(
        max_length=40,
        choices=AssessmentAttemptState.choices,
        default=AssessmentAttemptState.ELIGIBLE,
    )
    attempt_number = models.PositiveIntegerField(default=1)
    normalized_score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    result_source = models.CharField(max_length=120, blank=True)


class Evidence(TimestampedModel):
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name="evidence")
    attempt = models.ForeignKey(AssessmentAttempt, on_delete=models.PROTECT, related_name="evidence")
    competencies = models.ManyToManyField(Competency, related_name="evidence")
    state = models.CharField(max_length=40, choices=CompetencyState.choices)
    source_ref = models.CharField(max_length=160)


class LearningEvent(models.Model):
    event_id = models.UUIDField(unique=True)
    event_type = models.CharField(max_length=120)
    actor_id = models.CharField(max_length=120)
    subject_id = models.CharField(max_length=120)
    occurred_at = models.DateTimeField()
    source_service = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    schema_version = models.CharField(max_length=20, default="1.0.0")
    payload = models.JSONField(default=dict, blank=True)


class AuditEvent(models.Model):
    actor_id = models.CharField(max_length=120)
    subject_id = models.CharField(max_length=120)
    action = models.CharField(max_length=120)
    occurred_at = models.DateTimeField(auto_now_add=True)
    source_system = models.CharField(max_length=80)
    correlation_id = models.CharField(max_length=120)
    previous_state = models.JSONField(default=dict, blank=True)
    new_state = models.JSONField(default=dict, blank=True)
    reason = models.CharField(max_length=240, blank=True)
