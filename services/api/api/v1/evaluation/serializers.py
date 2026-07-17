from typing import Any

from rest_framework import serializers


class AssignedEvidenceSerializer(serializers.Serializer[Any]):
    evidence_id = serializers.IntegerField()
    source_ref = serializers.CharField()
    student_ref = serializers.CharField()
    assessment_title = serializers.CharField()
    course_code = serializers.CharField()
    state = serializers.CharField()
    updated_at = serializers.DateTimeField()
