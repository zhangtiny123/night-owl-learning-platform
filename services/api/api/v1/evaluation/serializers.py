from typing import Any

from rest_framework import serializers


class AssignedEvidenceSerializer(serializers.Serializer[Any]):
    evidence_id = serializers.IntegerField()
    submission_id = serializers.IntegerField()
    source_ref = serializers.CharField()
    student_ref = serializers.CharField()
    assessment_title = serializers.CharField()
    course_code = serializers.CharField()
    state = serializers.CharField()
    updated_at = serializers.DateTimeField()
    artifact_count = serializers.IntegerField()
    decision_outcome = serializers.CharField(allow_null=True)


class EvaluationArtifactSerializer(serializers.Serializer[Any]):
    id = serializers.UUIDField()
    display_name = serializers.CharField()
    content_type = serializers.CharField()
    byte_size = serializers.IntegerField()
    download_url = serializers.CharField()


class EvaluationRubricDimensionSerializer(serializers.Serializer[Any]):
    key = serializers.CharField()
    label = serializers.CharField()  # type: ignore[assignment]
    description = serializers.CharField()


class EvaluationSubmissionSerializer(serializers.Serializer[Any]):
    submission_id = serializers.IntegerField()
    evidence_id = serializers.IntegerField()
    student_ref = serializers.CharField()
    assessment_title = serializers.CharField()
    course_code = serializers.CharField()
    state = serializers.CharField()
    artifacts = EvaluationArtifactSerializer(many=True)
    rubric = EvaluationRubricDimensionSerializer(many=True)
    decision_outcome = serializers.CharField(allow_null=True)
    decision_score = serializers.DecimalField(max_digits=5, decimal_places=2, allow_null=True)
    feedback = serializers.CharField(allow_null=True)


class RubricRatingSerializer(serializers.Serializer[Any]):
    key = serializers.CharField(max_length=80)
    status = serializers.ChoiceField(choices=("met", "not_met"))


class EvaluationDecisionInputSerializer(serializers.Serializer[Any]):
    outcome = serializers.ChoiceField(choices=("passed", "not_passed", "revision_needed"))
    normalized_score = serializers.DecimalField(max_digits=5, decimal_places=2)
    feedback = serializers.CharField(min_length=10, max_length=4000, trim_whitespace=True)
    rubric = RubricRatingSerializer(many=True, allow_empty=False)


class EvaluationDecisionSerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    evidence_id = serializers.IntegerField()
    outcome = serializers.CharField()
    normalized_score = serializers.DecimalField(max_digits=5, decimal_places=2)
    feedback = serializers.CharField()
    decided_at = serializers.DateTimeField()
    notification_state = serializers.CharField()
