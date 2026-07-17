from typing import Any

from celery import shared_task

from api.v1.assessment.processing import mark_processing_failed, process_submission
from api.v1.integration.outbox import publish_outbox_batch


@shared_task(  # type: ignore[misc]
    bind=True,
    name="api.tasks.process_assessment_submission",
    autoretry_for=(),
)
def process_assessment_submission(self: Any, job_id: int) -> dict[str, int | str]:
    try:
        evidence_id = process_submission(job_id)
    except Exception:
        mark_processing_failed(job_id, "processing_failed")
        raise
    return {
        "job_id": job_id,
        "evidence_id": evidence_id,
        "status": "completed",
        "task_id": str(self.request.id or ""),
    }


@shared_task(name="api.tasks.publish_integration_outbox")  # type: ignore[misc]
def publish_integration_outbox() -> dict[str, int]:
    return publish_outbox_batch()
