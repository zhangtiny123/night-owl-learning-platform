from django.db import models
from django.utils import timezone


class IntegrationOutboxState(models.TextChoices):
    PENDING = "pending", "Pending"
    PUBLISHING = "publishing", "Publishing"
    FAILED = "failed", "Failed"
    DEAD_LETTERED = "dead_lettered", "Dead lettered"
    PUBLISHED = "published", "Published"


class IntegrationOutboxEvent(models.Model):
    event = models.OneToOneField(
        "api.LearningEvent",
        on_delete=models.PROTECT,
        related_name="integration_outbox",
    )
    state = models.CharField(
        max_length=20,
        choices=IntegrationOutboxState.choices,
        default=IntegrationOutboxState.PENDING,
    )
    attempt_count = models.PositiveIntegerField(default=0)
    replay_count = models.PositiveIntegerField(default=0)
    next_attempt_at = models.DateTimeField(default=timezone.now)
    locked_at = models.DateTimeField(blank=True, null=True)
    published_at = models.DateTimeField(blank=True, null=True)
    dead_lettered_at = models.DateTimeField(blank=True, null=True)
    provider_message_id = models.CharField(max_length=160, blank=True)
    last_error_code = models.CharField(max_length=80, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["created_at", "id"]
        indexes = [
            models.Index(fields=["state", "next_attempt_at"], name="outbox_due_idx"),
            models.Index(fields=["state", "locked_at"], name="outbox_lease_idx"),
        ]
