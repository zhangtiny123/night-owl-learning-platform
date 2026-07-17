import logging

from django.core.mail import send_mail
from django.utils import timezone

from api.assessment_models import StudentNotification, StudentNotificationState

logger = logging.getLogger(__name__)

NOTIFICATION_SUBJECT = "Your Night Owl learning record has been updated"
NOTIFICATION_BODY = (
    "A learning record update is ready. Sign in to Night Owl to review it securely. "
    "This message intentionally contains no assessment details."
)


def deliver_result_notification(notification_id: int) -> None:
    notification = StudentNotification.objects.select_related("student__user").get(
        pk=notification_id
    )
    if notification.state == StudentNotificationState.DELIVERED:
        return
    notification.delivery_attempts += 1
    try:
        delivered = send_mail(
            NOTIFICATION_SUBJECT,
            NOTIFICATION_BODY,
            None,
            [notification.student.user.email],
            fail_silently=False,
        )
        if delivered != 1:
            raise RuntimeError("Email provider did not accept the notification.")
    except Exception:
        notification.state = StudentNotificationState.FAILED
        notification.error_code = "email_delivery_failed"
        notification.save(update_fields=["state", "error_code", "delivery_attempts", "updated_at"])
        logger.exception("assessment_notification_delivery_failed", extra={"id": notification_id})
        return
    notification.state = StudentNotificationState.DELIVERED
    notification.error_code = ""
    notification.provider_message_id = f"local-notification-{notification.pk}"
    notification.delivered_at = timezone.now()
    notification.save(
        update_fields=[
            "state",
            "error_code",
            "provider_message_id",
            "delivered_at",
            "delivery_attempts",
            "updated_at",
        ]
    )
