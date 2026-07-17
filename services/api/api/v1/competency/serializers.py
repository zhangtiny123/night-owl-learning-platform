from typing import Any

from rest_framework import serializers


class MasteryProofSerializer(serializers.Serializer[Any]):
    evidence_id = serializers.IntegerField()
    source_ref = serializers.CharField()
    demonstrated_at = serializers.DateTimeField()
    source_system = serializers.CharField()
    correlation_id = serializers.CharField()
    evidence_hash = serializers.CharField()


class CompetencyMasterySerializer(serializers.Serializer[Any]):
    key = serializers.CharField()
    title = serializers.CharField()
    state = serializers.CharField()
    proof = MasteryProofSerializer(allow_null=True)
