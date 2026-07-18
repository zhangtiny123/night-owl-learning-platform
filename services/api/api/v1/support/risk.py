from dataclasses import dataclass

from api.models import AssessmentAttemptState, CourseState


@dataclass(frozen=True, slots=True)
class RiskProjection:
    level: str
    reasons: tuple[str, ...]


RISK_ORDER = {"critical": 0, "high": 1, "watch": 2, "stable": 3}


def project_risk(*, course_states: tuple[str, ...], assessment_state: str | None) -> RiskProjection:
    critical: list[str] = []
    high: list[str] = []
    watch: list[str] = []

    if assessment_state in {
        AssessmentAttemptState.ESCALATED,
        AssessmentAttemptState.APPEALED,
    }:
        critical.append("Assessment requires escalated review.")
    if CourseState.BLOCKED in course_states:
        high.append("An active degree-plan course is blocked.")
    if assessment_state in {
        AssessmentAttemptState.NOT_PASSED,
        AssessmentAttemptState.REVISION_NEEDED,
    }:
        high.append("The latest assessment needs revision or was not passed.")
    if assessment_state in {
        AssessmentAttemptState.ELIGIBLE,
        AssessmentAttemptState.SUBMITTED,
        AssessmentAttemptState.SCORING,
    }:
        watch.append("The latest assessment is waiting for learner or evaluator progress.")

    if critical:
        return RiskProjection(level="critical", reasons=tuple(critical + high + watch))
    if high:
        return RiskProjection(level="high", reasons=tuple(high + watch))
    if watch:
        return RiskProjection(level="watch", reasons=tuple(watch))
    return RiskProjection(level="stable", reasons=())
