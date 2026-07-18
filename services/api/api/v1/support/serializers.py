from typing import Any

from rest_framework import serializers

from api.models import MentorInteractionVisibility


class SharedMentorInteractionSerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    mentor_name = serializers.CharField()
    interaction_type = serializers.CharField()
    channel = serializers.CharField()
    occurred_at = serializers.DateTimeField()
    summary = serializers.CharField()
    delivery_status = serializers.CharField()


class MentorRosterStudentSerializer(serializers.Serializer[Any]):
    student_id = serializers.IntegerField()
    student_ref = serializers.CharField()
    display_name = serializers.CharField()
    program_name = serializers.CharField()
    risk_level = serializers.ChoiceField(choices=("critical", "high", "watch", "stable"))
    risk_reasons = serializers.ListField(child=serializers.CharField())
    active_course_code = serializers.CharField(allow_null=True)
    active_course_title = serializers.CharField(allow_null=True)
    assessment_state = serializers.CharField(allow_null=True)
    last_activity_at = serializers.DateTimeField(allow_null=True)
    last_contact_at = serializers.DateTimeField(allow_null=True)


class MentorCourseContextSerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    code = serializers.CharField()
    title = serializers.CharField()
    status = serializers.CharField()
    term_label = serializers.CharField()


class MentorStudentContextSerializer(serializers.Serializer[Any]):
    student = MentorRosterStudentSerializer()
    courses = MentorCourseContextSerializer(many=True)


class MentorInteractionRecordSerializer(serializers.Serializer[Any]):
    id = serializers.IntegerField()
    student_id = serializers.IntegerField()
    mentor_name = serializers.CharField()
    interaction_type = serializers.CharField()
    channel = serializers.CharField()
    occurred_at = serializers.DateTimeField()
    note = serializers.CharField()
    student_summary = serializers.CharField()
    visibility = serializers.ChoiceField(choices=MentorInteractionVisibility.values)
    delivery_status = serializers.CharField()


class MentorInteractionMutationSerializer(serializers.Serializer[Any]):
    interaction = MentorInteractionRecordSerializer()
    replayed = serializers.BooleanField()


class MentorInteractionInputSerializer(serializers.Serializer[Any]):
    interaction_type = serializers.ChoiceField(
        choices=("check_in", "study_plan", "outreach", "escalation")
    )
    channel = serializers.ChoiceField(choices=("internal", "student_portal"))
    note = serializers.CharField(min_length=10, max_length=4000, trim_whitespace=True)
    student_summary = serializers.CharField(
        allow_blank=True,
        default="",
        max_length=1000,
        trim_whitespace=True,
    )
    visibility = serializers.ChoiceField(choices=MentorInteractionVisibility.values)

    def validate(self, attrs: dict[str, Any]) -> dict[str, Any]:
        visibility = attrs["visibility"]
        summary = str(attrs.get("student_summary") or "").strip()
        if visibility == MentorInteractionVisibility.STUDENT_SHARED and len(summary) < 10:
            raise serializers.ValidationError(
                {"student_summary": "Student-shared interactions require a safe summary."}
            )
        if visibility == MentorInteractionVisibility.MENTOR_PRIVATE and summary:
            raise serializers.ValidationError(
                {"student_summary": "Private interactions cannot include a student summary."}
            )
        if (
            visibility == MentorInteractionVisibility.STUDENT_SHARED
            and attrs["channel"] != "student_portal"
        ):
            raise serializers.ValidationError(
                {"channel": "Student-shared interactions use the student portal."}
            )
        return attrs
