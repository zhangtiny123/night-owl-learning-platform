from django.core.exceptions import ObjectDoesNotExist
from django.db.models import Count

from api.models import AuditEvent, Evidence, SubmissionVersion

from .application import (
    AssignedEvidence,
    EvaluationArtifact,
    EvaluationRubricDimension,
    EvaluationSubmissionDetail,
)
from .authorization import is_assigned_evaluator


class DjangoEvaluationRepository:
    def assigned_evidence(self, evaluator_id: str) -> tuple[AssignedEvidence, ...]:
        assignments = (
            AuditEvent.objects.filter(action="assessment.evaluator_queue_assigned")
            .only("subject_id", "new_state")
            .order_by("occurred_at", "id")
        )
        latest_assignments = {event.subject_id: event for event in assignments}
        assigned_refs = {
            event.subject_id
            for event in latest_assignments.values()
            if isinstance(event.new_state, dict)
            and event.new_state.get("assigned_evaluator_id") == evaluator_id
        }
        evidence_rows = (
            Evidence.objects.filter(source_ref__in=assigned_refs)
            .select_related(
                "student",
                "attempt__assessment__course",
                "processing_job__submission",
                "evaluation_decision",
            )
            .annotate(artifact_count=Count("processing_job__submission__artifacts"))
            .order_by("updated_at", "id")
        )
        result = []
        for evidence in evidence_rows:
            try:
                decision_outcome = evidence.evaluation_decision.outcome
            except ObjectDoesNotExist:
                decision_outcome = None
            try:
                submission_id = evidence.processing_job.submission_id
            except ObjectDoesNotExist:
                submission_id = 0
            result.append(
                AssignedEvidence(
                    evidence_id=evidence.pk,
                    submission_id=submission_id,
                    source_ref=evidence.source_ref,
                    student_ref=evidence.student.external_ref,
                    assessment_title=evidence.attempt.assessment.title,
                    course_code=evidence.attempt.assessment.course.code,
                    state=evidence.state,
                    updated_at=evidence.updated_at.isoformat(),
                    artifact_count=evidence.artifact_count,
                    decision_outcome=decision_outcome,
                )
            )
        return tuple(result)

    def assigned_submission(
        self, evaluator_id: str, submission_id: int
    ) -> EvaluationSubmissionDetail | None:
        submission = (
            SubmissionVersion.objects.select_related(
                "student",
                "attempt__assessment__course",
                "processing_job__evidence__evaluation_decision",
            )
            .prefetch_related(
                "artifacts",
                "attempt__assessment__rubric_dimensions",
            )
            .filter(pk=submission_id, processing_job__evidence__isnull=False)
            .first()
        )
        if submission is None:
            return None
        evidence = submission.processing_job.evidence
        if evidence is None or not is_assigned_evaluator(evidence, evaluator_id):
            return None
        try:
            decision = evidence.evaluation_decision
        except ObjectDoesNotExist:
            decision = None
        return EvaluationSubmissionDetail(
            submission_id=submission.pk,
            evidence_id=evidence.pk,
            student_ref=submission.student.external_ref,
            assessment_title=submission.attempt.assessment.title,
            course_code=submission.attempt.assessment.course.code,
            state=evidence.state,
            artifacts=tuple(
                EvaluationArtifact(
                    id=str(artifact.pk),
                    display_name=artifact.display_name,
                    content_type=artifact.content_type,
                    byte_size=artifact.byte_size,
                    download_url=f"/api/v1/assessment-artifacts/{artifact.pk}",
                )
                for artifact in submission.artifacts.all()
            ),
            rubric=tuple(
                EvaluationRubricDimension(
                    key=dimension.key,
                    label=dimension.label,
                    description=dimension.description,
                )
                for dimension in submission.attempt.assessment.rubric_dimensions.all()
            ),
            decision_outcome=decision.outcome if decision else None,
            decision_score=str(decision.normalized_score) if decision else None,
            feedback=decision.feedback if decision else None,
        )
