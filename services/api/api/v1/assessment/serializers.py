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


class ArtifactSummarySerializer(serializers.Serializer[Any]):
    id = serializers.UUIDField()
    display_name = serializers.CharField()
    content_type = serializers.CharField()
    byte_size = serializers.IntegerField()
    state = serializers.CharField()


class SubmissionSummarySerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    version_number = serializers.IntegerField()
    state = serializers.CharField()
    submitted_at = serializers.DateTimeField()
    processing_state = serializers.CharField()
    artifacts = ArtifactSummarySerializer(many=True)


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
    latest_submission = SubmissionSummarySerializer(allow_null=True)
    competency_state = serializers.CharField(allow_null=True)
    notification_state = serializers.CharField(allow_null=True)


class AttemptMutationSerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    assessment_id = serializers.IntegerField()
    state = serializers.CharField()
    attempt_number = serializers.IntegerField()


class SubmissionMutationSerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    attempt_id = serializers.IntegerField()
    state = serializers.CharField()
    processing_state = serializers.CharField()
    artifact_ids = serializers.ListField(child=serializers.UUIDField())
    submitted_at = serializers.DateTimeField()
