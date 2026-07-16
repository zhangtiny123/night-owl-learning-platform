import hashlib
import hmac
import json
import re
import uuid
from datetime import datetime

from django.conf import settings
from django.utils import timezone
from rest_framework import serializers

from .artifact_storage import attach_signed_access_urls, build_encrypted_artifact_storage_records
from .fields import EncryptedJSONField
from .models import (
    Assessment,
    AssessmentAttempt,
    AssessmentAttemptHistoryEntry,
    AssessmentAttemptState,
    AssessmentRubricDimension,
    AssessmentType,
    AuditEvent,
    CoachingReport,
    Competency,
    CompetencyState,
    Course,
    CourseState,
    DegreePlan,
    DegreePlanItem,
    Evidence,
    LearningEvent,
    LearningUnit,
    MasteryEvidenceTrailEntry,
    MentorInteraction,
    MentorInteractionDeliveryStatus,
    MentorInteractionVisibility,
    Program,
    StudentProfile,
    SubmissionIntegrityConcern,
    SubmissionVersion,
)

REQ_302_ASSESSMENT_TYPE_TRACE = "REQ-302:supported-assessment-types"
REQ_305_ASSESSMENT_LIFECYCLE_TRACE = "REQ-305:assessment-lifecycle-events"
REQ_307_COURSE_STRUCTURE_TRACE = "REQ-307:course-structure-normalization"
REQ_309_COMPLETION_ACTIVITY_TRACE = "REQ-309:completion-activity-events"
REQ_317_INSECURE_CHANNEL_REDACTION_TRACE = "REQ-317:insecure-channel-sensitive-academic-redaction"
REQ_346_EVENTS_MINIMIZE_PII_TRACE = "REQ-346:events-minimize-pii"
REQ_371_EVENTS_MINIMIZE_PII_TRACE = "REQ-371:events-minimize-pii"
REQ_609_IDEMPOTENCY_KEYS_TRACE = "REQ-609:idempotency-keys"
REDACTED_EVENT_PII = "[REDACTED]"


class EncryptedModelSerializer(serializers.ModelSerializer):
    """Represent encrypted JSON model fields as JSON instead of text."""

    serializer_field_mapping = {
        **serializers.ModelSerializer.serializer_field_mapping,
        EncryptedJSONField: serializers.JSONField,
    }


INSECURE_MENTOR_INTERACTION_CHANNELS = {
    "email",
    "sms",
    "text",
    "text_message",
    "phone",
    "voicemail",
}

SENSITIVE_ACADEMIC_DETAIL_PATTERNS = (
    ("answer_key", re.compile(r"\banswer key\b[^.!\n]*", re.IGNORECASE)),
    (
        "artifact_ref",
        re.compile(
            r"\b(?:artifact ref|artifact refs|assessment-artifacts/)[^.!\n]*",
            re.IGNORECASE,
        ),
    ),
    ("assessment_result", re.compile(r"\bassessment result\b[^.!\n]*", re.IGNORECASE)),
    ("competency_evidence", re.compile(r"\bcompetency evidence\b[^.!\n]*", re.IGNORECASE)),
    ("evaluator_feedback", re.compile(r"\bevaluator feedback\b[^.!\n]*", re.IGNORECASE)),
    ("normalized_score", re.compile(r"\bnormalized score\b[^.!\n]*", re.IGNORECASE)),
    ("raw_result_ref", re.compile(r"\braw result ref\b[^.!\n]*", re.IGNORECASE)),
    ("restricted_prompt", re.compile(r"\brestricted prompt\b[^.!\n]*", re.IGNORECASE)),
    (
        "rubric_detail",
        re.compile(
            r"\brubric (?:feedback|snapshot|threshold|score|dimension)\b[^.!\n]*",
            re.IGNORECASE,
        ),
    ),
    ("secure_test_item", re.compile(r"\bsecure test item\b[^.!\n]*", re.IGNORECASE)),
)

REDACTED_ACADEMIC_DETAIL = "[REDACTED ACADEMIC DETAIL]"
REDACTED_ASSESSMENT_ITEM_DETAIL = "[REDACTED ASSESSMENT ITEM DETAIL]"
ASSESSMENT_ITEM_DETAIL_PATTERNS = (
    ("secure_test_item", re.compile(r"\bsecure test item\b[^.!\n]*", re.IGNORECASE)),
    ("answer_key", re.compile(r"\banswer key\b[^.!\n]*", re.IGNORECASE)),
    ("restricted_prompt", re.compile(r"\brestricted prompt\b[^.!\n]*", re.IGNORECASE)),
    ("item_bank", re.compile(r"\bitem bank\b[^.!\n]*", re.IGNORECASE)),
    (
        "assessment_rubric",
        re.compile(r"\b(?:architecture\s+)?assessment rubric\b", re.IGNORECASE),
    ),
    (
        "rubric_detail",
        re.compile(r"\brubric (?:resource|evidence|requirement|notes?)\b", re.IGNORECASE),
    ),
)
DIRECT_EVENT_PII_FIELD_PATTERN = re.compile(
    r"(^|_)(email|phone|mobile|address|birth_?date|date_?of_?birth|ssn|social_?security|"
    r"first_?name|last_?name|full_?name|legal_?name|preferred_?name|display_?name|"
    r"student_?name|mentor_?name|user_?name|username|ip_?address|user_?agent)(_|$)",
    re.IGNORECASE,
)
EVENT_EMAIL_PATTERN = re.compile(r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.IGNORECASE)
EVENT_PHONE_PATTERN = re.compile(r"(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b")
EVENT_SSN_PATTERN = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")


def mentor_interaction_channel_is_insecure(channel: str) -> bool:
    normalized_channel = channel.strip().lower().replace("-", "_").replace(" ", "_")
    return normalized_channel in INSECURE_MENTOR_INTERACTION_CHANNELS


def redact_sensitive_academic_details_for_channel(
    content: str,
    channel: str,
) -> tuple[str, list[str]]:
    if not mentor_interaction_channel_is_insecure(channel):
        return content, []

    redacted_content = content
    redacted_details = [
        detail for detail, pattern in SENSITIVE_ACADEMIC_DETAIL_PATTERNS if pattern.search(content)
    ]
    for _detail, pattern in SENSITIVE_ACADEMIC_DETAIL_PATTERNS:
        redacted_content = pattern.sub(
            REDACTED_ACADEMIC_DETAIL,
            redacted_content,
        )

    return redacted_content, sorted(set(redacted_details))


def redact_assessment_item_detail_text(value: str) -> str:
    redacted_value = value
    for detail, pattern in ASSESSMENT_ITEM_DETAIL_PATTERNS:
        replacement = (
            "competency evidence guide"
            if detail == "assessment_rubric"
            else "competency evidence guidance"
            if detail == "rubric_detail"
            else REDACTED_ASSESSMENT_ITEM_DETAIL
        )
        redacted_value = pattern.sub(replacement, redacted_value)
    return redacted_value


def redact_assessment_item_details_for_reporting(value):
    if isinstance(value, str):
        return redact_assessment_item_detail_text(value)
    if isinstance(value, list):
        return [redact_assessment_item_details_for_reporting(item) for item in value]
    if isinstance(value, dict):
        return {
            key: redact_assessment_item_details_for_reporting(item) for key, item in value.items()
        }
    return value


def event_field_is_direct_pii(field_name: str) -> bool:
    normalized_field = re.sub(r"([a-z])([A-Z])", r"\1_\2", field_name)
    return bool(DIRECT_EVENT_PII_FIELD_PATTERN.search(normalized_field))


def redact_event_pii_text(value: str) -> str:
    redacted_value = EVENT_EMAIL_PATTERN.sub(REDACTED_EVENT_PII, value)
    redacted_value = EVENT_PHONE_PATTERN.sub(REDACTED_EVENT_PII, redacted_value)
    return EVENT_SSN_PATTERN.sub(REDACTED_EVENT_PII, redacted_value)


def minimize_event_reference(reference: str) -> str:
    redacted_reference = redact_event_pii_text(reference)
    if redacted_reference == reference:
        return reference.strip()

    namespace, separator, _ = reference.partition(":")
    return f"{namespace}:{REDACTED_EVENT_PII}" if separator else REDACTED_EVENT_PII


def minimize_event_pii_value(value):
    if isinstance(value, str):
        return redact_event_pii_text(value)
    if isinstance(value, list):
        return [minimize_event_pii_value(item) for item in value]
    if isinstance(value, dict):
        return minimize_event_pii_payload(value)
    return value


def minimize_event_pii_payload(payload: dict) -> dict:
    minimized_payload = {}
    for key, value in payload.items():
        if event_field_is_direct_pii(str(key)):
            continue
        minimized_payload[key] = minimize_event_pii_value(value)
    return minimized_payload


def supported_assessment_type_catalog() -> list[dict[str, str]]:
    return [
        {
            "value": assessment_type.value,
            "label": assessment_type.label,
            "slug": assessment_type.value.lower().replace("-", "_").replace(" ", "_"),
            "trace": REQ_302_ASSESSMENT_TYPE_TRACE,
        }
        for assessment_type in AssessmentType
    ]


def resolve_operation_idempotency_key(attrs: dict, context: dict | None = None) -> str:
    request = (context or {}).get("request")
    header_key = ""
    if request is not None:
        header_key = request.headers.get("Idempotency-Key", "").strip()
    body_key = attrs.get("idempotency_key", "").strip()
    correlation_id = attrs.get("correlation_id", "").strip()
    idempotency_key = body_key or header_key or correlation_id
    if not idempotency_key:
        raise serializers.ValidationError({"idempotency_key": "Idempotency key is required."})
    return idempotency_key


class ProgramSerializer(EncryptedModelSerializer):
    class Meta:
        model = Program
        fields = ["id", "code", "title", "credential", "description"]


class CoreProgramSerializer(EncryptedModelSerializer):
    trace = serializers.SerializerMethodField()

    class Meta:
        model = Program
        fields = [
            "id",
            "code",
            "title",
            "credential",
            "description",
            "created_at",
            "updated_at",
            "trace",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "trace"]

    def get_trace(self, program: Program) -> str:
        return "REQ-336:core-crud-rest"


class CoreCourseSerializer(EncryptedModelSerializer):
    competency_ids = serializers.PrimaryKeyRelatedField(
        queryset=Competency.objects.all(),
        source="competencies",
        many=True,
        required=False,
    )
    trace = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id",
            "program",
            "code",
            "title",
            "description",
            "competency_ids",
            "created_at",
            "updated_at",
            "trace",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "trace"]

    def get_trace(self, course: Course) -> str:
        return "REQ-336:core-crud-rest"


class CoreCompetencySerializer(EncryptedModelSerializer):
    course_ids = serializers.PrimaryKeyRelatedField(
        queryset=Course.objects.all(),
        source="courses",
        many=True,
        required=False,
    )
    trace = serializers.SerializerMethodField()

    class Meta:
        model = Competency
        fields = [
            "id",
            "key",
            "title",
            "plain_language",
            "course_ids",
            "created_at",
            "updated_at",
            "trace",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "trace"]

    def get_trace(self, competency: Competency) -> str:
        return "REQ-336:core-crud-rest"


class CoreLearningUnitSerializer(EncryptedModelSerializer):
    competency_ids = serializers.PrimaryKeyRelatedField(
        queryset=Competency.objects.all(),
        source="competencies",
        many=True,
        required=False,
    )
    trace = serializers.SerializerMethodField()

    class Meta:
        model = LearningUnit
        fields = [
            "id",
            "course",
            "key",
            "title",
            "description",
            "competency_ids",
            "created_at",
            "updated_at",
            "trace",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "trace"]

    def get_trace(self, learning_unit: LearningUnit) -> str:
        return "REQ-336:core-crud-rest"


class CoreAssessmentSerializer(EncryptedModelSerializer):
    competency_ids = serializers.PrimaryKeyRelatedField(
        queryset=Competency.objects.all(),
        source="competencies",
        many=True,
        required=False,
    )
    trace = serializers.SerializerMethodField()

    class Meta:
        model = Assessment
        fields = [
            "id",
            "course",
            "title",
            "assessment_type",
            "competency_ids",
            "created_at",
            "updated_at",
            "trace",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "trace"]

    def get_trace(self, assessment: Assessment) -> str:
        return "REQ-336:core-crud-rest"


class CoreAssessmentAttemptSerializer(EncryptedModelSerializer):
    trace = serializers.SerializerMethodField()

    class Meta:
        model = AssessmentAttempt
        fields = [
            "id",
            "assessment",
            "student",
            "state",
            "attempt_number",
            "normalized_score",
            "result_source",
            "raw_result_ref",
            "result_status",
            "result_recorded_at",
            "created_at",
            "updated_at",
            "trace",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "trace"]

    def get_trace(self, attempt: AssessmentAttempt) -> str:
        return "REQ-336:core-crud-rest"


class CoreDegreePlanSerializer(EncryptedModelSerializer):
    trace = serializers.SerializerMethodField()

    class Meta:
        model = DegreePlan
        fields = [
            "id",
            "student",
            "program",
            "program_name",
            "active",
            "created_at",
            "updated_at",
            "trace",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "trace"]

    def get_trace(self, degree_plan: DegreePlan) -> str:
        return "REQ-336:core-crud-rest"


class CoreDegreePlanItemSerializer(EncryptedModelSerializer):
    trace = serializers.SerializerMethodField()

    class Meta:
        model = DegreePlanItem
        fields = [
            "id",
            "degree_plan",
            "course",
            "status",
            "term_label",
            "blocker_reason",
            "created_at",
            "updated_at",
            "trace",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "trace"]

    def get_trace(self, item: DegreePlanItem) -> str:
        return "REQ-336:core-crud-rest"


class LearningUnitSerializer(EncryptedModelSerializer):
    competencies = serializers.StringRelatedField(many=True)

    class Meta:
        model = LearningUnit
        fields = ["id", "key", "title", "description", "competencies"]


class CourseSerializer(EncryptedModelSerializer):
    learning_units = LearningUnitSerializer(many=True, read_only=True)
    competencies = serializers.StringRelatedField(many=True)
    program = ProgramSerializer(read_only=True)
    normalized_structure = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id",
            "code",
            "title",
            "description",
            "program",
            "competencies",
            "learning_units",
            "normalized_structure",
        ]

    def get_normalized_structure(self, course: Course) -> dict[str, object]:
        competencies = [
            self._normalized_competency(competency)
            for competency in course.competencies.order_by("key", "id")
        ]
        learning_units = [
            {
                "id": learning_unit.pk,
                "key": learning_unit.key,
                "title": learning_unit.title,
                "description": learning_unit.description,
                "competencies": [
                    self._normalized_competency(competency)
                    for competency in learning_unit.competencies.order_by("key", "id")
                ],
            }
            for learning_unit in course.learning_units.order_by("key", "id")
        ]
        assessments = [
            {
                "id": assessment.pk,
                "title": assessment.title,
                "assessment_type": assessment.assessment_type,
                "competencies": [
                    self._normalized_competency(competency)
                    for competency in assessment.competencies.order_by("key", "id")
                ],
                "rubric_dimensions": [
                    {
                        "id": dimension.pk,
                        "key": dimension.key,
                        "label": dimension.label,
                        "description": dimension.description,
                        "competencies": [
                            self._normalized_competency(competency)
                            for competency in dimension.competencies.order_by("key", "id")
                        ],
                    }
                    for dimension in assessment.rubric_dimensions.order_by("key", "id")
                ],
            }
            for assessment in course.assessments.order_by("title", "id")
        ]

        return {
            "course": {
                "id": course.pk,
                "code": course.code,
                "title": course.title,
                "description": course.description,
            },
            "program": ProgramSerializer(course.program).data if course.program else None,
            "competencies": competencies,
            "learning_units": learning_units,
            "assessments": assessments,
            "counts": {
                "competencies": len(competencies),
                "learning_units": len(learning_units),
                "assessments": len(assessments),
                "rubric_dimensions": sum(
                    len(assessment["rubric_dimensions"]) for assessment in assessments
                ),
            },
            "trace": REQ_307_COURSE_STRUCTURE_TRACE,
        }

    def _normalized_competency(self, competency: Competency) -> dict[str, object]:
        return {
            "id": competency.pk,
            "key": competency.key,
            "title": competency.title,
            "plain_language": competency.plain_language,
        }


class CompetencyAssessmentSerializer(EncryptedModelSerializer):
    class Meta:
        model = Assessment
        fields = ["id", "title", "assessment_type"]


class CompetencySerializer(EncryptedModelSerializer):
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


class DegreePlanItemSerializer(EncryptedModelSerializer):
    course = CourseSerializer()
    status_label = serializers.SerializerMethodField()
    status_trace = serializers.SerializerMethodField()

    class Meta:
        model = DegreePlanItem
        fields = [
            "id",
            "course",
            "status",
            "status_label",
            "status_trace",
            "term_label",
            "blocker_reason",
        ]

    def get_status_label(self, item: DegreePlanItem) -> str:
        return item.get_status_display()

    def get_status_trace(self, item: DegreePlanItem) -> str:
        return "REQ-251:canonical-course-status-labels"


class DegreePlanSerializer(EncryptedModelSerializer):
    items = DegreePlanItemSerializer(many=True)

    class Meta:
        model = DegreePlan
        fields = ["id", "program_name", "active", "items"]


class AssessmentSerializer(EncryptedModelSerializer):
    course = CourseSerializer()
    competencies = serializers.StringRelatedField(many=True)
    rubric_dimensions = serializers.SerializerMethodField()
    assessment_type_trace = serializers.SerializerMethodField()
    supported_assessment_types = serializers.SerializerMethodField()

    class Meta:
        model = Assessment
        fields = [
            "id",
            "course",
            "title",
            "assessment_type",
            "assessment_type_trace",
            "supported_assessment_types",
            "competencies",
            "rubric_dimensions",
        ]

    def get_rubric_dimensions(self, assessment: Assessment) -> list[dict[str, object]]:
        return AssessmentRubricDimensionSerializer(
            assessment.rubric_dimensions.all(),
            many=True,
        ).data

    def get_assessment_type_trace(self, assessment: Assessment) -> str:
        return REQ_302_ASSESSMENT_TYPE_TRACE

    def get_supported_assessment_types(self, assessment: Assessment) -> list[dict[str, str]]:
        return supported_assessment_type_catalog()


class AssessmentRubricDimensionSerializer(EncryptedModelSerializer):
    competencies = serializers.StringRelatedField(many=True)

    class Meta:
        model = AssessmentRubricDimension
        fields = ["id", "key", "label", "description", "competencies"]


class CoachingReportSerializer(EncryptedModelSerializer):
    source_attempt_id = serializers.IntegerField(source="attempt_id", read_only=True)
    summary = serializers.SerializerMethodField()
    strengths = serializers.SerializerMethodField()
    improvement_areas = serializers.SerializerMethodField()
    next_steps = serializers.SerializerMethodField()
    recommendations = serializers.SerializerMethodField()

    class Meta:
        model = CoachingReport
        fields = [
            "id",
            "source_attempt_id",
            "result_state",
            "summary",
            "strengths",
            "improvement_areas",
            "next_steps",
            "recommendations",
            "generated_at",
            "source_system",
            "source_ref",
            "correlation_id",
            "trace",
            "updated_at",
        ]

    def get_summary(self, report: CoachingReport) -> str:
        return redact_assessment_item_detail_text(report.summary)

    def get_strengths(self, report: CoachingReport) -> list[object]:
        return redact_assessment_item_details_for_reporting(report.strengths)

    def get_improvement_areas(self, report: CoachingReport) -> list[object]:
        return redact_assessment_item_details_for_reporting(report.improvement_areas)

    def get_next_steps(self, report: CoachingReport) -> list[object]:
        return redact_assessment_item_details_for_reporting(report.next_steps)

    def get_recommendations(self, report: CoachingReport) -> list[object]:
        return redact_assessment_item_details_for_reporting(report.recommendations)


class AssessmentAttemptSerializer(EncryptedModelSerializer):
    assessment = AssessmentSerializer()
    coaching_report = serializers.SerializerMethodField()
    submission_versions = serializers.SerializerMethodField()

    class Meta:
        model = AssessmentAttempt
        fields = [
            "id",
            "assessment",
            "state",
            "attempt_number",
            "normalized_score",
            "result_source",
            "raw_result_ref",
            "result_status",
            "result_recorded_at",
            "coaching_report",
            "submission_versions",
        ]

    def get_coaching_report(self, attempt: AssessmentAttempt) -> dict[str, object] | None:
        try:
            report = attempt.coaching_report
        except CoachingReport.DoesNotExist:
            return None
        return CoachingReportSerializer(report).data

    def get_submission_versions(self, attempt: AssessmentAttempt) -> list[dict[str, object]]:
        return SubmissionVersionSerializer(
            attempt.submission_versions.all(),
            many=True,
        ).data


class SubmissionVersionSerializer(EncryptedModelSerializer):
    class Meta:
        model = SubmissionVersion
        fields = [
            "id",
            "version_number",
            "state",
            "source_ref",
            "submitted_at",
            "submitted_by",
            "source_system",
            "correlation_id",
            "artifact_refs",
            "artifact_storage",
            "result_ref",
            "result_state",
            "trace",
            "created_at",
        ]

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation["artifact_storage"] = attach_signed_access_urls(
            representation.get("artifact_storage", [])
        )
        return representation


class CoreAssessmentSubmissionSerializer(serializers.Serializer):
    artifact_refs = serializers.ListField(
        child=serializers.CharField(max_length=160),
        allow_empty=False,
    )
    submitted_by = serializers.CharField(max_length=120)
    source_system = serializers.CharField(max_length=80, default="night-owl-api")
    source_ref = serializers.CharField(max_length=160)
    correlation_id = serializers.CharField(max_length=120)
    idempotency_key = serializers.CharField(max_length=120, required=False, allow_blank=True)

    def validate_correlation_id(self, value: str) -> str:
        correlation_id = value.strip()
        if not correlation_id:
            raise serializers.ValidationError("Correlation ID is required.")
        if SubmissionVersion.objects.filter(correlation_id=correlation_id).exists():
            raise serializers.ValidationError("Submission correlation was already received.")
        return correlation_id

    def validate(self, attrs):
        attrs["submitted_by"] = attrs["submitted_by"].strip()
        attrs["source_system"] = attrs["source_system"].strip()
        attrs["source_ref"] = attrs["source_ref"].strip()
        attrs["idempotency_key"] = resolve_operation_idempotency_key(attrs, self.context)
        if not attrs["submitted_by"]:
            raise serializers.ValidationError({"submitted_by": "Submitting actor is required."})
        if not attrs["source_system"]:
            raise serializers.ValidationError({"source_system": "Source system is required."})
        if not attrs["source_ref"]:
            raise serializers.ValidationError({"source_ref": "Submission source ref is required."})
        if SubmissionVersion.objects.filter(correlation_id=attrs["idempotency_key"]).exists():
            raise serializers.ValidationError(
                {"idempotency_key": "Submission idempotency key was already received."}
            )
        return attrs

    def create(self, validated_data):
        attempt = self.context["attempt"]
        idempotency_key = validated_data["idempotency_key"]
        previous_state = {"state": attempt.state}
        next_version = attempt.submission_versions.count() + 1
        submission_version = SubmissionVersion.objects.create(
            attempt=attempt,
            student=attempt.student,
            version_number=next_version,
            state=AssessmentAttemptState.SUBMITTED,
            source_ref=validated_data["source_ref"],
            submitted_by=validated_data["submitted_by"],
            source_system=validated_data["source_system"],
            correlation_id=idempotency_key,
            artifact_refs=validated_data["artifact_refs"],
            artifact_storage=build_encrypted_artifact_storage_records(
                artifact_refs=validated_data["artifact_refs"],
                source_system=validated_data["source_system"],
                correlation_id=idempotency_key,
            ),
        )
        attempt.state = AssessmentAttemptState.SUBMITTED
        attempt.save(update_fields=["state", "updated_at"])
        new_state = {
            "state": attempt.state,
            "submission_version_id": submission_version.pk,
            "artifact_count": len(validated_data["artifact_refs"]),
        }
        AssessmentAttemptHistoryEntry.record_result_change(
            attempt=attempt,
            actor_id=validated_data["submitted_by"],
            source_system=validated_data["source_system"],
            correlation_id=idempotency_key,
            previous_state=previous_state,
            new_state=new_state,
            recorded_at=submission_version.submitted_at,
        )
        AuditEvent.record_domain_event(
            actor_id=validated_data["submitted_by"],
            subject_id=f"assessment-attempt:{attempt.pk}",
            action="assessment.submission_created",
            event_category="assessment_submission",
            source_system=validated_data["source_system"],
            correlation_id=idempotency_key,
            previous_state=previous_state,
            new_state={
                **new_state,
                "source_correlation_id": validated_data["correlation_id"],
                "idempotency_key": idempotency_key,
                "idempotency_trace": REQ_609_IDEMPOTENCY_KEYS_TRACE,
                "trace": "REQ-336:workflow-actions-rest",
            },
            reason="Assessment submission created through the core REST workflow API.",
        )
        return submission_version


class CoreAssessmentWorkflowRequestSerializer(serializers.Serializer):
    actor_id = serializers.CharField(max_length=120)
    source_system = serializers.CharField(max_length=80, default="night-owl-api")
    correlation_id = serializers.CharField(max_length=120)
    idempotency_key = serializers.CharField(max_length=120, required=False, allow_blank=True)
    reason = serializers.CharField(max_length=240)

    target_state: str = ""
    action: str = ""
    approval_status: str = ""

    def validate(self, attrs):
        attrs["actor_id"] = attrs["actor_id"].strip()
        attrs["source_system"] = attrs["source_system"].strip()
        attrs["correlation_id"] = attrs["correlation_id"].strip()
        attrs["reason"] = attrs["reason"].strip()
        attrs["idempotency_key"] = resolve_operation_idempotency_key(attrs, self.context)
        for field_name in ("actor_id", "source_system", "correlation_id", "reason"):
            if not attrs[field_name]:
                raise serializers.ValidationError({field_name: f"{field_name} is required."})
        if AuditEvent.objects.filter(correlation_id=attrs["idempotency_key"]).exists():
            raise serializers.ValidationError(
                {"idempotency_key": "Workflow idempotency key was already received."}
            )
        return attrs

    def create(self, validated_data):
        attempt = self.context["attempt"]
        idempotency_key = validated_data["idempotency_key"]
        previous_state = {"state": attempt.state}
        attempt.state = self.target_state
        attempt.save(update_fields=["state", "updated_at"])
        new_state = {
            "state": attempt.state,
            "source_correlation_id": validated_data["correlation_id"],
            "idempotency_key": idempotency_key,
            "idempotency_trace": REQ_609_IDEMPOTENCY_KEYS_TRACE,
            "trace": "REQ-336:workflow-actions-rest",
        }
        history_entry = AssessmentAttemptHistoryEntry.record_result_change(
            attempt=attempt,
            actor_id=validated_data["actor_id"],
            source_system=validated_data["source_system"],
            correlation_id=idempotency_key,
            previous_state=previous_state,
            new_state=new_state,
            recorded_at=timezone.now(),
        )
        self.record_audit_event(validated_data, attempt, previous_state, new_state)
        return history_entry

    def record_audit_event(self, validated_data, attempt, previous_state, new_state) -> AuditEvent:
        return AuditEvent.record_domain_event(
            actor_id=validated_data["actor_id"],
            subject_id=f"assessment-attempt:{attempt.pk}",
            action=self.action,
            event_category="appeal",
            source_system=validated_data["source_system"],
            correlation_id=validated_data["idempotency_key"],
            previous_state=previous_state,
            new_state=new_state,
            reason=validated_data["reason"],
        )


class CoreAssessmentRetakeRequestSerializer(CoreAssessmentWorkflowRequestSerializer):
    target_state = AssessmentAttemptState.RETAKE_REQUESTED
    action = "assessment.retake_requested"
    approval_status = "requested"

    def record_audit_event(self, validated_data, attempt, previous_state, new_state) -> AuditEvent:
        return AuditEvent.record_retake_request(
            actor_id=validated_data["actor_id"],
            subject_id=f"assessment-attempt:{attempt.pk}",
            source_system=validated_data["source_system"],
            correlation_id=validated_data["idempotency_key"],
            previous_state=previous_state,
            new_state=new_state,
            reason=validated_data["reason"],
        )


class CoreAssessmentRetakeApprovalSerializer(CoreAssessmentWorkflowRequestSerializer):
    target_state = AssessmentAttemptState.ELIGIBLE
    action = "assessment.retake_approved"
    approval_status = "approved"

    def record_audit_event(self, validated_data, attempt, previous_state, new_state) -> AuditEvent:
        return AuditEvent.record_retake_approval(
            actor_id=validated_data["actor_id"],
            subject_id=f"assessment-attempt:{attempt.pk}",
            source_system=validated_data["source_system"],
            correlation_id=validated_data["idempotency_key"],
            previous_state=previous_state,
            new_state={
                **new_state,
                "approval_status": self.approval_status,
            },
            reason=validated_data["reason"],
        )


class CoreAssessmentAppealRequestSerializer(CoreAssessmentWorkflowRequestSerializer):
    target_state = AssessmentAttemptState.APPEALED
    action = "assessment.appeal_requested"


class SubmissionIntegrityConcernSerializer(EncryptedModelSerializer):
    class Meta:
        model = SubmissionIntegrityConcern
        fields = [
            "id",
            "source_ref",
            "category",
            "severity",
            "status",
            "flagged_by",
            "flagged_at",
            "reason",
            "required_action",
            "trace",
            "created_at",
        ]


class MasteryEvidenceTrailEntrySerializer(EncryptedModelSerializer):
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


class EvidenceReviewSerializer(EncryptedModelSerializer):
    attempt = AssessmentAttemptSerializer()
    competencies = serializers.StringRelatedField(many=True)
    activity = serializers.SerializerMethodField()
    integrity_concerns = serializers.SerializerMethodField()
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
            "authenticity_method",
            "authenticity_source",
            "authenticity_verified_at",
            "authenticity_details",
            "activity",
            "integrity_concerns",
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

    def get_integrity_concerns(self, evidence: Evidence) -> list[dict[str, object]]:
        return SubmissionIntegrityConcernSerializer(
            evidence.attempt.integrity_concerns.all(),
            many=True,
        ).data


class SubmissionIntegrityConcernCreateSerializer(serializers.Serializer):
    ALLOWED_CATEGORIES = {
        "authorship_concern",
        "artifact_mismatch",
        "proctoring_anomaly",
        "policy_exception",
    }
    ALLOWED_SEVERITIES = {"low", "medium", "high"}

    category = serializers.CharField(max_length=80)
    severity = serializers.CharField(max_length=20)
    flagged_by = serializers.CharField(max_length=120)
    reason = serializers.CharField(max_length=240)
    required_action = serializers.CharField(max_length=240)

    def validate_category(self, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in self.ALLOWED_CATEGORIES:
            raise serializers.ValidationError("Unsupported integrity concern category.")
        return normalized

    def validate_severity(self, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in self.ALLOWED_SEVERITIES:
            raise serializers.ValidationError("Unsupported integrity concern severity.")
        return normalized

    def validate_flagged_by(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Evaluator identity is required.")
        return value.strip()

    def validate_reason(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Integrity concern reason is required.")
        return value.strip()

    def validate_required_action(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Integrity concern required action is required.")
        return value.strip()

    def save(self, **kwargs):
        evidence = self.context["evidence"]
        return SubmissionIntegrityConcern.flag_for_attempt(
            attempt=evidence.attempt,
            source_ref=evidence.source_ref,
            category=self.validated_data["category"],
            severity=self.validated_data["severity"],
            flagged_by=self.validated_data["flagged_by"],
            reason=self.validated_data["reason"],
            required_action=self.validated_data["required_action"],
        )


class MentorInteractionSerializer(EncryptedModelSerializer):
    student_external_ref = serializers.CharField(source="student.external_ref", read_only=True)
    content = serializers.SerializerMethodField()
    privacy = serializers.SerializerMethodField()
    redaction = serializers.SerializerMethodField()
    retention = serializers.SerializerMethodField()
    delivery = serializers.SerializerMethodField()

    class Meta:
        model = MentorInteraction
        fields = [
            "id",
            "student_external_ref",
            "mentor_id",
            "mentor_name",
            "interaction_type",
            "channel",
            "occurred_at",
            "content",
            "student_summary",
            "visibility",
            "privacy",
            "redaction",
            "retention",
            "delivery",
            "source_system",
            "correlation_id",
            "trace",
            "created_at",
        ]

    def get_content(self, interaction: MentorInteraction) -> str:
        if self.context.get("audience") == "student":
            content = interaction.student_summary
        else:
            content = interaction.body
        redacted_content, _ = redact_sensitive_academic_details_for_channel(
            content,
            interaction.channel,
        )
        return redacted_content

    def get_privacy(self, interaction: MentorInteraction) -> dict[str, str]:
        return {
            "classification": interaction.privacy_classification,
            "access_scope": interaction.access_scope,
            "visibility": interaction.visibility,
            "trace": "REQ-312:mentor-interaction-privacy-controls",
        }

    def get_redaction(self, interaction: MentorInteraction) -> dict[str, object]:
        if self.context.get("audience") == "student":
            content = interaction.student_summary
        else:
            content = interaction.body
        _, redacted_details = redact_sensitive_academic_details_for_channel(
            content,
            interaction.channel,
        )
        return {
            "applied": bool(redacted_details),
            "channel_security": (
                "insecure"
                if mentor_interaction_channel_is_insecure(interaction.channel)
                else "secure"
            ),
            "redacted_details": redacted_details,
            "trace": REQ_317_INSECURE_CHANNEL_REDACTION_TRACE,
        }

    def get_retention(self, interaction: MentorInteraction) -> dict[str, str]:
        return {
            "policy": interaction.retention_policy,
            "trace": "REQ-312:mentor-interaction-retention",
        }

    def get_delivery(self, interaction: MentorInteraction) -> dict[str, str]:
        return {
            "status": interaction.delivery_status,
            "status_label": interaction.get_delivery_status_display(),
            "failure_reason": interaction.delivery_failure_reason,
            "destination": (
                "student_workspace"
                if interaction.visibility == MentorInteractionVisibility.STUDENT_SHARED
                else "mentor_record"
            ),
            "trace": "REQ-316:service-records-delivery-status",
        }


class MentorInteractionCreateSerializer(serializers.Serializer):
    student_external_ref = serializers.CharField(max_length=80)
    interaction_type = serializers.CharField(max_length=80)
    channel = serializers.CharField(max_length=80)
    body = serializers.CharField()
    student_summary = serializers.CharField(required=False, allow_blank=True)
    delivery_status = serializers.ChoiceField(
        choices=MentorInteractionDeliveryStatus.values,
        required=False,
    )
    delivery_failure_reason = serializers.CharField(
        max_length=240,
        required=False,
        allow_blank=True,
    )
    visibility = serializers.ChoiceField(
        choices=MentorInteractionVisibility.values,
        default=MentorInteractionVisibility.MENTOR_PRIVATE,
    )
    occurred_at = serializers.DateTimeField(required=False)
    correlation_id = serializers.CharField(max_length=120)
    source_system = serializers.CharField(max_length=80, required=False, default="night-owl-api")

    def validate_student_external_ref(self, value: str) -> str:
        student_external_ref = value.strip()
        if not StudentProfile.objects.filter(external_ref=student_external_ref).exists():
            raise serializers.ValidationError("Student profile was not found.")
        return student_external_ref

    def validate_body(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Mentor interaction body is required.")
        return value.strip()

    def validate_correlation_id(self, value: str) -> str:
        correlation_id = value.strip()
        if not correlation_id:
            raise serializers.ValidationError("Mentor interaction correlation ID is required.")
        if MentorInteraction.objects.filter(correlation_id=correlation_id).exists():
            raise serializers.ValidationError(
                "Mentor interaction correlation was already received."
            )
        return correlation_id

    def validate(self, attrs):
        attrs["interaction_type"] = attrs["interaction_type"].strip()
        attrs["channel"] = attrs["channel"].strip()
        attrs["student_summary"] = attrs.get("student_summary", "").strip()
        attrs["delivery_failure_reason"] = attrs.get("delivery_failure_reason", "").strip()
        attrs["source_system"] = attrs.get("source_system", "night-owl-api").strip()
        if not attrs["interaction_type"]:
            raise serializers.ValidationError(
                {"interaction_type": "Mentor interaction type is required."}
            )
        if not attrs["channel"]:
            raise serializers.ValidationError(
                {"channel": "Mentor interaction channel is required."}
            )
        if not attrs["source_system"]:
            raise serializers.ValidationError({"source_system": "Source system is required."})
        if (
            attrs["visibility"] == MentorInteractionVisibility.STUDENT_SHARED
            and not attrs["student_summary"]
        ):
            raise serializers.ValidationError(
                {"student_summary": "Student-shared mentor interactions require a student summary."}
            )
        if (
            attrs.get("delivery_status") == MentorInteractionDeliveryStatus.FAILED
            and not attrs["delivery_failure_reason"]
        ):
            raise serializers.ValidationError(
                {"delivery_failure_reason": "Failed delivery requires a failure reason."}
            )
        if (
            attrs.get("delivery_status") not in {None, MentorInteractionDeliveryStatus.FAILED}
            and attrs["delivery_failure_reason"]
        ):
            raise serializers.ValidationError(
                {"delivery_failure_reason": "Only failed delivery can include a failure reason."}
            )
        return attrs

    def create(self, validated_data):
        student = StudentProfile.objects.get(external_ref=validated_data["student_external_ref"])
        return MentorInteraction.record_interaction(
            student=student,
            mentor_id=self.context["mentor_id"],
            mentor_name=self.context["mentor_name"],
            interaction_type=validated_data["interaction_type"],
            channel=validated_data["channel"],
            body=validated_data["body"],
            student_summary=validated_data["student_summary"],
            visibility=validated_data["visibility"],
            delivery_status=validated_data.get("delivery_status"),
            delivery_failure_reason=validated_data["delivery_failure_reason"],
            occurred_at=validated_data.get("occurred_at"),
            correlation_id=validated_data["correlation_id"],
            source_system=validated_data["source_system"],
        )


class AuditEventSerializer(EncryptedModelSerializer):
    timestamp = serializers.DateTimeField(source="occurred_at", read_only=True)

    class Meta:
        model = AuditEvent
        fields = [
            "id",
            "actor_id",
            "subject_id",
            "action",
            "timestamp",
            "occurred_at",
            "source_system",
            "correlation_id",
            "previous_state",
            "new_state",
            "reason",
            "trace",
        ]


class LearningActivityEventSerializer(EncryptedModelSerializer):
    timestamp = serializers.DateTimeField(source="occurred_at", read_only=True)
    trace = serializers.SerializerMethodField()

    class Meta:
        model = LearningEvent
        fields = [
            "id",
            "event_id",
            "event_type",
            "actor_id",
            "subject_id",
            "timestamp",
            "occurred_at",
            "source_service",
            "correlation_id",
            "schema_version",
            "payload",
            "trace",
        ]

    def get_trace(self, event: LearningEvent) -> str:
        return event.payload.get("trace", REQ_309_COMPLETION_ACTIVITY_TRACE)


class LearningActivityEventIngestionSerializer(serializers.Serializer):
    COMPLETION_ACTIVITY_EVENT_TYPES = {
        "course.completed",
        "degree_plan.course_completed",
        "learning_unit.completed",
        "resource.completed",
        "activity.completed",
        "course.opened",
        "learning_unit.started",
        "resource.viewed",
        "practice_activity.attempted",
        "student.dashboard_viewed",
        "student.logged_in",
    }

    event_id = serializers.UUIDField(required=False)
    event_type = serializers.ChoiceField(choices=sorted(COMPLETION_ACTIVITY_EVENT_TYPES))
    actor_id = serializers.CharField(max_length=120)
    subject_id = serializers.CharField(max_length=120)
    occurred_at = serializers.DateTimeField(required=False)
    source_service = serializers.CharField(max_length=80)
    correlation_id = serializers.CharField(max_length=120)
    schema_version = serializers.CharField(max_length=20, required=False, default="1.0.0")
    payload = serializers.DictField(required=False, default=dict)

    def validate(self, attrs):
        event_id = attrs.get("event_id")
        if event_id and LearningEvent.objects.filter(event_id=event_id).exists():
            raise serializers.ValidationError({"event_id": "Learning event was already received."})

        if LearningEvent.objects.filter(correlation_id=attrs["correlation_id"]).exists():
            raise serializers.ValidationError(
                {"correlation_id": "Learning event correlation was already received."}
            )

        return attrs

    def create(self, validated_data):
        payload = minimize_event_pii_payload(dict(validated_data.get("payload") or {}))
        payload.setdefault("trace", REQ_309_COMPLETION_ACTIVITY_TRACE)
        payload.setdefault("event_domain", "completion_activity")
        payload.setdefault("pii_minimization_trace", REQ_346_EVENTS_MINIMIZE_PII_TRACE)
        payload.setdefault("pii_minimization_requirement_trace", REQ_371_EVENTS_MINIMIZE_PII_TRACE)
        payload.setdefault(
            "ingestion_evidence",
            "Service received completion/activity event through the integration API.",
        )

        return LearningEvent.objects.create(
            event_id=validated_data.get("event_id") or uuid.uuid4(),
            event_type=validated_data["event_type"],
            actor_id=minimize_event_reference(validated_data["actor_id"].strip()),
            subject_id=minimize_event_reference(validated_data["subject_id"].strip()),
            occurred_at=validated_data.get("occurred_at") or timezone.now(),
            source_service=validated_data["source_service"].strip(),
            correlation_id=validated_data["correlation_id"].strip(),
            schema_version=validated_data["schema_version"].strip(),
            payload=payload,
        )


class AssessmentResultIngestionSerializer(serializers.Serializer):
    RESULT_TO_ATTEMPT_STATE = {
        "passed": AssessmentAttemptState.PASSED,
        "not_passed": AssessmentAttemptState.NOT_PASSED,
        "revision_needed": AssessmentAttemptState.REVISION_NEEDED,
        "escalated": AssessmentAttemptState.ESCALATED,
    }
    RESULT_TO_COMPETENCY_STATE = {
        "passed": CompetencyState.DEMONSTRATED,
        "not_passed": CompetencyState.NOT_DEMONSTRATED,
        "revision_needed": CompetencyState.REVISION_NEEDED,
        "escalated": CompetencyState.ESCALATED,
    }
    ALLOWED_SOURCE_SYSTEMS = {"assessment-vendor", "internal-scoring"}
    TRUSTED_METADATA_ISSUERS = {
        "assessment-vendor": "assessment-vendor-results-api",
        "internal-scoring": "night-owl-internal-scoring",
    }
    TRUSTED_TRANSPORT_HEADERS = {"mtls", "private-service-network"}
    ADMIN_OUTCOME_ELEVATED_PERMISSION = "academic_outcome_override"
    ADMIN_OUTCOME_REASON_CODES = {
        "academic_operations_review",
        "appeal_resolution",
        "data_correction",
        "quality_review_correction",
    }
    SIGNED_PAYLOAD_FIELDS = (
        "attempt_id",
        "result_state",
        "source_system",
        "actor_id",
        "correlation_id",
        "source_ref",
        "normalized_score",
        "competency_keys",
        "artifact_refs",
        "rubric_snapshot",
    )

    attempt_id = serializers.IntegerField()
    result_state = serializers.ChoiceField(choices=list(RESULT_TO_ATTEMPT_STATE))
    source_system = serializers.ChoiceField(choices=sorted(ALLOWED_SOURCE_SYSTEMS))
    actor_id = serializers.CharField(max_length=120)
    correlation_id = serializers.CharField(max_length=120)
    idempotency_key = serializers.CharField(max_length=120, required=False, allow_blank=True)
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
    result_authenticity = serializers.DictField()
    outcome_change_reason_code = serializers.CharField(
        max_length=80,
        required=False,
        allow_blank=True,
    )

    def validate_attempt_id(self, attempt_id):
        try:
            return (
                AssessmentAttempt.objects.select_related(
                    "assessment",
                    "student",
                )
                .prefetch_related(
                    "assessment__competencies",
                )
                .get(pk=attempt_id)
            )
        except AssessmentAttempt.DoesNotExist as exc:
            raise serializers.ValidationError("Assessment attempt was not found.") from exc

    def validate(self, attrs):
        attempt = attrs["attempt_id"]
        attrs["idempotency_key"] = resolve_operation_idempotency_key(attrs, self.context)
        idempotency_key = attrs["idempotency_key"]
        subject_id = f"assessment-attempt:{attempt.pk}"
        if AuditEvent.objects.filter(
            action="assessment.result.ingested",
            subject_id=subject_id,
            correlation_id=idempotency_key,
        ).exists():
            raise serializers.ValidationError(
                {"idempotency_key": "Assessment result idempotency key was already ingested."}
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
        attrs["admin_outcome_control"] = self._validate_admin_outcome_control(attrs)
        attrs["authenticity"] = self._verify_result_authenticity(attrs)
        return attrs

    def _validate_admin_outcome_control(self, attrs) -> dict[str, str] | None:
        request = self.context.get("request")
        active_role = ""
        elevated_permission = ""
        if request is not None:
            active_role = request.headers.get("X-Night-Owl-Role", "").lower()
            elevated_permission = request.headers.get(
                "X-Night-Owl-Elevated-Permission",
                "",
            ).strip()

        if active_role != "admin":
            return None

        reason_code = attrs.get("outcome_change_reason_code", "").strip().lower()
        if reason_code not in self.ADMIN_OUTCOME_REASON_CODES:
            raise serializers.ValidationError(
                {
                    "outcome_change_reason_code": (
                        "Admin academic outcome changes require a supported reason code."
                    )
                }
            )

        return {
            "elevated_permission": elevated_permission,
            "reason_code": reason_code,
            "trace": "REQ-210:admin-academic-outcome-elevated-reason",
        }

    def _verify_result_authenticity(self, attrs) -> dict[str, object]:
        authenticity = attrs["result_authenticity"]
        method = authenticity.get("method")
        if method == "signed_payload":
            return self._verify_signed_payload(attrs, authenticity)
        if method == "secure_api":
            return self._verify_secure_api(attrs, authenticity)
        if method == "trusted_source_metadata":
            return self._verify_trusted_source_metadata(attrs, authenticity)

        raise serializers.ValidationError(
            {
                "result_authenticity": (
                    "Use method signed_payload, secure_api, or trusted_source_metadata."
                )
            }
        )

    def _verify_signed_payload(self, attrs, authenticity: dict) -> dict[str, object]:
        source_system = attrs["source_system"]
        key_id = authenticity.get("key_id")
        signature = authenticity.get("signature")
        signing_keys = getattr(settings, "ASSESSMENT_RESULT_SIGNING_KEYS", {})
        secret = signing_keys.get(source_system, {}).get(key_id)
        if not key_id or not signature or not secret:
            raise serializers.ValidationError(
                {
                    "result_authenticity": (
                        "Signed payload authenticity requires a trusted key_id and signature."
                    )
                }
            )

        expected_signature = hmac.new(
            secret.encode(),
            self._canonical_signed_payload().encode(),
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(signature, expected_signature):
            raise serializers.ValidationError(
                {"result_authenticity": "Signed payload signature is invalid."}
            )

        return {
            "method": "signed_payload",
            "source": f"{source_system}:{key_id}",
            "details": {
                "key_id": key_id,
                "signature_algorithm": "hmac-sha256",
                "trace": "REQ-103:signed-payload-authenticity",
            },
        }

    def _verify_secure_api(self, attrs, authenticity: dict) -> dict[str, object]:
        request = self.context.get("request")
        trusted_transport = ""
        if request is not None:
            trusted_transport = request.headers.get("X-Night-Owl-Trusted-Transport", "").lower()

        has_trusted_request = request is not None and (
            request.is_secure() or trusted_transport in self.TRUSTED_TRANSPORT_HEADERS
        )
        if not has_trusted_request:
            raise serializers.ValidationError(
                {
                    "result_authenticity": (
                        "Secure API authenticity requires TLS or trusted service transport."
                    )
                }
            )

        return {
            "method": "secure_api",
            "source": attrs["source_system"],
            "details": {
                "transport": trusted_transport or "tls",
                "asserted_by": authenticity.get("asserted_by", "night-owl-api-gateway"),
                "trace": "REQ-103:secure-api-authenticity",
            },
        }

    def _verify_trusted_source_metadata(self, attrs, authenticity: dict) -> dict[str, object]:
        source_system = attrs["source_system"]
        metadata = authenticity.get("source_metadata") or {}
        expected_issuer = self.TRUSTED_METADATA_ISSUERS[source_system]
        metadata_matches_source = (
            metadata.get("issuer") == expected_issuer
            and metadata.get("source_result_id") == attrs["correlation_id"]
        )
        if not metadata_matches_source:
            raise serializers.ValidationError(
                {"result_authenticity": "Trusted source metadata does not match the result source."}
            )

        return {
            "method": "trusted_source_metadata",
            "source": metadata["issuer"],
            "details": {
                "issuer": metadata["issuer"],
                "source_result_id": metadata["source_result_id"],
                "verified_claims": metadata.get("verified_claims", []),
                "trace": "REQ-103:trusted-source-metadata-authenticity",
            },
        }

    def _canonical_signed_payload(self) -> str:
        payload = {
            field: self.initial_data[field]
            for field in self.SIGNED_PAYLOAD_FIELDS
            if field in self.initial_data
        }
        return json.dumps(payload, sort_keys=True, separators=(",", ":"))

    def create(self, validated_data):
        attempt = validated_data["attempt_id"]
        idempotency_key = validated_data["idempotency_key"]
        previous_attempt_state = attempt.state
        previous_score = attempt.normalized_score
        previous_source = attempt.result_source
        previous_raw_result_ref = attempt.raw_result_ref
        previous_result_status = attempt.result_status
        previous_result_recorded_at = attempt.result_recorded_at
        previous_attempt_snapshot = {
            "attempt_state": previous_attempt_state,
            "normalized_score": str(previous_score) if previous_score is not None else None,
            "result_source": previous_source,
            "raw_result_ref": previous_raw_result_ref,
            "result_status": previous_result_status,
            "result_recorded_at": (
                previous_result_recorded_at.isoformat() if previous_result_recorded_at else None
            ),
        }
        result_state = validated_data["result_state"]
        evidence_state = self.RESULT_TO_COMPETENCY_STATE[result_state]
        source_ref = validated_data.get("source_ref") or f"assessment-result:{attempt.pk}"
        authenticity = validated_data["authenticity"]
        result_recorded_at = timezone.now()
        raw_event = LearningEvent.objects.create(
            event_id=uuid.uuid4(),
            event_type="assessment.result.raw_received",
            actor_id=validated_data["actor_id"],
            subject_id=f"assessment-attempt:{attempt.pk}",
            occurred_at=result_recorded_at,
            source_service=validated_data["source_system"],
            correlation_id=idempotency_key,
            schema_version="1.0.0",
            payload={
                "raw_event": self.initial_data,
                "source_correlation_id": validated_data["correlation_id"],
                "idempotency_key": idempotency_key,
                "idempotency_trace": REQ_609_IDEMPOTENCY_KEYS_TRACE,
                "trace": "REQ-195:append-only-raw-event-store",
            },
        )

        attempt.state = self.RESULT_TO_ATTEMPT_STATE[result_state]
        attempt.result_source = validated_data["source_system"]
        attempt.raw_result_ref = source_ref
        attempt.result_status = result_state
        attempt.result_recorded_at = result_recorded_at
        if "normalized_score" in validated_data:
            attempt.normalized_score = validated_data["normalized_score"]
        attempt.save(
            update_fields=[
                "state",
                "result_source",
                "raw_result_ref",
                "result_status",
                "result_recorded_at",
                "normalized_score",
                "updated_at",
            ]
        )
        new_attempt_snapshot = {
            "attempt_state": attempt.state,
            "normalized_score": (
                str(attempt.normalized_score) if attempt.normalized_score is not None else None
            ),
            "result_source": attempt.result_source,
            "raw_result_ref": attempt.raw_result_ref,
            "result_status": attempt.result_status,
            "result_recorded_at": attempt.result_recorded_at.isoformat(),
        }
        attempt_history_entry = AssessmentAttemptHistoryEntry.record_result_change(
            attempt=attempt,
            actor_id=validated_data["actor_id"],
            source_system=validated_data["source_system"],
            correlation_id=idempotency_key,
            previous_state=previous_attempt_snapshot,
            new_state=new_attempt_snapshot,
            recorded_at=result_recorded_at,
        )

        evidence = attempt.evidence.order_by("created_at").first()
        previous_evidence_state = evidence.state if evidence else None
        previous_authenticity_method = evidence.authenticity_method if evidence else None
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
        evidence.authenticity_method = authenticity["method"]
        evidence.authenticity_source = authenticity["source"]
        evidence.authenticity_verified_at = timezone.now()
        evidence.authenticity_details = authenticity["details"]
        evidence.competency_update_actor_id = validated_data["actor_id"]
        evidence.competency_update_source_system = validated_data["source_system"]
        evidence.competency_update_correlation_id = idempotency_key
        evidence.competency_update_final_evaluation_state = result_state
        evidence.competency_update_trace = Evidence.UPDATE_TRACE
        evidence_update_fields = (
            None
            if evidence.pk is None
            else [
                "student",
                "state",
                "source_ref",
                "authenticity_method",
                "authenticity_source",
                "authenticity_verified_at",
                "authenticity_details",
                "competency_update_actor_id",
                "competency_update_source_system",
                "competency_update_correlation_id",
                "competency_update_final_evaluation_state",
                "competency_update_trace",
                "updated_at",
            ]
        )
        evidence.save(update_fields=evidence_update_fields)
        evidence.competencies.set(validated_data["competencies"])
        competency_evidence_update = {
            "evidence_id": evidence.pk,
            "previous_state": previous_evidence_state,
            "new_state": evidence.state,
            "source_ref": evidence.source_ref,
            "competency_keys": sorted(
                competency.key for competency in validated_data["competencies"]
            ),
            "final_evaluation_state": result_state,
            "actor_id": evidence.competency_update_actor_id,
            "source_system": evidence.competency_update_source_system,
            "correlation_id": evidence.competency_update_correlation_id,
            "updated": previous_evidence_state != evidence.state,
            "trace": evidence.competency_update_trace,
            "legacy_trace": "REQ-119:competency-evidence-final-evaluation-update",
        }
        competency_state_events = self._emit_competency_state_change_events(
            evidence=evidence,
            competencies=validated_data["competencies"],
            previous_state=previous_evidence_state,
            new_state=evidence.state,
            actor_id=validated_data["actor_id"],
            source_service="night-owl-api",
            correlation_id=idempotency_key,
            occurred_at=result_recorded_at,
            result_state=result_state,
            result_source_system=validated_data["source_system"],
            source_ref=source_ref,
        )
        course_completion = self._update_course_completion_state(
            attempt=attempt,
            result_state=result_state,
            competencies=validated_data["competencies"],
        )

        previous_coaching_report_state = self._coaching_report_state(attempt)
        coaching_report = self._create_or_update_coaching_report(
            attempt=attempt,
            result_state=result_state,
            source_ref=source_ref,
            validated_data=validated_data,
        )
        unsuccessful_result_workflow = self._trigger_unsuccessful_result_workflow(
            attempt=attempt,
            result_state=result_state,
            coaching_report=coaching_report,
            correlation_id=idempotency_key,
        )
        admin_outcome_control = validated_data["admin_outcome_control"]
        submission_version = SubmissionVersion.create_next_for_attempt(
            attempt=attempt,
            submitted_by=validated_data["actor_id"],
            source_system=validated_data["source_system"],
            correlation_id=idempotency_key,
            source_ref=source_ref,
            artifact_refs=validated_data["artifact_refs"],
            state=attempt.state,
            result_ref=source_ref,
            result_state=result_state,
        )
        assessment_lifecycle_events = self._emit_assessment_lifecycle_events(
            attempt=attempt,
            evidence=evidence,
            coaching_report=coaching_report,
            previous_attempt_state=previous_attempt_state,
            previous_evidence_state=previous_evidence_state,
            actor_id=validated_data["actor_id"],
            correlation_id=idempotency_key,
            occurred_at=result_recorded_at,
            result_state=result_state,
            result_source_system=validated_data["source_system"],
            source_ref=source_ref,
            course_completion=course_completion,
            unsuccessful_result_workflow=unsuccessful_result_workflow,
        )

        AuditEvent.record_domain_event(
            actor_id=validated_data["actor_id"],
            subject_id=f"assessment-attempt:{attempt.pk}",
            action="assessment.result.ingested",
            event_category="assessment_result",
            source_system=validated_data["source_system"],
            correlation_id=idempotency_key,
            previous_state={
                "attempt_state": previous_attempt_state,
                "evidence_state": previous_evidence_state,
                "normalized_score": str(previous_score) if previous_score is not None else None,
                "result_source": previous_source,
                "raw_result_ref": previous_raw_result_ref,
                "result_status": previous_result_status,
                "result_recorded_at": (
                    previous_result_recorded_at.isoformat() if previous_result_recorded_at else None
                ),
                "authenticity_method": previous_authenticity_method,
                "coaching_report": previous_coaching_report_state,
                "course_completion_state": course_completion["previous_state"],
                "unsuccessful_result_workflow": None,
            },
            new_state={
                "attempt_state": attempt.state,
                "evidence_state": evidence.state,
                "normalized_score": (
                    str(attempt.normalized_score) if attempt.normalized_score is not None else None
                ),
                "result_source": attempt.result_source,
                "raw_result_ref": attempt.raw_result_ref,
                "result_status": attempt.result_status,
                "result_recorded_at": attempt.result_recorded_at.isoformat(),
                "authenticity_method": evidence.authenticity_method,
                "coaching_report": self._coaching_report_state(attempt),
                "course_completion_state": course_completion["new_state"],
                "unsuccessful_result_workflow": unsuccessful_result_workflow,
                "submission_version": {
                    "id": submission_version.pk,
                    "version_number": submission_version.version_number,
                    "trace": submission_version.trace,
                },
                "competency_evidence_update": competency_evidence_update,
                "competency_state_events": competency_state_events,
                "assessment_lifecycle_events": assessment_lifecycle_events,
                "source_correlation_id": validated_data["correlation_id"],
                "idempotency_key": idempotency_key,
                "idempotency_trace": REQ_609_IDEMPOTENCY_KEYS_TRACE,
                "attempt_history": {
                    "id": attempt_history_entry.pk,
                    "attempt_number": attempt_history_entry.attempt_number,
                    "previous_state": attempt_history_entry.previous_state,
                    "new_state": attempt_history_entry.new_state,
                    "trace": attempt_history_entry.trace,
                },
                "raw_event_store": {
                    "id": raw_event.pk,
                    "event_id": str(raw_event.event_id),
                    "event_type": raw_event.event_type,
                    "storage": "append_only_learning_event_store",
                    "idempotency_key": raw_event.correlation_id,
                    "trace": raw_event.payload["trace"],
                },
                "admin_outcome_control": admin_outcome_control,
            },
            reason=(
                "Assessment result ingested after authenticity verification, coaching report "
                "upsert, competency evidence update after final evaluation, course completion "
                "evaluation, and unsuccessful result workflow evaluation while preserving the "
                "submission version history, immutable attempt history, assessment lifecycle "
                "events, and raw event store."
                + (
                    " Admin academic outcome override was authorized with reason code "
                    f"{admin_outcome_control['reason_code']}."
                    if admin_outcome_control
                    else ""
                )
            ),
        )
        if admin_outcome_control:
            AuditEvent.record_admin_action(
                actor_id=validated_data["actor_id"],
                subject_id=f"assessment-attempt:{attempt.pk}",
                source_system=validated_data["source_system"],
                correlation_id=f"{idempotency_key}:admin-action",
                previous_state={
                    "attempt_state": previous_attempt_state,
                    "result_status": previous_result_status,
                },
                new_state={
                    "attempt_state": attempt.state,
                    "result_status": attempt.result_status,
                    "admin_outcome_control": admin_outcome_control,
                    "source_correlation_id": validated_data["correlation_id"],
                    "idempotency_key": idempotency_key,
                    "trace": admin_outcome_control["trace"],
                },
                reason=(
                    "Administrator performed an elevated academic outcome action "
                    f"with reason code {admin_outcome_control['reason_code']}."
                ),
            )
        for competency_event in competency_state_events:
            AuditEvent.record_domain_event(
                actor_id=validated_data["actor_id"],
                subject_id=f"competency:{competency_event['competency_key']}",
                action="competency.state_changed",
                event_category="competency_state_change",
                source_system=validated_data["source_system"],
                correlation_id=f"{idempotency_key}:competency:{competency_event['competency_key']}",
                previous_state={"competency_state": competency_event["previous_state"]},
                new_state={
                    "competency_state": competency_event["new_state"],
                    "assessment_attempt_id": attempt.pk,
                    "source_result_ref": source_ref,
                    "trace": competency_event["trace"],
                },
                reason="Competency state changed from assessment result ingestion.",
            )

        mastery_entries = []
        if evidence.state == CompetencyState.DEMONSTRATED:
            mastery_entries = MasteryEvidenceTrailEntry.create_for_demonstrated_evidence(
                evidence=evidence,
                actor_id=validated_data["actor_id"],
                source_system=validated_data["source_system"],
                correlation_id=idempotency_key,
                artifact_refs=validated_data["artifact_refs"],
                rubric_snapshot=validated_data["rubric_snapshot"],
            )

        return {
            "attempt": attempt,
            "evidence": evidence,
            "coaching_report": coaching_report,
            "unsuccessful_result_workflow": unsuccessful_result_workflow,
            "course_completion": course_completion,
            "mastery_entries": mastery_entries,
            "submission_version": submission_version,
            "raw_event": raw_event,
            "authenticity": authenticity,
            "competency_evidence_update": competency_evidence_update,
            "competency_state_events": competency_state_events,
            "assessment_lifecycle_events": assessment_lifecycle_events,
            "attempt_history_entry": attempt_history_entry,
            "admin_outcome_control": admin_outcome_control,
            "trace": (
                "REQ-102:assessment-result-ingestion;REQ-103:result-authenticity;"
                "REQ-104:result-metadata-storage;REQ-105:coaching-report-upsert;"
                "REQ-106:competency-and-course-completion-update;"
                "REQ-107:unsuccessful-result-workflow-trigger;"
                "REQ-117:submission-version-history;"
                "REQ-119:competency-evidence-final-evaluation-update;"
                "REQ-616:competency-evidence-update;"
                "REQ-122:competency-improvement-areas;"
                "REQ-123:coaching-report-recommendations;"
                "REQ-126:coaching-report-generation-source;"
                "REQ-154:evaluator-result-outcomes;"
                "REQ-195:append-only-raw-event-store"
                ";REQ-609:idempotency-keys"
                ";REQ-301:competency-state-change-events"
                ";REQ-305:assessment-lifecycle-events"
                ";REQ-306:immutable-attempt-history"
                + (
                    ";REQ-210:admin-academic-outcome-elevated-reason"
                    if admin_outcome_control
                    else ""
                )
            ),
        }

    def _emit_competency_state_change_events(
        self,
        *,
        evidence: Evidence,
        competencies: list[Competency],
        previous_state: str | None,
        new_state: str,
        actor_id: str,
        source_service: str,
        correlation_id: str,
        occurred_at: datetime,
        result_state: str,
        result_source_system: str,
        source_ref: str,
    ) -> list[dict[str, object]]:
        if previous_state == new_state:
            return []

        events = []
        for competency in competencies:
            event = LearningEvent.objects.create(
                event_id=uuid.uuid4(),
                event_type="competency.state_changed",
                actor_id=actor_id,
                subject_id=competency.key,
                occurred_at=occurred_at,
                source_service=source_service,
                correlation_id=correlation_id,
                schema_version="1.0.0",
                payload={
                    "event_domain": "progress_state",
                    "student_id": evidence.student_id,
                    "attempt_id": evidence.attempt_id,
                    "evidence_id": evidence.pk,
                    "source_ref": source_ref,
                    "previous_state": {"competency_state": previous_state},
                    "new_state": {"competency_state": new_state},
                    "reason": (
                        "Assessment result final evaluation changed competency evidence state."
                    ),
                    "result_state": result_state,
                    "result_source_system": result_source_system,
                    "trace": "REQ-301:competency-state-change-events",
                },
            )
            events.append(
                {
                    "id": event.pk,
                    "event_id": str(event.event_id),
                    "event_type": event.event_type,
                    "subject_id": event.subject_id,
                    "competency_key": competency.key,
                    "previous_state": previous_state,
                    "new_state": new_state,
                    "trace": event.payload["trace"],
                }
            )
        return events

    def _emit_assessment_lifecycle_events(
        self,
        *,
        attempt: AssessmentAttempt,
        evidence: Evidence,
        coaching_report: CoachingReport,
        previous_attempt_state: str,
        previous_evidence_state: str | None,
        actor_id: str,
        correlation_id: str,
        occurred_at: datetime,
        result_state: str,
        result_source_system: str,
        source_ref: str,
        course_completion: dict[str, object],
        unsuccessful_result_workflow: dict[str, object] | None,
    ) -> list[dict[str, object]]:
        previous_state = {
            "attempt_state": previous_attempt_state,
            "evidence_state": previous_evidence_state,
        }
        result_received_state = {
            "attempt_state": attempt.state,
            "evidence_state": evidence.state,
            "result_status": result_state,
            "source_ref": source_ref,
        }
        event_specs = [
            {
                "event_type": "assessment.result_received",
                "previous_state": previous_state,
                "new_state": result_received_state,
                "reason": "Assessment result was received and normalized by the service.",
                "payload": {
                    "assessment_id": attempt.assessment_id,
                    "attempt_id": attempt.pk,
                    "course_id": attempt.assessment.course_id,
                    "student_id": attempt.student_id,
                    "source_ref": source_ref,
                    "result_state": result_state,
                    "result_source_system": result_source_system,
                    "course_completion": course_completion,
                },
            },
            {
                "event_type": "assessment.coaching_report_available",
                "previous_state": previous_state,
                "new_state": {
                    **result_received_state,
                    "coaching_report_id": coaching_report.pk,
                },
                "reason": "Assessment coaching report is available for the normalized result.",
                "payload": {
                    "assessment_id": attempt.assessment_id,
                    "attempt_id": attempt.pk,
                    "coaching_report_id": coaching_report.pk,
                    "source_ref": source_ref,
                    "result_state": result_state,
                },
            },
        ]

        if result_state == "revision_needed":
            event_specs.append(
                {
                    "event_type": "assessment.revision_requested",
                    "previous_state": previous_state,
                    "new_state": result_received_state,
                    "reason": "Assessment result requires a revised submission.",
                    "payload": {
                        "assessment_id": attempt.assessment_id,
                        "attempt_id": attempt.pk,
                        "coaching_report_id": coaching_report.pk,
                        "source_ref": source_ref,
                    },
                }
            )

        if (
            unsuccessful_result_workflow
            and unsuccessful_result_workflow["workflow_type"] == "retake"
        ):
            event_specs.append(
                {
                    "event_type": "assessment.retake_requested",
                    "previous_state": previous_state,
                    "new_state": {
                        **result_received_state,
                        "next_attempt_number": unsuccessful_result_workflow["next_attempt_number"],
                    },
                    "reason": "Objective assessment result triggered a retake workflow.",
                    "payload": {
                        "assessment_id": attempt.assessment_id,
                        "attempt_id": attempt.pk,
                        "coaching_report_id": coaching_report.pk,
                        "source_ref": source_ref,
                        "workflow": unsuccessful_result_workflow,
                    },
                }
            )

        events = []
        for spec in event_specs:
            payload = {
                "event_domain": "assessment_result",
                "previous_state": spec["previous_state"],
                "new_state": spec["new_state"],
                "reason": spec["reason"],
                "trace": REQ_305_ASSESSMENT_LIFECYCLE_TRACE,
                **spec["payload"],
            }
            event = LearningEvent.objects.create(
                event_id=uuid.uuid4(),
                event_type=spec["event_type"],
                actor_id=actor_id,
                subject_id=f"assessment-attempt:{attempt.pk}",
                occurred_at=occurred_at,
                source_service="night-owl-api",
                correlation_id=correlation_id,
                schema_version="1.0.0",
                payload=payload,
            )
            events.append(
                {
                    "id": event.pk,
                    "event_id": str(event.event_id),
                    "event_type": event.event_type,
                    "event_domain": event.payload["event_domain"],
                    "subject_id": event.subject_id,
                    "previous_state": event.payload["previous_state"],
                    "new_state": event.payload["new_state"],
                    "reason": event.payload["reason"],
                    "trace": event.payload["trace"],
                }
            )
        return events

    def _update_course_completion_state(
        self,
        *,
        attempt: AssessmentAttempt,
        result_state: str,
        competencies: list[Competency],
    ) -> dict[str, object]:
        degree_plan_item = (
            DegreePlanItem.objects.select_related("degree_plan", "course")
            .filter(
                degree_plan__student=attempt.student,
                degree_plan__active=True,
                course=attempt.assessment.course,
            )
            .order_by("-updated_at")
            .first()
        )
        previous_state = degree_plan_item.status if degree_plan_item else None
        required_competency_keys = set(
            attempt.assessment.competencies.values_list("key", flat=True)
        )
        updated_competency_keys = {competency.key for competency in competencies}
        covers_assessment = required_competency_keys.issubset(updated_competency_keys)

        if (
            degree_plan_item
            and result_state == "passed"
            and covers_assessment
            and degree_plan_item.status != CourseState.COMPLETED
        ):
            degree_plan_item.status = CourseState.COMPLETED
            degree_plan_item.blocker_reason = ""
            degree_plan_item.save(update_fields=["status", "blocker_reason", "updated_at"])

        return {
            "course_id": attempt.assessment.course_id,
            "course_code": attempt.assessment.course.code,
            "previous_state": previous_state,
            "new_state": degree_plan_item.status if degree_plan_item else None,
            "updated": bool(degree_plan_item and previous_state != degree_plan_item.status),
            "completed": bool(
                degree_plan_item and degree_plan_item.status == CourseState.COMPLETED
            ),
            "competency_keys": sorted(updated_competency_keys),
            "required_competency_keys": sorted(required_competency_keys),
            "trace": "REQ-106:competency-and-course-completion-update",
        }

    def _create_or_update_coaching_report(
        self,
        *,
        attempt: AssessmentAttempt,
        result_state: str,
        source_ref: str,
        validated_data: dict,
    ) -> CoachingReport:
        competencies = [competency.title for competency in validated_data["competencies"]]
        score = validated_data.get("normalized_score")
        report_fields = self._coaching_report_fields(
            result_state=result_state,
            course_title=attempt.assessment.course.title,
            competencies=competencies,
            score=str(score) if score is not None else None,
            artifact_refs=validated_data["artifact_refs"],
            rubric_snapshot=validated_data["rubric_snapshot"],
        )
        report, _created = CoachingReport.objects.update_or_create(
            attempt=attempt,
            defaults={
                "student": attempt.student,
                "result_state": self.RESULT_TO_ATTEMPT_STATE[result_state],
                "summary": report_fields["summary"],
                "strengths": report_fields["strengths"],
                "improvement_areas": report_fields["improvement_areas"],
                "next_steps": report_fields["next_steps"],
                "recommendations": report_fields["recommendations"],
                "generated_at": timezone.now(),
                "source_system": validated_data["source_system"],
                "source_ref": source_ref,
                "correlation_id": validated_data["correlation_id"],
                "trace": "REQ-105:coaching-report-upsert",
            },
        )
        return report

    def _coaching_report_fields(
        self,
        *,
        result_state: str,
        course_title: str,
        competencies: list[str],
        score: str | None,
        artifact_refs: list[str],
        rubric_snapshot: dict,
    ) -> dict[str, object]:
        competency_text = ", ".join(competencies)
        score_text = f" with a normalized score of {score}" if score else ""
        artifact_text = " Submitted artifacts were reviewed." if artifact_refs else ""
        evidence_text = " Competency evidence guidance is available." if rubric_snapshot else ""

        if result_state == "passed":
            return {
                "summary": (
                    f"{course_title} assessment passed{score_text}. Demonstrated competencies: "
                    f"{competency_text}.{artifact_text}{evidence_text}"
                ),
                "strengths": competencies,
                "improvement_areas": [],
                "next_steps": [
                    "Review the coaching report with your mentor.",
                    "Archive final artifacts for portfolio evidence.",
                ],
                "recommendations": [
                    {
                        "type": "study_action",
                        "title": "Archive portfolio evidence",
                        "detail": "Save final artifacts and competency evidence guidance for future portfolio review.",
                    },
                    {
                        "type": "instructor_support",
                        "title": "Instructor completion review",
                        "detail": "Review completed competencies with an instructor before starting the next course.",
                    },
                ],
            }
        if result_state == "revision_needed":
            return {
                "summary": (
                    f"{course_title} assessment needs revision{score_text}. Coaching focuses on: "
                    f"{competency_text}.{artifact_text}{evidence_text}"
                ),
                "strengths": competencies,
                "improvement_areas": competencies,
                "next_steps": [
                    "Revise the submission using evaluator coaching.",
                    "Resubmit updated artifacts when each competency gap is addressed.",
                ],
                "recommendations": [
                    {
                        "type": "learning_unit",
                        "title": f"{course_title} revision workshop",
                        "detail": f"Revisit the learning unit for {competency_text} before editing the submission.",
                    },
                    {
                        "type": "resource",
                        "title": "Competency evidence review",
                        "detail": "Use competency evidence guidance to map each revision to expected competency evidence.",
                    },
                    {
                        "type": "instructor_support",
                        "title": "Instructor coaching session",
                        "detail": "Ask an instructor to review the revised evidence plan before resubmission.",
                    },
                ],
            }
        if result_state == "escalated":
            return {
                "summary": (
                    f"{course_title} assessment was escalated for additional review{score_text}. "
                    f"Review focuses on: {competency_text}.{artifact_text}{evidence_text}"
                ),
                "strengths": competencies,
                "improvement_areas": competencies,
                "next_steps": [
                    "Wait for academic operations to complete the escalated review.",
                    "Monitor evaluator guidance before revising or resubmitting artifacts.",
                ],
                "recommendations": [
                    {
                        "type": "instructor_support",
                        "title": "Escalated review coordination",
                        "detail": (
                            "Coordinate with an instructor or evaluator while academic operations "
                            "reviews the result."
                        ),
                    },
                    {
                        "type": "study_action",
                        "title": "Preserve assessment evidence",
                        "detail": (
                            "Keep submitted artifacts and rubric notes available until the "
                            "escalation is resolved."
                        ),
                    },
                ],
            }
        return {
            "summary": (
                f"{course_title} assessment was not passed{score_text}. Coaching focuses on: "
                f"{competency_text}.{artifact_text}{evidence_text}"
            ),
            "strengths": competencies,
            "improvement_areas": competencies,
            "next_steps": [
                "Meet with mentor or instructor to review the coaching report.",
                "Prepare remediation evidence before the next attempt.",
            ],
            "recommendations": [
                {
                    "type": "learning_unit",
                    "title": f"{course_title} remediation unit",
                    "detail": f"Complete the learning unit tied to {competency_text} before another attempt.",
                },
                {
                    "type": "resource",
                    "title": "Practice evidence checklist",
                    "detail": "Use the practice checklist to confirm remediation evidence covers each competency gap.",
                },
                {
                    "type": "study_action",
                    "title": "Schedule focused study block",
                    "detail": "Set a study block to complete remediation evidence before requesting the next attempt.",
                },
            ],
        }

    def _coaching_report_state(self, attempt: AssessmentAttempt) -> dict[str, object] | None:
        report = CoachingReport.objects.filter(attempt=attempt).first()
        if report is None:
            return None
        return {
            "id": report.pk,
            "source_attempt_id": report.attempt_id,
            "result_state": report.result_state,
            "source_ref": report.source_ref,
            "correlation_id": report.correlation_id,
            "generated_at": report.generated_at.isoformat(),
            "improvement_areas": redact_assessment_item_details_for_reporting(
                report.improvement_areas
            ),
            "recommendations": redact_assessment_item_details_for_reporting(report.recommendations),
            "trace": report.trace,
        }

    def _trigger_unsuccessful_result_workflow(
        self,
        *,
        attempt: AssessmentAttempt,
        result_state: str,
        coaching_report: CoachingReport,
        correlation_id: str,
    ) -> dict[str, object] | None:
        if result_state not in {"not_passed", "escalated"}:
            return None

        assessment_type = attempt.assessment.assessment_type.lower()
        workflow_type = (
            "academic_operations_escalation"
            if result_state == "escalated"
            else "retake"
            if "objective" in assessment_type
            else "remediation"
        )
        next_attempt_number = attempt.attempt_number + 1
        required_actions = [
            "Review coaching report with mentor or instructor.",
        ]
        if workflow_type == "academic_operations_escalation":
            required_actions.extend(
                [
                    "Await academic operations review before the result is finalized.",
                    "Preserve submitted artifacts and evaluator notes for escalation review.",
                ]
            )
        else:
            required_actions.append(
                "Complete remediation evidence before another attempt is scheduled."
            )
        if workflow_type == "retake":
            required_actions.append("Request retake when policy eligibility checks pass.")
        elif workflow_type == "remediation":
            required_actions.append("Submit remediation artifacts for evaluator review.")

        return {
            "workflow_type": workflow_type,
            "trigger_event": f"assessment.result.{result_state}",
            "attempt_id": attempt.pk,
            "assessment_id": attempt.assessment_id,
            "course_id": attempt.assessment.course_id,
            "current_attempt_number": attempt.attempt_number,
            "next_attempt_number": next_attempt_number,
            "coaching_report_id": coaching_report.pk,
            "status": "triggered",
            "required_actions": required_actions,
            "correlation_id": correlation_id,
            "trace": "REQ-107:unsuccessful-result-workflow-trigger",
        }
