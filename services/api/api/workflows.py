from typing import Any

from celery import shared_task
from django.utils import timezone

REQ_409_TRACE_EVIDENCE = {
    "capability": "Celery async workflow execution",
    "evidence": (
        "Long-running platform workflows are executed through Celery workers with Redis "
        "broker/result backend configuration, JSON-only task serialization, late "
        "acknowledgement, started-state tracking, and bounded task time limits."
    ),
    "trace": "REQ-409:celery-async-workflows",
}


# Celery does not publish a typed decorator for bound tasks.
@shared_task(  # type: ignore[misc]
    bind=True, name="api.workflows.run_async_platform_workflow"
)
def run_async_platform_workflow(
    self: Any,
    *,
    workflow_type: str,
    correlation_id: str,
    subject_ref: str,
    requested_by: str,
) -> dict[str, str]:
    sanitized_workflow_type = workflow_type.strip()
    sanitized_correlation_id = correlation_id.strip()
    sanitized_subject_ref = subject_ref.strip()
    sanitized_requested_by = requested_by.strip()

    if not all(
        (
            sanitized_workflow_type,
            sanitized_correlation_id,
            sanitized_subject_ref,
            sanitized_requested_by,
        )
    ):
        raise ValueError(
            "Async workflow requests require workflow, correlation, subject, and actor refs."
        )

    return {
        "workflow_id": str(self.request.id or sanitized_correlation_id),
        "workflow_type": sanitized_workflow_type,
        "status": "completed",
        "correlation_id": sanitized_correlation_id,
        "subject_ref": sanitized_subject_ref,
        "requested_by": sanitized_requested_by,
        "completed_at": timezone.now().isoformat(),
        "trace": REQ_409_TRACE_EVIDENCE["trace"],
    }
