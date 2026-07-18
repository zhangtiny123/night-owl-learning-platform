from django.urls import path

from .views import DeadLetterReplayView, OutboxRetryView, PlatformHealthView

app_name = "operations"

urlpatterns = [
    path("admin/platform-health", PlatformHealthView.as_view(), name="platform-health"),
    path(
        "admin/integration-outbox/<int:outbox_id>/retry",
        OutboxRetryView.as_view(),
        name="outbox-retry",
    ),
    path(
        "admin/integration-dlq/replay",
        DeadLetterReplayView.as_view(),
        name="dead-letter-replay",
    ),
]
