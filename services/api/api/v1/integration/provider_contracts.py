from dataclasses import dataclass
from typing import Protocol


class SchoolOperationsProviderError(RuntimeError):
    """A safe error from a proctoring or CRM adapter."""


@dataclass(frozen=True, slots=True)
class ProctoringSession:
    session_ref: str
    status: str
    launch_url: str


@dataclass(frozen=True, slots=True)
class CrmCase:
    case_ref: str
    status: str


class ProctoringProvider(Protocol):
    def schedule_session(
        self,
        *,
        student_ref: str,
        assessment_ref: str,
        correlation_id: str,
        idempotency_key: str,
    ) -> ProctoringSession: ...


class CrmProvider(Protocol):
    def create_case(
        self,
        *,
        student_ref: str,
        summary: str,
        correlation_id: str,
        idempotency_key: str,
    ) -> CrmCase: ...
