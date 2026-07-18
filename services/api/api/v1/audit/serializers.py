from typing import Any

from rest_framework import serializers


class AuditQuerySerializer(serializers.Serializer[Any]):
    limit = serializers.IntegerField(default=50, min_value=1, max_value=100)
    q = serializers.RegexField(
        regex=r"^[A-Za-z0-9][A-Za-z0-9 ._:-]{1,119}$",
        required=False,
        default="",
        max_length=120,
    )
    action = serializers.RegexField(
        regex=r"^[a-z][a-z0-9._-]{1,118}[a-z0-9]$",
        required=False,
        default="",
        max_length=120,
    )
    source_system = serializers.RegexField(
        regex=r"^[A-Za-z0-9][A-Za-z0-9._:-]{1,78}[A-Za-z0-9]$",
        required=False,
        default="",
        max_length=80,
    )


class AuditRecordSerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    actor_id = serializers.CharField()
    subject_id = serializers.CharField()
    action = serializers.CharField()
    timestamp = serializers.DateTimeField()
    source_system = serializers.CharField()
    correlation_id = serializers.CharField()
    previous_state = serializers.DictField()
    new_state = serializers.DictField()
    reason = serializers.CharField()
