import hashlib
import uuid
from dataclasses import dataclass
from decimal import Decimal

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import APIException, NotFound, ValidationError

from api.assessment_models import EvaluationDecision, StudentNotification
from api.integration_models import IntegrationOutboxEvent
from api.models import (
    AssessmentAttempt,
    AssessmentAttemptHistoryEntry,
    AssessmentAttemptState,
    AuditEvent,
    CoachingReport,
    CompetencyState,
    Evidence,
    LearningEvent,
    MasteryEvidenceTrailEntry,
    SubmissionVersion,
)

from .authorization import is_assigned_evaluator
from .notifications import deliver_result_notification

OUTCOME_STATES = {
    "passed": (AssessmentAttemptState.PASSED, CompetencyState.DEMONSTRATED),
    "not_passed": (AssessmentAttemptState.NOT_PASSED, CompetencyState.NOT_DEMONSTRATED),
    "revision_needed": (
        AssessmentAttemptState.REVISION_NEEDED,
        CompetencyState.REVISION_NEEDED,
    ),
}


class DecisionConflict(APIException):
    status_code = 409
    default_detail = "This evidence already has a final decision."
    default_code = "decision_conflict"


@dataclass(frozen=True, slots=True)
class RubricRating:
    key: str
    status: str


@dataclass(frozen=True, slots=True)
class DecisionOutcome:
    decision: EvaluationDecision
    notification: StudentNotification
    replayed: bool


def decision_correlation(evidence_id: int, idempotency_key: str) -> str:
    digest = hashlib.sha256(idempotency_key.encode()).hexdigest()[:24]
    return f"assessment-decision-{evidence_id}-{digest}"


def _validate_rubric(evidence: Evidence, ratings: tuple[RubricRating, ...]) -> dict[str, str]:
    expected = {
        str(key)
        for key in evidence.attempt.assessment.rubric_dimensions.values_list("key", flat=True)
    }
    received = {rating.key for rating in ratings}
    if not expected:
        raise ValidationError({"rubric": "This assessment does not have a review rubric."})
    if received != expected or len(ratings) != len(expected):
        raise ValidationError({"rubric": "Rate every rubric dimension exactly once."})
    invalid = [rating.status for rating in ratings if rating.status not in {"met", "not_met"}]
    if invalid:
        raise ValidationError({"rubric": "Rubric status must be met or not_met."})
    return {rating.key: rating.status for rating in ratings}


@transaction.atomic
def record_decision(
    *,
    evaluator_id: str,
    submission_id: int,
    idempotency_key: str,
    outcome: str,
    normalized_score: Decimal,
    feedback: str,
    ratings: tuple[RubricRating, ...],
) -> DecisionOutcome:
    submission = (
        SubmissionVersion.objects.select_for_update(of=("self",))
        .select_related("attempt__assessment", "student__user", "processing_job__evidence")
        .filter(pk=submission_id)
        .first()
    )
    if submission is None or not submission.processing_job.evidence_id:
        raise NotFound("Evaluation submission was not found.")
    evidence = (
        Evidence.objects.select_for_update(of=("self",))
        .select_related("attempt__assessment", "student__user")
        .get(pk=submission.processing_job.evidence_id)
    )
    if not is_assigned_evaluator(evidence, evaluator_id):
        raise NotFound("Evaluation submission was not found.")

    existing = EvaluationDecision.objects.filter(evidence=evidence).first()
    if existing is not None:
        if existing.idempotency_key != idempotency_key:
            raise DecisionConflict()
        return DecisionOutcome(existing, existing.notification, True)
    if outcome not in OUTCOME_STATES:
        raise ValidationError({"outcome": "Choose passed, not_passed, or revision_needed."})
    if normalized_score < 0 or normalized_score > 100:
        raise ValidationError({"normalized_score": "Score must be between 0 and 100."})
    normalized_feedback = feedback.strip()
    if len(normalized_feedback) < 10 or len(normalized_feedback) > 4000:
        raise ValidationError({"feedback": "Feedback must be 10-4000 characters."})
    rubric_snapshot = _validate_rubric(evidence, ratings)

    attempt = AssessmentAttempt.objects.select_for_update().get(pk=evidence.attempt_id)
    previous_attempt_state = attempt.state
    previous_evidence_state = evidence.state
    attempt_state, competency_state = OUTCOME_STATES[outcome]
    decided_at = timezone.now()
    correlation_id = decision_correlation(evidence.pk, idempotency_key)

    decision = EvaluationDecision.objects.create(  # type: ignore[misc]
        evidence=evidence,
        evaluator_id=evaluator_id,
        idempotency_key=idempotency_key,
        outcome=outcome,
        normalized_score=normalized_score,
        rubric_snapshot=rubric_snapshot,
        feedback=normalized_feedback,
        decided_at=decided_at,
    )
    attempt.state = attempt_state
    attempt.normalized_score = normalized_score
    attempt.result_source = "night-owl-evaluator"
    attempt.raw_result_ref = f"decision:{decision.pk}"
    attempt.result_status = outcome
    attempt.result_recorded_at = decided_at
    attempt.save(
        update_fields=[
            "state",
            "normalized_score",
            "result_source",
            "raw_result_ref",
            "result_status",
            "result_recorded_at",
            "updated_at",
        ]
    )
    evidence.state = competency_state
    evidence.competency_update_actor_id = evaluator_id
    evidence.competency_update_source_system = "night-owl-api"
    evidence.competency_update_correlation_id = correlation_id
    evidence.competency_update_final_evaluation_state = competency_state
    evidence.save(
        update_fields=[
            "state",
            "competency_update_actor_id",
            "competency_update_source_system",
            "competency_update_correlation_id",
            "competency_update_final_evaluation_state",
            "updated_at",
        ]
    )
    submission.result_ref = f"decision:{decision.pk}"
    submission.result_state = outcome
    submission.state = attempt_state
    submission.save(update_fields=["result_ref", "result_state", "state", "updated_at"])
    CoachingReport.objects.update_or_create(
        attempt=attempt,
        defaults={
            "student": evidence.student,
            "result_state": attempt_state,
            "summary": normalized_feedback,
            "strengths": [],
            "improvement_areas": [],
            "next_steps": [],
            "recommendations": [],
            "generated_at": decided_at,
            "source_system": "night-owl-api",
            "source_ref": f"decision:{decision.pk}",
            "correlation_id": correlation_id,
        },
    )
    if competency_state == CompetencyState.DEMONSTRATED:
        MasteryEvidenceTrailEntry.create_for_demonstrated_evidence(
            evidence=evidence,
            actor_id=evaluator_id,
            source_system="night-owl-api",
            correlation_id=correlation_id,
            artifact_refs=[
                str(artifact_id)
                for artifact_id in submission.artifacts.values_list("id", flat=True)
            ],
            rubric_snapshot=rubric_snapshot,
        )

    AssessmentAttemptHistoryEntry.record_result_change(
        attempt=attempt,
        actor_id=evaluator_id,
        source_system="night-owl-api",
        correlation_id=correlation_id,
        previous_state={"state": previous_attempt_state},
        new_state={"state": attempt.state, "decision_id": decision.pk},
        recorded_at=decided_at,
    )
    AuditEvent.record_domain_event(
        actor_id=evaluator_id,
        subject_id=evidence.source_ref,
        action="assessment.result.ingested",
        event_category="assessment_result",
        source_system="night-owl-api",
        correlation_id=correlation_id,
        previous_state={
            "attempt_state": previous_attempt_state,
            "evidence_state": previous_evidence_state,
        },
        new_state={
            "attempt_state": attempt.state,
            "evidence_state": evidence.state,
            "decision_id": decision.pk,
        },
        reason="Assigned evaluator recorded a rubric decision.",
    )
    AuditEvent.record_domain_event(
        actor_id=evaluator_id,
        subject_id=evidence.student.external_ref,
        action="competency.state_changed",
        event_category="competency_state_change",
        source_system="night-owl-api",
        correlation_id=f"{correlation_id}-competency",
        previous_state={"state": previous_evidence_state},
        new_state={"state": evidence.state, "evidence_id": evidence.pk},
        reason="Assessment decision updated competency evidence.",
    )
    learning_event = LearningEvent.objects.create(  # type: ignore[misc]
        event_id=uuid.uuid4(),
        event_type="assessment.result_received",
        actor_id=evaluator_id,
        subject_id=evidence.student.external_ref,
        occurred_at=decided_at,
        source_service="night-owl-api",
        correlation_id=correlation_id,
        schema_version="1.0.0",
        payload={
            "event_domain": "assessment",
            "decision_id": decision.pk,
            "attempt_state": attempt.state,
            "evidence_state": evidence.state,
        },
    )
    IntegrationOutboxEvent.objects.create(event=learning_event)
    notification = StudentNotification.objects.create(
        decision=decision,
        student=evidence.student,
    )
    transaction.on_commit(lambda: deliver_result_notification(notification.pk))
    return DecisionOutcome(decision, notification, False)
