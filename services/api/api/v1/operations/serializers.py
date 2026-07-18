from typing import Any

from rest_framework import serializers

from api.integration_models import IntegrationOutboxState


class DependencyHealthSerializer(serializers.Serializer[Any]):
    name = serializers.CharField()
    status = serializers.CharField()
    status_code = serializers.IntegerField(allow_null=True)


class OperationalOutboxItemSerializer(serializers.Serializer[Any]):
    outbox_id = serializers.IntegerField()
    event_id = serializers.UUIDField()
    event_type = serializers.CharField()
    state = serializers.ChoiceField(choices=IntegrationOutboxState.values)
    attempt_count = serializers.IntegerField()
    replay_count = serializers.IntegerField()
    next_attempt_at = serializers.DateTimeField()
    last_error_code = serializers.CharField()


class EventDeliveryCountsSerializer(serializers.Serializer[Any]):
    pending = serializers.IntegerField()
    publishing = serializers.IntegerField()
    failed = serializers.IntegerField()
    dead_lettered = serializers.IntegerField()
    published = serializers.IntegerField()


class EventDeliveryHealthSerializer(serializers.Serializer[Any]):
    status = serializers.ChoiceField(choices=("healthy", "degraded"))
    counts = EventDeliveryCountsSerializer()
    actionable = OperationalOutboxItemSerializer(many=True)


class PlatformHealthSerializer(serializers.Serializer[Any]):
    status = serializers.CharField()
    checked_at = serializers.DateTimeField()
    checks = DependencyHealthSerializer(many=True)
    event_delivery = EventDeliveryHealthSerializer()


class OperationalReasonSerializer(serializers.Serializer[Any]):
    reason = serializers.CharField(min_length=10, max_length=500, trim_whitespace=True)


class DeadLetterReplayInputSerializer(OperationalReasonSerializer):
    limit = serializers.IntegerField(default=10, min_value=1, max_value=10)


class OutboxRetryResultSerializer(serializers.Serializer[Any]):
    outbox = OperationalOutboxItemSerializer()
    audit_id = serializers.IntegerField()
    replayed = serializers.BooleanField()


class DeadLetterReplayResultSerializer(serializers.Serializer[Any]):
    received = serializers.IntegerField()
    requeued = serializers.IntegerField()
    discarded = serializers.IntegerField()
    invalid = serializers.IntegerField()
    audit_ids = serializers.ListField(child=serializers.IntegerField())
