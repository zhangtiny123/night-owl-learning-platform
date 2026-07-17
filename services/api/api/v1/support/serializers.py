from typing import Any

from rest_framework import serializers


class SharedMentorInteractionSerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    mentor_name = serializers.CharField()
    interaction_type = serializers.CharField()
    channel = serializers.CharField()
    occurred_at = serializers.DateTimeField()
    summary = serializers.CharField()
    delivery_status = serializers.CharField()
