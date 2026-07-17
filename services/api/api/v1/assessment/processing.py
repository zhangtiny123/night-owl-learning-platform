from django.conf import settings
from django.db import transaction
from django.utils import timezone

from api.assessment_models import (
    AssessmentArtifactState,
    AssessmentProcessingJob,
    AssessmentProcessingState,
)
from api.models import (
    AssessmentAttemptHistoryEntry,
    AssessmentAttemptState,
    AuditEvent,
    CompetencyState,
    Evidence,
)

from .storage import ArtifactStorage, PrivateArtifactStorage


@transaction.atomic
def process_submission(job_id: int, storage: ArtifactStorage | None = None) -> int:
    job = (
        AssessmentProcessingJob.objects.select_for_update(of=("self",))
        .select_related("submission__attempt__assessment", "submission__student", "evidence")
        .get(pk=job_id)
    )
    if job.state == AssessmentProcessingState.COMPLETED and job.evidence_id:
        return job.evidence_id
    job.state = AssessmentProcessingState.PROCESSING
    job.attempt_count += 1
    job.started_at = job.started_at or timezone.now()
    job.error_code = ""
    job.save(update_fields=["state", "attempt_count", "started_at", "error_code", "updated_at"])

    object_storage = storage or PrivateArtifactStorage()
    artifacts = list(job.submission.artifacts.select_for_update().all())
    if not artifacts:
        raise ValueError("Submission has no persisted artifacts.")
    for artifact in artifacts:
        object_storage.exists(bucket=artifact.bucket, object_key=artifact.object_key)
        artifact.state = AssessmentArtifactState.VERIFIED
        artifact.save(update_fields=["state", "updated_at"])

    attempt = job.submission.attempt
    evidence = job.evidence
    if evidence is None:
        evidence = Evidence.objects.create(
            student=job.submission.student,
            attempt=attempt,
            state=CompetencyState.UNDER_REVIEW,
            source_ref=job.submission.source_ref,
        )
        evidence.competencies.set(attempt.assessment.competencies.all())

    previous_state = attempt.state
    if attempt.state != AssessmentAttemptState.SCORING:
        attempt.state = AssessmentAttemptState.SCORING
        attempt.save(update_fields=["state", "updated_at"])
        AssessmentAttemptHistoryEntry.record_result_change(
            attempt=attempt,
            actor_id="service:assessment-worker",
            source_system="night-owl-worker",
            correlation_id=f"assessment-processing-{job.pk}",
            previous_state={"state": previous_state},
            new_state={"state": attempt.state, "evidence_id": evidence.pk},
            recorded_at=timezone.now(),
        )

    assignment_id = str(getattr(settings, "DEFAULT_ASSESSMENT_EVALUATOR_ID", "evaluator:Priya"))
    if not AuditEvent.objects.filter(
        action="assessment.evaluator_queue_assigned",
        subject_id=evidence.source_ref,
        correlation_id=f"assessment-assignment-{job.pk}",
    ).exists():
        AuditEvent.record_domain_event(
            actor_id="service:assessment-worker",
            subject_id=evidence.source_ref,
            action="assessment.evaluator_queue_assigned",
            event_category="admin_action",
            source_system="night-owl-worker",
            correlation_id=f"assessment-assignment-{job.pk}",
            previous_state={},
            new_state={"assigned_evaluator_id": assignment_id, "evidence_id": evidence.pk},
            reason="Evidence was assigned to the local evaluation queue.",
        )
    job.evidence = evidence
    job.state = AssessmentProcessingState.COMPLETED
    job.completed_at = timezone.now()
    job.save(update_fields=["evidence", "state", "completed_at", "updated_at"])
    return evidence.pk


def mark_processing_failed(job_id: int, error_code: str) -> None:
    AssessmentProcessingJob.objects.filter(pk=job_id).exclude(
        state=AssessmentProcessingState.COMPLETED
    ).update(state=AssessmentProcessingState.FAILED, error_code=error_code[:80])
