from rest_framework import serializers

from .models import (
    Assessment,
    AssessmentAttempt,
    AuditEvent,
    Competency,
    Course,
    DegreePlan,
    DegreePlanItem,
    Evidence,
    LearningUnit,
    MasteryEvidenceTrailEntry,
    Program,
)


class ProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = Program
        fields = ["id", "code", "title", "credential", "description"]


class LearningUnitSerializer(serializers.ModelSerializer):
    competencies = serializers.StringRelatedField(many=True)

    class Meta:
        model = LearningUnit
        fields = ["id", "key", "title", "description", "competencies"]


class CourseSerializer(serializers.ModelSerializer):
    learning_units = LearningUnitSerializer(many=True, read_only=True)
    competencies = serializers.StringRelatedField(many=True)
    program = ProgramSerializer(read_only=True)

    class Meta:
        model = Course
        fields = ["id", "code", "title", "description", "program", "competencies", "learning_units"]


class CompetencyAssessmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Assessment
        fields = ["id", "title", "assessment_type"]


class CompetencySerializer(serializers.ModelSerializer):
    courses = serializers.StringRelatedField(many=True)
    learning_units = LearningUnitSerializer(many=True, read_only=True)
    assessments = CompetencyAssessmentSerializer(many=True, read_only=True)

    class Meta:
        model = Competency
        fields = [
            "id",
            "key",
            "title",
            "plain_language",
            "courses",
            "learning_units",
            "assessments",
        ]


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


class MasteryEvidenceTrailEntrySerializer(serializers.ModelSerializer):
    competency = serializers.StringRelatedField()

    class Meta:
        model = MasteryEvidenceTrailEntry
        fields = [
            "id",
            "competency",
            "source_ref",
            "demonstrated_at",
            "actor_id",
            "source_system",
            "correlation_id",
            "artifact_refs",
            "rubric_snapshot",
            "evidence_hash",
            "created_at",
        ]


class EvidenceReviewSerializer(serializers.ModelSerializer):
    attempt = AssessmentAttemptSerializer()
    competencies = serializers.StringRelatedField(many=True)
    activity = serializers.SerializerMethodField()
    mastery_trail = MasteryEvidenceTrailEntrySerializer(many=True, read_only=True)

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
            "mastery_trail",
            "updated_at",
        ]

    def get_activity(self, evidence: Evidence) -> list[dict[str, object]]:
        audit_events = self.context.get("audit_events_by_subject", {})
        events = audit_events.get(evidence.source_ref, [])
        return [
            {
                "action": event.action,
                "actor_id": event.actor_id,
                "source_system": event.source_system,
                "occurred_at": event.occurred_at.isoformat(),
                "previous_state": event.previous_state,
                "new_state": event.new_state,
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
