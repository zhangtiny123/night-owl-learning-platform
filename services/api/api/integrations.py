from dataclasses import dataclass
from enum import Enum


class IntegrationStatus(str, Enum):
    HEALTHY = "healthy"
    DEGRADED = "degraded"
    UNAVAILABLE = "unavailable"


@dataclass(frozen=True)
class IntegrationHealth:
    name: str
    status: IntegrationStatus
    detail: str


class LearningContentGateway:
    def course_outline(self, course_key: str) -> dict[str, object]:
        return {
            "course_key": course_key,
            "provider": "mock-open-edx",
            "sections": [],
        }


class AssessmentVendorAdapter:
    def schedule(self, assessment_id: str, student_ref: str, idempotency_key: str) -> dict[str, str]:
        return {
            "assessment_id": assessment_id,
            "student_ref": student_ref,
            "vendor_session_id": f"stub-{idempotency_key}",
            "status": "scheduled",
        }
