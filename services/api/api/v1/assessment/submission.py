import hashlib
import logging
import uuid
from collections.abc import Sequence
from dataclasses import dataclass
from pathlib import PurePath
from typing import Protocol

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import NotFound, ValidationError

from api.assessment_models import AssessmentArtifact, AssessmentProcessingJob
from api.models import (
    Assessment,
    AssessmentAttempt,
    AssessmentAttemptHistoryEntry,
    AssessmentAttemptState,
    AuditEvent,
    DegreePlan,
    SubmissionVersion,
)

from .storage import ArtifactStorage, PrivateArtifactStorage

logger = logging.getLogger(__name__)

ACTIVE_ATTEMPT_STATES = {
    AssessmentAttemptState.ELIGIBLE,
    AssessmentAttemptState.IN_PROGRESS,
    AssessmentAttemptState.SUBMITTED,
    AssessmentAttemptState.SCORING,
    AssessmentAttemptState.REVISION_NEEDED,
}
SUBMITTABLE_ATTEMPT_STATES = {
    AssessmentAttemptState.ELIGIBLE,
    AssessmentAttemptState.IN_PROGRESS,
    AssessmentAttemptState.REVISION_NEEDED,
}
ALLOWED_FILE_TYPES = {
    "application/pdf": {".pdf"},
    "text/plain": {".txt"},
    "image/png": {".png"},
    "image/jpeg": {".jpg", ".jpeg"},
}


class UploadedFileLike(Protocol):
    name: str | None
    content_type: str | None
    size: int | None

    def read(self) -> bytes: ...


@dataclass(frozen=True, slots=True)
class ValidatedArtifact:
    id: uuid.UUID
    display_name: str
    content_type: str
    body: bytes
    sha256: str


@dataclass(frozen=True, slots=True)
class SubmissionOutcome:
    submission: SubmissionVersion
    job: AssessmentProcessingJob
    replayed: bool


def _student_plan(actor_id: str) -> DegreePlan | None:
    return (
        DegreePlan.objects.filter(student__external_ref=actor_id, active=True)
        .order_by("-updated_at", "-id")
        .first()
    )


@transaction.atomic
def create_or_continue_attempt(
    *, actor_id: str, assessment_id: int
) -> tuple[AssessmentAttempt, bool]:
    plan = _student_plan(actor_id)
    if plan is None:
        raise NotFound("Current student assessment context was not found.")
    assessment = (
        Assessment.objects.select_for_update()
        .filter(pk=assessment_id, course_id__in=plan.items.values("course_id"))
        .first()
    )
    if assessment is None:
        raise NotFound("Assessment was not found.")
    attempts = list(
        AssessmentAttempt.objects.select_for_update()
        .filter(assessment=assessment, student=plan.student)
        .order_by("-attempt_number", "-id")
    )
    active = next((attempt for attempt in attempts if attempt.state in ACTIVE_ATTEMPT_STATES), None)
    if active is not None:
        return active, False
    next_number = attempts[0].attempt_number + 1 if attempts else 1
    return (
        AssessmentAttempt.objects.create(
            assessment=assessment,
            student=plan.student,
            state=AssessmentAttemptState.IN_PROGRESS,
            attempt_number=next_number,
        ),
        True,
    )


def validate_uploads(files: Sequence[UploadedFileLike]) -> tuple[ValidatedArtifact, ...]:
    max_files = int(settings.ARTIFACT_UPLOAD_MAX_FILES)
    max_bytes = int(settings.ARTIFACT_UPLOAD_MAX_FILE_BYTES)
    if not files or len(files) > max_files:
        raise ValidationError({"files": f"Submit between 1 and {max_files} files."})
    artifacts: list[ValidatedArtifact] = []
    digests: set[str] = set()
    for uploaded in files:
        display_name = PurePath((uploaded.name or "").replace("\\", "/")).name.strip()
        content_type = (uploaded.content_type or "").lower().strip()
        suffix = PurePath(display_name).suffix.lower()
        if not display_name or "\x00" in display_name or len(display_name) > 180:
            raise ValidationError({"files": "Each file must have a safe name."})
        if content_type not in ALLOWED_FILE_TYPES or suffix not in ALLOWED_FILE_TYPES[content_type]:
            raise ValidationError({"files": f"{display_name} has an unsupported file type."})
        if uploaded.size is None or uploaded.size <= 0 or uploaded.size > max_bytes:
            raise ValidationError(
                {"files": f"{display_name} must be non-empty and no larger than 5 MiB."}
            )
        body = uploaded.read()
        if len(body) != uploaded.size or not body:
            raise ValidationError({"files": f"{display_name} could not be read safely."})
        _validate_signature(display_name, content_type, body)
        digest = hashlib.sha256(body).hexdigest()
        if digest in digests:
            raise ValidationError({"files": "The same file cannot be submitted twice."})
        digests.add(digest)
        artifacts.append(
            ValidatedArtifact(
                id=uuid.uuid4(),
                display_name=display_name,
                content_type=content_type,
                body=body,
                sha256=digest,
            )
        )
    return tuple(artifacts)


def _validate_signature(display_name: str, content_type: str, body: bytes) -> None:
    valid = True
    if content_type == "application/pdf":
        valid = body.startswith(b"%PDF-")
    elif content_type == "image/png":
        valid = body.startswith(b"\x89PNG\r\n\x1a\n")
    elif content_type == "image/jpeg":
        valid = body.startswith(b"\xff\xd8\xff")
    elif content_type == "text/plain":
        try:
            body.decode("utf-8")
            valid = b"\x00" not in body
        except UnicodeDecodeError:
            valid = False
    if not valid:
        raise ValidationError({"files": f"{display_name} does not match its declared file type."})


def submission_correlation(attempt_id: int, idempotency_key: str) -> str:
    digest = hashlib.sha256(idempotency_key.encode()).hexdigest()[:24]
    return f"assessment-submit-{attempt_id}-{digest}"


def submit_evidence(
    *,
    actor_id: str,
    attempt_id: int,
    idempotency_key: str,
    files: list[UploadedFileLike],
    storage: ArtifactStorage | None = None,
) -> SubmissionOutcome:
    correlation_id = submission_correlation(attempt_id, idempotency_key)
    prior = SubmissionVersion.objects.filter(
        attempt_id=attempt_id,
        student__external_ref=actor_id,
        correlation_id=correlation_id,
    ).first()
    if prior is not None:
        return SubmissionOutcome(prior, prior.processing_job, True)

    artifacts = validate_uploads(files)
    object_storage = storage or PrivateArtifactStorage()
    stored_objects: list[tuple[str, str]] = []
    try:
        with transaction.atomic():
            plan = _student_plan(actor_id)
            attempt = (
                AssessmentAttempt.objects.select_for_update()
                .select_related("assessment", "student")
                .filter(
                    pk=attempt_id,
                    student__external_ref=actor_id,
                    assessment__course_id__in=(
                        plan.items.values("course_id") if plan is not None else []
                    ),
                )
                .first()
            )
            if attempt is None:
                raise NotFound("Assessment attempt was not found.")
            prior = SubmissionVersion.objects.filter(
                attempt=attempt, correlation_id=correlation_id
            ).first()
            if prior is not None:
                return SubmissionOutcome(prior, prior.processing_job, True)
            if attempt.state not in SUBMITTABLE_ATTEMPT_STATES:
                raise ValidationError(
                    {"attempt": "This assessment attempt cannot accept evidence."}
                )

            submitted_at = timezone.now()
            next_version = (
                SubmissionVersion.objects.filter(attempt=attempt)
                .order_by("-version_number")
                .values_list("version_number", flat=True)
                .first()
                or 0
            ) + 1
            submission = SubmissionVersion.objects.create(  # type: ignore[misc]
                attempt=attempt,
                student=attempt.student,
                version_number=next_version,
                state=AssessmentAttemptState.SUBMITTED,
                source_ref=f"submission:{uuid.uuid4()}",
                submitted_at=submitted_at,
                submitted_by=actor_id,
                source_system="night-owl-api",
                correlation_id=correlation_id,
                artifact_refs=[str(artifact.id) for artifact in artifacts],
                artifact_storage=[],
            )
            for artifact in artifacts:
                object_key = (
                    f"assessment-artifacts/student-{attempt.student_id}/attempt-{attempt.pk}/"
                    f"submission-{submission.pk}/{artifact.id}"
                )
                stored = object_storage.put(
                    object_key=object_key,
                    body=artifact.body,
                    content_type=artifact.content_type,
                )
                stored_objects.append((stored.bucket, stored.object_key))
                AssessmentArtifact.objects.create(
                    id=artifact.id,
                    submission=submission,
                    attempt=attempt,
                    student=attempt.student,
                    display_name=artifact.display_name,
                    content_type=artifact.content_type,
                    byte_size=len(artifact.body),
                    sha256=artifact.sha256,
                    bucket=stored.bucket,
                    object_key=stored.object_key,
                )

            previous_state = attempt.state
            attempt.state = AssessmentAttemptState.SUBMITTED
            attempt.save(update_fields=["state", "updated_at"])
            AssessmentAttemptHistoryEntry.record_result_change(
                attempt=attempt,
                actor_id=actor_id,
                source_system="night-owl-api",
                correlation_id=correlation_id,
                previous_state={"state": previous_state},
                new_state={"state": attempt.state, "submission_id": submission.pk},
                recorded_at=submitted_at,
            )
            AuditEvent.record_domain_event(
                actor_id=actor_id,
                subject_id=submission.source_ref,
                action="assessment.submission_created",
                event_category="assessment_submission",
                source_system="night-owl-api",
                correlation_id=correlation_id,
                previous_state={"attempt_state": previous_state},
                new_state={
                    "attempt_state": attempt.state,
                    "submission_id": submission.pk,
                    "artifact_count": len(artifacts),
                },
                reason="Student submitted assessment evidence.",
            )
            task_id = f"assessment-processing-{submission.pk}"
            job = AssessmentProcessingJob.objects.create(
                submission=submission,
                task_id=task_id,
            )
            transaction.on_commit(lambda: dispatch_processing_job(job.pk, task_id))
            return SubmissionOutcome(submission, job, False)
    except Exception:
        for bucket, object_key in stored_objects:
            try:
                object_storage.delete(bucket=bucket, object_key=object_key)
            except Exception:
                logger.warning(
                    "assessment_artifact_cleanup_failed", extra={"object_key": object_key}
                )
        raise


def dispatch_processing_job(job_id: int, task_id: str) -> None:
    try:
        from api.tasks import process_assessment_submission

        process_assessment_submission.apply_async(args=[job_id], task_id=task_id)
    except Exception:
        logger.exception("assessment_processing_dispatch_failed", extra={"job_id": job_id})
