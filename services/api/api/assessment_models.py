import uuid
from typing import Any, NoReturn

from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from .fields import EncryptedJSONField, EncryptedTextField
from .models import TimestampedModel


class AssessmentArtifactState(models.TextChoices):
    UPLOADED = "uploaded", "Uploaded"
    VERIFIED = "verified", "Verified"
    REJECTED = "rejected", "Rejected"


class AssessmentArtifact(TimestampedModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    submission = models.ForeignKey(
        "api.SubmissionVersion",
        on_delete=models.PROTECT,
        related_name="artifacts",
    )
    attempt = models.ForeignKey(
        "api.AssessmentAttempt",
        on_delete=models.PROTECT,
        related_name="artifacts",
    )
    student = models.ForeignKey(
        "api.StudentProfile",
        on_delete=models.PROTECT,
        related_name="assessment_artifacts",
    )
    display_name = EncryptedTextField()
    content_type = models.CharField(max_length=80)
    byte_size = models.PositiveIntegerField()
    sha256 = models.CharField(max_length=64)
    bucket = models.CharField(max_length=120)
    object_key = models.CharField(max_length=400, unique=True)
    state = models.CharField(
        max_length=20,
        choices=AssessmentArtifactState.choices,
        default=AssessmentArtifactState.UPLOADED,
    )

    class Meta:
        ordering = ["created_at", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["submission", "sha256"],
                name="unique_artifact_digest_per_submission",
            )
        ]


class AssessmentProcessingState(models.TextChoices):
    PENDING = "pending", "Pending"
    PROCESSING = "processing", "Processing"
    COMPLETED = "completed", "Completed"
    FAILED = "failed", "Failed"


class AssessmentProcessingJob(TimestampedModel):
    submission = models.OneToOneField(
        "api.SubmissionVersion",
        on_delete=models.PROTECT,
        related_name="processing_job",
    )
    evidence = models.OneToOneField(
        "api.Evidence",
        on_delete=models.PROTECT,
        related_name="processing_job",
        null=True,
        blank=True,
    )
    state = models.CharField(
        max_length=20,
        choices=AssessmentProcessingState.choices,
        default=AssessmentProcessingState.PENDING,
    )
    task_id = models.CharField(max_length=120, unique=True)
    attempt_count = models.PositiveIntegerField(default=0)
    error_code = models.CharField(max_length=80, blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)


class ImmutableEvaluationDecisionQuerySet(models.QuerySet["EvaluationDecision"]):
    def update(self, **kwargs: Any) -> NoReturn:
        raise ValidationError("Evaluation decisions are immutable after creation.")

    def delete(self) -> NoReturn:
        raise ValidationError("Evaluation decisions cannot be deleted.")


class EvaluationDecision(TimestampedModel):
    objects = ImmutableEvaluationDecisionQuerySet.as_manager()

    evidence = models.OneToOneField(
        "api.Evidence",
        on_delete=models.PROTECT,
        related_name="evaluation_decision",
    )
    evaluator_id = models.CharField(max_length=120)
    idempotency_key = models.CharField(max_length=120)
    outcome = models.CharField(max_length=40)
    normalized_score = models.DecimalField(max_digits=5, decimal_places=2)
    rubric_snapshot = EncryptedJSONField(default=dict)
    feedback = EncryptedTextField()
    decided_at = models.DateTimeField(default=timezone.now)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["evidence", "idempotency_key"],
                name="unique_evaluation_decision_idempotency",
            )
        ]

    def save(self, *args: Any, **kwargs: Any) -> None:
        if self.pk:
            raise ValidationError("Evaluation decisions are immutable after creation.")
        super().save(*args, **kwargs)

    def delete(self, *args: Any, **kwargs: Any) -> NoReturn:
        raise ValidationError("Evaluation decisions cannot be deleted.")


class StudentNotificationState(models.TextChoices):
    PENDING = "pending", "Pending"
    DELIVERED = "delivered", "Delivered"
    FAILED = "failed", "Failed"


class StudentNotification(TimestampedModel):
    decision = models.OneToOneField(
        EvaluationDecision,
        on_delete=models.PROTECT,
        related_name="notification",
    )
    student = models.ForeignKey(
        "api.StudentProfile",
        on_delete=models.PROTECT,
        related_name="assessment_notifications",
    )
    channel = models.CharField(max_length=20, default="email")
    state = models.CharField(
        max_length=20,
        choices=StudentNotificationState.choices,
        default=StudentNotificationState.PENDING,
    )
    delivery_attempts = models.PositiveIntegerField(default=0)
    provider_message_id = models.CharField(max_length=160, blank=True)
    error_code = models.CharField(max_length=80, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
