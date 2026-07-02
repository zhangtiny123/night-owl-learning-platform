from rest_framework import serializers

from .models import (
    Assessment,
    AssessmentAttempt,
    AuditEvent,
    Course,
    DegreePlan,
    DegreePlanItem,
    Evidence,
)


class CourseSerializer(serializers.ModelSerializer):
    competencies = serializers.StringRelatedField(many=True)

    class Meta:
        model = Course
        fields = ["id", "code", "title", "description", "competencies"]


class DegreePlanItemSerializer(serializers.ModelSerializer):
    course = CourseSerializer()

    class Meta:
        model = DegreePlanItem
        fields = ["id", "course", "status", "term_label", "blocker_reason"]


class DegreePlanSerializer(serializers.ModelSerializer):
    items = DegreePlanItemSerializer(many=True)

    class Meta:
        model = DegreePlan
        fields = ["id", "program_name", "active", "items"]


class AssessmentSerializer(serializers.ModelSerializer):
    course = CourseSerializer()
    competencies = serializers.StringRelatedField(many=True)

    class Meta:
        model = Assessment
        fields = ["id", "course", "title", "assessment_type", "competencies"]


class AssessmentAttemptSerializer(serializers.ModelSerializer):
    assessment = AssessmentSerializer()

    class Meta:
        model = AssessmentAttempt
        fields = ["id", "assessment", "state", "attempt_number", "normalized_score", "result_source"]


class EvidenceReviewSerializer(serializers.ModelSerializer):
    attempt = AssessmentAttemptSerializer()
    competencies = serializers.StringRelatedField(many=True)
    activity = serializers.SerializerMethodField()

    class Meta:
        model = Evidence
        fields = [
            "id",
            "student_id",
            "attempt",
            "competencies",
            "state",
            "source_ref",
            "activity",
            "updated_at",
        ]

    def get_activity(self, evidence: Evidence) -> list[dict[str, str]]:
        audit_events = self.context.get("audit_events_by_subject", {})
        events = audit_events.get(evidence.source_ref, [])
        return [
            {
                "action": event.action,
                "actor_id": event.actor_id,
                "source_system": event.source_system,
                "occurred_at": event.occurred_at.isoformat(),
                "reason": event.reason,
            }
            for event in events
        ]


class AuditEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditEvent
        fields = [
            "id",
            "actor_id",
            "subject_id",
            "action",
            "occurred_at",
            "source_system",
            "correlation_id",
            "previous_state",
            "new_state",
            "reason",
        ]
