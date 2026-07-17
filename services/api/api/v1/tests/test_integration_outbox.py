import json
import uuid
from collections.abc import Mapping
from datetime import timedelta
from typing import Any, cast
from unittest.mock import patch

from django.test import TestCase, override_settings
from django.utils import timezone

from api.integration_models import IntegrationOutboxEvent, IntegrationOutboxState
from api.models import (
    AuditEvent,
    CanonicalEventIdempotencyKey,
    LearningEvent,
)
from api.v1.integration.application import CanonicalEvent
from api.v1.integration.outbox import (
    SnsSqsEventPublisher,
    publish_outbox_batch,
    replay_dead_letters,
)
from api.v1.integration.persistence import DjangoCanonicalEventRepository


class FakePublisher:
    def __init__(self, *, fail_publish: bool = False) -> None:
        self.fail_publish = fail_publish
        self.envelopes: list[dict[str, Any]] = []
        self.dead_letters: list[dict[str, Any]] = []
        self.received: list[Mapping[str, str]] = []
        self.deleted: list[str] = []

    def publish(self, envelope: Mapping[str, Any]) -> str:
        self.envelopes.append(dict(envelope))
        if self.fail_publish:
            raise TimeoutError("private provider detail")
        return "sns-message-1"

    def dead_letter(self, pointer: Mapping[str, Any]) -> str:
        self.dead_letters.append(dict(pointer))
        return "sqs-dlq-message-1"

    def receive_dead_letters(self, limit: int) -> list[Mapping[str, str]]:
        messages = self.received[:limit]
        self.received = self.received[limit:]
        return messages

    def delete_dead_letter(self, receipt_handle: str) -> None:
        self.deleted.append(receipt_handle)


@override_settings(
    EVENT_OUTBOX_BATCH_SIZE=10,
    EVENT_OUTBOX_MAX_PUBLISH_ATTEMPTS=2,
    EVENT_OUTBOX_RETRY_BACKOFF_SECONDS=(0,),
    EVENT_OUTBOX_LEASE_SECONDS=30,
)
class IntegrationOutboxTests(TestCase):
    def create_event(self, correlation_id: str = "m7-event") -> LearningEvent:
        return LearningEvent.objects.create(
            event_id=uuid.uuid4(),
            event_type="course.opened",
            actor_id="student:test",
            subject_id="course:D567",
            occurred_at=timezone.now(),
            source_service="night-owl-api",
            correlation_id=correlation_id,
            schema_version="1.0.0",
            payload=cast(
                Any,
                {"event_domain": "learning_activity", "course_code": "D567"},
            ),
        )

    def test_canonical_event_and_publication_intent_commit_together(self) -> None:
        event = CanonicalEvent(
            event_id=str(uuid.uuid4()),
            event_type="course.opened",
            event_domain="learning_activity",
            actor_id="student:test",
            subject_id="course:D567",
            timestamp=timezone.now().isoformat(),
            source_service="school-lms",
            correlation_id="m7-atomic-callback",
            schema_version="1.0.0",
            previous_state={},
            new_state={"opened": True},
            reason=None,
            payload={"course_code": "D567"},
        )

        DjangoCanonicalEventRepository().append(event)

        stored = LearningEvent.objects.get(event_id=event.event_id)
        self.assertEqual(stored.integration_outbox.state, IntegrationOutboxState.PENDING)
        self.assertTrue(
            CanonicalEventIdempotencyKey.objects.filter(
                correlation_id=event.correlation_id,
                event=stored,
            ).exists()
        )

    def test_outbox_failure_rolls_back_canonical_event_and_reservation(self) -> None:
        event = CanonicalEvent(
            event_id=str(uuid.uuid4()),
            event_type="course.opened",
            event_domain="learning_activity",
            actor_id="student:test",
            subject_id="course:D567",
            timestamp=timezone.now().isoformat(),
            source_service="school-lms",
            correlation_id="m7-rollback-callback",
            schema_version="1.0.0",
            previous_state={},
            new_state={"opened": True},
            reason=None,
            payload={},
        )
        with (
            patch(
                "api.v1.integration.persistence.IntegrationOutboxEvent.objects.create",
                side_effect=RuntimeError("outbox unavailable"),
            ),
            self.assertRaises(RuntimeError),
        ):
            DjangoCanonicalEventRepository().append(event)

        self.assertFalse(LearningEvent.objects.filter(event_id=event.event_id).exists())
        self.assertFalse(
            CanonicalEventIdempotencyKey.objects.filter(
                correlation_id=event.correlation_id
            ).exists()
        )

    def test_publish_uses_stable_safe_envelope_and_is_idempotent_after_success(self) -> None:
        row = IntegrationOutboxEvent.objects.create(event=self.create_event())
        publisher = FakePublisher()

        first = publish_outbox_batch(publisher=publisher)
        second = publish_outbox_batch(publisher=publisher)

        row.refresh_from_db()
        self.assertEqual(first, {"claimed": 1, "published": 1, "failed": 0, "dead_lettered": 0})
        self.assertEqual(second["claimed"], 0)
        self.assertEqual(row.state, IntegrationOutboxState.PUBLISHED)
        self.assertEqual(row.provider_message_id, "sns-message-1")
        self.assertEqual(publisher.envelopes[0]["event_id"], str(row.event.event_id))
        self.assertNotIn("endpoint_url", publisher.envelopes[0])
        self.assertNotIn("actor_id", publisher.envelopes[0])
        self.assertNotIn("subject_id", publisher.envelopes[0])

    def test_exhausted_failure_uses_content_free_pointer_and_can_be_replayed(self) -> None:
        row = IntegrationOutboxEvent.objects.create(event=self.create_event("m7-dlq"))
        failing = FakePublisher(fail_publish=True)

        first = publish_outbox_batch(publisher=failing, outbox_id=row.pk, force=True)
        second = publish_outbox_batch(publisher=failing, outbox_id=row.pk, force=True)

        row.refresh_from_db()
        self.assertEqual(first["failed"], 1)
        self.assertEqual(second["dead_lettered"], 1)
        self.assertEqual(row.state, IntegrationOutboxState.DEAD_LETTERED)
        pointer = failing.dead_letters[0]
        self.assertEqual(set(pointer), {"outbox_id", "event_id", "error_code", "attempts"})
        self.assertEqual(pointer["error_code"], "timeouterror")
        self.assertNotIn("private provider detail", json.dumps(pointer))

        replay = FakePublisher()
        replay.received = [
            {
                "body": json.dumps(pointer),
                "receipt_handle": "receipt-1",
            }
        ]
        result = replay_dead_letters(actor_id="operator:test", publisher=replay)

        row.refresh_from_db()
        self.assertEqual(result["requeued"], 1)
        self.assertEqual(replay.deleted, ["receipt-1"])
        self.assertEqual(row.state, IntegrationOutboxState.PENDING)
        self.assertEqual(row.replay_count, 1)
        self.assertTrue(
            AuditEvent.objects.filter(
                subject_id=f"integration-outbox:{row.pk}",
                action="admin.action_recorded",
            ).exists()
        )

        published = publish_outbox_batch(publisher=replay, outbox_id=row.pk)
        row.refresh_from_db()
        self.assertEqual(published["published"], 1)
        self.assertEqual(row.state, IntegrationOutboxState.PUBLISHED)
        self.assertEqual(replay.envelopes[0]["event_id"], str(row.event.event_id))
        self.assertEqual(LearningEvent.objects.filter(event_id=row.event.event_id).count(), 1)

    def test_stale_publishing_lease_is_reclaimed(self) -> None:
        row = IntegrationOutboxEvent.objects.create(
            event=self.create_event("m7-stale-lease"),
            state=IntegrationOutboxState.PUBLISHING,
            attempt_count=1,
            locked_at=timezone.now() - timedelta(minutes=2),
        )

        result = publish_outbox_batch(publisher=FakePublisher(), outbox_id=row.pk)

        row.refresh_from_db()
        self.assertEqual(result["published"], 1)
        self.assertEqual(row.attempt_count, 2)
        self.assertEqual(row.state, IntegrationOutboxState.PUBLISHED)

    def test_invalid_dead_letter_is_not_deleted(self) -> None:
        publisher = FakePublisher()
        publisher.received = [{"body": '{"unexpected":true}', "receipt_handle": "receipt-1"}]

        result = replay_dead_letters(actor_id="operator:test", publisher=publisher)

        self.assertEqual(result["invalid"], 1)
        self.assertEqual(publisher.deleted, [])

    @override_settings(
        EVENT_BUS_TOPIC_ARN="arn:aws:sns:us-east-1:123456789012:events",
        EVENT_BUS_DLQ_URL="https://sqs.us-east-1.amazonaws.com/123456789012/events-dlq",
        EVENT_BUS_REGION="us-east-1",
        EVENT_BUS_SNS_ENDPOINT_URL="",
        EVENT_BUS_SQS_ENDPOINT_URL="",
        EVENT_BUS_REQUEST_TIMEOUT_SECONDS=4,
        EVENT_BUS_SDK_MAX_ATTEMPTS=2,
    )
    @patch("api.v1.integration.outbox.boto3.client")
    def test_native_aws_clients_do_not_share_a_service_endpoint(self, client: Any) -> None:
        SnsSqsEventPublisher.from_settings()

        self.assertEqual([call.args[0] for call in client.call_args_list], ["sns", "sqs"])
        for call in client.call_args_list:
            self.assertNotIn("endpoint_url", call.kwargs)
            self.assertEqual(call.kwargs["config"].connect_timeout, 4)
            self.assertEqual(call.kwargs["config"].read_timeout, 4)
