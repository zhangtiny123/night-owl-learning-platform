from dataclasses import dataclass
from enum import Enum
from typing import Protocol


class IntegrationStatus(str, Enum):
    HEALTHY = "healthy"
    DEGRADED = "degraded"
    UNAVAILABLE = "unavailable"


@dataclass(frozen=True)
class IntegrationHealth:
    name: str
    status: IntegrationStatus
    detail: str


@dataclass(frozen=True)
class IntegrationBoundary:
    key: str
    name: str
    domain: str
    vendor: str
    status: IntegrationStatus
    detail: str
    adapter: str
    operations: tuple[str, ...]


class IntegrationAdapter(Protocol):
    domain: str

    def health(self) -> IntegrationHealth:
        ...


class LearningContentGateway:
    domain = "learning"

    def course_outline(self, course_key: str) -> dict[str, object]:
        return {
            "course_key": course_key,
            "provider": "mock-open-edx",
            "sections": [],
        }

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Open edX",
            status=IntegrationStatus.HEALTHY,
            detail="Open edX-style courseware is isolated behind the learning content gateway.",
        )


class ThirdPartyToolAdapter:
    domain = "tooling"

    def launch(self, tool_id: str, student_ref: str) -> dict[str, str]:
        return {
            "tool_id": tool_id,
            "student_ref": student_ref,
            "tool_session_id": f"tool-{tool_id}",
            "launch_url": f"https://tools.example/launch/{tool_id}",
        }

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Third-party tools",
            status=IntegrationStatus.HEALTHY,
            detail="LTI-style tools are isolated behind a normalized launch adapter.",
        )


class AssessmentVendorAdapter:
    domain = "assessment"

    def schedule(self, assessment_id: str, student_ref: str, idempotency_key: str) -> dict[str, str]:
        return {
            "assessment_id": assessment_id,
            "student_ref": student_ref,
            "vendor_session_id": f"stub-{idempotency_key}",
            "status": "scheduled",
        }

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Assessment",
            status=IntegrationStatus.HEALTHY,
            detail="Assessment scheduling, submissions, and result ingestion are isolated behind a vendor adapter.",
        )


class ProctoringVendorAdapter:
    domain = "proctoring"

    def create_session(self, assessment_id: str, student_ref: str) -> dict[str, str]:
        return {
            "assessment_id": assessment_id,
            "student_ref": student_ref,
            "vendor_session_id": f"proctor-{assessment_id}",
            "launch_url": "https://proctoring.example/session",
        }

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Proctoring",
            status=IntegrationStatus.DEGRADED,
            detail="Proctoring sessions use a vendor-neutral session API with degraded-state reporting.",
        )


class SalesforceContactCenterAdapter:
    domain = "crm"

    def create_interaction(self, student_ref: str, topic: str) -> dict[str, str]:
        return {
            "student_ref": student_ref,
            "topic": topic,
            "interaction_id": "crm-interaction-1042",
        }

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="Salesforce/contact-center",
            status=IntegrationStatus.HEALTHY,
            detail="CRM and contact-center interactions are isolated behind a service adapter.",
        )


class StudentInformationSystemAdapter:
    domain = "sis"

    def enrollment(self, student_ref: str) -> dict[str, str]:
        return {
            "student_ref": student_ref,
            "program": "B.S. Cloud Computing",
            "status": "active",
        }

    def health(self) -> IntegrationHealth:
        return IntegrationHealth(
            name="SIS",
            status=IntegrationStatus.HEALTHY,
            detail="Enrollment and program facts are read through a student information system boundary.",
        )


INTEGRATION_BOUNDARIES: tuple[IntegrationBoundary, ...] = (
    IntegrationBoundary(
        key="open-edx",
        name="Open edX",
        domain="learning",
        vendor="Open edX",
        status=IntegrationStatus.HEALTHY,
        detail="Course outlines, unit starts, completions, resources, and launch URLs are normalized behind the LMS boundary.",
        adapter="LearningContentGateway",
        operations=("course_outline",),
    ),
    IntegrationBoundary(
        key="third-party-tools",
        name="Third-party tools",
        domain="tooling",
        vendor="Third-party tool",
        status=IntegrationStatus.HEALTHY,
        detail="LTI-style third-party tool launches return normalized launch and session references.",
        adapter="ThirdPartyToolAdapter",
        operations=("launch",),
    ),
    IntegrationBoundary(
        key="assessment-vendor",
        name="Assessment",
        domain="assessment",
        vendor="Assessment vendor",
        status=IntegrationStatus.HEALTHY,
        detail="Assessment scheduling, submission handoff, and result ingestion stay behind an assessment adapter.",
        adapter="AssessmentVendorAdapter",
        operations=("schedule",),
    ),
    IntegrationBoundary(
        key="proctoring",
        name="Proctoring",
        domain="proctoring",
        vendor="Proctoring vendor",
        status=IntegrationStatus.DEGRADED,
        detail="Proctoring session creation is separated from assessment workflows through a vendor-neutral API.",
        adapter="ProctoringVendorAdapter",
        operations=("create_session",),
    ),
    IntegrationBoundary(
        key="salesforce-contact-center",
        name="Salesforce/contact-center",
        domain="crm",
        vendor="Salesforce/contact-center",
        status=IntegrationStatus.HEALTHY,
        detail="Student-service interactions and contact-center cases are written through a CRM adapter.",
        adapter="SalesforceContactCenterAdapter",
        operations=("create_interaction",),
    ),
    IntegrationBoundary(
        key="sis",
        name="SIS",
        domain="sis",
        vendor="SIS",
        status=IntegrationStatus.HEALTHY,
        detail="Enrollment and program facts are read through a student information system boundary.",
        adapter="StudentInformationSystemAdapter",
        operations=("enrollment",),
    ),
)


def integration_catalog() -> list[dict[str, object]]:
    return [
        {
            "key": boundary.key,
            "name": boundary.name,
            "domain": boundary.domain,
            "vendor": boundary.vendor,
            "status": boundary.status.value,
            "detail": boundary.detail,
            "adapter": boundary.adapter,
            "operations": list(boundary.operations),
        }
        for boundary in INTEGRATION_BOUNDARIES
    ]
