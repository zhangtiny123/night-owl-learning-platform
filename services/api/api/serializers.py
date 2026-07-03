from rest_framework import serializers

from .models import (
    Assessment,
    AssessmentAttempt,
    AssessmentAttemptState,
    AuditEvent,
    Competency,
    CompetencyState,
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


class AssessmentResultIngestionSerializer(serializers.Serializer):
    RESULT_TO_ATTEMPT_STATE = {
        "passed": AssessmentAttemptState.PASSED,
        "not_passed": AssessmentAttemptState.NOT_PASSED,
        "revision_needed": AssessmentAttemptState.REVISION_NEEDED,
    }
    RESULT_TO_COMPETENCY_STATE = {
        "passed": CompetencyState.DEMONSTRATED,
        "not_passed": CompetencyState.NOT_DEMONSTRATED,
        "revision_needed": CompetencyState.REVISION_NEEDED,
    }
    ALLOWED_SOURCE_SYSTEMS = {"assessment-vendor", "internal-scoring"}

    attempt_id = serializers.IntegerField()
    result_state = serializers.ChoiceField(choices=RESULT_TO_ATTEMPT_STATE.keys())
    source_system = serializers.ChoiceField(choices=sorted(ALLOWED_SOURCE_SYSTEMS))
    actor_id = serializers.CharField(max_length=120)
    correlation_id = serializers.CharField(max_length=120)
    source_ref = serializers.CharField(max_length=160, required=False, allow_blank=True)
    normalized_score = serializers.DecimalField(max_digits=5, decimal_places=2, required=False)
    competency_keys = serializers.ListField(
        child=serializers.CharField(max_length=80),
        required=False,
        allow_empty=False,
    )
    artifact_refs = serializers.ListField(
        child=serializers.CharField(max_length=160),
        required=False,
        default=list,
    )
    rubric_snapshot = serializers.DictField(required=False, default=dict)

    def validate_attempt_id(self, attempt_id):
        try:
            return AssessmentAttempt.objects.select_related(
                "assessment",
                "student",
            ).prefetch_related(
                "assessment__competencies",
            ).get(pk=attempt_id)
        except AssessmentAttempt.DoesNotExist as exc:
            raise serializers.ValidationError("Assessment attempt was not found.") from exc

    def validate(self, attrs):
        attempt = attrs["attempt_id"]
        correlation_id = attrs["correlation_id"]
        subject_id = f"assessment-attempt:{attempt.pk}"
        if AuditEvent.objects.filter(
            action="assessment.result.ingested",
            subject_id=subject_id,
            correlation_id=correlation_id,
        ).exists():
            raise serializers.ValidationError(
                {"correlation_id": "Assessment result correlation was already ingested."}
            )

        competency_keys = attrs.get("competency_keys")
        if competency_keys:
            competencies = list(Competency.objects.filter(key__in=competency_keys).order_by("key"))
            found_keys = {competency.key for competency in competencies}
            missing_keys = sorted(set(competency_keys) - found_keys)
            if missing_keys:
                raise serializers.ValidationError(
                    {"competency_keys": f"Unknown competencies: {', '.join(missing_keys)}"}
                )
        else:
            competencies = list(attempt.assessment.competencies.all())

        if not competencies:
            raise serializers.ValidationError(
                {
                    "competency_keys": (
                        "Assessment result ingestion requires at least one mapped competency."
                    )
                }
            )

        attrs["competencies"] = competencies
        return attrs

    def create(self, validated_data):
        attempt = validated_data["attempt_id"]
        previous_attempt_state = attempt.state
        previous_score = attempt.normalized_score
        previous_source = attempt.result_source
        result_state = validated_data["result_state"]
        evidence_state = self.RESULT_TO_COMPETENCY_STATE[result_state]
        source_ref = validated_data.get("source_ref") or f"assessment-result:{attempt.pk}"

        attempt.state = self.RESULT_TO_ATTEMPT_STATE[result_state]
        attempt.result_source = validated_data["source_system"]
        if "normalized_score" in validated_data:
            attempt.normalized_score = validated_data["normalized_score"]
        attempt.save(update_fields=["state", "result_source", "normalized_score", "updated_at"])

        evidence = attempt.evidence.order_by("created_at").first()
        previous_evidence_state = evidence.state if evidence else None
        if evidence is None:
            evidence = Evidence(
                attempt=attempt,
                student=attempt.student,
                state=evidence_state,
                source_ref=source_ref,
            )
        evidence.student = attempt.student
        evidence.state = evidence_state
        evidence.source_ref = source_ref
        evidence_update_fields = (
            None if evidence.pk is None else ["student", "state", "source_ref", "updated_at"]
        )
        evidence.save(update_fields=evidence_update_fields)
        evidence.competencies.set(validated_data["competencies"])

        AuditEvent.objects.create(
            actor_id=validated_data["actor_id"],
            subject_id=f"assessment-attempt:{attempt.pk}",
            action="assessment.result.ingested",
            source_system=validated_data["source_system"],
            correlation_id=validated_data["correlation_id"],
            previous_state={
                "attempt_state": previous_attempt_state,
                "evidence_state": previous_evidence_state,
                "normalized_score": str(previous_score) if previous_score is not None else None,
                "result_source": previous_source,
            },
            new_state={
                "attempt_state": attempt.state,
                "evidence_state": evidence.state,
                "normalized_score": (
                    str(attempt.normalized_score) if attempt.normalized_score is not None else None
                ),
                "result_source": attempt.result_source,
            },
            reason="Assessment result ingested from vendor or internal scoring system.",
        )

        mastery_entries = []
        if evidence.state == CompetencyState.DEMONSTRATED:
            mastery_entries = MasteryEvidenceTrailEntry.create_for_demonstrated_evidence(
                evidence=evidence,
                actor_id=validated_data["actor_id"],
                source_system=validated_data["source_system"],
                correlation_id=validated_data["correlation_id"],
                artifact_refs=validated_data["artifact_refs"],
                rubric_snapshot=validated_data["rubric_snapshot"],
            )

        return {
            "attempt": attempt,
            "evidence": evidence,
            "mastery_entries": mastery_entries,
            "trace": "REQ-102:assessment-result-ingestion",
        }
