from typing import Any

from rest_framework import serializers


class StudentSnapshotSerializer(serializers.Serializer[Any]):
    external_ref = serializers.CharField()
    display_name = serializers.CharField()
    program_code = serializers.CharField(allow_null=True)
    program_title = serializers.CharField()


class CompetencySummarySerializer(serializers.Serializer[Any]):
    key = serializers.CharField()
    title = serializers.CharField()
    plain_language = serializers.CharField()


class LearningUnitSummarySerializer(serializers.Serializer[Any]):
    key = serializers.CharField()
    title = serializers.CharField()
    description = serializers.CharField()
    competencies = CompetencySummarySerializer(many=True)


class AssessmentSummarySerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    title = serializers.CharField()
    assessment_type = serializers.CharField()


class CourseSummarySerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    code = serializers.CharField()
    title = serializers.CharField()
    description = serializers.CharField()
    status = serializers.CharField()
    term_label = serializers.CharField()
    blocker_reason = serializers.CharField()


class CourseDetailSerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    code = serializers.CharField()
    title = serializers.CharField()
    description = serializers.CharField()
    status = serializers.CharField()
    term_label = serializers.CharField()
    competencies = CompetencySummarySerializer(many=True)
    learning_units = LearningUnitSummarySerializer(many=True)
    assessments = AssessmentSummarySerializer(many=True)


class DegreePlanSnapshotSerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    program_code = serializers.CharField(allow_null=True)
    program_title = serializers.CharField()
    active = serializers.BooleanField()
    items = CourseSummarySerializer(many=True)


class ProgressSnapshotSerializer(serializers.Serializer[Any]):
    completed_courses = serializers.IntegerField()
    total_courses = serializers.IntegerField()
    completion_percent = serializers.IntegerField()


class NextActionSerializer(serializers.Serializer[Any]):
    kind = serializers.CharField()
    label = serializers.CharField()  # type: ignore[assignment]
    href = serializers.CharField()


class DashboardSnapshotSerializer(serializers.Serializer[Any]):
    student = StudentSnapshotSerializer()
    degree_plan = DegreePlanSnapshotSerializer()
    progress = ProgressSnapshotSerializer()
    next_action = NextActionSerializer(allow_null=True)
