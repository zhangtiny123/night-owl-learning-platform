from typing import Any

from rest_framework import serializers


class DependencyHealthSerializer(serializers.Serializer[Any]):
    name = serializers.CharField()
    status = serializers.CharField()
    status_code = serializers.IntegerField(allow_null=True)


class PlatformHealthSerializer(serializers.Serializer[Any]):
    status = serializers.CharField()
    checks = DependencyHealthSerializer(many=True)
