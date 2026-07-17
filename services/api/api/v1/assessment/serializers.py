from typing import Any

from rest_framework import serializers


class AttemptSummarySerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    state = serializers.CharField()
    attempt_number = serializers.IntegerField()


class AssessmentSummarySerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    course_id = serializers.IntegerField()
    course_code = serializers.CharField()
    title = serializers.CharField()
    assessment_type = serializers.CharField()
    competency_keys = serializers.ListField(child=serializers.CharField())
    latest_attempt = AttemptSummarySerializer(allow_null=True)


class AssessmentAttemptDetailSerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    assessment_id = serializers.IntegerField()
    assessment_title = serializers.CharField()
    course_id = serializers.IntegerField()
    course_code = serializers.CharField()
    state = serializers.CharField()
    attempt_number = serializers.IntegerField()
    normalized_score = serializers.DecimalField(
        max_digits=5,
        decimal_places=2,
        allow_null=True,
    )
    result_status = serializers.CharField()
    result_recorded_at = serializers.DateTimeField(allow_null=True)
    feedback_summary = serializers.CharField(allow_null=True)
