from typing import Any

from rest_framework import serializers


class PrincipalSnapshotSerializer(serializers.Serializer[Any]):
    subject = serializers.CharField()
    actor_id = serializers.CharField()
    role = serializers.CharField()
    permissions = serializers.ListField(child=serializers.CharField())
