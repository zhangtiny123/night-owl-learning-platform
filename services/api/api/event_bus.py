import hashlib
import json
from datetime import UTC, datetime
from typing import Any

from django.conf import settings

from .correlation import (
    REQ_600_CORRELATION_TRACE,
    get_or_create_correlation_id,
)

REQ_414_SNS_SQS_EVENT_BUS_TRACE = "REQ-414:sns-sqs-event-bus"
REQ_414_EVENT_BUS_ENDPOINT_TRACE = "REQ-414:endpoint-configuration"
REQ_414_EVENT_BUS_VALIDATION_TRACE = "REQ-414:target-validation"
REQ_608_INTEGRATION_EVENT_RETRY_TRACE = "REQ-608:integration-event-retries"
REQ_608_INTEGRATION_EVENT_DLQ_TRACE = "REQ-608:integration-event-dead-letter-queue"
REQ_608_INTEGRATION_EVENT_VALIDATION_TRACE = "REQ-608:target-validation"

DEFAULT_EVENT_BUS_PROVIDER = "sns-sqs"
DEFAULT_EVENT_BUS_TOPIC_NAME = "night-owl-platform-events"
DEFAULT_EVENT_BUS_QUEUE_NAME = "night-owl-platform-events-consumer"
DEFAULT_EVENT_BUS_DEAD_LETTER_QUEUE_NAME = "night-owl-platform-events-dlq"
DEFAULT_EVENT_BUS_REGION = "us-east-1"
DEFAULT_EVENT_BUS_ENDPOINT_URL = "https://sns.us-east-1.amazonaws.com"
DEFAULT_EVENT_BUS_MAX_RECEIVE_COUNT = 5
DEFAULT_EVENT_BUS_VISIBILITY_TIMEOUT_SECONDS = 60
DEFAULT_EVENT_BUS_RETRY_BACKOFF_SECONDS = (30, 120, 300)


def event_bus_config() -> dict[str, Any]:
    return {
        "provider": getattr(settings, "EVENT_BUS_PROVIDER", DEFAULT_EVENT_BUS_PROVIDER),
        "topic_name": getattr(settings, "EVENT_BUS_TOPIC_NAME", DEFAULT_EVENT_BUS_TOPIC_NAME),
        "queue_name": getattr(settings, "EVENT_BUS_QUEUE_NAME", DEFAULT_EVENT_BUS_QUEUE_NAME),
        "dead_letter_queue_name": getattr(
            settings,
            "EVENT_BUS_DEAD_LETTER_QUEUE_NAME",
            DEFAULT_EVENT_BUS_DEAD_LETTER_QUEUE_NAME,
        ),
        "region": getattr(settings, "EVENT_BUS_REGION", DEFAULT_EVENT_BUS_REGION),
        "endpoint_url": getattr(settings, "EVENT_BUS_ENDPOINT_URL", DEFAULT_EVENT_BUS_ENDPOINT_URL),
        "credential_policy": "deployment-secret-only",
        "max_receive_count": getattr(
            settings,
            "EVENT_BUS_MAX_RECEIVE_COUNT",
            DEFAULT_EVENT_BUS_MAX_RECEIVE_COUNT,
        ),
        "visibility_timeout_seconds": getattr(
            settings,
            "EVENT_BUS_VISIBILITY_TIMEOUT_SECONDS",
            DEFAULT_EVENT_BUS_VISIBILITY_TIMEOUT_SECONDS,
        ),
        "retry_backoff_seconds": getattr(
            settings,
            "EVENT_BUS_RETRY_BACKOFF_SECONDS",
            DEFAULT_EVENT_BUS_RETRY_BACKOFF_SECONDS,
        ),
        "trace": REQ_414_SNS_SQS_EVENT_BUS_TRACE,
    }


def event_bus_trace_evidence() -> list[dict[str, str]]:
    return [
        {
            "capability": "SNS/SQS event bus",
            "evidence": (
                "Platform domain events are published to an SNS-compatible topic and "
                "delivered through an SQS-compatible durable consumer queue using "
                "provider-neutral event envelopes."
            ),
            "trace": REQ_414_SNS_SQS_EVENT_BUS_TRACE,
        },
        {
            "capability": "Event bus endpoint configuration",
            "evidence": (
                "The API reads EVENT_BUS_PROVIDER, EVENT_BUS_TOPIC_NAME, "
                "EVENT_BUS_QUEUE_NAME, EVENT_BUS_REGION, and EVENT_BUS_ENDPOINT_URL "
                "from deployment settings without embedding access credentials."
            ),
            "trace": REQ_414_EVENT_BUS_ENDPOINT_TRACE,
        },
        {
            "capability": "Integration event retries",
            "evidence": (
                "Integration event consumers use a bounded retry policy with "
                "visibility-timeout redelivery, max receive count, and exponential "
                "backoff metadata on each event envelope."
            ),
            "trace": REQ_608_INTEGRATION_EVENT_RETRY_TRACE,
        },
        {
            "capability": "Integration event dead-letter queue",
            "evidence": (
                "Poison integration events are routed to a configured SQS-compatible "
                "dead-letter queue after retry exhaustion for operator review and replay."
            ),
            "trace": REQ_608_INTEGRATION_EVENT_DLQ_TRACE,
        },
        {
            "capability": "Integration event retry target validation",
            "evidence": (
                "Target validation confirms event envelopes and infrastructure expose "
                "retry attempts, backoff schedule, max receive count, visibility "
                "timeout, dead-letter queue name, and REQ-608 trace evidence."
            ),
            "trace": REQ_608_INTEGRATION_EVENT_VALIDATION_TRACE,
        },
        {
            "capability": "Event bus target validation",
            "evidence": (
                "Target validation confirms event envelopes carry event type, "
                "correlation ID, source service, topic, queue, schema version, "
                "payload hash, and REQ-414 trace evidence."
            ),
            "trace": REQ_414_EVENT_BUS_VALIDATION_TRACE,
        },
    ]


def build_event_bus_envelope(
    *,
    event_type: str,
    correlation_id: str,
    source_service: str,
    payload: dict[str, object],
) -> dict[str, object]:
    clean_event_type = event_type.strip()
    clean_correlation_id = get_or_create_correlation_id(correlation_id)
    clean_source_service = source_service.strip()

    if not all((clean_event_type, clean_correlation_id, clean_source_service)):
        raise ValueError(
            "Event bus envelopes require event type, correlation ID, and source service."
        )

    config = event_bus_config()
    return {
        "provider": config["provider"],
        "topic": config["topic_name"],
        "queue": config["queue_name"],
        "dead_letter_queue": config["dead_letter_queue_name"],
        "region": config["region"],
        "endpoint_url": config["endpoint_url"],
        "event_type": clean_event_type,
        "correlation_id": clean_correlation_id,
        "source_service": clean_source_service,
        "schema_version": "1.0",
        "published_at": datetime.now(UTC).isoformat(),
        "payload": payload,
        "payload_hash": _payload_hash(payload),
        "retry_policy": {
            "max_attempts": config["max_receive_count"],
            "backoff_seconds": list(config["retry_backoff_seconds"]),
            "visibility_timeout_seconds": config["visibility_timeout_seconds"],
            "dead_letter_queue": config["dead_letter_queue_name"],
            "trace": REQ_608_INTEGRATION_EVENT_RETRY_TRACE,
        },
        "trace": REQ_414_SNS_SQS_EVENT_BUS_TRACE,
        "failure_trace": REQ_608_INTEGRATION_EVENT_DLQ_TRACE,
        "correlation_trace": REQ_600_CORRELATION_TRACE,
    }


def _payload_hash(payload: dict[str, object]) -> str:
    canonical_payload = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical_payload.encode("utf-8")).hexdigest()
