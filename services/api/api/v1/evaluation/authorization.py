from api.models import AuditEvent, Evidence


def latest_assigned_evaluator(evidence: Evidence) -> str | None:
    assignment = (
        AuditEvent.objects.filter(
            action="assessment.evaluator_queue_assigned",
            subject_id=evidence.source_ref,
        )
        .only("new_state")
        .order_by("-occurred_at", "-id")
        .first()
    )
    if assignment is None or not isinstance(assignment.new_state, dict):
        return None
    evaluator_id = assignment.new_state.get("assigned_evaluator_id")
    return evaluator_id if isinstance(evaluator_id, str) else None


def is_assigned_evaluator(evidence: Evidence, evaluator_id: str) -> bool:
    return latest_assigned_evaluator(evidence) == evaluator_id
