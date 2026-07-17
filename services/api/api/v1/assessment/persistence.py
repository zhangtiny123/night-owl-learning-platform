from typing import cast

from django.core.exceptions import ObjectDoesNotExist
from django.db.models import Prefetch

from api.assessment_models import AssessmentArtifact
from api.models import (
    Assessment,
    AssessmentAttempt,
    CoachingReport,
    Competency,
    DegreePlan,
    StudentProfile,
    SubmissionVersion,
)
from api.reporting_security import redact_assessment_item_detail_text

from .application import (
    ArtifactSummary,
    AssessmentAttemptDetail,
    AssessmentSummary,
    AttemptSummary,
    SubmissionSummary,
)


class DjangoAssessmentRepository:
    def list_for_student(self, actor_id: str) -> tuple[AssessmentSummary, ...] | None:
        student = StudentProfile.objects.filter(external_ref=actor_id).first()
        if student is None:
            return None
        plan = (
            DegreePlan.objects.filter(student=student, active=True)
            .order_by("-updated_at", "-id")
            .first()
        )
        if plan is None:
            return None
        assessments = (
            Assessment.objects.filter(
                course_id__in=plan.items.values("course_id"),
            )
            .select_related("course")
            .prefetch_related(
                Prefetch(
                    "competencies",
                    queryset=Competency.objects.order_by("key", "id"),
                ),
                Prefetch(
                    "attempts",
                    queryset=AssessmentAttempt.objects.filter(student=student),
                    to_attr="student_attempts",
                ),
            )
            .distinct()
            .order_by("course__code", "title", "id")
        )
        result = []
        for assessment in assessments:
            attempts = cast(
                list[AssessmentAttempt],
                assessment.student_attempts,  # type: ignore[attr-defined]
            )
            latest_attempt = max(
                attempts,
                key=lambda attempt: (attempt.attempt_number, attempt.pk),
                default=None,
            )
            result.append(
                AssessmentSummary(
                    id=assessment.pk,
                    course_id=assessment.course_id,
                    course_code=assessment.course.code,
                    title=assessment.title,
                    assessment_type=assessment.assessment_type,
                    competency_keys=tuple(
                        competency.key for competency in assessment.competencies.all()
                    ),
                    latest_attempt=(
                        AttemptSummary(
                            id=latest_attempt.pk,
                            state=latest_attempt.state,
                            attempt_number=latest_attempt.attempt_number,
                        )
                        if latest_attempt
                        else None
                    ),
                )
            )
        return tuple(result)

    def get_owned_attempt(self, actor_id: str, attempt_id: int) -> AssessmentAttemptDetail | None:
        plan = (
            DegreePlan.objects.filter(student__external_ref=actor_id, active=True)
            .order_by("-updated_at", "-id")
            .first()
        )
        if plan is None:
            return None
        attempt = (
            AssessmentAttempt.objects.select_related("assessment", "assessment__course")
            .prefetch_related(
                Prefetch(
                    "submission_versions",
                    queryset=SubmissionVersion.objects.select_related(
                        "processing_job__evidence__evaluation_decision__notification"
                    ).prefetch_related(
                        Prefetch(
                            "artifacts",
                            queryset=AssessmentArtifact.objects.order_by("created_at", "id"),
                        )
                    ),
                    to_attr="student_submissions",
                )
            )
            .filter(
                pk=attempt_id,
                student__external_ref=actor_id,
                assessment__course_id__in=plan.items.values("course_id"),
            )
            .first()
        )
        if attempt is None:
            return None
        try:
            feedback_summary = redact_assessment_item_detail_text(attempt.coaching_report.summary)
        except CoachingReport.DoesNotExist:
            feedback_summary = None
        submissions = cast(
            list[SubmissionVersion],
            attempt.student_submissions,  # type: ignore[attr-defined]
        )
        latest_submission = max(
            submissions,
            key=lambda submission: (submission.version_number, submission.pk),
            default=None,
        )
        submission_summary = None
        competency_state = None
        notification_state = None
        if latest_submission is not None:
            try:
                processing_state = latest_submission.processing_job.state
                evidence = latest_submission.processing_job.evidence
                if evidence is not None:
                    competency_state = evidence.state
                    try:
                        notification_state = evidence.evaluation_decision.notification.state
                    except ObjectDoesNotExist:
                        notification_state = None
            except ObjectDoesNotExist:
                processing_state = "unavailable"
            submission_summary = SubmissionSummary(
                id=latest_submission.pk,
                version_number=latest_submission.version_number,
                state=latest_submission.state,
                submitted_at=latest_submission.submitted_at.isoformat(),
                processing_state=processing_state,
                artifacts=tuple(
                    ArtifactSummary(
                        id=str(artifact.pk),
                        display_name=artifact.display_name,
                        content_type=artifact.content_type,
                        byte_size=artifact.byte_size,
                        state=artifact.state,
                    )
                    for artifact in latest_submission.artifacts.all()
                ),
            )
        return AssessmentAttemptDetail(
            id=attempt.pk,
            assessment_id=attempt.assessment_id,
            assessment_title=attempt.assessment.title,
            course_id=attempt.assessment.course_id,
            course_code=attempt.assessment.course.code,
            state=attempt.state,
            attempt_number=attempt.attempt_number,
            normalized_score=attempt.normalized_score,
            result_status=attempt.result_status,
            result_recorded_at=(
                attempt.result_recorded_at.isoformat() if attempt.result_recorded_at else None
            ),
            feedback_summary=feedback_summary,
            latest_submission=submission_summary,
            competency_state=competency_state,
            notification_state=notification_state,
        )
