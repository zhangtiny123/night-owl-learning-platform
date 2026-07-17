from collections.abc import Mapping
from typing import Any

from rest_framework import serializers

from api.contracts import validate_event_v1

from .application import CanonicalEvent


class CanonicalEventSerializer(serializers.Serializer[Any]):
    NORMALIZED_TEXT_FIELDS = (
        "event_type",
        "event_domain",
        "actor_id",
        "subject_id",
        "source_service",
        "correlation_id",
        "schema_version",
    )

    event_id = serializers.UUIDField()
    event_type = serializers.CharField(max_length=120)
    event_domain = serializers.CharField(max_length=80)
    actor_id = serializers.CharField(max_length=120)
    subject_id = serializers.CharField(max_length=120)
    timestamp = serializers.DateTimeField()
    source_service = serializers.CharField(max_length=80)
    correlation_id = serializers.CharField(max_length=120)
    schema_version = serializers.CharField(max_length=20)
    previous_state = serializers.DictField()
    new_state = serializers.DictField()
    reason = serializers.CharField(required=False, allow_null=True)
    payload = serializers.DictField(required=False, default=dict)

    def validate(self, attrs: Mapping[str, Any]) -> Mapping[str, Any]:
        normalized = dict(attrs)
        for field_name in self.NORMALIZED_TEXT_FIELDS:
            normalized[field_name] = str(normalized[field_name]).strip()
        if normalized.get("reason") is not None:
            normalized["reason"] = str(normalized["reason"]).strip()

        contract = self.to_contract(normalized)
        validate_event_v1(
            {
                "event_id": contract.event_id,
                "event_type": contract.event_type,
                "event_domain": contract.event_domain,
                "actor_id": contract.actor_id,
                "subject_id": contract.subject_id,
                "timestamp": contract.timestamp,
                "source_service": contract.source_service,
                "correlation_id": contract.correlation_id,
                "schema_version": contract.schema_version,
                "previous_state": contract.previous_state,
                "new_state": contract.new_state,
                "reason": contract.reason,
                "payload": contract.payload,
            }
        )
        return normalized

    @staticmethod
    def to_contract(data: Mapping[str, Any]) -> CanonicalEvent:
        timestamp = data["timestamp"]
        return CanonicalEvent(
            event_id=str(data["event_id"]),
            event_type=str(data["event_type"]).strip(),
            event_domain=str(data["event_domain"]).strip(),
            actor_id=str(data["actor_id"]).strip(),
            subject_id=str(data["subject_id"]).strip(),
            timestamp=timestamp.isoformat() if hasattr(timestamp, "isoformat") else str(timestamp),
            source_service=str(data["source_service"]).strip(),
            correlation_id=str(data["correlation_id"]).strip(),
            schema_version=str(data["schema_version"]).strip(),
            previous_state=dict(data["previous_state"]),
            new_state=dict(data["new_state"]),
            reason=str(data["reason"]).strip() if data.get("reason") is not None else None,
            payload=dict(data.get("payload") or {}),
        )


class IntegrationEventQuerySerializer(serializers.Serializer[Any]):
    limit = serializers.IntegerField(default=50, min_value=1, max_value=100)
