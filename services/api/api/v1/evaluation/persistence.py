from api.models import AuditEvent, Evidence

from .application import AssignedEvidence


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
            .select_related("student", "attempt__assessment__course")
            .order_by("updated_at", "id")
        )
        return tuple(
            AssignedEvidence(
                evidence_id=evidence.pk,
                source_ref=evidence.source_ref,
                student_ref=evidence.student.external_ref,
                assessment_title=evidence.attempt.assessment.title,
                course_code=evidence.attempt.assessment.course.code,
                state=evidence.state,
                updated_at=evidence.updated_at.isoformat(),
            )
            for evidence in evidence_rows
        )
