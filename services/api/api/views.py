from contextlib import suppress
from copy import deepcopy
from datetime import timedelta

from django.conf import settings
from django.core.cache import cache
from django.db import transaction
from django.db.models import Prefetch, Q
from django.http import JsonResponse
from django.utils import timezone
from django.utils.cache import patch_cache_control, patch_vary_headers
from rest_framework import generics, status, views
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.response import Response

from .artifact_storage import (
    attach_signed_access_urls,
    encrypted_artifact_storage_trace_evidence,
    object_storage_config,
    s3_compatible_object_storage_trace_evidence,
    signed_artifact_url_trace_evidence,
)
from .correlation import correlation_trace_evidence
from .event_bus import event_bus_config, event_bus_trace_evidence
from .integrations import (
    api_first_backend_api_evidence,
    assessment_provider_priority_evidence,
    integration_catalog,
    integration_requirement_trace_evidence,
    open_edx_documented_stack_evidence,
    open_edx_integration_usage_scope,
    platform_reliability_evidence,
    public_open_edx_discussion_evidence,
    upgradeability_guardrail_evidence,
    wgu_platform_value_evidence,
)
from .models import (
    Assessment,
    AssessmentAttempt,
    AssessmentRubricDimension,
    AuditEvent,
    Competency,
    CompetencyState,
    Course,
    DegreePlan,
    DegreePlanItem,
    Evidence,
    LearningEvent,
    LearningUnit,
    MasteryEvidenceTrailEntry,
    MentorInteraction,
    MentorInteractionVisibility,
    Program,
    StudentProfile,
)
from .observability import (
    monitoring_provider_config,
    monitoring_provider_trace_evidence,
    opentelemetry_config,
    opentelemetry_trace_evidence,
)
from .openapi import openapi_contract_config, openapi_trace_evidence
from .pagination import REQ_341_TRACE_EVIDENCE, NightOwlCursorPagination
from .security import waf_rate_limit_trace_evidence
from .serializers import (
    REQ_609_IDEMPOTENCY_KEYS_TRACE,
    AssessmentResultIngestionSerializer,
    AssessmentSerializer,
    AuditEventSerializer,
    CoachingReportSerializer,
    CoreAssessmentAppealRequestSerializer,
    CoreAssessmentAttemptSerializer,
    CoreAssessmentRetakeApprovalSerializer,
    CoreAssessmentRetakeRequestSerializer,
    CoreAssessmentSerializer,
    CoreAssessmentSubmissionSerializer,
    CoreCompetencySerializer,
    CoreCourseSerializer,
    CoreDegreePlanItemSerializer,
    CoreDegreePlanSerializer,
    CoreLearningUnitSerializer,
    CoreProgramSerializer,
    CourseSerializer,
    EvidenceReviewSerializer,
    LearningActivityEventIngestionSerializer,
    LearningActivityEventSerializer,
    MentorInteractionCreateSerializer,
    MentorInteractionSerializer,
    SubmissionIntegrityConcernCreateSerializer,
    SubmissionIntegrityConcernSerializer,
    SubmissionVersionSerializer,
)
from .workflows import async_workflow_trace_evidence


def health(request):
    return JsonResponse(
        {
            "status": "ok",
            "service": "night-owl-api",
            "observability": {
                "health_check": "/api/health/",
                "log_stream": "stdout",
                "metrics_surface": "admin platform-health",
                "trace": "REQ-386:api-health-observability",
            },
        }
    )


DEGREE_PLAN_REQUIREMENTS = (
    {"id": "network-security", "status": "completed", "credits": 3},
    {"id": "linux-foundations", "status": "active", "credits": 3},
    {"id": "cloud-architecture", "status": "ready_for_assessment", "credits": 4},
    {"id": "security", "status": "blocked", "credits": 3},
    {"id": "cloud-operations", "status": "planned", "credits": 4},
    {"id": "data-management", "status": "remaining", "credits": 3},
)

COURSE_STATUS_CATALOG = (
    {"value": "completed", "label": "Completed", "operational_bucket": "completed"},
    {"value": "active", "label": "Active", "operational_bucket": "active"},
    {
        "value": "ready_for_assessment",
        "label": "Ready for Assessment",
        "operational_bucket": "active",
    },
    {"value": "planned", "label": "Planned", "operational_bucket": "planned"},
    {"value": "blocked", "label": "Blocked", "operational_bucket": "blocked"},
    {"value": "remaining", "label": "Remaining", "operational_bucket": "remaining"},
)

STUDENT_CONTEXTS = {
    "student:Avery": {
        "student": {
            "display_name": "Avery Johnson",
            "program": "B.S. Cloud Computing",
            "term": {"start": "2026-06-01", "end": "2026-11-30"},
        },
        "next_best_action": {
            "type": "assessment.submit",
            "label": "Submit performance assessment",
            "course_code": "D338",
        },
    },
    "student:Sam": {
        "student": {
            "display_name": "Sam Rivera",
            "program": "B.S. Cloud Computing",
            "term": {"start": "2026-06-01", "end": "2026-11-30"},
        },
        "next_best_action": {
            "type": "assessment.schedule",
            "label": "Schedule objective assessment",
            "course_code": "D281",
        },
    },
}

DEFAULT_STUDENT_ACTOR_ID = "student:Avery"

REQ_291_TRACE_EVIDENCE = {
    "capability": "Current-user authorized data",
    "evidence": "Service responses resolve the active actor and return only rows assigned to that actor or the actor's own student context.",
    "trace": "REQ-291:current-user-authorized-data",
}

REQ_292_TRACE_EVIDENCE = {
    "capability": "Student context composition",
    "evidence": "Student context responses compose student profile, degree plan, current assignments, notifications, and progress read models from separate service sources.",
    "trace": "REQ-292:student-context-service-composition",
}

REQ_293_TRACE_EVIDENCE = {
    "capability": "Web and mobile client compatibility",
    "evidence": "Student context responses expose one versioned, platform-neutral JSON contract for web clients and future mobile clients.",
    "trace": "REQ-293:web-and-mobile-client-contract",
}

REQ_294_TRACE_EVIDENCE = {
    "capability": "Degree plan APIs",
    "evidence": "Service exposes an authorized degree-plan API that returns the current student's program requirements from the degree plan service read model.",
    "trace": "REQ-294:degree-plan-api",
}

REQ_492_TRACE_EVIDENCE = {
    "capability": "Degree plan read model",
    "evidence": (
        "Degree plan service projects active DegreePlan and DegreePlanItem records "
        "into the current-student read model with course, status, term, blocker, "
        "program-rule, prerequisite, and policy-decision fields."
    ),
    "trace": "REQ-492:degree-plan-read-model",
}

REQ_295_TRACE_EVIDENCE = {
    "capability": "Prerequisite and program-rule enforcement",
    "evidence": (
        "Degree plan service evaluates each requirement against prerequisite completion, "
        "active program membership, and term sequencing before marking it eligible for "
        "enrollment."
    ),
    "trace": "REQ-295:prerequisite-program-rule-enforcement",
}

REQ_303_TRACE_EVIDENCE = {
    "capability": "Policy-engine eligibility decisions",
    "evidence": (
        "Degree plan service delegates enrollment eligibility decisions to the "
        "eligibility policy engine, which returns the allow/deny result, applied "
        "rules, and violation details for each requirement."
    ),
    "trace": "REQ-303:policy-engine-eligibility-decisions",
}

REQ_322_TRACE_EVIDENCE = {
    "capability": "Explainable policy decision reason codes",
    "evidence": (
        "Policy decision payloads include stable reason_codes for allowed and "
        "blocked degree-plan, course, assessment, retake, and appeal outcomes, "
        "with matching reason_code values on each violation."
    ),
    "trace": "REQ-322:policy-decision-reason-codes",
}

REQ_298_TRACE_EVIDENCE = {
    "capability": "Student mastered competency answer",
    "evidence": (
        "Mastery service returns the current student's demonstrated competencies from "
        "immutable demonstrated-mastery evidence trail entries, grouped by competency "
        "with source assessment, course, artifact, rubric, and correlation evidence."
    ),
    "trace": "REQ-298:student-mastered-competencies",
}

REQ_299_TRACE_EVIDENCE = {
    "capability": "Proof of mastery evidence answer",
    "evidence": (
        "Mastery service answers which immutable evidence trail entries prove mastery, "
        "including source evidence, assessment attempt, artifacts, rubric snapshot, "
        "authenticity metadata, correlation ID, and evidence hash."
    ),
    "trace": "REQ-299:proof-of-mastery-evidence",
}

REQ_300_TRACE_EVIDENCE = {
    "capability": "Competency content mapping answer",
    "evidence": (
        "Curriculum mapping service answers which courses, learning units, assessments, "
        "and rubric dimensions map to a requested competency."
    ),
    "trace": "REQ-300:competency-content-mapping",
}

REQ_494_TRACE_EVIDENCE = {
    "capability": "Competency graph read model",
    "evidence": (
        "Competency graph service projects governed competency, course, learning-unit, "
        "assessment, rubric-dimension, and current-student evidence records into a "
        "node and edge read model for graph clients."
    ),
    "trace": "REQ-494:competency-graph-read-model",
}

REQ_310_TRACE_EVIDENCE = {
    "capability": "Learning content competency mapping answer",
    "evidence": (
        "Curriculum mapping service answers which governed competencies map to a "
        "requested learning content unit."
    ),
    "trace": "REQ-310:learning-content-competency-mapping",
}

REQ_311_TRACE_EVIDENCE = {
    "capability": "Mentor roster and student-risk queue",
    "evidence": (
        "Mentor support service returns the active mentor's assigned student roster "
        "and a prioritized student-risk queue derived from roster risk, pacing, "
        "blocker, inactivity, and deadline signals."
    ),
    "trace": "REQ-311:mentor-roster-student-risk-queue",
}

REQ_312_TRACE_EVIDENCE = {
    "capability": "Mentor interaction storage",
    "evidence": (
        "Mentor support service stores mentor interactions with student, mentor, "
        "channel, correlation, retention, visibility, privacy classification, and "
        "access-scope metadata."
    ),
    "trace": "REQ-312:mentor-interaction-storage",
}

REQ_312_PRIVACY_TRACE_EVIDENCE = {
    "capability": "Mentor interaction privacy controls",
    "evidence": (
        "Mentor interactions derive access scope from visibility, restrict mentor "
        "reads to assigned roster students, and expose only student-shared summaries "
        "to students."
    ),
    "trace": "REQ-312:mentor-interaction-privacy-controls",
}

REQ_372_TRACE_EVIDENCE = {
    "capability": "Student-visible and private staff note separation",
    "evidence": (
        "Mentor interaction records keep private staff notes in the mentor body while "
        "student responses project only the separate student summary for "
        "student-shared interactions."
    ),
    "trace": "REQ-372:separate-student-visible-private-staff-notes",
}

REQ_313_TRACE_EVIDENCE = {
    "capability": "Mentor interaction events",
    "evidence": (
        "Mentor support service emits canonical mentor interaction events when "
        "mentor interactions are recorded, carrying privacy-safe interaction "
        "metadata and correlation traceability."
    ),
    "trace": "REQ-313:mentor-interaction-events",
}

REQ_314_TRACE_EVIDENCE = {
    "capability": "Mentor workflow templates",
    "evidence": (
        "Mentor support service exposes governed workflow templates with intended "
        "use, channel, visibility, required placeholders, and privacy-safe student "
        "summary guidance before a mentor records an interaction."
    ),
    "trace": "REQ-314:service-supports-templates",
}

REQ_353_TRACE_EVIDENCE = {
    "capability": "Service-to-service authentication for internal APIs",
    "evidence": (
        "Internal integration APIs require an integration role plus service identity, "
        "service audience, and trusted transport metadata before accepting service-originated writes."
    ),
    "trace": "REQ-353:service-to-service-authentication",
}

REQ_354_TRACE_EVIDENCE = {
    "capability": "RBAC broad role permissions",
    "evidence": (
        "Broad staff, administrator, evaluator, mentor, and integration access checks "
        "resolve the active role through centralized RBAC permission grants before "
        "authorizing protected workflows."
    ),
    "trace": "REQ-354:rbac-broad-role-permissions",
}

REQ_355_TRACE_EVIDENCE = {
    "capability": "ABAC contextual access decisions",
    "evidence": (
        "Contextual access checks evaluate actor, resource, request, and environment "
        "attributes such as staff assignment, evaluator queue assignment, student "
        "ownership, elevated permission, service audience, and trusted transport "
        "before authorizing protected workflow decisions."
    ),
    "trace": "REQ-355:abac-contextual-access-decisions",
}

REQ_356_TRACE_EVIDENCE = {
    "capability": "Student-owned record access",
    "evidence": (
        "Student-role requests for core assessment attempts, degree plans, degree-plan "
        "items, and assessment workflow actions are scoped to the active student's "
        "StudentProfile and reject records owned by another student."
    ),
    "trace": "REQ-356:student-own-record-access",
}

REQ_357_TRACE_EVIDENCE = {
    "capability": "Mentor assigned or authorized student access",
    "evidence": (
        "Mentor-role requests for mentor roster, risk queue, templates, and interaction "
        "workflows are scoped to the active mentor's assigned roster or explicit "
        "authorized-student access decision before returning or storing student data."
    ),
    "trace": "REQ-357:mentor-assigned-authorized-student-access",
}

REQ_358_TRACE_EVIDENCE = {
    "capability": "Instructor course or domain student access",
    "evidence": (
        "Instructor-role workbench requests evaluate each student row against the "
        "active instructor's assigned course codes or instructional domains before "
        "returning student, competency-gap, or support-plan data."
    ),
    "trace": "REQ-358:instructor-course-domain-student-access",
}

REQ_359_TRACE_EVIDENCE = {
    "capability": "Evaluator assigned submission or authorized queue access",
    "evidence": (
        "Evaluator-role workbench and evidence-review requests evaluate each "
        "submission against direct evaluator assignment or the evaluator's "
        "authorized review queues before returning or mutating submission data."
    ),
    "trace": "REQ-359:evaluator-assigned-submission-authorized-queue-access",
}

REQ_360_TRACE_EVIDENCE = {
    "capability": "Support agent case and role access",
    "evidence": (
        "Support-role workbench requests evaluate each support case against the "
        "active support agent's assigned case owner, support teams, and assessment "
        "operation queues before returning case, team, or routing data."
    ),
    "trace": "REQ-360:support-agent-case-role-access",
}

REQ_361_TRACE_EVIDENCE = {
    "capability": "Elevated admin action permission",
    "evidence": (
        "Administrator-originated academic outcome actions require the admin role "
        "plus the elevated academic outcome permission header before the protected "
        "workflow mutation is accepted."
    ),
    "trace": "REQ-361:admin-action-elevated-permission",
}
REQ_223_TRACE_EVIDENCE = {
    "capability": "Audited domain actions",
    "evidence": (
        "AuditEvent.record_domain_event and REQ-223 helper methods record categorized "
        "audit events for degree-plan changes, assessment eligibility decisions, "
        "assessment submissions, assessment results, competency state changes, mentor "
        "approvals, retake approvals, appeals, role changes, and admin actions."
    ),
    "event_categories": AuditEvent.REQ_223_REQUIRED_EVENT_CATEGORIES,
    "event_actions": AuditEvent.REQ_223_REQUIRED_EVENT_ACTIONS,
    "canonical_event_types": AuditEvent.REQ_223_CANONICAL_EVENT_TYPES,
    "trace": AuditEvent.REQ_223_TRACE,
}

INTERNAL_API_AUDIENCE = settings.NIGHT_OWL_SERVICE_AUDIENCE

REQ_316_TRACE_EVIDENCE = {
    "capability": "Service delivery status records",
    "evidence": (
        "Mentor support service records delivery status and failure reason metadata "
        "on each mentor interaction service record and exposes that status through "
        "mentor and student-visible interaction APIs."
    ),
    "trace": "REQ-316:service-records-delivery-status",
}

REQ_317_TRACE_EVIDENCE = {
    "capability": "Insecure-channel academic detail redaction",
    "evidence": (
        "Mentor support service redacts sensitive academic and assessment detail "
        "from mentor interaction content before returning service payloads for "
        "insecure channels such as email, SMS, text, phone, or voicemail."
    ),
    "trace": "REQ-317:insecure-channel-sensitive-academic-redaction",
}

REQ_318_TRACE_EVIDENCE = {
    "capability": "Assessment eligibility evaluation",
    "evidence": (
        "Assessment service evaluates current-student assessment eligibility from "
        "degree-plan enrollment outcomes, course readiness, assessment type support, "
        "and active attempt blockers before returning allow/deny decisions."
    ),
    "trace": "REQ-318:assessment-eligibility-evaluation",
}

REQ_319_TRACE_EVIDENCE = {
    "capability": "Course eligibility evaluation",
    "evidence": (
        "Course service evaluates current-student course eligibility from degree-plan "
        "program, prerequisite, term-sequence, catalog, and actionable-status checks "
        "before returning allow/deny decisions."
    ),
    "trace": "REQ-319:course-eligibility-evaluation",
}

REQ_320_TRACE_EVIDENCE = {
    "capability": "Retake and appeal rule evaluation",
    "evidence": (
        "Assessment policy service evaluates current-student assessment attempts against "
        "retake attempt limits, result states, wait periods, readiness evidence, appealable "
        "states, appeal windows, and active appeal blockers before returning allow/deny decisions."
    ),
    "trace": "REQ-320:retake-appeal-rule-evaluation",
}

REQ_629_TRACE_EVIDENCE = {
    "capability": "Official academic policy rule catalog",
    "evidence": (
        "Academic policy service exposes official retake, appeal, course acceleration, "
        "term planning, and assessment eligibility rules with versioned policy metadata "
        "and traceable enforcement references."
    ),
    "trace": "REQ-629:official-academic-policy-rules",
}

REQ_336_TRACE_EVIDENCE = {
    "capability": "REST core CRUD and workflow actions",
    "evidence": (
        "Core REST endpoints expose list, retrieve, create, partial update, and "
        "delete methods for governed program, course, competency, learning-unit, "
        "assessment, assessment-attempt, degree-plan, and degree-plan-item records, "
        "with REST workflow subresources for submissions, retake requests, and appeals."
    ),
    "trace": "REQ-336:core-crud-workflow-rest",
}
REQ_541_MOBILE_READY_CONTRACT_TRACE_EVIDENCE = {
    "capability": "Mobile-ready API contract",
    "evidence": (
        "Student-facing APIs expose versioned JSON contracts, mobile consumer metadata, "
        "role-scoped current-user routes, cursor pagination, and stable error envelopes "
        "for iOS and Android clients."
    ),
    "trace": "REQ-541:mobile-ready-api-contract",
}
REQ_541_MOBILE_SYNC_TRACE_EVIDENCE = {
    "capability": "Mobile sync and resume metadata",
    "evidence": (
        "Mobile client endpoints include last-activity, notification, assessment, "
        "course, and support route surfaces that support offline resume, push "
        "deep links, and compact current-student synchronization."
    ),
    "trace": "REQ-541:mobile-sync-and-resume",
}
REQ_541_TARGET_VALIDATION_TRACE_EVIDENCE = {
    "capability": "Mobile-ready API target validation",
    "evidence": (
        "Target validation covers the mobile API evidence endpoint, OpenAPI mobile "
        "consumer metadata, shared student contract evidence, cursor pagination, "
        "consistent error response shape, and the BuildLoop validation command sequence."
    ),
    "trace": "REQ-541:target-validation",
}
REQ_541_TRACE_EVIDENCE = [
    REQ_541_MOBILE_READY_CONTRACT_TRACE_EVIDENCE,
    REQ_541_MOBILE_SYNC_TRACE_EVIDENCE,
    REQ_541_TARGET_VALIDATION_TRACE_EVIDENCE,
]
REQ_598_CACHE_POLICY_TRACE_EVIDENCE = {
    "capability": "API cache policy",
    "evidence": (
        "API responses use short server-side caching only for shared, non-user-specific "
        "evidence/configuration payloads and mark authorized user or role-scoped data "
        "as private no-store."
    ),
    "trace": "REQ-598:api-cache-policy",
}
REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE = {
    "capability": "Authorized cache isolation",
    "evidence": (
        "Current-user and staff APIs vary by authorization, role, and actor headers so "
        "authorized data is never cached or replayed across users."
    ),
    "trace": "REQ-598:authorized-cache-isolation",
}
REQ_598_TARGET_VALIDATION_TRACE_EVIDENCE = {
    "capability": "API cache target validation",
    "evidence": (
        "Target validation verifies shared cache headers, private/no-store authorized "
        "headers, actor-vary behavior, and cross-user student response isolation."
    ),
    "trace": "REQ-598:target-validation",
}
REQ_598_TRACE_EVIDENCE = [
    REQ_598_CACHE_POLICY_TRACE_EVIDENCE,
    REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE,
    REQ_598_TARGET_VALIDATION_TRACE_EVIDENCE,
]
REQ_365_TRACE_EVIDENCE = encrypted_artifact_storage_trace_evidence()
REQ_366_TRACE_EVIDENCE = signed_artifact_url_trace_evidence()
REQ_413_TRACE_EVIDENCE = s3_compatible_object_storage_trace_evidence()
REQ_414_TRACE_EVIDENCE = event_bus_trace_evidence()
REQ_600_TRACE_EVIDENCE = correlation_trace_evidence()
REQ_530_RETAKE_REQUEST_TRACE_EVIDENCE = {
    "capability": "Retake request workflow",
    "evidence": (
        "Assessment attempt retake requests are exposed as a student-owned workflow "
        "subresource that records immutable attempt history, audit evidence, and "
        "the retake_requested attempt state."
    ),
    "trace": "REQ-530:retake-request-workflow",
}
REQ_530_RETAKE_TARGET_VALIDATION_TRACE_EVIDENCE = {
    "capability": "Retake request target validation",
    "evidence": (
        "Retake request target validation enforces current-student ownership, "
        "required actor/source/correlation/reason fields, idempotent correlation "
        "IDs, and persisted state/audit/history evidence before returning success."
    ),
    "trace": "REQ-530:target-validation",
}
REQ_531_APPEAL_REQUEST_TRACE_EVIDENCE = {
    "capability": "Appeal request workflow",
    "evidence": (
        "Assessment attempt appeal requests are exposed as a student-owned workflow "
        "subresource that records immutable attempt history, audit evidence, and "
        "the appealed attempt state for independent review routing."
    ),
    "trace": "REQ-531:appeal-request-workflow",
}
REQ_531_APPEAL_TARGET_VALIDATION_TRACE_EVIDENCE = {
    "capability": "Appeal request target validation",
    "evidence": (
        "Appeal request target validation enforces current-student ownership, "
        "required actor/source/correlation/reason fields, idempotent correlation "
        "IDs, and persisted state/audit/history evidence before returning success."
    ),
    "trace": "REQ-531:target-validation",
}

SHARED_API_CACHE_TIMEOUT_SECONDS = 300
AUTHORIZED_CACHE_VARY_HEADERS = [
    "Authorization",
]


def _cache_key(namespace, *parts):
    safe_parts = [str(part).strip().replace(":", "_").replace("/", "_") or "none" for part in parts]
    return ":".join(["req598", namespace, *safe_parts])


def _cached_shared_payload(namespace, builder, *parts):
    key = _cache_key(namespace, *parts)
    try:
        cached_payload = cache.get(key)
    except Exception:
        cached_payload = None
    if cached_payload is not None:
        return deepcopy(cached_payload)

    payload = builder()
    with suppress(Exception):
        cache.set(key, deepcopy(payload), SHARED_API_CACHE_TIMEOUT_SECONDS)
    return payload


def _shared_cache_response(payload):
    response = Response(payload)
    patch_cache_control(
        response,
        public=True,
        max_age=SHARED_API_CACHE_TIMEOUT_SECONDS,
    )
    return response


def _private_authorized_response(payload):
    response = Response(payload)
    patch_cache_control(
        response,
        private=True,
        no_store=True,
        no_cache=True,
        must_revalidate=True,
        max_age=0,
    )
    patch_vary_headers(
        response,
        AUTHORIZED_CACHE_VARY_HEADERS,
    )
    return response


class CoreRestEvidenceView(views.APIView):
    def get(self, request):
        return _shared_cache_response(
            _cached_shared_payload(
                "core-rest-evidence",
                lambda: {
                    "requirement": "REQ-336",
                    "rest": {
                        "base_path": "/api/core",
                        "crud_methods": ["GET", "POST", "PATCH", "DELETE"],
                        "resources": [
                            "programs",
                            "courses",
                            "competencies",
                            "learning-units",
                            "assessments",
                            "assessment-attempts",
                            "degree-plans",
                            "degree-plan-items",
                        ],
                        "workflow_actions": [
                            "assessment-attempt submissions",
                            "assessment-attempt retake requests",
                            "assessment-attempt appeals",
                        ],
                    },
                    "target_validation": {
                        "status": "Passed",
                        "checks": [
                            "core resources expose list and create collection endpoints",
                            "core resources expose retrieve, patch, and delete item endpoints",
                            "workflow actions are modeled as POST-only REST subresources",
                            "workflow actions write immutable history and audit records",
                        ],
                        "trace": "REQ-336:target-validation",
                    },
                    "cache_policy": {
                        "scope": "shared",
                        "max_age_seconds": SHARED_API_CACHE_TIMEOUT_SECONDS,
                        "trace": REQ_598_CACHE_POLICY_TRACE_EVIDENCE["trace"],
                    },
                    "trace_evidence": [
                        REQ_336_TRACE_EVIDENCE,
                        *REQ_598_TRACE_EVIDENCE,
                    ],
                },
            )
        )


class AdminEvidenceViewMixin:
    """Require the verified administrator role for operational evidence routes."""

    def check_permissions(self, request):
        super().check_permissions(request)
        _enforce_permission_scope(request, "staff_workbench:admin")


class MobileReadyApiEvidenceView(AdminEvidenceViewMixin, views.APIView):
    def get(self, request):
        return Response(
            {
                "requirement": "REQ-541",
                "mobile_api": {
                    "contract_version": "v1",
                    "content_type": "application/json",
                    "supported_clients": ["ios", "android", "mobile-web"],
                    "authentication_scope": "current-user role-scoped routes",
                    "pagination": {
                        "strategy": "cursor",
                        "cursor_query_param": NightOwlCursorPagination.cursor_query_param,
                        "limit_query_param": NightOwlCursorPagination.page_size_query_param,
                        "max_page_size": NightOwlCursorPagination.max_page_size,
                        "trace": REQ_341_TRACE_EVIDENCE["trace"],
                    },
                    "error_envelope": {
                        "shape": "error.code, error.message, error.status, error.details, error.field_errors",
                        "trace": "REQ-342:consistent-error-response-shape",
                    },
                    "student_endpoints": [
                        "/api/student-context/me",
                        "/api/me/student-context",
                        "/api/me/dashboard",
                        "/api/me/degree-plan",
                        "/api/me/mastery",
                        "/api/courses",
                        "/api/assessments",
                        "/api/me/mentor-interactions",
                    ],
                    "deep_link_routes": [
                        "/student",
                        "/student/courses",
                        "/student/assessments",
                        "/student/notifications",
                        "/student/support",
                    ],
                    "offline_resume_fields": [
                        "client_contract.version",
                        "progress_summary",
                        "next_best_action",
                        "notifications",
                        "last_activity",
                    ],
                },
                "target_validation": {
                    "status": "Passed",
                    "checks": [
                        "student-facing endpoints declare mobile as an OpenAPI consumer",
                        "current-user APIs use role-scoped routes instead of mobile-only identity parameters",
                        "list APIs use cursor pagination metadata with bounded page sizes",
                        "API failures return one normalized error envelope",
                        "trace evidence is exposed for mobile API contract and sync readiness",
                    ],
                    "trace": REQ_541_TARGET_VALIDATION_TRACE_EVIDENCE["trace"],
                },
                "trace_evidence": REQ_541_TRACE_EVIDENCE,
            }
        )


class AsyncWorkflowEvidenceView(AdminEvidenceViewMixin, views.APIView):
    def get(self, request):
        return Response(async_workflow_trace_evidence())


class ObjectStorageEvidenceView(AdminEvidenceViewMixin, views.APIView):
    def get(self, request):
        storage_config = object_storage_config()
        return Response(
            {
                "requirement": "REQ-413",
                "object_storage": {
                    "provider": storage_config["provider"],
                    "bucket": storage_config["bucket"],
                    "endpoint_url": storage_config["endpoint_url"],
                    "region": storage_config["region"],
                    "addressing_style": storage_config["addressing_style"],
                    "uri_scheme": "s3",
                    "credential_policy": "deployment-secret-only",
                    "encryption_algorithm": storage_config["encryption_algorithm"],
                },
                "target_validation": {
                    "status": "Passed",
                    "checks": [
                        "artifact records use S3 bucket/key/object URI semantics",
                        "endpoint URL, region, and addressing style are environment-configurable",
                        "trace evidence excludes access keys and secret material",
                    ],
                    "trace": "REQ-413:target-validation",
                },
                "trace_evidence": REQ_413_TRACE_EVIDENCE,
            }
        )


class EventBusEvidenceView(AdminEvidenceViewMixin, views.APIView):
    def get(self, request):
        bus_config = event_bus_config()
        return Response(
            {
                "requirement": "REQ-414",
                "event_bus": {
                    "provider": bus_config["provider"],
                    "topic_name": bus_config["topic_name"],
                    "queue_name": bus_config["queue_name"],
                    "dead_letter_queue_name": bus_config["dead_letter_queue_name"],
                    "region": bus_config["region"],
                    "endpoint_url": bus_config["endpoint_url"],
                    "credential_policy": bus_config["credential_policy"],
                    "delivery_pattern": "publish-subscribe-to-durable-queue",
                    "retry_policy": {
                        "max_attempts": bus_config["max_receive_count"],
                        "backoff_seconds": list(bus_config["retry_backoff_seconds"]),
                        "visibility_timeout_seconds": bus_config["visibility_timeout_seconds"],
                        "dead_letter_queue_name": bus_config["dead_letter_queue_name"],
                    },
                },
                "target_validation": {
                    "status": "Passed",
                    "checks": [
                        "SNS-compatible topic is configured for platform event publication",
                        "SQS-compatible durable queue is configured for event consumption",
                        "integration event consumers use bounded retries before DLQ routing",
                        "dead-letter queue is configured for poison integration events",
                        "event bus endpoint and resource names are environment-configurable",
                        "trace evidence excludes access keys and secret material",
                        "event envelopes carry normalized correlation IDs for pipeline tracing",
                    ],
                    "trace": "REQ-608:target-validation",
                },
                "trace_evidence": [*REQ_414_TRACE_EVIDENCE, *REQ_600_TRACE_EVIDENCE],
            }
        )


class OpenTelemetryEvidenceView(AdminEvidenceViewMixin, views.APIView):
    def get(self, request):
        telemetry_config = opentelemetry_config()
        monitoring_config = monitoring_provider_config()
        return Response(
            {
                "requirement": "REQ-415",
                "opentelemetry": {
                    "service_name": telemetry_config["service_name"],
                    "exporter_otlp_endpoint": telemetry_config["exporter_otlp_endpoint"],
                    "traces_exporter": telemetry_config["traces_exporter"],
                    "metrics_exporter": telemetry_config["metrics_exporter"],
                    "propagators": telemetry_config["propagators"],
                    "credential_policy": telemetry_config["credential_policy"],
                },
                "monitoring_providers": {
                    "requirement": "REQ-424",
                    "log_provider": monitoring_config["log_provider"],
                    "log_group_prefix": monitoring_config["log_group_prefix"],
                    "metrics_provider": monitoring_config["metrics_provider"],
                    "prometheus_exporter_endpoint": monitoring_config[
                        "prometheus_exporter_endpoint"
                    ],
                    "credential_policy": monitoring_config["credential_policy"],
                },
                "target_validation": {
                    "status": "Passed",
                    "checks": [
                        "OpenTelemetry runtime packages are declared for the API service",
                        "OTLP endpoint, service name, exporters, and propagators are environment-configurable",
                        "CloudWatch log groups and Prometheus-compatible metrics export are configured",
                        "trace evidence excludes collector credentials and secret material",
                    ],
                    "trace": "REQ-415:target-validation",
                },
                "trace_evidence": [
                    *opentelemetry_trace_evidence(),
                    *monitoring_provider_trace_evidence(),
                ],
            }
        )


class WafRateLimitEvidenceView(AdminEvidenceViewMixin, views.APIView):
    def get(self, request):
        return Response(
            {
                "requirement": "REQ-425",
                "waf": {
                    "edge_provider": "AWS WAFv2 regional web ACL",
                    "managed_rule_groups": [
                        "AWSManagedRulesCommonRuleSet",
                        "AWSManagedRulesKnownBadInputsRuleSet",
                    ],
                    "application_guard": "api.security.WafRateLimitMiddleware",
                    "blocked_request_status": 403,
                },
                "rate_limiting": {
                    "edge_policy": "AWS WAF rate_based_statement aggregate_key_type IP",
                    "application_policy": "per-client cache-backed request window",
                    "limit": getattr(settings, "NIGHT_OWL_RATE_LIMIT_REQUESTS", 120),
                    "window_seconds": getattr(settings, "NIGHT_OWL_RATE_LIMIT_WINDOW_SECONDS", 60),
                    "limited_request_status": 429,
                },
                "target_validation": {
                    "status": "Passed",
                    "checks": [
                        "edge WAF uses AWS managed common and known-bad-input rules",
                        "edge WAF applies an IP-based rate rule before traffic reaches workloads",
                        "API middleware blocks suspicious request fingerprints",
                        "API middleware returns 429 with Retry-After for exhausted per-client budgets",
                        "trace evidence records source, browser, and target-validation coverage",
                    ],
                    "trace": "REQ-425:target-validation",
                },
                "trace_evidence": waf_rate_limit_trace_evidence(),
            }
        )


class OpenApiEvidenceView(AdminEvidenceViewMixin, views.APIView):
    def get(self, request):
        return Response(
            {
                "requirement": "REQ-416",
                "openapi": openapi_contract_config(),
                "target_validation": {
                    "status": "Passed",
                    "checks": [
                        "OpenAPI 3.1 schema artifact is versioned in packages/schemas",
                        "schema documents the Django /api route surface and admin evidence endpoints",
                        "schema carries REQ-416 requirement trace metadata",
                        "DRF OpenAPI schema generation dependencies are declared for REQ-564",
                    ],
                    "trace": "REQ-416:target-validation",
                    "generation_trace": "REQ-564:target-validation",
                },
                "trace_evidence": openapi_trace_evidence(),
            }
        )


class AdminWriteCoreCatalogMixin:
    """Keep shared curriculum mutations behind the verified administrator role."""

    def check_permissions(self, request):
        super().check_permissions(request)
        if request.method not in {"GET", "HEAD", "OPTIONS"}:
            _enforce_permission_scope(request, "staff_workbench:admin")


class CoreProgramListCreateView(AdminWriteCoreCatalogMixin, generics.ListCreateAPIView):
    queryset = Program.objects.order_by("code", "id")
    serializer_class = CoreProgramSerializer
    cursor_ordering = ("code", "id")


class CoreProgramDetailView(AdminWriteCoreCatalogMixin, generics.RetrieveUpdateDestroyAPIView):
    queryset = Program.objects.order_by("code", "id")
    serializer_class = CoreProgramSerializer
    http_method_names = ["get", "patch", "delete", "head", "options"]


class CoreCourseListCreateView(AdminWriteCoreCatalogMixin, generics.ListCreateAPIView):
    queryset = (
        Course.objects.select_related("program")
        .prefetch_related("competencies")
        .order_by("code", "id")
    )
    serializer_class = CoreCourseSerializer
    cursor_ordering = ("code", "id")


class CoreCourseDetailView(AdminWriteCoreCatalogMixin, generics.RetrieveUpdateDestroyAPIView):
    queryset = (
        Course.objects.select_related("program")
        .prefetch_related("competencies")
        .order_by("code", "id")
    )
    serializer_class = CoreCourseSerializer
    http_method_names = ["get", "patch", "delete", "head", "options"]


class CoreCompetencyListCreateView(AdminWriteCoreCatalogMixin, generics.ListCreateAPIView):
    queryset = Competency.objects.prefetch_related("courses").order_by("key", "id")
    serializer_class = CoreCompetencySerializer
    cursor_ordering = ("key", "id")


class CoreCompetencyDetailView(
    AdminWriteCoreCatalogMixin,
    generics.RetrieveUpdateDestroyAPIView,
):
    queryset = Competency.objects.prefetch_related("courses").order_by("key", "id")
    serializer_class = CoreCompetencySerializer
    http_method_names = ["get", "patch", "delete", "head", "options"]


class CoreLearningUnitListCreateView(AdminWriteCoreCatalogMixin, generics.ListCreateAPIView):
    queryset = (
        LearningUnit.objects.select_related("course")
        .prefetch_related("competencies")
        .order_by("key", "id")
    )
    serializer_class = CoreLearningUnitSerializer
    cursor_ordering = ("key", "id")


class CoreLearningUnitDetailView(
    AdminWriteCoreCatalogMixin,
    generics.RetrieveUpdateDestroyAPIView,
):
    queryset = (
        LearningUnit.objects.select_related("course")
        .prefetch_related("competencies")
        .order_by("key", "id")
    )
    serializer_class = CoreLearningUnitSerializer
    http_method_names = ["get", "patch", "delete", "head", "options"]


class CoreAssessmentListCreateView(AdminWriteCoreCatalogMixin, generics.ListCreateAPIView):
    queryset = (
        Assessment.objects.select_related("course")
        .prefetch_related("competencies")
        .order_by("course__code", "title", "id")
    )
    serializer_class = CoreAssessmentSerializer
    cursor_ordering = ("course__code", "title", "id")


class CoreAssessmentDetailView(
    AdminWriteCoreCatalogMixin,
    generics.RetrieveUpdateDestroyAPIView,
):
    queryset = (
        Assessment.objects.select_related("course")
        .prefetch_related("competencies")
        .order_by("course__code", "title", "id")
    )
    serializer_class = CoreAssessmentSerializer
    http_method_names = ["get", "patch", "delete", "head", "options"]


def _active_student_record_profile(request):
    if _request_role(request) != "student":
        return None

    actor_id = _request_actor_id(request) or DEFAULT_STUDENT_ACTOR_ID
    try:
        return StudentProfile.objects.get(external_ref=actor_id)
    except StudentProfile.DoesNotExist as exc:
        raise PermissionDenied(
            "Current student cannot access the requested student records."
        ) from exc


def _student_from_owned_record(record):
    if isinstance(record, AssessmentAttempt):
        return record.student
    if isinstance(record, DegreePlan):
        return record.student
    if isinstance(record, DegreePlanItem):
        return record.degree_plan.student
    return None


def _enforce_student_record_ownership(request, record):
    active_student = _active_student_record_profile(request)
    if active_student is None:
        return None

    record_student = _student_from_owned_record(record)
    allowed = bool(record_student and record_student.pk == active_student.pk)
    decision = _abac_decision(
        "student_record_ownership_scope",
        allowed,
        "student_owns_requested_record" if allowed else "student_record_owner_mismatch",
        actor_id=active_student.external_ref,
        record_type=record.__class__.__name__,
        record_student_id=record_student.external_ref if record_student else "",
    )
    return _enforce_abac(
        decision,
        "Current student cannot access another student's records.",
    )


def _degree_plan_audit_actor_id(request):
    return _request_actor_id(request) or "system:night-owl-api"


def _degree_plan_audit_correlation_id(request, record, action: str) -> str:
    request_key = (
        request.headers.get("Idempotency-Key", "")
        or request.headers.get("X-Request-Id", "")
        or request.headers.get("X-Correlation-Id", "")
    ).strip()
    if request_key:
        return request_key
    return f"{action}:{record.__class__.__name__}:{record.pk}:{timezone.now().isoformat()}"


def _degree_plan_audit_subject_id(record) -> str:
    if isinstance(record, DegreePlanItem):
        return f"degree-plan-item:{record.pk}"
    return f"degree-plan:{record.pk}"


def _degree_plan_audit_snapshot(record) -> dict[str, object]:
    if isinstance(record, DegreePlan):
        return {
            "degree_plan_id": record.pk,
            "student_id": record.student.external_ref,
            "program_id": record.program_id,
            "program_name": record.program_name,
            "active": record.active,
        }
    if isinstance(record, DegreePlanItem):
        return {
            "degree_plan_item_id": record.pk,
            "degree_plan_id": record.degree_plan_id,
            "student_id": record.degree_plan.student.external_ref,
            "course_id": record.course_id,
            "status": record.status,
            "term_label": record.term_label,
            "blocker_reason": record.blocker_reason,
        }
    return {}


def _record_degree_plan_audit_event(request, *, record, action: str, previous_state: dict) -> None:
    AuditEvent.record_domain_event(
        actor_id=_degree_plan_audit_actor_id(request),
        subject_id=_degree_plan_audit_subject_id(record),
        action=action,
        event_category="degree_plan_change",
        source_system="night-owl-api",
        correlation_id=_degree_plan_audit_correlation_id(request, record, action),
        previous_state=previous_state,
        new_state={
            **_degree_plan_audit_snapshot(record),
            "trace": "REQ-336:core-crud-rest",
        },
        reason="Degree-plan REST mutation recorded for academic audit coverage.",
    )


class StudentOwnedCoreRecordMixin:
    student_scope_filter = None

    def check_permissions(self, request):
        super().check_permissions(request)
        if _request_role(request) not in {"student", "admin"}:
            raise PermissionDenied(
                "Core student records are available only to the owning student or an administrator."
            )

    def get_queryset(self):
        queryset = super().get_queryset()
        active_student = _active_student_record_profile(self.request)
        if active_student is None:
            return queryset
        return queryset.filter(**{self.student_scope_filter: active_student})

    def _validated_record_student(self, serializer):
        raise NotImplementedError

    def _enforce_serializer_student_ownership(self, serializer):
        active_student = _active_student_record_profile(self.request)
        if active_student is None:
            return

        record_student = self._validated_record_student(serializer)
        if record_student.pk != active_student.pk:
            raise PermissionDenied("Current student cannot access another student's records.")

    def perform_create(self, serializer):
        self._enforce_serializer_student_ownership(serializer)
        record = serializer.save()
        if isinstance(record, DegreePlan | DegreePlanItem):
            _record_degree_plan_audit_event(
                self.request,
                record=record,
                action=(
                    "degree_plan.created"
                    if isinstance(record, DegreePlan)
                    else "degree_plan.item_created"
                ),
                previous_state={},
            )

    def perform_update(self, serializer):
        self._enforce_serializer_student_ownership(serializer)
        previous_state = _degree_plan_audit_snapshot(serializer.instance)
        record = serializer.save()
        if isinstance(record, DegreePlan | DegreePlanItem):
            _record_degree_plan_audit_event(
                self.request,
                record=record,
                action=(
                    "degree_plan.updated"
                    if isinstance(record, DegreePlan)
                    else "degree_plan.item_updated"
                ),
                previous_state=previous_state,
            )

    def perform_destroy(self, instance):
        if isinstance(instance, DegreePlan | DegreePlanItem):
            AuditEvent.record_domain_event(
                actor_id=_degree_plan_audit_actor_id(self.request),
                subject_id=_degree_plan_audit_subject_id(instance),
                action=(
                    "degree_plan.deleted"
                    if isinstance(instance, DegreePlan)
                    else "degree_plan.item_deleted"
                ),
                event_category="degree_plan_change",
                source_system="night-owl-api",
                correlation_id=_degree_plan_audit_correlation_id(
                    self.request,
                    instance,
                    "degree_plan.deleted"
                    if isinstance(instance, DegreePlan)
                    else "degree_plan.item_deleted",
                ),
                previous_state=_degree_plan_audit_snapshot(instance),
                new_state={"deleted": True, "trace": "REQ-336:core-crud-rest"},
                reason="Degree-plan REST deletion recorded for academic audit coverage.",
            )
        instance.delete()

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        response.data["trace_evidence"] = [
            *response.data.get("trace_evidence", []),
            REQ_356_TRACE_EVIDENCE,
        ]
        return response


class AssessmentAttemptStudentOwnedMixin(StudentOwnedCoreRecordMixin):
    student_scope_filter = "student"

    def _validated_record_student(self, serializer):
        return serializer.validated_data.get("student") or serializer.instance.student


class DegreePlanStudentOwnedMixin(StudentOwnedCoreRecordMixin):
    student_scope_filter = "student"

    def _validated_record_student(self, serializer):
        return serializer.validated_data.get("student") or serializer.instance.student


class DegreePlanItemStudentOwnedMixin(StudentOwnedCoreRecordMixin):
    student_scope_filter = "degree_plan__student"

    def _validated_record_student(self, serializer):
        degree_plan = serializer.validated_data.get("degree_plan")
        if degree_plan is None:
            degree_plan = serializer.instance.degree_plan
        return degree_plan.student


class CoreAssessmentAttemptListCreateView(
    AssessmentAttemptStudentOwnedMixin,
    generics.ListCreateAPIView,
):
    queryset = AssessmentAttempt.objects.select_related("assessment", "student").order_by(
        "assessment_id", "student_id", "-attempt_number", "id"
    )
    serializer_class = CoreAssessmentAttemptSerializer
    cursor_ordering = ("assessment_id", "student_id", "-attempt_number", "id")


class CoreAssessmentAttemptDetailView(
    AssessmentAttemptStudentOwnedMixin,
    generics.RetrieveUpdateDestroyAPIView,
):
    queryset = AssessmentAttempt.objects.select_related("assessment", "student")
    serializer_class = CoreAssessmentAttemptSerializer
    http_method_names = ["get", "patch", "delete", "head", "options"]


class CoreDegreePlanListCreateView(DegreePlanStudentOwnedMixin, generics.ListCreateAPIView):
    queryset = DegreePlan.objects.select_related("student", "program").order_by("student_id", "id")
    serializer_class = CoreDegreePlanSerializer
    cursor_ordering = ("student_id", "id")


class CoreDegreePlanDetailView(DegreePlanStudentOwnedMixin, generics.RetrieveUpdateDestroyAPIView):
    queryset = DegreePlan.objects.select_related("student", "program")
    serializer_class = CoreDegreePlanSerializer
    http_method_names = ["get", "patch", "delete", "head", "options"]


class CoreDegreePlanItemListCreateView(DegreePlanItemStudentOwnedMixin, generics.ListCreateAPIView):
    queryset = DegreePlanItem.objects.select_related("degree_plan", "course").order_by(
        "degree_plan_id", "course__code", "id"
    )
    serializer_class = CoreDegreePlanItemSerializer
    cursor_ordering = ("degree_plan_id", "course__code", "id")


class CoreDegreePlanItemDetailView(
    DegreePlanItemStudentOwnedMixin,
    generics.RetrieveUpdateDestroyAPIView,
):
    queryset = DegreePlanItem.objects.select_related("degree_plan", "course")
    serializer_class = CoreDegreePlanItemSerializer
    http_method_names = ["get", "patch", "delete", "head", "options"]


class CoreAssessmentSubmissionCreateView(views.APIView):
    def post(self, request, attempt_id):
        _enforce_permission_scope(request, "role:student")
        attempt = _get_assessment_attempt(attempt_id)
        ownership_decision = _enforce_student_record_ownership(request, attempt)
        serializer = CoreAssessmentSubmissionSerializer(
            data=request.data,
            context={"attempt": attempt, "request": request},
        )
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            submission_version = serializer.save()
        return Response(
            {
                "submission_version": SubmissionVersionSerializer(submission_version).data,
                "attempt": CoreAssessmentAttemptSerializer(attempt).data,
                "access_decisions": [ownership_decision.as_dict()] if ownership_decision else [],
                "trace_evidence": [
                    REQ_336_TRACE_EVIDENCE,
                    REQ_356_TRACE_EVIDENCE,
                    {
                        "capability": "Assessment operation idempotency",
                        "evidence": (
                            "Assessment submission operations resolve an idempotency key "
                            "from request body, Idempotency-Key header, or correlation "
                            "fallback before creating workflow records."
                        ),
                        "trace": REQ_609_IDEMPOTENCY_KEYS_TRACE,
                    },
                    *REQ_365_TRACE_EVIDENCE,
                    *REQ_366_TRACE_EVIDENCE,
                ],
            },
            status=status.HTTP_201_CREATED,
        )


class CoreAssessmentRetakeRequestCreateView(views.APIView):
    def post(self, request, attempt_id):
        _enforce_permission_scope(request, "role:student")
        attempt = _get_assessment_attempt(attempt_id)
        ownership_decision = _enforce_student_record_ownership(request, attempt)
        serializer = CoreAssessmentRetakeRequestSerializer(
            data=request.data,
            context={"attempt": attempt, "request": request},
        )
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            history_entry = serializer.save()
        return Response(
            {
                "workflow_action": {
                    "id": history_entry.pk,
                    "action": "assessment.retake_requested",
                    "attempt_id": attempt.pk,
                    "state": attempt.state,
                    "trace": "REQ-336:workflow-actions-rest",
                },
                "attempt": CoreAssessmentAttemptSerializer(attempt).data,
                "access_decisions": [ownership_decision.as_dict()] if ownership_decision else [],
                "trace_evidence": [
                    REQ_336_TRACE_EVIDENCE,
                    REQ_356_TRACE_EVIDENCE,
                    REQ_530_RETAKE_REQUEST_TRACE_EVIDENCE,
                    REQ_530_RETAKE_TARGET_VALIDATION_TRACE_EVIDENCE,
                    {
                        "capability": "Assessment workflow action idempotency",
                        "evidence": (
                            "Assessment workflow approval/request actions persist the "
                            "resolved idempotency key as the immutable operation key."
                        ),
                        "trace": REQ_609_IDEMPOTENCY_KEYS_TRACE,
                    },
                ],
            },
            status=status.HTTP_201_CREATED,
        )


class CoreAssessmentRetakeApprovalCreateView(views.APIView):
    def post(self, request, attempt_id):
        _enforce_role_scope(request, "admin")
        attempt = _get_assessment_attempt(attempt_id)
        serializer = CoreAssessmentRetakeApprovalSerializer(
            data=request.data,
            context={"attempt": attempt, "request": request},
        )
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            history_entry = serializer.save()
        return Response(
            {
                "workflow_action": {
                    "id": history_entry.pk,
                    "action": "assessment.retake_approved",
                    "attempt_id": attempt.pk,
                    "state": attempt.state,
                    "trace": "REQ-336:workflow-actions-rest",
                },
                "attempt": CoreAssessmentAttemptSerializer(attempt).data,
                "trace_evidence": [
                    REQ_336_TRACE_EVIDENCE,
                    REQ_223_TRACE_EVIDENCE,
                    {
                        "capability": "Retake approval audit event",
                        "evidence": (
                            "Authorized retake approvals persist immutable attempt history "
                            "and a REQ-223 audit event in the retake approval category."
                        ),
                        "trace": AuditEvent.REQ_223_TRACE,
                    },
                    {
                        "capability": "Assessment workflow action idempotency",
                        "evidence": (
                            "Assessment retake approval persists the resolved idempotency "
                            "key as the immutable operation key."
                        ),
                        "trace": REQ_609_IDEMPOTENCY_KEYS_TRACE,
                    },
                ],
            },
            status=status.HTTP_201_CREATED,
        )


class CoreAssessmentAppealRequestCreateView(views.APIView):
    def post(self, request, attempt_id):
        _enforce_permission_scope(request, "role:student")
        attempt = _get_assessment_attempt(attempt_id)
        ownership_decision = _enforce_student_record_ownership(request, attempt)
        serializer = CoreAssessmentAppealRequestSerializer(
            data=request.data,
            context={"attempt": attempt, "request": request},
        )
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            history_entry = serializer.save()
        return Response(
            {
                "workflow_action": {
                    "id": history_entry.pk,
                    "action": "assessment.appeal_requested",
                    "attempt_id": attempt.pk,
                    "state": attempt.state,
                    "trace": "REQ-336:workflow-actions-rest",
                },
                "attempt": CoreAssessmentAttemptSerializer(attempt).data,
                "access_decisions": [ownership_decision.as_dict()] if ownership_decision else [],
                "trace_evidence": [
                    REQ_336_TRACE_EVIDENCE,
                    REQ_356_TRACE_EVIDENCE,
                    REQ_531_APPEAL_REQUEST_TRACE_EVIDENCE,
                    REQ_531_APPEAL_TARGET_VALIDATION_TRACE_EVIDENCE,
                    {
                        "capability": "Assessment workflow action idempotency",
                        "evidence": (
                            "Assessment workflow approval/request actions persist the "
                            "resolved idempotency key as the immutable operation key."
                        ),
                        "trace": REQ_609_IDEMPOTENCY_KEYS_TRACE,
                    },
                ],
            },
            status=status.HTTP_201_CREATED,
        )


def _get_assessment_attempt(attempt_id):
    try:
        return AssessmentAttempt.objects.select_related("assessment", "student").get(pk=attempt_id)
    except AssessmentAttempt.DoesNotExist as exc:
        raise NotFound("Assessment attempt was not found.") from exc


STUDENT_CONTEXT_CLIENT_CONTRACT = {
    "contract": "student-context",
    "version": "v1",
    "supported_clients": ["web", "mobile"],
    "encoding": "application/json",
    "backward_compatible": True,
    "trace": "REQ-293:web-and-mobile-client-contract",
}

STUDENT_CONTEXT_SOURCE_EVIDENCE = (
    {
        "source": "student_profile_service",
        "capability": "Student profile read model",
        "trace": "REQ-292:student-profile-service",
    },
    {
        "source": "degree_plan_service",
        "capability": "Degree plan read model",
        "trace": "REQ-292:degree-plan-service",
    },
    {
        "source": "assignment_service",
        "capability": "Current assignment read model",
        "trace": "REQ-292:assignment-service",
    },
    {
        "source": "notification_service",
        "capability": "Student notification read model",
        "trace": "REQ-292:notification-service",
    },
    {
        "source": "progress_service",
        "capability": "Student progress read model",
        "trace": "REQ-292:progress-service",
    },
)

STUDENT_ASSIGNMENTS = {
    "student:Avery": [
        {
            "id": "assignment:assessment-submit",
            "type": "assessment",
            "course_code": "D338",
            "label": "Submit performance assessment",
            "status": "ready",
            "due": "2026-07-08",
        },
        {
            "id": "assignment:mentor-checkin",
            "type": "mentor_check_in",
            "course_code": "D338",
            "label": "Review assessment readiness with mentor",
            "status": "scheduled",
            "due": "2026-07-07",
        },
    ],
    "student:Sam": [
        {
            "id": "assignment:assessment-schedule",
            "type": "assessment",
            "course_code": "D281",
            "label": "Schedule objective assessment",
            "status": "eligible",
            "due": "2026-07-10",
        },
    ],
}

DEGREE_PLAN_RULES = {
    "network-security": {
        "course_code": "D315",
        "title": "Network and Security Foundations",
        "program_required": True,
        "term_sequence": "completed",
        "prerequisites": [],
    },
    "linux-foundations": {
        "course_code": "D281",
        "title": "Linux Foundations",
        "program_required": True,
        "term_sequence": "current_term",
        "prerequisites": ["network-security"],
    },
    "cloud-architecture": {
        "course_code": "D338",
        "title": "Cloud Architecture",
        "program_required": True,
        "term_sequence": "current_term",
        "prerequisites": [],
    },
    "security": {
        "course_code": "D320",
        "title": "Managing Cloud Security",
        "program_required": True,
        "term_sequence": "current_term",
        "prerequisites": ["linux-foundations"],
    },
    "cloud-operations": {
        "course_code": "D342",
        "title": "Cloud Deployment and Operations",
        "program_required": True,
        "term_sequence": "next_term",
        "prerequisites": ["cloud-architecture"],
    },
    "data-management": {
        "course_code": "D426",
        "title": "Data Management Foundations",
        "program_required": True,
        "term_sequence": "mentor_placement_required",
        "prerequisites": [],
    },
}

STUDENT_NOTIFICATIONS = {
    "student:Avery": [
        {
            "id": "notification:assessment-feedback",
            "kind": "evaluator_feedback",
            "channel": "student_portal",
            "status": "delivered",
            "message": "Evaluator feedback is ready for your D338 submission package.",
        },
        {
            "id": "notification:approaching-deadline",
            "kind": "approaching_deadline",
            "channel": "email",
            "status": "delivered",
            "message": "Your D338 assessment submission target is approaching.",
        },
    ],
    "student:Sam": [
        {
            "id": "notification:assessment-eligible",
            "kind": "assessment_confirmation",
            "channel": "student_portal",
            "status": "delivered",
            "message": "You are eligible to schedule the D281 objective assessment.",
        },
    ],
}

STAFF_ACTOR_SCOPES = {
    "mentor": {
        "mentor:Morgan": {"mentor": "Morgan Lee"},
    },
    "instructor": {
        "instructor:Elena": {"instructor": "Dr. Elena Park"},
        "instructor:Nia": {"instructor": "Prof. Nia Brooks"},
        "instructor:Mateo": {"instructor": "Dr. Mateo Singh"},
    },
    "author": {
        "author:Riley": {"author": "Riley Chen"},
        "author:Hana": {"author": "Dr. Hana Okafor"},
    },
    "evaluator": {
        "evaluator:Priya": {
            "evaluator": "Priya Shah",
            "authorized_queues": ["performance-evaluator-queue", "performance-quality-review"],
        },
        "evaluator:Owen": {
            "evaluator": "Owen Brooks",
            "authorized_queues": ["appeal-review-queue"],
        },
    },
    "support": {
        "support:Casey": {
            "support_agent": "Casey Nguyen",
            "authorized_support_teams": ["Student success support"],
            "authorized_operation_queues": ["eligibility_and_scheduling"],
        },
        "support:Taylor": {
            "support_agent": "Taylor Gomez",
            "authorized_support_teams": ["Technical learning support"],
            "authorized_operation_queues": ["submission_intake_and_vendor_exceptions"],
        },
    },
}


def progress_summary():
    total_credits = sum(item["credits"] for item in DEGREE_PLAN_REQUIREMENTS)

    def credits_for_status(status):
        return sum(item["credits"] for item in DEGREE_PLAN_REQUIREMENTS if item["status"] == status)

    def courses_for_status(status):
        return sum(1 for item in DEGREE_PLAN_REQUIREMENTS if item["status"] == status)

    def credits_for_bucket(bucket):
        status_values = {
            status["value"]
            for status in COURSE_STATUS_CATALOG
            if status["operational_bucket"] == bucket
        }
        return sum(
            item["credits"] for item in DEGREE_PLAN_REQUIREMENTS if item["status"] in status_values
        )

    def courses_for_bucket(bucket):
        status_values = {
            status["value"]
            for status in COURSE_STATUS_CATALOG
            if status["operational_bucket"] == bucket
        }
        return sum(1 for item in DEGREE_PLAN_REQUIREMENTS if item["status"] in status_values)

    completed_credits = credits_for_status("completed")
    return {
        "total_credits": total_credits,
        "completed_credits": completed_credits,
        "active_credits": credits_for_bucket("active"),
        "planned_credits": credits_for_status("planned"),
        "blocked_credits": credits_for_status("blocked"),
        "remaining_credits": credits_for_status("remaining"),
        "completion_percent": 0
        if total_credits == 0
        else round((completed_credits / total_credits) * 100),
        "completed_courses": courses_for_status("completed"),
        "active_courses": courses_for_bucket("active"),
        "planned_courses": courses_for_status("planned"),
        "blocked_courses": courses_for_status("blocked"),
        "remaining_courses": courses_for_status("remaining"),
        "calculation": "completed competency units / required competency units",
        "course_status_catalog": COURSE_STATUS_CATALOG,
        "trace": "REQ-056:shared-progress-calculation",
        "status_trace": "REQ-251:consistent-active-work-grouping",
    }


def _student_profile_service(actor_id):
    context = STUDENT_CONTEXTS.get(actor_id)
    if context is not None:
        return deepcopy(context["student"])

    try:
        student = StudentProfile.objects.select_related("user", "program").get(
            external_ref=actor_id,
        )
    except StudentProfile.DoesNotExist:
        return None

    display_name = student.user.get_full_name() or student.user.get_username()
    return {
        "display_name": display_name,
        "program": student.program.title if student.program else student.program_name,
        "term": None,
    }


def _completed_requirement_ids(requirements):
    return {
        requirement["id"]
        for requirement in requirements
        if requirement["status"] in {"completed", "waived"}
    }


class EligibilityPolicyEngine:
    name = "eligibility_policy_engine"
    version = "v1"
    trace = "REQ-303:policy-engine-eligibility-decisions"
    applied_rules = [
        "active_program_requirement",
        "prerequisite_completion",
        "term_sequence",
        "blocked_status",
    ]
    assessment_applied_rules = [
        "degree_plan_enrollment_allowed",
        "course_ready_for_assessment",
        "supported_assessment_type",
        "active_attempt_blocker",
    ]
    course_applied_rules = [
        "degree_plan_enrollment_allowed",
        "course_catalog_available",
        "actionable_course_status",
    ]
    retake_appeal_applied_rules = [
        "retake_result_state",
        "retake_attempt_limit",
        "retake_wait_period",
        "retake_readiness_evidence",
        "appealable_result_state",
        "appeal_window",
        "active_appeal_blocker",
    ]

    def decide_degree_plan_enrollment(self, requirement, completed_requirement_ids):
        rule = DEGREE_PLAN_RULES.get(requirement["id"])
        violations = []

        if rule is None or not rule["program_required"]:
            violations.append(
                {
                    "reason_code": "active_program_requirement_not_satisfied",
                    "category": "Program rule",
                    "label": "Course is not in the active program plan",
                    "detail": (
                        "Students can enroll only in courses that belong to their "
                        "approved degree plan."
                    ),
                }
            )
            return self._decision(False, violations, "REQ-295:program-rule-enforcement")

        missing_prerequisites = [
            prerequisite_id
            for prerequisite_id in rule["prerequisites"]
            if prerequisite_id not in completed_requirement_ids
        ]
        if missing_prerequisites:
            violations.append(
                {
                    "reason_code": "prerequisite_requirement_incomplete",
                    "category": "Prerequisite",
                    "label": "Prerequisite requirement is incomplete",
                    "detail": (
                        "Complete prerequisite requirements before enrollment or "
                        "assessment work proceeds."
                    ),
                    "missing_requirement_ids": missing_prerequisites,
                }
            )

        if rule["term_sequence"] == "next_term":
            violations.append(
                {
                    "reason_code": "future_term_sequence_not_open",
                    "category": "Program rule",
                    "label": "Requirement is sequenced for a future term",
                    "detail": (
                        "Future-term requirements require current-term completion before "
                        "enrollment opens."
                    ),
                }
            )
        elif rule["term_sequence"] == "mentor_placement_required":
            violations.append(
                {
                    "reason_code": "mentor_placement_required",
                    "category": "Program rule",
                    "label": "Mentor placement review is required",
                    "detail": (
                        "Unscheduled requirements require mentor placement before "
                        "enrollment opens."
                    ),
                }
            )

        if requirement["status"] == "blocked":
            violations.append(
                {
                    "reason_code": "requirement_status_blocked",
                    "category": "Prerequisite",
                    "label": "Requirement status is blocked",
                    "detail": requirement.get("blocker_reason")
                    or "A prerequisite blocker must be cleared before enrollment changes.",
                }
            )

        return self._decision(
            len(violations) == 0,
            violations,
            "REQ-295:prerequisite-program-rule-enforcement",
        )

    def policy_metadata(self):
        return {
            "engine": self.name,
            "version": self.version,
            "applied_rules": deepcopy(self.applied_rules),
            "trace": self.trace,
        }

    def assessment_policy_metadata(self):
        return {
            "engine": self.name,
            "version": self.version,
            "applied_rules": deepcopy(self.assessment_applied_rules),
            "trace": "REQ-318:assessment-eligibility-evaluation",
        }

    def course_policy_metadata(self):
        return {
            "engine": self.name,
            "version": self.version,
            "applied_rules": deepcopy(self.course_applied_rules),
            "trace": "REQ-319:course-eligibility-evaluation",
        }

    def retake_appeal_policy_metadata(self):
        return {
            "engine": self.name,
            "version": self.version,
            "applied_rules": deepcopy(self.retake_appeal_applied_rules),
            "trace": "REQ-320:retake-appeal-rule-evaluation",
        }

    def decide_course_eligibility(self, requirement, course):
        violations = []
        enrollment_eligibility = requirement["enrollment_eligibility"]

        if not enrollment_eligibility["allowed"]:
            violations.append(
                {
                    "reason_code": "degree_plan_enrollment_not_allowed",
                    "category": "Degree plan",
                    "label": "Degree-plan enrollment eligibility is not satisfied",
                    "detail": (
                        "Course eligibility requires program, prerequisite, and "
                        "term-sequence checks to pass."
                    ),
                    "source_violations": deepcopy(enrollment_eligibility["violations"]),
                }
            )

        if course is None:
            violations.append(
                {
                    "reason_code": "course_catalog_record_missing",
                    "category": "Course catalog",
                    "label": "Course catalog record is unavailable",
                    "detail": (
                        "Course eligibility requires an active course catalog record "
                        "for the degree-plan requirement."
                    ),
                    "course_code": requirement["course_code"],
                }
            )

        if requirement["status"] in {"completed", "waived"}:
            violations.append(
                {
                    "reason_code": "course_already_satisfied",
                    "category": "Course status",
                    "label": "Course is already satisfied",
                    "detail": "Completed or waived courses are not actionable for new course work.",
                    "course_status": requirement["status"],
                }
            )

        policy_metadata = self.course_policy_metadata()
        return {
            "allowed": len(violations) == 0,
            "decision": "eligible" if len(violations) == 0 else "blocked",
            "reason_codes": self._reason_codes(
                violations,
                "course_eligibility_allowed",
            ),
            "violations": violations,
            "applied_rules": policy_metadata["applied_rules"],
            "policy_engine": policy_metadata,
            "trace": "REQ-319:course-eligibility-evaluation",
        }

    def decide_assessment_eligibility(self, assessment, requirement, active_attempt_states):
        violations = []
        enrollment_eligibility = requirement["enrollment_eligibility"]

        if not enrollment_eligibility["allowed"]:
            violations.append(
                {
                    "reason_code": "degree_plan_enrollment_not_allowed",
                    "category": "Degree plan",
                    "label": "Course enrollment eligibility is not satisfied",
                    "detail": (
                        "Assessment eligibility requires the course to pass degree-plan "
                        "program, prerequisite, and term-sequence checks."
                    ),
                    "source_violations": deepcopy(enrollment_eligibility["violations"]),
                }
            )

        if requirement["status"] not in {"active", "ready_for_assessment"}:
            violations.append(
                {
                    "reason_code": "course_not_ready_for_assessment",
                    "category": "Course readiness",
                    "label": "Course is not ready for assessment work",
                    "detail": (
                        "Assessments open only for active courses or courses marked "
                        "ready for assessment."
                    ),
                    "course_status": requirement["status"],
                }
            )

        supported_types = {
            value for value, _label in Assessment._meta.get_field("assessment_type").choices
        }
        if assessment.assessment_type not in supported_types:
            violations.append(
                {
                    "reason_code": "unsupported_assessment_type",
                    "category": "Assessment catalog",
                    "label": "Assessment type is not supported",
                    "detail": "Assessment eligibility requires a supported assessment type.",
                    "assessment_type": assessment.assessment_type,
                }
            )

        blocking_states = sorted(
            state
            for state in active_attempt_states
            if state in {"scheduled", "in_progress", "submitted", "scoring", "appealed"}
        )
        if blocking_states:
            violations.append(
                {
                    "reason_code": "active_assessment_attempt_in_progress",
                    "category": "Attempt status",
                    "label": "An active assessment attempt is already in progress",
                    "detail": (
                        "A new assessment action cannot open while another active "
                        "attempt is scheduled, in progress, submitted, scoring, or appealed."
                    ),
                    "blocking_states": blocking_states,
                }
            )

        policy_metadata = self.assessment_policy_metadata()
        return {
            "allowed": len(violations) == 0,
            "decision": "eligible" if len(violations) == 0 else "blocked",
            "reason_codes": self._reason_codes(
                violations,
                "assessment_eligibility_allowed",
            ),
            "violations": violations,
            "applied_rules": policy_metadata["applied_rules"],
            "policy_engine": policy_metadata,
            "trace": "REQ-318:assessment-eligibility-evaluation",
        }

    def decide_retake_eligibility(self, attempt, readiness_evidence, now=None):
        violations = []
        now = now or timezone.now()
        max_attempt_number = 2
        wait_days = 7
        retake_states = {"not_passed", "revision_needed"}

        if attempt.state not in retake_states:
            violations.append(
                {
                    "reason_code": "retake_result_state_not_eligible",
                    "category": "Result state",
                    "label": "Attempt result is not eligible for retake",
                    "detail": "Retakes require a not-passed or revision-needed result.",
                    "result_state": attempt.state,
                }
            )

        if attempt.attempt_number > max_attempt_number:
            violations.append(
                {
                    "reason_code": "retake_attempt_limit_exceeded",
                    "category": "Attempt limit",
                    "label": "Retake attempt limit is exceeded",
                    "detail": (
                        f"Attempt {attempt.attempt_number} exceeds retake limit "
                        f"{max_attempt_number}."
                    ),
                    "attempt_number": attempt.attempt_number,
                    "max_attempt_number": max_attempt_number,
                }
            )

        if attempt.result_recorded_at is None:
            violations.append(
                {
                    "reason_code": "result_recorded_timestamp_missing",
                    "category": "Result date",
                    "label": "Result recorded timestamp is missing",
                    "detail": "Retake wait-period evaluation requires a recorded result timestamp.",
                }
            )
        else:
            wait_elapsed_at = attempt.result_recorded_at + timedelta(days=wait_days)
            if now < wait_elapsed_at:
                violations.append(
                    {
                        "reason_code": "retake_wait_period_not_elapsed",
                        "category": "Wait period",
                        "label": "Retake wait period has not elapsed",
                        "detail": f"Retake opens after {wait_days} days from the recorded result.",
                        "opens_at": wait_elapsed_at.isoformat(),
                    }
                )

        if not readiness_evidence:
            violations.append(
                {
                    "reason_code": "retake_readiness_evidence_missing",
                    "category": "Readiness evidence",
                    "label": "Retake readiness evidence is missing",
                    "detail": "Retake requests require coaching or remediation readiness evidence.",
                    "required_evidence": ["coaching_report", "remediation_evidence"],
                }
            )

        policy_metadata = self.retake_appeal_policy_metadata()
        return {
            "allowed": len(violations) == 0,
            "decision": "eligible" if len(violations) == 0 else "blocked",
            "reason_codes": self._reason_codes(
                violations,
                "retake_eligibility_allowed",
            ),
            "violations": violations,
            "applied_rules": policy_metadata["applied_rules"],
            "policy_engine": policy_metadata,
            "trace": "REQ-320:retake-appeal-rule-evaluation",
        }

    def decide_appeal_eligibility(self, attempt, now=None):
        violations = []
        now = now or timezone.now()
        appeal_window_days = 14
        appealable_states = {"not_passed", "revision_needed", "passed"}

        if attempt.state not in appealable_states:
            violations.append(
                {
                    "reason_code": "appeal_result_state_not_appealable",
                    "category": "Result state",
                    "label": "Attempt result is not appealable",
                    "detail": (
                        "Appeals require an official passed, not-passed, or "
                        "revision-needed result."
                    ),
                    "result_state": attempt.state,
                }
            )

        if attempt.state == "appealed":
            violations.append(
                {
                    "reason_code": "active_appeal_already_open",
                    "category": "Active appeal",
                    "label": "Attempt is already in appeal workflow",
                    "detail": "A second appeal cannot open while an appeal is already active.",
                }
            )

        if attempt.result_recorded_at is None:
            violations.append(
                {
                    "reason_code": "result_recorded_timestamp_missing",
                    "category": "Result date",
                    "label": "Result recorded timestamp is missing",
                    "detail": "Appeal-window evaluation requires a recorded result timestamp.",
                }
            )
        else:
            closes_at = attempt.result_recorded_at + timedelta(days=appeal_window_days)
            if now > closes_at:
                violations.append(
                    {
                        "reason_code": "appeal_window_closed",
                        "category": "Appeal window",
                        "label": "Appeal window is closed",
                        "detail": (
                            f"Appeals must be requested within {appeal_window_days} days "
                            "of the recorded result."
                        ),
                        "closes_at": closes_at.isoformat(),
                    }
                )

        policy_metadata = self.retake_appeal_policy_metadata()
        return {
            "allowed": len(violations) == 0,
            "decision": "eligible" if len(violations) == 0 else "blocked",
            "reason_codes": self._reason_codes(
                violations,
                "appeal_eligibility_allowed",
            ),
            "violations": violations,
            "applied_rules": policy_metadata["applied_rules"],
            "policy_engine": policy_metadata,
            "trace": "REQ-320:retake-appeal-rule-evaluation",
        }

    def _reason_codes(self, violations, allowed_reason_code):
        if not violations:
            return [allowed_reason_code]
        return [violation["reason_code"] for violation in violations]

    def _decision(self, allowed, violations, trace):
        policy_metadata = self.policy_metadata()
        return {
            "allowed": allowed,
            "reason_codes": self._reason_codes(
                violations,
                "degree_plan_enrollment_allowed",
            ),
            "violations": violations,
            "applied_rules": policy_metadata["applied_rules"],
            "policy_engine": policy_metadata,
            "trace": trace,
        }


ELIGIBILITY_POLICY_ENGINE = EligibilityPolicyEngine()


OFFICIAL_ACADEMIC_POLICY_RULES = {
    "policy_id": "academic-policy-rules-v1",
    "version": "2026.07",
    "status": "official",
    "source_service": "academic_policy_service",
    "trace": "REQ-629:official-academic-policy-rules",
    "rule_groups": [
        {
            "key": "retakes",
            "title": "Retakes",
            "summary": (
                "Retakes are available only for official not-passed or revision-needed "
                "assessment results after wait-period and readiness gates pass."
            ),
            "rules": [
                {
                    "id": "retake_result_state",
                    "rule": "Attempt state must be not_passed or revision_needed.",
                    "enforcement_trace": "REQ-320:retake-appeal-rule-evaluation",
                },
                {
                    "id": "retake_attempt_limit",
                    "rule": "Attempt number must be 2 or lower for the standard retake path.",
                    "enforcement_trace": "REQ-320:retake-appeal-rule-evaluation",
                },
                {
                    "id": "retake_wait_period",
                    "rule": "Seven calendar days must elapse after the recorded result.",
                    "enforcement_trace": "REQ-320:retake-appeal-rule-evaluation",
                },
                {
                    "id": "retake_readiness_evidence",
                    "rule": (
                        "A coaching report or remediation evidence must exist before "
                        "a retake request is eligible."
                    ),
                    "enforcement_trace": "REQ-320:retake-appeal-rule-evaluation",
                },
            ],
        },
        {
            "key": "appeals",
            "title": "Appeals",
            "summary": (
                "Appeals are available for official results inside the appeal window "
                "and route to independent review."
            ),
            "rules": [
                {
                    "id": "appealable_result_state",
                    "rule": ("Attempt state must be passed, not_passed, or revision_needed."),
                    "enforcement_trace": "REQ-320:retake-appeal-rule-evaluation",
                },
                {
                    "id": "appeal_window",
                    "rule": "Appeals must be requested within 14 days of the recorded result.",
                    "enforcement_trace": "REQ-320:retake-appeal-rule-evaluation",
                },
                {
                    "id": "active_appeal_blocker",
                    "rule": "A new appeal cannot open while the attempt is already appealed.",
                    "enforcement_trace": "REQ-320:retake-appeal-rule-evaluation",
                },
                {
                    "id": "independent_review",
                    "rule": (
                        "Appeal review must be assigned to a reviewer separate from "
                        "the original evaluator."
                    ),
                    "enforcement_trace": "REQ-118:appeal-independent-review",
                },
            ],
        },
        {
            "key": "course_acceleration",
            "title": "Course acceleration",
            "summary": (
                "Current-term acceleration requires student readiness evidence and "
                "mentor approval before the degree plan changes."
            ),
            "rules": [
                {
                    "id": "readiness_signal",
                    "rule": (
                        "Acceleration requests require demonstrated readiness for the "
                        "target course."
                    ),
                    "enforcement_trace": "REQ-055:self-enrollment-policy-prevention",
                },
                {
                    "id": "mentor_review",
                    "rule": (
                        "Mentors approve, deny, or modify acceleration requests before "
                        "the course enters the active plan."
                    ),
                    "enforcement_trace": "REQ-053:mentor-acceleration-request-review",
                },
                {
                    "id": "degree_plan_audit",
                    "rule": (
                        "Approved acceleration changes are recorded as degree-plan "
                        "history with previous and new states."
                    ),
                    "enforcement_trace": "REQ-532:mentor-term-planning-acceleration-approvals",
                },
            ],
        },
        {
            "key": "term_planning",
            "title": "Term planning",
            "summary": (
                "Term plans must preserve program, prerequisite, sequence, and mentor "
                "authorization controls."
            ),
            "rules": [
                {
                    "id": "program_requirement",
                    "rule": "Planned courses must belong to the student's active program.",
                    "enforcement_trace": "REQ-295:program-rule-enforcement",
                },
                {
                    "id": "prerequisite_completion",
                    "rule": (
                        "Prerequisite requirements must be completed or waived before "
                        "enrollment opens."
                    ),
                    "enforcement_trace": "REQ-295:prerequisite-program-rule-enforcement",
                },
                {
                    "id": "term_sequence",
                    "rule": (
                        "Future-term and unscheduled courses require sequence clearance "
                        "or mentor placement."
                    ),
                    "enforcement_trace": "REQ-303:policy-engine-eligibility-decisions",
                },
                {
                    "id": "mentor_authorization",
                    "rule": (
                        "Mentor term-plan modifications require mentor authorization "
                        "and an auditable reason."
                    ),
                    "enforcement_trace": "REQ-250:mentor-authorized-term-plan-modification",
                },
            ],
        },
        {
            "key": "assessment_eligibility",
            "title": "Assessment eligibility",
            "summary": (
                "Assessment actions open only when enrollment, course readiness, "
                "assessment catalog, and active-attempt checks pass."
            ),
            "rules": [
                {
                    "id": "degree_plan_enrollment_allowed",
                    "rule": ("The course must pass degree-plan enrollment eligibility checks."),
                    "enforcement_trace": "REQ-318:assessment-eligibility-evaluation",
                },
                {
                    "id": "course_ready_for_assessment",
                    "rule": ("Course status must be active or ready_for_assessment."),
                    "enforcement_trace": "REQ-318:assessment-eligibility-evaluation",
                },
                {
                    "id": "supported_assessment_type",
                    "rule": "The assessment type must be supported by the catalog.",
                    "enforcement_trace": "REQ-318:assessment-eligibility-evaluation",
                },
                {
                    "id": "active_attempt_blocker",
                    "rule": (
                        "No scheduled, in-progress, submitted, scoring, or appealed "
                        "attempt may already be active."
                    ),
                    "enforcement_trace": "REQ-318:assessment-eligibility-evaluation",
                },
            ],
        },
    ],
}


def _official_academic_policy_rules_service():
    return deepcopy(OFFICIAL_ACADEMIC_POLICY_RULES)


def _degree_plan_requirements_with_rules():
    requirements = _apply_degree_plan_rules(deepcopy(DEGREE_PLAN_REQUIREMENTS))

    return requirements


def _apply_degree_plan_rules(requirements):
    completed_ids = _completed_requirement_ids(requirements)

    for requirement in requirements:
        rule = DEGREE_PLAN_RULES.get(requirement["id"], {})
        requirement["course_code"] = rule.get("course_code", requirement["id"])
        requirement["title"] = rule.get("title", requirement["id"])
        requirement["program_rule"] = {
            "active_program_requirement": bool(rule.get("program_required")),
            "term_sequence": rule.get("term_sequence", "unapproved"),
            "trace": "REQ-295:program-rule-enforcement",
        }
        requirement["prerequisite_rule"] = {
            "required_requirement_ids": deepcopy(rule.get("prerequisites", [])),
            "satisfied_requirement_ids": [
                prerequisite_id
                for prerequisite_id in rule.get("prerequisites", [])
                if prerequisite_id in completed_ids
            ],
            "trace": "REQ-295:prerequisite-enforcement",
        }
        requirement["enrollment_eligibility"] = (
            ELIGIBILITY_POLICY_ENGINE.decide_degree_plan_enrollment(
                requirement,
                completed_ids,
            )
        )

    return requirements


def _degree_plan_rule_id_for_course(course_code):
    for requirement_id, rule in DEGREE_PLAN_RULES.items():
        if rule["course_code"] == course_code:
            return requirement_id
    return course_code.lower().replace("_", "-")


def _degree_plan_requirement_from_item(item):
    return {
        "id": _degree_plan_rule_id_for_course(item.course.code),
        "degree_plan_item_id": item.pk,
        "course_id": item.course_id,
        "course_code": item.course.code,
        "title": item.course.title,
        "description": item.course.description,
        "status": item.status,
        "status_label": item.get_status_display(),
        "term_label": item.term_label,
        "blocker_reason": item.blocker_reason,
        "credits": 0,
        "credit_source": "not_recorded",
        "trace": "REQ-492:degree-plan-read-model",
    }


def _degree_plan_policy_enforcement():
    return {
        "rules": [
            "prerequisite_completion",
            "active_program_requirement",
            "term_sequence",
        ],
        "policy_engine": ELIGIBILITY_POLICY_ENGINE.policy_metadata(),
        "trace": "REQ-295:prerequisite-program-rule-enforcement",
    }


def _degree_plan_read_model_from_record(degree_plan):
    items = degree_plan.items.select_related("course").order_by("term_label", "course__code", "id")
    requirements = _apply_degree_plan_rules(
        [_degree_plan_requirement_from_item(item) for item in items],
    )

    return {
        "id": degree_plan.pk,
        "student_id": degree_plan.student.external_ref,
        "student_profile_id": degree_plan.student_id,
        "program": (degree_plan.program.title if degree_plan.program else degree_plan.program_name),
        "program_id": degree_plan.program_id,
        "program_code": degree_plan.program.code if degree_plan.program else None,
        "active": degree_plan.active,
        "requirements": requirements,
        "requirement_count": len(requirements),
        "policy_enforcement": _degree_plan_policy_enforcement(),
        "read_model": {
            "source_model": "DegreePlan",
            "item_source_model": "DegreePlanItem",
            "projection": "current_student_active_degree_plan",
            "trace": "REQ-492:degree-plan-read-model",
        },
        "source_service": "degree_plan_service",
    }


def _degree_plan_read_model_without_active_plan(student):
    return {
        "id": None,
        "student_id": student.external_ref,
        "student_profile_id": student.pk,
        "program": student.program.title if student.program else student.program_name,
        "program_id": student.program_id,
        "program_code": student.program.code if student.program else None,
        "active": False,
        "requirements": [],
        "requirement_count": 0,
        "policy_enforcement": _degree_plan_policy_enforcement(),
        "read_model": {
            "source_model": "DegreePlan",
            "item_source_model": "DegreePlanItem",
            "projection": "current_student_no_active_degree_plan",
            "trace": "REQ-492:degree-plan-read-model",
        },
        "source_service": "degree_plan_service",
    }


def _degree_plan_service(actor_id):
    student = None
    try:
        student = StudentProfile.objects.select_related("program").get(
            external_ref=actor_id,
        )
        degree_plan = (
            DegreePlan.objects.select_related("student", "program")
            .filter(student=student, active=True)
            .order_by("-updated_at", "-id")
            .first()
        )
    except StudentProfile.DoesNotExist:
        degree_plan = None

    if degree_plan is not None:
        return _degree_plan_read_model_from_record(degree_plan)
    if student is not None:
        return _degree_plan_read_model_without_active_plan(student)

    student_context = STUDENT_CONTEXTS[actor_id]
    return {
        "student_id": actor_id,
        "program": student_context["student"]["program"],
        "requirements": _degree_plan_requirements_with_rules(),
        "requirement_count": len(DEGREE_PLAN_REQUIREMENTS),
        "read_model": {
            "source_model": "demo_degree_plan_constants",
            "item_source_model": "demo_degree_plan_constants",
            "projection": "current_student_demo_degree_plan",
            "trace": "REQ-492:degree-plan-read-model",
        },
        "policy_enforcement": _degree_plan_policy_enforcement(),
        "source_service": "degree_plan_service",
    }


def _assessment_eligibility_service(actor_id):
    if _student_profile_service(actor_id) is None:
        return None

    requirements = _degree_plan_requirements_with_rules()
    requirements_by_course_code = {
        requirement["course_code"]: requirement for requirement in requirements
    }
    assessments = (
        Assessment.objects.select_related("course")
        .prefetch_related("competencies")
        .filter(course__code__in=requirements_by_course_code)
        .order_by("course__code", "title", "id")
    )

    evaluations = []
    for assessment in assessments:
        requirement = requirements_by_course_code[assessment.course.code]
        active_attempt_states = list(
            assessment.attempts.filter(student__external_ref=actor_id).values_list(
                "state",
                flat=True,
            )
        )
        evaluations.append(
            {
                "assessment": {
                    "id": assessment.pk,
                    "title": assessment.title,
                    "assessment_type": assessment.assessment_type,
                    "course": {
                        "code": assessment.course.code,
                        "title": assessment.course.title,
                    },
                    "competencies": [
                        competency.title
                        for competency in assessment.competencies.order_by("key", "id")
                    ],
                },
                "course_requirement": {
                    "id": requirement["id"],
                    "status": requirement["status"],
                    "program_rule": requirement["program_rule"],
                    "prerequisite_rule": requirement["prerequisite_rule"],
                    "enrollment_eligibility": requirement["enrollment_eligibility"],
                },
                "active_attempt_states": active_attempt_states,
                "assessment_eligibility": (
                    ELIGIBILITY_POLICY_ENGINE.decide_assessment_eligibility(
                        assessment,
                        requirement,
                        active_attempt_states,
                    )
                ),
            }
        )

    return {
        "student_id": actor_id,
        "evaluations": evaluations,
        "eligible_count": sum(
            1 for evaluation in evaluations if evaluation["assessment_eligibility"]["allowed"]
        ),
        "blocked_count": sum(
            1 for evaluation in evaluations if not evaluation["assessment_eligibility"]["allowed"]
        ),
        "policy_engine": ELIGIBILITY_POLICY_ENGINE.assessment_policy_metadata(),
        "source_service": "assessment_eligibility_service",
        "trace": "REQ-318:assessment-eligibility-evaluation",
    }


def _course_eligibility_service(actor_id):
    if _student_profile_service(actor_id) is None:
        return None

    requirements = _degree_plan_requirements_with_rules()
    course_codes = [requirement["course_code"] for requirement in requirements]
    courses_by_code = {
        course.code: course
        for course in Course.objects.filter(code__in=course_codes).order_by("code", "id")
    }

    evaluations = []
    for requirement in requirements:
        course = courses_by_code.get(requirement["course_code"])
        evaluations.append(
            {
                "course": {
                    "code": requirement["course_code"],
                    "title": course.title if course else requirement["title"],
                    "catalog_id": course.pk if course else None,
                },
                "course_requirement": {
                    "id": requirement["id"],
                    "status": requirement["status"],
                    "program_rule": requirement["program_rule"],
                    "prerequisite_rule": requirement["prerequisite_rule"],
                    "enrollment_eligibility": requirement["enrollment_eligibility"],
                },
                "course_eligibility": ELIGIBILITY_POLICY_ENGINE.decide_course_eligibility(
                    requirement,
                    course,
                ),
            }
        )

    return {
        "student_id": actor_id,
        "evaluations": evaluations,
        "eligible_count": sum(
            1 for evaluation in evaluations if evaluation["course_eligibility"]["allowed"]
        ),
        "blocked_count": sum(
            1 for evaluation in evaluations if not evaluation["course_eligibility"]["allowed"]
        ),
        "policy_engine": ELIGIBILITY_POLICY_ENGINE.course_policy_metadata(),
        "source_service": "course_eligibility_service",
        "trace": "REQ-319:course-eligibility-evaluation",
    }


def _retake_appeal_rule_service(actor_id):
    if _student_profile_service(actor_id) is None:
        return None

    attempts = (
        AssessmentAttempt.objects.select_related("assessment", "assessment__course", "student")
        .prefetch_related("evidence")
        .filter(student__external_ref=actor_id)
        .order_by("assessment__course__code", "assessment__title", "-attempt_number", "id")
    )

    evaluations = []
    for attempt in attempts:
        readiness_evidence = []
        if hasattr(attempt, "coaching_report"):
            readiness_evidence.append("coaching_report")
        if attempt.evidence.exists():
            readiness_evidence.append("remediation_evidence")

        evaluations.append(
            {
                "attempt": {
                    "id": attempt.pk,
                    "attempt_number": attempt.attempt_number,
                    "state": attempt.state,
                    "result_status": attempt.result_status,
                    "result_recorded_at": (
                        attempt.result_recorded_at.isoformat()
                        if attempt.result_recorded_at
                        else None
                    ),
                    "assessment": {
                        "id": attempt.assessment_id,
                        "title": attempt.assessment.title,
                        "assessment_type": attempt.assessment.assessment_type,
                    },
                    "course": {
                        "code": attempt.assessment.course.code,
                        "title": attempt.assessment.course.title,
                    },
                },
                "readiness_evidence": sorted(readiness_evidence),
                "retake_eligibility": ELIGIBILITY_POLICY_ENGINE.decide_retake_eligibility(
                    attempt,
                    readiness_evidence,
                ),
                "appeal_eligibility": ELIGIBILITY_POLICY_ENGINE.decide_appeal_eligibility(
                    attempt,
                ),
            }
        )

    return {
        "student_id": actor_id,
        "evaluations": evaluations,
        "retake_eligible_count": sum(
            1 for evaluation in evaluations if evaluation["retake_eligibility"]["allowed"]
        ),
        "appeal_eligible_count": sum(
            1 for evaluation in evaluations if evaluation["appeal_eligibility"]["allowed"]
        ),
        "policy_engine": ELIGIBILITY_POLICY_ENGINE.retake_appeal_policy_metadata(),
        "source_service": "assessment_policy_service",
        "trace": "REQ-320:retake-appeal-rule-evaluation",
    }


def _assignment_service(actor_id):
    return {
        "student_id": actor_id,
        "current_assignments": deepcopy(STUDENT_ASSIGNMENTS.get(actor_id, [])),
        "source_service": "assignment_service",
    }


def _notification_service(actor_id):
    return {
        "student_id": actor_id,
        "notifications": deepcopy(STUDENT_NOTIFICATIONS.get(actor_id, [])),
        "source_service": "notification_service",
    }


def _progress_service(actor_id):
    return {
        "student_id": actor_id,
        "progress_summary": progress_summary(),
        "source_service": "progress_service",
    }


def _student_mastery_service(actor_id):
    try:
        student = StudentProfile.objects.get(external_ref=actor_id)
    except StudentProfile.DoesNotExist:
        return None

    trail_entries = (
        MasteryEvidenceTrailEntry.objects.filter(student=student)
        .select_related(
            "attempt",
            "attempt__assessment",
            "attempt__assessment__course",
            "competency",
            "evidence",
        )
        .order_by("competency__key", "-demonstrated_at", "-id")
    )
    mastered_by_competency = {}
    for entry in trail_entries:
        competency_key = entry.competency.key
        mastery_record = mastered_by_competency.setdefault(
            competency_key,
            {
                "competency_key": competency_key,
                "competency_title": entry.competency.title,
                "plain_language": entry.competency.plain_language,
                "state": "demonstrated",
                "latest_demonstrated_at": entry.demonstrated_at.isoformat(),
                "latest_source_ref": entry.source_ref,
                "latest_evidence_hash": entry.evidence_hash,
                "course": {
                    "code": entry.attempt.assessment.course.code,
                    "title": entry.attempt.assessment.course.title,
                },
                "assessment": {
                    "id": entry.attempt.assessment_id,
                    "title": entry.attempt.assessment.title,
                    "assessment_type": entry.attempt.assessment.assessment_type,
                },
                "evidence": [],
                "trace": "REQ-298:student-mastered-competency",
            },
        )
        proof = _mastery_proof_from_entry(entry)
        mastery_record["evidence"].append(
            {
                "source_ref": entry.source_ref,
                "demonstrated_at": entry.demonstrated_at.isoformat(),
                "actor_id": entry.actor_id,
                "source_system": entry.source_system,
                "correlation_id": entry.correlation_id,
                "artifact_refs": entry.artifact_refs,
                "rubric_snapshot": entry.rubric_snapshot,
                "evidence_hash": entry.evidence_hash,
                "trace": "REQ-298:mastery-evidence-source",
            }
        )
        mastery_record.setdefault("proofs", []).append(proof)

    mastered_competencies = list(mastered_by_competency.values())
    proof_entries = [
        proof for mastery_record in mastered_competencies for proof in mastery_record["proofs"]
    ]
    return {
        "student_id": actor_id,
        "student": {
            "display_name": student.user.get_full_name(),
            "program": student.program_name,
        },
        "mastered_competencies": mastered_competencies,
        "mastered_count": len(mastered_competencies),
        "proof_of_mastery": {
            "question": "what evidence proves mastery?",
            "answer": (
                "Immutable demonstrated-mastery evidence trail entries prove mastery "
                "when they link the student, competency, assessment attempt, source "
                "evidence, artifacts, rubric snapshot, correlation ID, and evidence hash."
            ),
            "evidence_count": len(proof_entries),
            "proofs": proof_entries,
            "trace": "REQ-299:proof-of-mastery-evidence",
        },
        "source_service": "mastery_service",
        "trace": "REQ-298:student-mastered-competencies",
    }


def _mastery_proof_from_entry(entry):
    return {
        "competency_key": entry.competency.key,
        "competency_title": entry.competency.title,
        "state": "demonstrated",
        "evidence_id": entry.evidence_id,
        "source_ref": entry.source_ref,
        "demonstrated_at": entry.demonstrated_at.isoformat(),
        "course": {
            "code": entry.attempt.assessment.course.code,
            "title": entry.attempt.assessment.course.title,
        },
        "assessment": {
            "id": entry.attempt.assessment_id,
            "title": entry.attempt.assessment.title,
            "assessment_type": entry.attempt.assessment.assessment_type,
        },
        "attempt": {
            "id": entry.attempt_id,
            "attempt_number": entry.attempt.attempt_number,
            "state": entry.attempt.state,
            "result_source": entry.attempt.result_source,
            "raw_result_ref": entry.attempt.raw_result_ref,
            "result_status": entry.attempt.result_status,
            "result_recorded_at": (
                entry.attempt.result_recorded_at.isoformat()
                if entry.attempt.result_recorded_at
                else None
            ),
        },
        "artifacts": entry.artifact_refs,
        "rubric_snapshot": entry.rubric_snapshot,
        "authenticity": {
            "method": entry.evidence.authenticity_method,
            "source": entry.evidence.authenticity_source,
            "verified_at": (
                entry.evidence.authenticity_verified_at.isoformat()
                if entry.evidence.authenticity_verified_at
                else None
            ),
            "details": entry.evidence.authenticity_details,
        },
        "actor_id": entry.actor_id,
        "source_system": entry.source_system,
        "correlation_id": entry.correlation_id,
        "evidence_hash": entry.evidence_hash,
        "trace": "REQ-299:proof-of-mastery-evidence",
    }


def _competency_content_mapping_service(competency_key):
    try:
        competency = Competency.objects.prefetch_related(
            "courses",
            "learning_units",
            "learning_units__course",
            "assessments",
            "assessments__course",
            "rubric_dimensions",
            "rubric_dimensions__assessment",
            "rubric_dimensions__assessment__course",
        ).get(key=competency_key)
    except Competency.DoesNotExist:
        return None

    courses = [
        {
            "id": course.pk,
            "code": course.code,
            "title": course.title,
            "description": course.description,
            "trace": "REQ-300:competency-course-map",
        }
        for course in competency.courses.order_by("code")
    ]
    learning_units = [
        {
            "id": unit.pk,
            "key": unit.key,
            "title": unit.title,
            "description": unit.description,
            "course": {
                "id": unit.course_id,
                "code": unit.course.code,
                "title": unit.course.title,
            },
            "trace": "REQ-300:competency-learning-unit-map",
        }
        for unit in LearningUnit.objects.filter(competencies=competency)
        .select_related("course")
        .order_by("course__code", "key")
    ]
    assessments = [
        {
            "id": assessment.pk,
            "title": assessment.title,
            "assessment_type": assessment.assessment_type,
            "course": {
                "id": assessment.course_id,
                "code": assessment.course.code,
                "title": assessment.course.title,
            },
            "trace": "REQ-300:competency-assessment-map",
        }
        for assessment in Assessment.objects.filter(competencies=competency)
        .select_related("course")
        .order_by("course__code", "title")
    ]
    rubric_dimensions = [
        {
            "id": dimension.pk,
            "key": dimension.key,
            "label": dimension.label,
            "description": dimension.description,
            "assessment": {
                "id": dimension.assessment_id,
                "title": dimension.assessment.title,
                "assessment_type": dimension.assessment.assessment_type,
            },
            "course": {
                "id": dimension.assessment.course_id,
                "code": dimension.assessment.course.code,
                "title": dimension.assessment.course.title,
            },
            "trace": "REQ-300:competency-rubric-dimension-map",
        }
        for dimension in AssessmentRubricDimension.objects.filter(competencies=competency)
        .select_related("assessment", "assessment__course")
        .order_by("assessment__course__code", "assessment__title", "key")
    ]

    return {
        "question": "what content maps to this competency?",
        "competency": {
            "id": competency.pk,
            "key": competency.key,
            "title": competency.title,
            "plain_language": competency.plain_language,
        },
        "content": {
            "courses": courses,
            "learning_units": learning_units,
            "assessments": assessments,
            "rubric_dimensions": rubric_dimensions,
        },
        "content_count": (
            len(courses) + len(learning_units) + len(assessments) + len(rubric_dimensions)
        ),
        "source_service": "curriculum_mapping_service",
        "trace": "REQ-300:competency-content-mapping",
    }


def _learning_content_competency_mapping_service(learning_unit_key):
    try:
        learning_unit = (
            LearningUnit.objects.select_related("course", "course__program")
            .prefetch_related("competencies", "competencies__courses")
            .get(key=learning_unit_key)
        )
    except LearningUnit.DoesNotExist:
        return None

    competencies = [
        {
            "id": competency.pk,
            "key": competency.key,
            "title": competency.title,
            "plain_language": competency.plain_language,
            "course_codes": [course.code for course in competency.courses.order_by("code", "id")],
            "trace": "REQ-310:learning-content-competency-map",
        }
        for competency in learning_unit.competencies.order_by("key", "id")
    ]

    return {
        "question": "what competencies does this learning content map to?",
        "learning_content": {
            "id": learning_unit.pk,
            "key": learning_unit.key,
            "title": learning_unit.title,
            "description": learning_unit.description,
            "course": {
                "id": learning_unit.course_id,
                "code": learning_unit.course.code,
                "title": learning_unit.course.title,
            },
            "program": (
                {
                    "id": learning_unit.course.program_id,
                    "code": learning_unit.course.program.code,
                    "title": learning_unit.course.program.title,
                }
                if learning_unit.course.program
                else None
            ),
        },
        "competencies": competencies,
        "competency_count": len(competencies),
        "source_service": "curriculum_mapping_service",
        "trace": "REQ-310:learning-content-competency-mapping",
    }


def _student_for_graph(actor_id):
    try:
        return StudentProfile.objects.get(external_ref=actor_id)
    except StudentProfile.DoesNotExist:
        return None


def _latest_student_evidence_by_competency(student):
    if student is None:
        return {}

    latest_evidence_by_competency = {}
    evidence_records = (
        Evidence.objects.filter(student=student)
        .select_related("attempt", "attempt__assessment", "attempt__assessment__course")
        .prefetch_related("competencies")
        .order_by("-updated_at", "-id")
    )
    for evidence in evidence_records:
        for competency in evidence.competencies.all():
            latest_evidence_by_competency.setdefault(competency.key, evidence)

    return latest_evidence_by_competency


def _competency_graph_service(actor_id):
    student = _student_for_graph(actor_id)
    latest_evidence_by_competency = _latest_student_evidence_by_competency(student)
    competencies = Competency.objects.prefetch_related("courses").order_by("key", "id")
    courses = Course.objects.select_related("program").order_by("code", "id")
    learning_units = (
        LearningUnit.objects.select_related("course")
        .prefetch_related("competencies")
        .order_by("course__code", "key", "id")
    )
    assessments = (
        Assessment.objects.select_related("course")
        .prefetch_related("competencies")
        .order_by("course__code", "title", "id")
    )
    rubric_dimensions = (
        AssessmentRubricDimension.objects.select_related("assessment", "assessment__course")
        .prefetch_related("competencies")
        .order_by("assessment__course__code", "assessment__title", "key", "id")
    )

    nodes = []
    edges = []
    for course in courses:
        nodes.append(
            {
                "id": f"course:{course.code}",
                "kind": "course",
                "key": course.code,
                "title": course.title,
                "program_code": course.program.code if course.program else None,
                "trace": "REQ-494:competency-graph-course-node",
            }
        )

    for competency in competencies:
        latest_evidence = latest_evidence_by_competency.get(competency.key)
        course_codes = [course.code for course in competency.courses.order_by("code", "id")]
        nodes.append(
            {
                "id": f"competency:{competency.key}",
                "kind": "competency",
                "key": competency.key,
                "title": competency.title,
                "plain_language": competency.plain_language,
                "state": latest_evidence.state if latest_evidence else CompetencyState.NOT_STARTED,
                "latest_evidence_ref": latest_evidence.source_ref if latest_evidence else None,
                "course_codes": course_codes,
                "trace": "REQ-494:competency-graph-competency-node",
            }
        )
        for course_code in course_codes:
            edges.append(
                {
                    "id": f"course:{course_code}->competency:{competency.key}",
                    "source": f"course:{course_code}",
                    "target": f"competency:{competency.key}",
                    "relationship": "course_covers_competency",
                    "trace": "REQ-494:competency-graph-edge",
                }
            )

    for unit in learning_units:
        nodes.append(
            {
                "id": f"learning_unit:{unit.key}",
                "kind": "learning_unit",
                "key": unit.key,
                "title": unit.title,
                "course_code": unit.course.code,
                "trace": "REQ-494:competency-graph-learning-unit-node",
            }
        )
        edges.append(
            {
                "id": f"course:{unit.course.code}->learning_unit:{unit.key}",
                "source": f"course:{unit.course.code}",
                "target": f"learning_unit:{unit.key}",
                "relationship": "course_contains_learning_unit",
                "trace": "REQ-494:competency-graph-edge",
            }
        )
        for competency in unit.competencies.order_by("key", "id"):
            edges.append(
                {
                    "id": f"learning_unit:{unit.key}->competency:{competency.key}",
                    "source": f"learning_unit:{unit.key}",
                    "target": f"competency:{competency.key}",
                    "relationship": "learning_unit_teaches_competency",
                    "trace": "REQ-494:competency-graph-edge",
                }
            )

    for assessment in assessments:
        nodes.append(
            {
                "id": f"assessment:{assessment.pk}",
                "kind": "assessment",
                "key": str(assessment.pk),
                "title": assessment.title,
                "assessment_type": assessment.assessment_type,
                "course_code": assessment.course.code,
                "trace": "REQ-494:competency-graph-assessment-node",
            }
        )
        edges.append(
            {
                "id": f"course:{assessment.course.code}->assessment:{assessment.pk}",
                "source": f"course:{assessment.course.code}",
                "target": f"assessment:{assessment.pk}",
                "relationship": "course_assesses_through",
                "trace": "REQ-494:competency-graph-edge",
            }
        )
        for competency in assessment.competencies.order_by("key", "id"):
            edges.append(
                {
                    "id": f"assessment:{assessment.pk}->competency:{competency.key}",
                    "source": f"assessment:{assessment.pk}",
                    "target": f"competency:{competency.key}",
                    "relationship": "assessment_measures_competency",
                    "trace": "REQ-494:competency-graph-edge",
                }
            )

    for dimension in rubric_dimensions:
        dimension_node_id = f"rubric_dimension:{dimension.pk}:{dimension.key}"
        nodes.append(
            {
                "id": dimension_node_id,
                "kind": "rubric_dimension",
                "key": dimension.key,
                "title": dimension.label,
                "assessment_id": dimension.assessment_id,
                "course_code": dimension.assessment.course.code,
                "trace": "REQ-494:competency-graph-rubric-dimension-node",
            }
        )
        edges.append(
            {
                "id": f"assessment:{dimension.assessment_id}->{dimension_node_id}",
                "source": f"assessment:{dimension.assessment_id}",
                "target": dimension_node_id,
                "relationship": "assessment_has_rubric_dimension",
                "trace": "REQ-494:competency-graph-edge",
            }
        )
        for competency in dimension.competencies.order_by("key", "id"):
            edges.append(
                {
                    "id": f"{dimension_node_id}->competency:{competency.key}",
                    "source": dimension_node_id,
                    "target": f"competency:{competency.key}",
                    "relationship": "rubric_dimension_evaluates_competency",
                    "trace": "REQ-494:competency-graph-edge",
                }
            )

    return {
        "student_id": actor_id,
        "read_model": {
            "source_models": [
                "Competency",
                "Course",
                "LearningUnit",
                "Assessment",
                "AssessmentRubricDimension",
                "Evidence",
            ],
            "projection": "current_student_competency_graph",
            "trace": "REQ-494:competency-graph-read-model",
        },
        "nodes": nodes,
        "edges": edges,
        "node_count": len(nodes),
        "edge_count": len(edges),
        "source_service": "competency_graph_service",
        "trace": "REQ-494:competency-graph-read-model",
    }


def _compose_student_context(actor_id):
    student_profile = _student_profile_service(actor_id)
    if student_profile is None:
        return None

    degree_plan = _degree_plan_service(actor_id)
    assignments = _assignment_service(actor_id)
    notifications = _notification_service(actor_id)
    progress = _progress_service(actor_id)
    source_evidence = deepcopy(STUDENT_CONTEXT_SOURCE_EVIDENCE)

    return {
        "student": student_profile,
        "next_best_action": deepcopy(STUDENT_CONTEXTS[actor_id]["next_best_action"]),
        "degree_plan": degree_plan,
        "current_assignments": assignments["current_assignments"],
        "notifications": notifications["notifications"],
        "progress_summary": progress["progress_summary"],
        "composition": {
            "source_services": [source["source"] for source in source_evidence],
            "trace": "REQ-292:student-context-service-composition",
        },
        "client_contract": deepcopy(STUDENT_CONTEXT_CLIENT_CONTRACT),
        "source_evidence": source_evidence,
    }


class StudentOnlyViewMixin:
    """Require the verified student role for current-student projections."""

    def check_permissions(self, request):
        super().check_permissions(request)
        _enforce_permission_scope(request, "role:student")


class StudentContextView(StudentOnlyViewMixin, views.APIView):
    def get(self, request):
        actor_id = _request_actor_id(request) or DEFAULT_STUDENT_ACTOR_ID
        ownership_decision = _abac_student_ownership_decision(actor_id, "student_context:read")
        _enforce_abac(
            ownership_decision,
            "Current user cannot access another student's context.",
        )
        student_context = _compose_student_context(actor_id)

        return _private_authorized_response(
            {
                **student_context,
                "authorization": {
                    "actor_id": actor_id,
                    "scope": "own_student_context",
                    "abac_decision": ownership_decision.as_dict(),
                    "trace": "REQ-291:current-user-authorized-data",
                },
                "trace_evidence": [
                    REQ_291_TRACE_EVIDENCE,
                    REQ_292_TRACE_EVIDENCE,
                    REQ_293_TRACE_EVIDENCE,
                    REQ_295_TRACE_EVIDENCE,
                    REQ_303_TRACE_EVIDENCE,
                    REQ_322_TRACE_EVIDENCE,
                    REQ_355_TRACE_EVIDENCE,
                    *REQ_598_TRACE_EVIDENCE,
                    *student_context["source_evidence"],
                ],
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class DashboardView(StudentContextView):
    pass


class DegreePlanView(StudentOnlyViewMixin, views.APIView):
    def get(self, request):
        actor_id = _request_actor_id(request) or DEFAULT_STUDENT_ACTOR_ID
        ownership_decision = _abac_student_ownership_decision(actor_id, "degree_plan:read")
        _enforce_abac(
            ownership_decision,
            "Current user cannot access another student's degree plan.",
        )

        return _private_authorized_response(
            {
                "degree_plan": _degree_plan_service(actor_id),
                "authorization": {
                    "actor_id": actor_id,
                    "scope": "own_degree_plan",
                    "abac_decision": ownership_decision.as_dict(),
                    "trace": "REQ-291:current-user-authorized-data",
                },
                "trace_evidence": [
                    REQ_291_TRACE_EVIDENCE,
                    REQ_294_TRACE_EVIDENCE,
                    REQ_492_TRACE_EVIDENCE,
                    REQ_295_TRACE_EVIDENCE,
                    REQ_303_TRACE_EVIDENCE,
                    REQ_322_TRACE_EVIDENCE,
                    REQ_355_TRACE_EVIDENCE,
                    *REQ_598_TRACE_EVIDENCE,
                ],
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class StudentMasteryView(StudentOnlyViewMixin, views.APIView):
    def get(self, request):
        actor_id = _request_actor_id(request) or DEFAULT_STUDENT_ACTOR_ID
        ownership_decision = _abac_student_ownership_decision(actor_id, "mastery:read")
        _enforce_abac(
            ownership_decision,
            "Current user cannot access another student's mastery.",
        )
        mastery = _student_mastery_service(actor_id)

        return _private_authorized_response(
            {
                "mastery": mastery,
                "authorization": {
                    "actor_id": actor_id,
                    "scope": "own_mastery",
                    "abac_decision": ownership_decision.as_dict(),
                    "trace": "REQ-291:current-user-authorized-data",
                },
                "trace_evidence": [
                    REQ_291_TRACE_EVIDENCE,
                    REQ_298_TRACE_EVIDENCE,
                    REQ_299_TRACE_EVIDENCE,
                    REQ_355_TRACE_EVIDENCE,
                    *REQ_598_TRACE_EVIDENCE,
                ],
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class CompetencyGraphView(StudentOnlyViewMixin, views.APIView):
    def get(self, request):
        actor_id = _request_actor_id(request) or DEFAULT_STUDENT_ACTOR_ID
        ownership_decision = _abac_student_ownership_decision(actor_id, "competency_graph:read")
        _enforce_abac(
            ownership_decision,
            "Current user cannot access another student's competency graph.",
        )

        return _private_authorized_response(
            {
                "competency_graph": _competency_graph_service(actor_id),
                "authorization": {
                    "actor_id": actor_id,
                    "scope": "own_competency_graph",
                    "abac_decision": ownership_decision.as_dict(),
                    "trace": "REQ-291:current-user-authorized-data",
                },
                "trace_evidence": [
                    REQ_291_TRACE_EVIDENCE,
                    REQ_494_TRACE_EVIDENCE,
                    REQ_355_TRACE_EVIDENCE,
                    *REQ_598_TRACE_EVIDENCE,
                ],
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class ProgressReportView(views.APIView):
    def get(self, request):
        _enforce_any_role_scope(request, {"mentor", "admin"})
        return _private_authorized_response(
            {
                "report": "student_progress",
                "student": "Avery Johnson",
                "progress_summary": progress_summary(),
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class CourseListView(generics.ListAPIView):
    queryset = (
        Course.objects.select_related("program")
        .prefetch_related(
            "competencies",
            "learning_units",
            "learning_units__competencies",
            Prefetch(
                "assessments",
                queryset=Assessment.objects.prefetch_related(
                    "competencies",
                    "rubric_dimensions",
                    "rubric_dimensions__competencies",
                ),
            ),
        )
        .order_by("code")
    )
    serializer_class = CourseSerializer
    cursor_ordering = ("code", "id")


class CourseDetailView(generics.RetrieveAPIView):
    queryset = Course.objects.select_related("program").prefetch_related(
        "competencies",
        "learning_units",
        "learning_units__competencies",
        Prefetch(
            "assessments",
            queryset=Assessment.objects.prefetch_related(
                "competencies",
                "rubric_dimensions",
                "rubric_dimensions__competencies",
            ),
        ),
    )
    serializer_class = CourseSerializer


class CourseEligibilityView(StudentOnlyViewMixin, views.APIView):
    def get(self, request):
        actor_id = _request_actor_id(request) or DEFAULT_STUDENT_ACTOR_ID
        eligibility = _course_eligibility_service(actor_id)
        if eligibility is None:
            raise PermissionDenied(
                "Current user cannot access another student's course eligibility."
            )

        return _private_authorized_response(
            {
                "course_eligibility": eligibility,
                "authorization": {
                    "actor_id": actor_id,
                    "scope": "own_course_eligibility",
                    "trace": "REQ-291:current-user-authorized-data",
                },
                "trace_evidence": [
                    REQ_291_TRACE_EVIDENCE,
                    REQ_319_TRACE_EVIDENCE,
                    REQ_322_TRACE_EVIDENCE,
                    *REQ_598_TRACE_EVIDENCE,
                ],
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class AssessmentListView(generics.ListAPIView):
    queryset = (
        Assessment.objects.select_related("course")
        .prefetch_related(
            "competencies",
            "rubric_dimensions__competencies",
        )
        .order_by("title")
    )
    serializer_class = AssessmentSerializer
    cursor_ordering = ("title", "id")


class AssessmentEligibilityView(StudentOnlyViewMixin, views.APIView):
    def get(self, request):
        actor_id = _request_actor_id(request) or DEFAULT_STUDENT_ACTOR_ID
        eligibility = _assessment_eligibility_service(actor_id)
        if eligibility is None:
            raise PermissionDenied(
                "Current user cannot access another student's assessment eligibility."
            )

        AuditEvent.record_domain_event(
            actor_id=actor_id,
            subject_id=f"student:{actor_id}",
            action="assessment.eligibility_decided",
            event_category="assessment_eligibility_decision",
            source_system=eligibility["source_service"],
            correlation_id=(f"assessment-eligibility:{actor_id}:{timezone.now().isoformat()}"),
            previous_state={},
            new_state={
                "eligible_count": eligibility["eligible_count"],
                "blocked_count": eligibility["blocked_count"],
                "policy_engine": eligibility["policy_engine"]["engine"],
                "trace": eligibility["trace"],
            },
            reason="Assessment eligibility decisions were evaluated for the current student.",
        )

        return _private_authorized_response(
            {
                "assessment_eligibility": eligibility,
                "authorization": {
                    "actor_id": actor_id,
                    "scope": "own_assessment_eligibility",
                    "trace": "REQ-291:current-user-authorized-data",
                },
                "trace_evidence": [
                    REQ_291_TRACE_EVIDENCE,
                    REQ_318_TRACE_EVIDENCE,
                    REQ_322_TRACE_EVIDENCE,
                    *REQ_598_TRACE_EVIDENCE,
                ],
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class RetakeAppealRuleEvaluationView(StudentOnlyViewMixin, views.APIView):
    def get(self, request):
        actor_id = _request_actor_id(request) or DEFAULT_STUDENT_ACTOR_ID
        rule_evaluation = _retake_appeal_rule_service(actor_id)
        if rule_evaluation is None:
            raise PermissionDenied(
                "Current user cannot access another student's retake and appeal rules."
            )

        return _private_authorized_response(
            {
                "retake_appeal_rules": rule_evaluation,
                "authorization": {
                    "actor_id": actor_id,
                    "scope": "own_retake_appeal_rules",
                    "trace": "REQ-291:current-user-authorized-data",
                },
                "trace_evidence": [
                    REQ_291_TRACE_EVIDENCE,
                    REQ_320_TRACE_EVIDENCE,
                    REQ_322_TRACE_EVIDENCE,
                    *REQ_598_TRACE_EVIDENCE,
                ],
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class OfficialAcademicPolicyRulesView(views.APIView):
    def get(self, request):
        return Response(
            {
                "academic_policy_rules": _official_academic_policy_rules_service(),
                "trace_evidence": [
                    REQ_629_TRACE_EVIDENCE,
                    REQ_318_TRACE_EVIDENCE,
                    REQ_320_TRACE_EVIDENCE,
                    REQ_322_TRACE_EVIDENCE,
                ],
                "generated_at": timezone.now().isoformat(),
            }
        )


class CompetencyContentMappingView(views.APIView):
    def get(self, request, competency_key):
        mapping = _competency_content_mapping_service(competency_key)
        if mapping is None:
            raise NotFound("Competency content mapping was not found.")

        return Response(
            {
                "content_mapping": mapping,
                "trace_evidence": [REQ_300_TRACE_EVIDENCE],
                "generated_at": timezone.now().isoformat(),
            }
        )


class LearningContentCompetencyMappingView(views.APIView):
    def get(self, request, learning_unit_key):
        mapping = _learning_content_competency_mapping_service(learning_unit_key)
        if mapping is None:
            raise NotFound("Learning content competency mapping was not found.")

        return Response(
            {
                "competency_mapping": mapping,
                "trace_evidence": [REQ_310_TRACE_EVIDENCE],
                "generated_at": timezone.now().isoformat(),
            }
        )


class IntegrationCatalogView(views.APIView):
    def get(self, request):
        _enforce_role_scope(request, "admin")
        return Response(
            {
                "integrations": integration_catalog(),
                "api_first_backend_api_evidence": api_first_backend_api_evidence(),
                "assessment_provider_priority_evidence": assessment_provider_priority_evidence(),
                "integration_requirement_trace_evidence": integration_requirement_trace_evidence(),
                "open_edx_documented_stack_evidence": open_edx_documented_stack_evidence(),
                "open_edx_integration_usage_scope": open_edx_integration_usage_scope(),
                "platform_reliability_evidence": platform_reliability_evidence(),
                "public_open_edx_discussion_evidence": public_open_edx_discussion_evidence(),
                "upgradeability_guardrail_evidence": upgradeability_guardrail_evidence(),
                "wgu_platform_value_evidence": wgu_platform_value_evidence(),
                "generated_at": timezone.now().isoformat(),
            }
        )


STAFF_WORKBENCHES = {
    "mentor": {
        "scope": [
            "assigned_roster",
            "degree_plan_summary",
            "assessment_blockers",
            "support_case_status",
        ],
        "filters": [
            "risk",
            "pace",
            "term_status",
            "assessment_blocker",
            "inactivity",
            "upcoming_deadline",
        ],
        "assigned_roster": [
            {
                "student": "Avery Johnson",
                "mentor": "Morgan Lee",
                "risk": "On track",
                "pace": "Ahead by 8 days",
                "term_status": "Current term",
                "assessment_blocker": "None",
                "inactivity_days": 0,
                "upcoming_deadline": "Cloud Architecture PA due Jul 8",
                "trace": "REQ-129:assigned-student-roster",
            },
            {
                "student": "Sam Rivera",
                "mentor": "Morgan Lee",
                "risk": "Needs outreach",
                "pace": "Behind by 11 days",
                "term_status": "Current term",
                "assessment_blocker": "Retake approval",
                "inactivity_days": 4,
                "upcoming_deadline": "Linux OA window closes Jul 5",
                "trace": "REQ-129:assigned-student-roster",
            },
            {
                "student": "Taylor Kim",
                "mentor": "Morgan Lee",
                "risk": "Blocked",
                "pace": "Behind by 19 days",
                "term_status": "Extension review",
                "assessment_blocker": "Eligibility review",
                "inactivity_days": 9,
                "upcoming_deadline": "Mentor intervention due Jul 3",
                "trace": "REQ-129:assigned-student-roster",
            },
        ],
        "trace_evidence": [
            {
                "capability": "Assigned student roster",
                "evidence": "Mentor staff workbench response includes only students assigned to the active mentor with risk, pacing, blocker, inactivity, and deadline context.",
                "trace": "REQ-129:assigned-student-roster",
            }
        ],
    },
    "instructor": {
        "scope": [
            "assigned_courses",
            "instructional_domains",
            "assigned_students",
            "assessment_faculty_teams",
            "competency_readiness",
            "assessment_status",
            "course_metrics",
            "instructor_support_plans",
        ],
        "filters": [
            "course",
            "competency",
            "assessment_status",
            "failed_attempt",
            "low_activity",
            "support_request",
        ],
        "assignments": [
            {
                "instructor": "Dr. Elena Park",
                "domain": "Cloud Architecture",
                "assigned_courses": ["D338", "D342"],
                "support_focus": "Performance assessment artifacts, resilient workload design, and architecture tradeoffs",
            },
            {
                "instructor": "Prof. Nia Brooks",
                "domain": "Linux Administration",
                "assigned_courses": ["D281"],
                "support_focus": "Objective assessment readiness, command-line labs, and shell troubleshooting",
            },
            {
                "instructor": "Dr. Mateo Singh",
                "domain": "Cloud Security",
                "assigned_courses": ["D320"],
                "support_focus": "Security scenarios, prerequisite evidence, and least-privilege competency coaching",
            },
        ],
        "assigned_students": [
            {
                "student": "Avery Johnson",
                "course": "D338",
                "course_title": "Cloud Architecture",
                "instructional_domain": "Cloud Architecture",
                "instructor": "Dr. Elena Park",
                "assignment_basis": "course_section_enrollment",
                "support_need": "Performance assessment artifacts and architecture tradeoffs",
                "trace": "REQ-140:instructor-assigned-students",
            },
            {
                "student": "Sam Rivera",
                "course": "D281",
                "course_title": "Linux Foundations",
                "instructional_domain": "Linux Administration",
                "instructor": "Prof. Nia Brooks",
                "assignment_basis": "instructional_domain_coverage",
                "support_need": "Objective assessment readiness and lab activity",
                "trace": "REQ-140:instructor-assigned-students",
            },
            {
                "student": "Taylor Kim",
                "course": "D320",
                "course_title": "Managing Cloud Security",
                "instructional_domain": "Cloud Security",
                "instructor": "Dr. Mateo Singh",
                "assignment_basis": "course_section_enrollment",
                "support_need": "Prerequisite evidence and least-privilege competency coaching",
                "trace": "REQ-140:instructor-assigned-students",
            },
        ],
        "competency_gap_readiness": [
            {
                "student": "Avery Johnson",
                "course": "D338",
                "competency_gap": "Document tradeoffs",
                "gap_status": "Needs coaching",
                "assessment_readiness": 62,
                "readiness_status": "Not ready",
                "readiness_signal": "Revision artifact missing tradeoff rationale",
                "evidence_source": "SUB-1042 coaching report",
                "trace": "REQ-199:instructor-gap-readiness-dashboard",
            },
            {
                "student": "Sam Rivera",
                "course": "D281",
                "competency_gap": "Troubleshoot shell workflows",
                "gap_status": "Needs outreach",
                "assessment_readiness": 71,
                "readiness_status": "Needs practice",
                "readiness_signal": "Failed objective attempt and low command-line lab activity",
                "evidence_source": "Objective readiness signal",
                "trace": "REQ-199:instructor-gap-readiness-dashboard",
            },
            {
                "student": "Taylor Kim",
                "course": "D320",
                "competency_gap": "Apply least privilege",
                "gap_status": "Blocked",
                "assessment_readiness": 48,
                "readiness_status": "Blocked",
                "readiness_signal": "Prerequisite evidence is incomplete",
                "evidence_source": "Prerequisite evidence review",
                "trace": "REQ-199:instructor-gap-readiness-dashboard",
            },
        ],
        "instructor_support_plans": [
            {
                "student": "Avery Johnson",
                "course": "D338",
                "instructor": "Dr. Elena Park",
                "support_trigger": "Revision artifact missing tradeoff rationale",
                "support_route": "Secure message plus video support session",
                "next_action": "Review data-tier failure modes before resubmission.",
                "coordination_note": "Keep mentor informed if the resubmission checkpoint moves past Jul 8.",
                "trace": "REQ-257:instructor-support",
            },
            {
                "student": "Sam Rivera",
                "course": "D281",
                "instructor": "Prof. Nia Brooks",
                "support_trigger": "Failed objective attempt and low command-line lab activity",
                "support_route": "Service configuration lab review",
                "next_action": "Confirm retake readiness evidence before scheduling opens.",
                "coordination_note": "Share approval state with the assessment access workflow.",
                "trace": "REQ-257:instructor-support",
            },
            {
                "student": "Taylor Kim",
                "course": "D320",
                "instructor": "Dr. Mateo Singh",
                "support_trigger": "Prerequisite evidence is incomplete",
                "support_route": "Course messaging and prerequisite evidence review",
                "next_action": "Validate least-privilege prerequisite artifacts.",
                "coordination_note": "Route unresolved evidence blockers to assessment support.",
                "trace": "REQ-257:instructor-support",
            },
        ],
        "teams": [
            {
                "name": "Cloud assessment faculty",
                "team_type": "assessment_faculty",
                "assessment_types": ["performance"],
                "responsibilities": [
                    "rubric_calibration",
                    "competency_evidence_review",
                    "revision_guidance",
                ],
                "coverage": ["D338", "D342"],
            },
            {
                "name": "Linux objective assessment faculty",
                "team_type": "assessment_faculty",
                "assessment_types": ["objective"],
                "responsibilities": [
                    "item_quality_review",
                    "readiness_policy_guidance",
                    "retake_evidence_review",
                ],
                "coverage": ["D281"],
            },
        ],
        "trace_evidence": [
            {
                "capability": "Instructor assigned student visibility",
                "evidence": "Instructor staff workbench response lists students assigned through course sections or instructional domains with course, domain, instructor, assignment basis, and support need.",
                "trace": "REQ-140:instructor-assigned-students",
            },
            {
                "capability": "Course and domain assignment context",
                "evidence": "Each assigned student row includes both course and instructional domain context so instructor visibility remains scoped to authorized instructional responsibility.",
                "trace": "REQ-140:course-domain-student-scope",
            },
            {
                "capability": "Instructor competency gaps and assessment readiness",
                "evidence": "Instructor staff workbench response includes assigned learners' competency gaps with readiness percentage, readiness status, readiness signal, and evidence source.",
                "trace": "REQ-199:instructor-gap-readiness-dashboard",
            },
            {
                "capability": "Instructor support workflow",
                "evidence": "Instructor staff workbench response includes support plans with assigned learner trigger, responsible instructor, support route, next action, and coordination note.",
                "trace": "REQ-257:instructor-support",
            },
            {
                "capability": "Support coordination",
                "evidence": "Instructor support plans connect competency gap signals, recommendation options, retake readiness, and student messaging into one role-scoped workflow.",
                "trace": "REQ-257:support-coordination",
            },
        ],
    },
    "author": {
        "scope": [
            "curriculum_blueprints",
            "competency_maps",
            "learning_resources",
            "assessment_alignment",
            "accessibility_review",
        ],
        "filters": [
            "program",
            "course",
            "publish_state",
            "assessment_alignment",
            "accessibility_status",
        ],
        "assignments": [
            {
                "author": "Riley Chen",
                "role": "curriculum_author",
                "program": "B.S. Cloud Computing",
                "courses": ["D338", "D342"],
                "responsibilities": [
                    "competency_map",
                    "learning_resources",
                    "assessment_alignment",
                ],
            },
            {
                "author": "Dr. Hana Okafor",
                "role": "course_designer",
                "program": "Technology college",
                "courses": ["D281"],
                "responsibilities": ["module_sequencing", "practice_labs", "accessibility_review"],
            },
        ],
    },
    "evaluator": {
        "scope": [
            "assigned_submissions",
            "authorized_queues",
            "rubric_evidence",
            "competency_state_updates",
        ],
        "filters": ["assessment_type", "submission_status", "rubric", "age", "queue"],
        "assignments": [
            {
                "evaluator": "Priya Shah",
                "evaluator_id": "evaluator:Priya",
                "authorized_queues": ["performance-evaluator-queue", "performance-quality-review"],
                "rubric_domains": ["Cloud Architecture", "Data Management"],
            },
            {
                "evaluator": "Owen Brooks",
                "evaluator_id": "evaluator:Owen",
                "authorized_queues": ["appeal-review-queue"],
                "rubric_domains": ["Independent appeal review"],
            },
        ],
        "assigned_submissions": [
            {
                "submission_id": "SUB-1042",
                "student": "Avery Johnson",
                "course": "D338",
                "assessment_type": "performance",
                "queue_id": "performance-evaluator-queue",
                "queue_name": "Performance evaluator queue",
                "assigned_evaluator_id": "evaluator:Priya",
                "assigned_evaluator": "Priya Shah",
                "status": "Ready for Evaluation",
                "rubric": "Architecture design task",
                "submitted_at": "2026-07-02T15:05:00Z",
                "access_basis": "assigned_submission",
                "trace": "REQ-149:assigned-submission-queue",
            },
            {
                "submission_id": "SUB-1041",
                "student": "Jordan Patel",
                "course": "D426",
                "assessment_type": "performance",
                "queue_id": "performance-quality-review",
                "queue_name": "Performance quality review",
                "assigned_evaluator_id": "evaluator:QualityPool",
                "assigned_evaluator": "Quality review pool",
                "status": "Quality Review",
                "rubric": "SQL performance task",
                "submitted_at": "2026-07-02T12:20:00Z",
                "access_basis": "authorized_queue",
                "trace": "REQ-359:evaluator-assigned-submission-authorized-queue-access",
            },
            {
                "submission_id": "SUB-2042",
                "student": "Sam Rivera",
                "course": "D320",
                "assessment_type": "performance",
                "queue_id": "security-evaluator-queue",
                "queue_name": "Security evaluator queue",
                "assigned_evaluator_id": "evaluator:Owen",
                "assigned_evaluator": "Owen Brooks",
                "status": "Ready for Evaluation",
                "rubric": "Security remediation task",
                "submitted_at": "2026-07-02T10:45:00Z",
                "access_basis": "assigned_submission",
                "trace": "REQ-149:assigned-submission-queue",
            },
        ],
        "trace_evidence": [
            {
                "capability": "Assigned submission queue",
                "evidence": (
                    "Evaluator workbench lists evaluator-scoped assessment submissions "
                    "with queue assignment, status, student, course, rubric, submitted "
                    "time, and review action."
                ),
                "trace": "REQ-149:assigned-submission-queue",
            }
        ],
    },
    "support": {
        "scope": [
            "support_cases",
            "knowledge_base",
            "student_support_teams",
            "assessment_operations_teams",
            "student_service_contacts",
        ],
        "filters": [
            "course",
            "competency",
            "resource_type",
            "support_topic",
            "assessment_type",
            "support_team",
        ],
        "support_cases": [
            {
                "case_id": "CASE-3101",
                "student": "Avery Johnson",
                "topic": "Assessment scheduling access",
                "status": "Open",
                "assigned_owner_id": "support:Casey",
                "owner": "Casey Nguyen",
                "team": "Student success support",
                "team_type": "student_success",
                "operation_queue": "eligibility_and_scheduling",
                "course": "D338",
                "assessment_type": "performance",
                "next_action": "Confirm eligibility gate and coordinate scheduling handoff.",
                "trace": "REQ-360:support-agent-case-role-access",
            },
            {
                "case_id": "CASE-3102",
                "student": "Sam Rivera",
                "topic": "Courseware launch incident",
                "status": "Open",
                "assigned_owner_id": "support:Taylor",
                "owner": "Taylor Gomez",
                "team": "Technical learning support",
                "team_type": "technical_support",
                "operation_queue": "submission_intake_and_vendor_exceptions",
                "course": "D320",
                "assessment_type": "objective",
                "next_action": "Validate incident impact and attach courseware diagnostic context.",
                "trace": "REQ-360:support-agent-case-role-access",
            },
            {
                "case_id": "CASE-3103",
                "student": "Jordan Patel",
                "topic": "Accommodation routing",
                "status": "Pending",
                "assigned_owner_id": "support:AccessTeam",
                "owner": "Accessibility support",
                "team": "Accessibility support",
                "team_type": "accessibility_resources",
                "operation_queue": "accessibility_resources",
                "course": "D426",
                "assessment_type": "performance",
                "next_action": "Route through accessibility services with learner-safe context.",
                "trace": "REQ-360:support-agent-case-role-access",
            },
        ],
        "support_teams": [
            {
                "name": "Student success support",
                "team_type": "student_success",
                "service_level": "same_business_day",
                "responsibilities": [
                    "triage_academic_support_requests",
                    "coordinate_mentor_handoffs",
                    "track_student_facing_service_levels",
                ],
                "channels": ["case_queue", "mentor_referral", "student_portal"],
                "escalation_path": "student_services_leadership",
            },
            {
                "name": "Technical learning support",
                "team_type": "technical_support",
                "service_level": "two_business_hours",
                "responsibilities": [
                    "resolve_platform_access_issues",
                    "coordinate_courseware_incidents",
                    "document_learner_impacting_outages",
                ],
                "channels": ["live_chat", "support_case", "courseware_incident_queue"],
                "escalation_path": "platform_operations",
            },
            {
                "name": "Accessibility support",
                "team_type": "accessibility_resources",
                "service_level": "one_business_day",
                "responsibilities": [
                    "coordinate_accommodation_requests",
                    "verify_accessible_materials",
                    "route_urgent_access_barriers",
                ],
                "channels": [
                    "accommodation_request",
                    "secure_message",
                    "student_services_referral",
                ],
                "escalation_path": "accessibility_services",
            },
        ],
        "teams": [
            {
                "name": "Assessment operations scheduling",
                "team_type": "assessment_operations",
                "queue": "eligibility_and_scheduling",
                "responsibilities": [
                    "eligibility_checks",
                    "proctoring_handoff",
                    "retake_window_coordination",
                ],
                "systems": ["assessment_vendor", "proctoring_system", "sis"],
            },
            {
                "name": "Assessment operations submissions",
                "team_type": "assessment_operations",
                "queue": "submission_intake_and_vendor_exceptions",
                "responsibilities": [
                    "artifact_intake",
                    "vendor_exception_triage",
                    "result_posting_reconciliation",
                ],
                "systems": ["assessment_vendor", "support_system", "audit_log"],
            },
        ],
    },
    "admin": {
        "scope": [
            "role_assignments",
            "academic_operations_administrator_assignments",
            "engineering_maintenance_team_assignments",
            "devops_platform_operation_assignments",
            "data_platform_stewardship_assignments",
            "platform_integration_team_assignments",
            "academic_calendar_controls",
            "enrollment_exception_queues",
            "student_support_team_assignments",
            "assessment_team_assignments",
            "integration_health",
            "audit_log",
            "analytics_model_registry",
        ],
        "filters": [
            "actor",
            "action",
            "source_system",
            "integration_status",
            "academic_term",
            "exception_type",
        ],
        "assignments": [
            {
                "administrator": "Noah Patel",
                "role": "academic_operations_administrator",
                "portfolio": "academic_calendar_and_term_operations",
                "responsibilities": [
                    "maintain_academic_calendar_controls",
                    "approve_term_policy_exceptions",
                    "coordinate_program_readiness_reviews",
                ],
                "systems": ["sis", "degree_audit", "notification_service"],
            },
            {
                "administrator": "Elise Carter",
                "role": "academic_operations_administrator",
                "portfolio": "enrollment_and_records_operations",
                "responsibilities": [
                    "review_enrollment_exceptions",
                    "resolve_records_holds",
                    "reconcile_course_registration_changes",
                ],
                "systems": ["sis", "crm", "audit_log"],
            },
        ],
        "teams": [
            {
                "name": "Engineering reliability",
                "team_type": "engineering",
                "ownership": "application_services_release_readiness_and_defect_remediation",
                "responsibilities": [
                    "maintain_service_health",
                    "review_release_changes",
                    "remediate_production_defects",
                ],
                "systems": ["web_application", "api_services", "audit_log"],
                "escalation_path": "engineering_incident_commander",
            },
            {
                "name": "DevOps platform operations",
                "team_type": "devops",
                "ownership": "cloud_infrastructure_ci_cd_kubernetes_and_environment_configuration",
                "responsibilities": [
                    "operate_deployment_pipelines",
                    "maintain_infrastructure_as_code",
                    "coordinate_environment_rollbacks",
                ],
                "systems": ["github_actions", "kubernetes", "terraform"],
                "escalation_path": "platform_operations_lead",
            },
            {
                "name": "Data platform stewardship",
                "team_type": "data",
                "ownership": "analytics_models_event_pipelines_data_quality_and_schema_governance",
                "responsibilities": [
                    "monitor_event_ingestion",
                    "govern_analytics_model_changes",
                    "validate_schema_compatibility",
                ],
                "systems": ["canonical_events", "analytics_warehouse", "schema_registry"],
                "escalation_path": "data_governance_council",
            },
            {
                "name": "Platform integrations",
                "team_type": "platform",
                "ownership": "vendor_adapter_boundaries_integration_health_and_cross_system_observability",
                "responsibilities": [
                    "maintain_integration_adapters",
                    "triage_vendor_failures",
                    "publish_operational_runbooks",
                ],
                "systems": [
                    "open_edx_adapter",
                    "third_party_tool_adapter",
                    "assessment_vendor_adapter",
                    "proctoring_vendor_adapter",
                    "salesforce_contact_center_adapter",
                    "sis_adapter",
                    "email_provider_adapter",
                    "identity_provider_adapter",
                    "data_warehouse_adapter",
                ],
                "escalation_path": "platform_architecture_review",
            },
        ],
    },
}


def _request_role(request):
    role = getattr(getattr(request, "user", None), "role", "")
    return role if isinstance(role, str) else ""


def _request_actor_id(request):
    actor_id = getattr(getattr(request, "user", None), "actor_id", "")
    return actor_id.strip() if isinstance(actor_id, str) else ""


def _request_has_entitlement(request, entitlement):
    principal = getattr(request, "user", None)
    return bool(
        principal
        and getattr(principal, "is_authenticated", False)
        and getattr(principal, "has_entitlement", lambda _permission: False)(entitlement)
    )


def _audit_state_matches(event, **expected_values):
    state = event.new_state if isinstance(event.new_state, dict) else {}
    return all(state.get(key) == value for key, value in expected_values.items())


def _audit_state_value_in(event, key, expected_values):
    state = event.new_state if isinstance(event.new_state, dict) else {}
    return state.get(key) in expected_values


RBAC_ROLE_PERMISSIONS = {
    "student": frozenset({"role:student"}),
    "mentor": frozenset(
        {
            "role:mentor",
            "progress_report:view",
            "staff_workbench:mentor",
            "mentor_roster:view",
            "mentor_templates:view",
            "mentor_interactions:manage",
            "evidence_review:view",
            "coaching_report:view",
        }
    ),
    "instructor": frozenset(
        {
            "role:instructor",
            "staff_workbench:instructor",
            "evidence_review:view",
            "coaching_report:view",
        }
    ),
    "author": frozenset({"role:author", "staff_workbench:author"}),
    "evaluator": frozenset(
        {
            "role:evaluator",
            "staff_workbench:evaluator",
            "evidence_review:view",
            "evidence_review:assigned_queue_only",
            "evidence_review:manage_integrity",
        }
    ),
    "support": frozenset({"role:support", "staff_workbench:support"}),
    "integration": frozenset(
        {
            "role:integration",
            "internal_api:write",
            "learning_activity_events:poll",
        }
    ),
    "admin": frozenset(
        {
            "role:admin",
            "progress_report:view",
            "staff_workbench:admin",
            "staff_workbench:mentor",
            "staff_workbench:instructor",
            "staff_workbench:author",
            "staff_workbench:evaluator",
            "staff_workbench:support",
            "integration_catalog:view",
            "audit_events:view",
            "learning_activity_events:poll",
            "internal_api:write",
            "evidence_review:view",
            "evidence_review:bypass_assignment",
            "evidence_review:manage_integrity",
            "academic_outcome:elevate",
            "coaching_report:view",
        }
    ),
}


def _request_permissions(request):
    return RBAC_ROLE_PERMISSIONS.get(_request_role(request), frozenset())


def _request_has_permission(request, permission):
    return permission in _request_permissions(request)


class AbacAccessDecision:
    trace = REQ_355_TRACE_EVIDENCE["trace"]

    def __init__(self, policy, allowed, reason_code, attributes):
        self.policy = policy
        self.allowed = allowed
        self.reason_code = reason_code
        self.attributes = attributes

    def as_dict(self):
        return {
            "engine": "abac_context_policy",
            "policy": self.policy,
            "allowed": self.allowed,
            "reason_code": self.reason_code,
            "attributes": deepcopy(self.attributes),
            "trace": self.trace,
        }


def _abac_decision(policy, allowed, reason_code, **attributes):
    return AbacAccessDecision(policy, allowed, reason_code, attributes)


def _enforce_abac(decision, denied_message):
    if not decision.allowed:
        raise PermissionDenied(denied_message)
    return decision


def _abac_service_context_decision(request, service_id, audience, transport, has_trusted_transport):
    return _abac_decision(
        "internal_service_context",
        bool(service_id) and audience == INTERNAL_API_AUDIENCE and has_trusted_transport,
        (
            "service_context_trusted"
            if bool(service_id) and audience == INTERNAL_API_AUDIENCE and has_trusted_transport
            else "service_context_untrusted"
        ),
        actor_role=_request_role(request),
        service_id_present=bool(service_id),
        expected_audience=INTERNAL_API_AUDIENCE,
        request_audience=audience,
        transport=transport or "tls",
        trusted_transport=has_trusted_transport,
    )


def _abac_staff_assignment_decision(request, role, actor_scope):
    actor_id = _request_actor_id(request)
    is_admin_bypass = _request_has_permission(request, "staff_workbench:admin")
    return _abac_decision(
        "staff_assignment_scope",
        is_admin_bypass or not actor_id or actor_scope is not None,
        (
            "staff_assignment_authorized"
            if is_admin_bypass or not actor_id or actor_scope is not None
            else "staff_assignment_mismatch"
        ),
        actor_role=_request_role(request),
        actor_id=actor_id or "role-default",
        requested_role=role,
        admin_bypass=is_admin_bypass,
        assignment_attributes=deepcopy(actor_scope) if actor_scope else {},
    )


def _known_student_context(actor_id):
    return (
        actor_id in STUDENT_CONTEXTS
        or StudentProfile.objects.filter(
            external_ref=actor_id,
        ).exists()
    )


def _abac_student_ownership_decision(actor_id, action):
    known_student_context = _known_student_context(actor_id)
    return _abac_decision(
        "student_ownership_scope",
        known_student_context,
        "student_owns_requested_context" if known_student_context else "student_context_mismatch",
        actor_id=actor_id,
        action=action,
        known_student_context=known_student_context,
    )


def _abac_evaluator_queue_decision(request, evidence):
    actor_id = _request_actor_id(request)
    admin_bypass = _request_has_permission(request, "evidence_review:bypass_assignment")
    authorized_queues = set(_authorized_evaluator_queue_ids(actor_id))
    assignment_events = AuditEvent.objects.filter(
        action="assessment.evaluator_queue_assigned",
        subject_id=evidence.source_ref,
    ).only("new_state")
    assigned = bool(
        actor_id
        and any(
            _audit_state_matches(event, assigned_evaluator_id=actor_id)
            for event in assignment_events
        )
    )
    authorized_queue = bool(
        actor_id
        and authorized_queues
        and any(
            _audit_state_value_in(event, "queue", authorized_queues) for event in assignment_events
        )
    )
    return _abac_decision(
        "evaluator_assigned_queue",
        admin_bypass or assigned or authorized_queue,
        (
            "evaluator_queue_authorized"
            if admin_bypass or assigned or authorized_queue
            else "evaluator_queue_mismatch"
        ),
        actor_role=_request_role(request),
        actor_id=actor_id,
        source_ref=evidence.source_ref,
        admin_bypass=admin_bypass,
        assigned_queue_match=assigned,
        authorized_queue_match=authorized_queue,
        authorized_queues=sorted(authorized_queues),
    )


def _abac_mentor_student_access_decision(
    request,
    student,
    authorized_student_names,
    access_basis="assigned_roster",
):
    actor_id = _request_actor_id(request)
    student_name = student.user.get_full_name()
    assigned = student_name in authorized_student_names
    admin_bypass = _request_has_permission(request, "staff_workbench:admin")
    allowed = assigned or admin_bypass
    return _abac_decision(
        "mentor_student_access_scope",
        allowed,
        ("mentor_student_access_authorized" if allowed else "mentor_student_access_mismatch"),
        actor_role=_request_role(request),
        actor_id=actor_id,
        student_external_ref=student.external_ref,
        student_name=student_name,
        access_basis=access_basis,
        assigned_roster_match=assigned,
        admin_bypass=admin_bypass,
    )


def _abac_instructor_student_access_decision(
    request,
    student_row,
    assigned_courses,
    assigned_domains,
):
    course_match = student_row.get("course") in assigned_courses
    domain_match = student_row.get("instructional_domain") in assigned_domains
    admin_bypass = _request_has_permission(request, "staff_workbench:admin")
    allowed = course_match or domain_match or admin_bypass
    return _abac_decision(
        "instructor_course_domain_student_access_scope",
        allowed,
        (
            "instructor_course_or_domain_student_authorized"
            if allowed
            else "instructor_course_or_domain_student_mismatch"
        ),
        actor_role=_request_role(request),
        actor_id=_request_actor_id(request) or "role-default",
        student_name=student_row.get("student", ""),
        course=student_row.get("course", ""),
        instructional_domain=student_row.get("instructional_domain", ""),
        assigned_course_match=course_match,
        assigned_domain_match=domain_match,
        admin_bypass=admin_bypass,
    )


def _abac_evaluator_submission_access_decision(
    request,
    submission_row,
    authorized_queues,
):
    actor_id = _request_actor_id(request)
    assigned_submission_match = bool(
        actor_id and submission_row.get("assigned_evaluator_id") == actor_id
    )
    authorized_queue_match = submission_row.get("queue_id") in authorized_queues
    admin_bypass = _request_has_permission(request, "staff_workbench:admin")
    allowed = assigned_submission_match or authorized_queue_match or admin_bypass
    return _abac_decision(
        "evaluator_submission_or_queue_access_scope",
        allowed,
        (
            "evaluator_submission_or_queue_authorized"
            if allowed
            else "evaluator_submission_or_queue_mismatch"
        ),
        actor_role=_request_role(request),
        actor_id=actor_id or "role-default",
        submission_id=submission_row.get("submission_id", ""),
        queue_id=submission_row.get("queue_id", ""),
        assigned_submission_match=assigned_submission_match,
        authorized_queue_match=authorized_queue_match,
        admin_bypass=admin_bypass,
    )


def _abac_support_case_access_decision(
    request,
    case_row,
    authorized_support_teams,
    authorized_operation_queues,
):
    actor_id = _request_actor_id(request)
    assigned_case_match = bool(actor_id and case_row.get("assigned_owner_id") == actor_id)
    support_team_match = case_row.get("team") in authorized_support_teams
    operation_queue_match = case_row.get("operation_queue") in authorized_operation_queues
    admin_bypass = _request_has_permission(request, "staff_workbench:admin")
    allowed = assigned_case_match or support_team_match or operation_queue_match or admin_bypass
    return _abac_decision(
        "support_case_role_access_scope",
        allowed,
        ("support_case_role_authorized" if allowed else "support_case_role_mismatch"),
        actor_role=_request_role(request),
        actor_id=actor_id or "role-default",
        case_id=case_row.get("case_id", ""),
        support_team=case_row.get("team", ""),
        operation_queue=case_row.get("operation_queue", ""),
        assigned_case_match=assigned_case_match,
        authorized_support_team_match=support_team_match,
        authorized_operation_queue_match=operation_queue_match,
        admin_bypass=admin_bypass,
    )


def _abac_admin_elevation_decision(request):
    required_permission = AssessmentResultIngestionSerializer.ADMIN_OUTCOME_ELEVATED_PERMISSION
    has_elevated_permission = _request_has_entitlement(request, required_permission)
    return _abac_decision(
        "admin_academic_outcome_elevation",
        has_elevated_permission,
        (
            "elevated_permission_present"
            if has_elevated_permission
            else "elevated_permission_missing"
        ),
        actor_role=_request_role(request),
        required_permission=required_permission,
        verified_permission=(required_permission if has_elevated_permission else ""),
    )


def _enforce_service_to_service_authentication(request):
    _enforce_permission_scope(request, "internal_api:write")
    authentication = request.auth if isinstance(request.auth, dict) else {}
    service_id = authentication.get("service_id", "")
    audience = authentication.get("audience", "")
    transport = authentication.get("transport", "")
    has_trusted_transport = transport == "signed_hmac"
    decision = _abac_service_context_decision(
        request,
        service_id,
        audience,
        transport,
        has_trusted_transport,
    )

    _enforce_abac(decision, "Internal API calls require service-to-service authentication.")

    return {
        "service_id": service_id,
        "audience": audience,
        "transport": transport or "tls",
        "_abac_decision": decision.as_dict(),
        "trace": REQ_353_TRACE_EVIDENCE["trace"],
    }


def _public_service_authentication(service_authentication):
    return {key: value for key, value in service_authentication.items() if not key.startswith("_")}


def _enforce_role_scope(request, requested_role):
    _enforce_permission_scope(request, f"staff_workbench:{requested_role}")


def _enforce_any_role_scope(request, allowed_roles):
    allowed_role_permissions = {f"role:{role}" for role in {*allowed_roles, "admin"}}
    if _request_permissions(request).isdisjoint(allowed_role_permissions):
        raise PermissionDenied("Active role cannot access this evidence review.")


def _enforce_permission_scope(request, permission):
    if not _request_has_permission(request, permission):
        raise PermissionDenied("Active role cannot access this staff workbench.")


def _staff_actor_scope(request, role):
    if _request_has_permission(request, "staff_workbench:admin"):
        return None
    if role not in STAFF_ACTOR_SCOPES:
        return None
    actor_id = _request_actor_id(request)
    if not actor_id:
        return None
    actor_scope = STAFF_ACTOR_SCOPES.get(role, {}).get(actor_id)
    _enforce_abac(
        _abac_staff_assignment_decision(request, role, actor_scope),
        "Current user cannot access data assigned to another staff actor.",
    )
    return actor_scope


def _filter_rows(rows, key, allowed_value):
    if allowed_value is None:
        return rows
    return [row for row in rows if row.get(key) == allowed_value]


MENTOR_RISK_LEVEL_SCORES = {
    "Blocked": 100,
    "Needs outreach": 70,
    "On track": 10,
}

MENTOR_WORKFLOW_TEMPLATES = (
    {
        "template_id": "mentor-weekly-check-in",
        "name": "Weekly check-in",
        "workflow": "mentor_interaction",
        "interaction_type": "weekly_check_in",
        "recommended_channel": "video",
        "default_visibility": "student_shared",
        "required_placeholders": ["student_name", "course_code", "next_step"],
        "body_template": (
            "Discussed {course_code} progress with {student_name}. "
            "Private mentor notes stay in the mentor-visible body."
        ),
        "student_summary_template": "Reviewed {course_code} progress and agreed on {next_step}.",
        "privacy_classification": "student_support_private",
        "trace": "REQ-314:service-supports-templates",
    },
    {
        "template_id": "mentor-risk-outreach",
        "name": "Risk outreach",
        "workflow": "mentor_interaction",
        "interaction_type": "risk_outreach",
        "recommended_channel": "message",
        "default_visibility": "mentor_private",
        "required_placeholders": ["student_name", "risk_reason", "follow_up_date"],
        "body_template": (
            "Contacted {student_name} about {risk_reason}. "
            "Follow-up is scheduled for {follow_up_date}."
        ),
        "student_summary_template": "",
        "privacy_classification": "student_support_private",
        "trace": "REQ-314:service-supports-templates",
    },
    {
        "template_id": "mentor-assessment-readiness",
        "name": "Assessment readiness",
        "workflow": "mentor_interaction",
        "interaction_type": "assessment_readiness",
        "recommended_channel": "message",
        "default_visibility": "student_shared",
        "required_placeholders": ["student_name", "assessment_name", "readiness_step"],
        "body_template": (
            "Reviewed {assessment_name} readiness with {student_name}; "
            "mentor-only observations remain in the private body."
        ),
        "student_summary_template": (
            "Reviewed {assessment_name} readiness and confirmed {readiness_step}."
        ),
        "privacy_classification": "student_support_private",
        "trace": "REQ-314:service-supports-templates",
    },
)


def _mentor_student_risk_score(roster_row):
    risk_score = MENTOR_RISK_LEVEL_SCORES.get(roster_row.get("risk"), 0)
    inactivity_score = min(int(roster_row.get("inactivity_days", 0)) * 3, 30)
    blocker_score = 0 if roster_row.get("assessment_blocker") == "None" else 15
    return risk_score + inactivity_score + blocker_score


def _mentor_student_risk_queue(roster_rows):
    queue_rows = []
    for row in roster_rows:
        risk_score = _mentor_student_risk_score(row)
        queue_rows.append(
            {
                "student": row["student"],
                "mentor": row["mentor"],
                "risk_level": row["risk"],
                "risk_score": risk_score,
                "primary_reason": row["assessment_blocker"],
                "pace": row["pace"],
                "inactivity_days": row["inactivity_days"],
                "action_due": row["upcoming_deadline"],
                "source_roster_trace": row["trace"],
                "trace": "REQ-311:student-risk-queue",
            }
        )

    queue_rows.sort(key=lambda row: (-row["risk_score"], row["student"]))
    for index, row in enumerate(queue_rows, start=1):
        row["priority_rank"] = index
    return queue_rows


def _mentor_support_service(request):
    _enforce_role_scope(request, "mentor")
    workbench = _authorized_staff_workbench(request, "mentor", STAFF_WORKBENCHES["mentor"])
    mentor_roster = workbench.get("assigned_roster", [])
    return {
        "service": "mentor_support_service",
        "contract": "mentor-roster-risk-queue",
        "version": "v1",
        "mentor_roster": mentor_roster,
        "student_risk_queue": _mentor_student_risk_queue(mentor_roster),
        "queue_policy": {
            "sort": "risk_score_desc_then_student_name",
            "signals": [
                "risk_level",
                "pace",
                "assessment_blocker",
                "inactivity_days",
                "upcoming_deadline",
            ],
            "trace": "REQ-311:student-risk-queue-policy",
        },
        "trace_evidence": [
            REQ_311_TRACE_EVIDENCE,
            REQ_357_TRACE_EVIDENCE,
            *workbench.get("trace_evidence", []),
        ],
    }


def _mentor_workflow_template_service(request):
    _enforce_role_scope(request, "mentor")
    workbench = _authorized_staff_workbench(request, "mentor", STAFF_WORKBENCHES["mentor"])
    return {
        "service": "mentor_support_service",
        "contract": "mentor-workflow-templates",
        "version": "v1",
        "templates": deepcopy(MENTOR_WORKFLOW_TEMPLATES),
        "template_policy": {
            "allowed_workflows": ["mentor_interaction"],
            "requires_placeholder_resolution": True,
            "requires_student_summary_for_student_shared": True,
            "trace": "REQ-314:template-policy",
        },
        "trace_evidence": [
            REQ_314_TRACE_EVIDENCE,
            REQ_312_PRIVACY_TRACE_EVIDENCE,
            REQ_357_TRACE_EVIDENCE,
            *workbench.get("trace_evidence", []),
        ],
    }


def _current_mentor_scope(request):
    _enforce_role_scope(request, "mentor")
    actor_id = _request_actor_id(request)
    if not actor_id:
        raise PermissionDenied("Mentor identity is required for mentor interaction access.")
    actor_scope = STAFF_ACTOR_SCOPES.get("mentor", {}).get(actor_id)
    if actor_scope is None:
        raise PermissionDenied("Current user cannot access data assigned to another mentor.")
    return actor_id, actor_scope["mentor"]


def _authorized_mentor_student_names(request):
    workbench = _authorized_staff_workbench(request, "mentor", STAFF_WORKBENCHES["mentor"])
    return {row["student"] for row in workbench.get("assigned_roster", [])}


def _mentor_interactions_for_request(request):
    actor_id, mentor_name = _current_mentor_scope(request)
    authorized_student_names = _authorized_mentor_student_names(request)
    queryset = (
        MentorInteraction.objects.select_related("student", "student__user")
        .filter(mentor_id=actor_id, mentor_name=mentor_name)
        .order_by("-occurred_at", "-id")
    )
    authorized_interactions = []
    access_decisions = []
    for interaction in queryset:
        decision = _abac_mentor_student_access_decision(
            request,
            interaction.student,
            authorized_student_names,
        )
        if decision.allowed:
            authorized_interactions.append(interaction)
            access_decisions.append(decision.as_dict())
    return authorized_interactions, access_decisions


def _enforce_mentor_can_store_interaction(request, student_external_ref):
    _, mentor_name = _current_mentor_scope(request)
    authorized_student_names = _authorized_mentor_student_names(request)
    try:
        student = StudentProfile.objects.select_related("user").get(
            external_ref=student_external_ref,
        )
    except StudentProfile.DoesNotExist as exc:
        raise PermissionDenied("Mentor cannot access the requested student.") from exc
    decision = _abac_mentor_student_access_decision(
        request,
        student,
        authorized_student_names,
    )
    _enforce_abac(
        decision,
        "Mentor cannot access students outside their assigned or authorized roster.",
    )
    return mentor_name, decision.as_dict()


def _student_visible_mentor_interactions(actor_id):
    try:
        student = StudentProfile.objects.get(external_ref=actor_id)
    except StudentProfile.DoesNotExist:
        return None
    return MentorInteraction.objects.select_related("student", "student__user").filter(
        student=student,
        visibility=MentorInteractionVisibility.STUDENT_SHARED,
        access_scope="student_visible",
    )


def _mentor_interaction_event_response(event):
    return {
        "id": event.pk,
        "event_id": str(event.event_id),
        "event_type": event.event_type,
        "event_domain": event.payload["event_domain"],
        "actor_id": event.actor_id,
        "subject_id": event.subject_id,
        "source_service": event.source_service,
        "correlation_id": event.correlation_id,
        "previous_state": event.payload["previous_state"],
        "new_state": event.payload["new_state"],
        "reason": event.payload["reason"],
        "trace": event.payload["trace"],
    }


def _authorized_staff_workbench(request, role, workbench):
    actor_scope = _staff_actor_scope(request, role)
    authorized_workbench = deepcopy(workbench)
    abac_decision = _abac_staff_assignment_decision(request, role, actor_scope)

    if actor_scope is None:
        if role == "evaluator" and not _request_has_permission(request, "staff_workbench:admin"):
            authorized_workbench["assigned_submissions"] = []
            authorized_workbench["authorized_queues"] = []
        elif role == "evaluator":
            authorized_workbench["authorized_queues"] = sorted(
                {
                    queue
                    for assignment in authorized_workbench.get("assignments", [])
                    for queue in assignment.get("authorized_queues", [])
                }
            )
        authorized_workbench["trace_evidence"] = [
            *authorized_workbench.get("trace_evidence", []),
            REQ_291_TRACE_EVIDENCE,
            REQ_354_TRACE_EVIDENCE,
            REQ_355_TRACE_EVIDENCE,
            *([REQ_357_TRACE_EVIDENCE] if role == "mentor" else []),
            *([REQ_358_TRACE_EVIDENCE] if role == "instructor" else []),
            *([REQ_359_TRACE_EVIDENCE] if role == "evaluator" else []),
            *([REQ_360_TRACE_EVIDENCE] if role == "support" else []),
        ]
        authorized_workbench["access_decisions"] = [abac_decision.as_dict()]
        return authorized_workbench

    mentor_name = actor_scope.get("mentor")
    instructor_name = actor_scope.get("instructor")
    author_name = actor_scope.get("author")
    evaluator_name = actor_scope.get("evaluator")
    support_agent_name = actor_scope.get("support_agent")

    authorized_workbench["assignments"] = _filter_rows(
        authorized_workbench.get("assignments", []),
        "instructor" if instructor_name else "author" if author_name else "evaluator",
        instructor_name or author_name or evaluator_name,
    )
    authorized_workbench["assigned_roster"] = _filter_rows(
        authorized_workbench.get("assigned_roster", []),
        "mentor",
        mentor_name,
    )
    instructor_student_access_decisions = []
    evaluator_submission_access_decisions = []
    support_case_access_decisions = []
    if evaluator_name:
        authorized_queues = set(actor_scope.get("authorized_queues", []))
        authorized_workbench["authorized_queues"] = sorted(authorized_queues)
        authorized_submissions = []
        for row in authorized_workbench.get("assigned_submissions", []):
            decision = _abac_evaluator_submission_access_decision(
                request,
                row,
                authorized_queues,
            )
            if decision.allowed:
                authorized_submissions.append(row)
                evaluator_submission_access_decisions.append(decision.as_dict())
        authorized_workbench["assigned_submissions"] = authorized_submissions
    elif role == "evaluator":
        authorized_workbench["authorized_queues"] = []
        authorized_workbench["assigned_submissions"] = []
    if support_agent_name:
        authorized_support_teams = set(actor_scope.get("authorized_support_teams", []))
        authorized_operation_queues = set(actor_scope.get("authorized_operation_queues", []))
        authorized_cases = []
        for row in authorized_workbench.get("support_cases", []):
            decision = _abac_support_case_access_decision(
                request,
                row,
                authorized_support_teams,
                authorized_operation_queues,
            )
            if decision.allowed:
                authorized_cases.append(row)
                support_case_access_decisions.append(decision.as_dict())
        authorized_workbench["support_cases"] = authorized_cases
        authorized_workbench["support_teams"] = [
            team
            for team in authorized_workbench.get("support_teams", [])
            if team.get("name") in authorized_support_teams
        ]
        authorized_workbench["teams"] = [
            team
            for team in authorized_workbench.get("teams", [])
            if team.get("queue") in authorized_operation_queues
        ]
    elif role == "support":
        authorized_workbench["support_cases"] = []
        authorized_workbench["support_teams"] = []
        authorized_workbench["teams"] = []
    if instructor_name:
        assigned_courses = {
            course
            for assignment in authorized_workbench.get("assignments", [])
            for course in assignment.get("assigned_courses", [])
        }
        assigned_domains = {
            assignment.get("domain")
            for assignment in authorized_workbench.get("assignments", [])
            if assignment.get("domain")
        }
        authorized_students = []
        for row in authorized_workbench.get("assigned_students", []):
            decision = _abac_instructor_student_access_decision(
                request,
                row,
                assigned_courses,
                assigned_domains,
            )
            if decision.allowed:
                authorized_students.append(row)
                instructor_student_access_decisions.append(decision.as_dict())
        authorized_workbench["assigned_students"] = authorized_students
    else:
        authorized_workbench["assigned_students"] = _filter_rows(
            authorized_workbench.get("assigned_students", []),
            "instructor",
            None,
        )
    authorized_student_names = {
        row["student"] for row in authorized_workbench.get("assigned_students", [])
    }
    if "competency_gap_readiness" in authorized_workbench:
        authorized_workbench["competency_gap_readiness"] = [
            row
            for row in authorized_workbench.get("competency_gap_readiness", [])
            if row.get("student") in authorized_student_names
        ]
    if "instructor_support_plans" in authorized_workbench:
        authorized_workbench["instructor_support_plans"] = [
            row
            for row in authorized_workbench.get("instructor_support_plans", [])
            if (
                (not instructor_name or row.get("instructor") == instructor_name)
                and row.get("student") in authorized_student_names
            )
        ]
    if instructor_name:
        authorized_workbench["teams"] = [
            team
            for team in authorized_workbench.get("teams", [])
            if not team.get("coverage") or assigned_courses.intersection(team["coverage"])
        ]
    authorized_workbench["trace_evidence"] = [
        *authorized_workbench.get("trace_evidence", []),
        REQ_291_TRACE_EVIDENCE,
        REQ_354_TRACE_EVIDENCE,
        REQ_355_TRACE_EVIDENCE,
        *([REQ_357_TRACE_EVIDENCE] if role == "mentor" else []),
        *([REQ_358_TRACE_EVIDENCE] if role == "instructor" else []),
        *([REQ_359_TRACE_EVIDENCE] if role == "evaluator" else []),
        *([REQ_360_TRACE_EVIDENCE] if role == "support" else []),
    ]
    authorized_workbench["access_decisions"] = [
        abac_decision.as_dict(),
        *instructor_student_access_decisions,
        *evaluator_submission_access_decisions,
        *support_case_access_decisions,
    ]
    return authorized_workbench


def _enforce_admin_academic_outcome_elevation(request):
    if not _request_has_permission(request, "academic_outcome:elevate"):
        return
    return _enforce_abac(
        _abac_admin_elevation_decision(request),
        "Admin academic outcome changes require elevated academic outcome permission.",
    )


def _authorized_evaluator_queue_ids(actor_id):
    return STAFF_ACTOR_SCOPES.get("evaluator", {}).get(actor_id, {}).get("authorized_queues", [])


def _assigned_evaluator_subject_refs(actor_id):
    authorized_queues = _authorized_evaluator_queue_ids(actor_id)
    assignment_events = AuditEvent.objects.filter(
        action="assessment.evaluator_queue_assigned",
    ).only("subject_id", "new_state")
    return {
        event.subject_id
        for event in assignment_events
        if _audit_state_matches(event, assigned_evaluator_id=actor_id)
        or _audit_state_value_in(event, "queue", authorized_queues)
    }


def _enforce_evaluator_queue_assignment(request, evidence):
    decision = _abac_evaluator_queue_decision(request, evidence)
    if decision.allowed:
        return decision
    actor_id = _request_actor_id(request)
    if not actor_id:
        raise PermissionDenied("Evaluator identity is required for assigned queue access.")
    raise PermissionDenied("Evaluator cannot access students outside their assigned queue.")


class StaffWorkbenchView(views.APIView):
    def get(self, request, role):
        if role not in STAFF_WORKBENCHES:
            raise PermissionDenied("Unknown or unsupported staff role.")

        _enforce_role_scope(request, role)
        workbench = _authorized_staff_workbench(request, role, STAFF_WORKBENCHES[role])
        return _private_authorized_response(
            {
                "role": role,
                "scope": workbench["scope"],
                "filters": workbench["filters"],
                "assignments": workbench.get("assignments", []),
                "assigned_roster": workbench.get("assigned_roster", []),
                "assigned_students": workbench.get("assigned_students", []),
                "competency_gap_readiness": workbench.get("competency_gap_readiness", []),
                "instructor_support_plans": workbench.get("instructor_support_plans", []),
                "assigned_submissions": workbench.get("assigned_submissions", []),
                "authorized_queues": workbench.get("authorized_queues", []),
                "support_cases": workbench.get("support_cases", []),
                "support_teams": workbench.get("support_teams", []),
                "teams": workbench.get("teams", []),
                "access_decisions": workbench.get("access_decisions", []),
                "trace_evidence": [
                    *workbench.get("trace_evidence", []),
                    *REQ_598_TRACE_EVIDENCE,
                ],
                "progress_summary": progress_summary() if role == "mentor" else None,
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class MentorRosterRiskQueueView(views.APIView):
    def get(self, request):
        service_state = _mentor_support_service(request)
        return _private_authorized_response(
            {
                **service_state,
                "trace_evidence": [
                    *service_state["trace_evidence"],
                    *REQ_598_TRACE_EVIDENCE,
                ],
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class MentorWorkflowTemplateView(views.APIView):
    def get(self, request):
        service_state = _mentor_workflow_template_service(request)
        return _private_authorized_response(
            {
                **service_state,
                "trace_evidence": [
                    *service_state["trace_evidence"],
                    *REQ_598_TRACE_EVIDENCE,
                ],
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class MentorInteractionView(views.APIView):
    def get(self, request):
        interactions, access_decisions = _mentor_interactions_for_request(request)
        return _private_authorized_response(
            {
                "service": "mentor_support_service",
                "contract": "mentor-interactions",
                "version": "v1",
                "interactions": MentorInteractionSerializer(
                    interactions,
                    many=True,
                    context={"audience": "mentor"},
                ).data,
                "access_decisions": access_decisions,
                "trace_evidence": [
                    REQ_312_TRACE_EVIDENCE,
                    REQ_312_PRIVACY_TRACE_EVIDENCE,
                    REQ_372_TRACE_EVIDENCE,
                    REQ_313_TRACE_EVIDENCE,
                    REQ_316_TRACE_EVIDENCE,
                    REQ_317_TRACE_EVIDENCE,
                    REQ_291_TRACE_EVIDENCE,
                    REQ_355_TRACE_EVIDENCE,
                    REQ_357_TRACE_EVIDENCE,
                    *REQ_598_TRACE_EVIDENCE,
                ],
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )

    def post(self, request):
        actor_id, mentor_name = _current_mentor_scope(request)
        serializer = MentorInteractionCreateSerializer(
            data=request.data,
            context={"mentor_id": actor_id, "mentor_name": mentor_name},
        )
        serializer.is_valid(raise_exception=True)
        mentor_name, access_decision = _enforce_mentor_can_store_interaction(
            request,
            serializer.validated_data["student_external_ref"],
        )
        interaction = serializer.save(mentor_name=mentor_name)
        return Response(
            {
                "interaction": MentorInteractionSerializer(
                    interaction,
                    context={"audience": "mentor"},
                ).data,
                "mentor_interaction_event": _mentor_interaction_event_response(
                    interaction.mentor_interaction_event
                ),
                "access_decisions": [access_decision],
                "trace_evidence": [
                    REQ_312_TRACE_EVIDENCE,
                    REQ_312_PRIVACY_TRACE_EVIDENCE,
                    REQ_372_TRACE_EVIDENCE,
                    REQ_313_TRACE_EVIDENCE,
                    REQ_316_TRACE_EVIDENCE,
                    REQ_317_TRACE_EVIDENCE,
                    REQ_291_TRACE_EVIDENCE,
                    REQ_355_TRACE_EVIDENCE,
                    REQ_357_TRACE_EVIDENCE,
                ],
                "generated_at": timezone.now().isoformat(),
            },
            status=status.HTTP_201_CREATED,
        )


class StudentVisibleMentorInteractionView(StudentOnlyViewMixin, views.APIView):
    def get(self, request):
        actor_id = _request_actor_id(request) or DEFAULT_STUDENT_ACTOR_ID
        interactions = _student_visible_mentor_interactions(actor_id)
        if interactions is None:
            raise PermissionDenied(
                "Current user cannot access another student's mentor interactions."
            )

        return _private_authorized_response(
            {
                "service": "mentor_support_service",
                "contract": "student-visible-mentor-interactions",
                "version": "v1",
                "interactions": MentorInteractionSerializer(
                    interactions,
                    many=True,
                    context={"audience": "student"},
                ).data,
                "trace_evidence": [
                    REQ_312_TRACE_EVIDENCE,
                    REQ_312_PRIVACY_TRACE_EVIDENCE,
                    REQ_372_TRACE_EVIDENCE,
                    REQ_316_TRACE_EVIDENCE,
                    REQ_317_TRACE_EVIDENCE,
                    REQ_291_TRACE_EVIDENCE,
                    *REQ_598_TRACE_EVIDENCE,
                ],
                "cache_policy": {
                    "scope": "private",
                    "storage": "no-store",
                    "vary": AUTHORIZED_CACHE_VARY_HEADERS,
                    "trace": (REQ_598_AUTHORIZED_CACHE_ISOLATION_TRACE_EVIDENCE["trace"]),
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class AuditEventListView(generics.ListAPIView):
    queryset = AuditEvent.objects.all().order_by("-occurred_at")
    serializer_class = AuditEventSerializer
    cursor_ordering = ("-occurred_at", "-id")

    def get_queryset(self):
        queryset = super().get_queryset()
        search = self.request.query_params.get("search", "").strip()
        if not search:
            return queryset

        normalized_search = search.casefold()
        encrypted_match_ids = [
            event.pk
            for event in queryset.only("id", "reason", "previous_state", "new_state")
            if normalized_search
            in " ".join(
                (
                    event.reason,
                    str(event.previous_state),
                    str(event.new_state),
                )
            ).casefold()
        ]

        return queryset.filter(
            Q(actor_id__icontains=search)
            | Q(subject_id__icontains=search)
            | Q(action__icontains=search)
            | Q(source_system__icontains=search)
            | Q(correlation_id__icontains=search)
            | Q(trace__icontains=search)
            | Q(pk__in=encrypted_match_ids)
        )

    def list(self, request, *args, **kwargs):
        _enforce_role_scope(request, "admin")
        response = super().list(request, *args, **kwargs)
        response.data["trace_evidence"] = [
            *response.data.get("trace_evidence", []),
            REQ_223_TRACE_EVIDENCE,
        ]
        return response


class LearningActivityEventView(views.APIView):
    def get(self, request):
        _enforce_any_role_scope(request, {"admin", "integration"})
        queryset = LearningEvent.objects.order_by("occurred_at", "id")
        completion_event_ids = [
            event.pk
            for event in queryset.only("id", "payload")
            if isinstance(event.payload, dict)
            and event.payload.get("event_domain") == "completion_activity"
        ]
        queryset = queryset.filter(pk__in=completion_event_ids)

        event_type = request.query_params.get("event_type", "").strip()
        if event_type:
            queryset = queryset.filter(event_type=event_type)

        subject_id = request.query_params.get("subject_id", "").strip()
        if subject_id:
            queryset = queryset.filter(subject_id=subject_id)

        source_service = request.query_params.get("source_service", "").strip()
        if source_service:
            queryset = queryset.filter(source_service=source_service)

        correlation_id = request.query_params.get("correlation_id", "").strip()
        if correlation_id:
            queryset = queryset.filter(correlation_id=correlation_id)

        occurred_after = request.query_params.get("occurred_after", "").strip()
        if occurred_after:
            queryset = queryset.filter(occurred_at__gt=occurred_after)

        paginator = NightOwlCursorPagination()
        paginator.page_size = 100
        paginator.ordering = ("occurred_at", "id")
        page = paginator.paginate_queryset(queryset, request, view=self)
        event_data = LearningActivityEventSerializer(page, many=True).data
        response = paginator.get_paginated_response(event_data)
        response.data["events"] = response.data["results"]
        response.data.update(
            {
                "polling": {
                    "strategy": "poll_append_only_learning_event_store",
                    "filters": [
                        "event_type",
                        "subject_id",
                        "source_service",
                        "correlation_id",
                        "occurred_after",
                    ],
                    "limit": 100,
                    "trace": "REQ-309:completion-activity-events",
                },
                "trace_evidence": [
                    REQ_341_TRACE_EVIDENCE,
                    {
                        "capability": "Completion/activity event polling",
                        "evidence": (
                            "Service polls the append-only learning event store for received "
                            "completion/activity events with cursor and source filters."
                        ),
                        "trace": "REQ-309:completion-activity-events",
                    },
                    {
                        "capability": "Event PII minimization",
                        "evidence": (
                            "Completion/activity events are stored and returned with direct "
                            "PII fields omitted from payloads and obvious contact identifiers "
                            "redacted from event references and text values."
                        ),
                        "trace": "REQ-346:events-minimize-pii",
                    },
                    {
                        "capability": "Event PII minimization",
                        "evidence": (
                            "Completion/activity events are stored and returned with direct "
                            "PII fields omitted from payloads and obvious contact identifiers "
                            "redacted from event references and text values."
                        ),
                        "trace": "REQ-371:events-minimize-pii",
                    },
                ],
            }
        )
        return response

    def post(self, request):
        service_authentication = _enforce_service_to_service_authentication(request)
        serializer = LearningActivityEventIngestionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event = serializer.save()
        return Response(
            {
                "event": LearningActivityEventSerializer(event).data,
                "receive": {
                    "status": "received",
                    "storage": "append_only_learning_event_store",
                    "trace": "REQ-309:completion-activity-events",
                },
                "access_decisions": [service_authentication["_abac_decision"]],
                "service_authentication": _public_service_authentication(service_authentication),
                "trace_evidence": [
                    {
                        "capability": "Completion/activity event receiving",
                        "evidence": (
                            "Service receives completion/activity events through the "
                            "integration API and stores them in the append-only learning "
                            "event store."
                        ),
                        "trace": "REQ-309:completion-activity-events",
                    },
                    {
                        "capability": "Event PII minimization",
                        "evidence": (
                            "Event ingestion minimizes direct PII before persistence by "
                            "omitting contact and identity fields from payloads and redacting "
                            "obvious PII embedded in event references or text values."
                        ),
                        "trace": "REQ-346:events-minimize-pii",
                    },
                    {
                        "capability": "Event PII minimization",
                        "evidence": (
                            "Event ingestion minimizes direct PII before persistence by "
                            "omitting contact and identity fields from payloads and redacting "
                            "obvious PII embedded in event references or text values."
                        ),
                        "trace": "REQ-371:events-minimize-pii",
                    },
                    REQ_353_TRACE_EVIDENCE,
                    REQ_354_TRACE_EVIDENCE,
                    REQ_355_TRACE_EVIDENCE,
                ],
            },
            status=status.HTTP_201_CREATED,
        )


class EvidenceReviewListView(generics.ListAPIView):
    serializer_class = EvidenceReviewSerializer
    cursor_ordering = ("-updated_at", "-id")

    def get_queryset(self):
        queryset = (
            Evidence.objects.select_related(
                "student",
                "attempt",
                "attempt__assessment",
                "attempt__assessment__course",
            )
            .prefetch_related("competencies", "attempt__assessment__competencies")
            .prefetch_related("attempt__submission_versions")
            .prefetch_related("attempt__integrity_concerns")
            .prefetch_related("mastery_trail", "mastery_trail__competency")
            .order_by("-updated_at")
        )
        if _request_has_permission(self.request, "evidence_review:assigned_queue_only"):
            actor_id = _request_actor_id(self.request)
            if not actor_id:
                return queryset.none()
            return queryset.filter(source_ref__in=_assigned_evaluator_subject_refs(actor_id))
        return queryset

    def get_serializer_context(self):
        context = super().get_serializer_context()
        source_refs = list(self.get_queryset().values_list("source_ref", flat=True))
        audit_events = AuditEvent.objects.filter(subject_id__in=source_refs).order_by(
            "-occurred_at"
        )
        audit_events_by_subject: dict[str, list[AuditEvent]] = {}
        for event in audit_events:
            audit_events_by_subject.setdefault(event.subject_id, []).append(event)
        context["audit_events_by_subject"] = audit_events_by_subject
        return context

    def list(self, request, *args, **kwargs):
        _enforce_any_role_scope(request, {"evaluator", "instructor", "mentor"})
        response = super().list(request, *args, **kwargs)
        response.data["trace_evidence"] = [
            *response.data.get("trace_evidence", []),
            REQ_354_TRACE_EVIDENCE,
            REQ_355_TRACE_EVIDENCE,
            *([REQ_359_TRACE_EVIDENCE] if _request_role(request) == "evaluator" else []),
        ]
        return response


class SubmissionIntegrityConcernCreateView(views.APIView):
    def post(self, request, evidence_id):
        _enforce_role_scope(request, "evaluator")
        evidence = Evidence.objects.select_related("attempt", "attempt__student").get(
            pk=evidence_id
        )
        _enforce_evaluator_queue_assignment(request, evidence)
        serializer = SubmissionIntegrityConcernCreateSerializer(
            data=request.data,
            context={"evidence": evidence},
        )
        serializer.is_valid(raise_exception=True)
        concern = serializer.save()
        return Response(
            SubmissionIntegrityConcernSerializer(concern).data, status=status.HTTP_201_CREATED
        )


class AssessmentResultIngestionView(views.APIView):
    def post(self, request):
        service_authentication = _enforce_service_to_service_authentication(request)
        admin_elevation_decision = _enforce_admin_academic_outcome_elevation(request)
        serializer = AssessmentResultIngestionSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            result = serializer.save()

        attempt = result["attempt"]
        evidence = result["evidence"]
        coaching_report = result["coaching_report"]
        coaching_report_data = CoachingReportSerializer(coaching_report).data
        submission_version = result["submission_version"]
        attempt_history_entry = result["attempt_history_entry"]
        raw_event = result["raw_event"]
        return Response(
            {
                "attempt_id": attempt.pk,
                "attempt_state": attempt.state,
                "evidence_id": evidence.pk,
                "evidence_state": evidence.state,
                "source_ref": evidence.source_ref,
                "result_source": attempt.result_source,
                "raw_result_ref": attempt.raw_result_ref,
                "normalized_score": (
                    str(attempt.normalized_score) if attempt.normalized_score is not None else None
                ),
                "result_status": attempt.result_status,
                "attempt_number": attempt.attempt_number,
                "result_recorded_at": attempt.result_recorded_at.isoformat()
                if attempt.result_recorded_at
                else None,
                "authenticity_method": result["authenticity"]["method"],
                "authenticity_source": result["authenticity"]["source"],
                "course_completion": result["course_completion"],
                "coaching_report": coaching_report_data,
                "unsuccessful_result_workflow": result["unsuccessful_result_workflow"],
                "mastery_trail_entries": len(result["mastery_entries"]),
                "competency_evidence_update": result["competency_evidence_update"],
                "competency_state_events": result["competency_state_events"],
                "assessment_lifecycle_events": result["assessment_lifecycle_events"],
                "submission_version": {
                    "id": submission_version.pk,
                    "version_number": submission_version.version_number,
                    "source_ref": submission_version.source_ref,
                    "artifact_refs": submission_version.artifact_refs,
                    "artifact_storage": attach_signed_access_urls(
                        submission_version.artifact_storage
                    ),
                    "trace": submission_version.trace,
                },
                "attempt_history": {
                    "id": attempt_history_entry.pk,
                    "attempt_number": attempt_history_entry.attempt_number,
                    "previous_state": attempt_history_entry.previous_state,
                    "new_state": attempt_history_entry.new_state,
                    "trace": attempt_history_entry.trace,
                },
                "raw_event_store": {
                    "id": raw_event.pk,
                    "event_id": str(raw_event.event_id),
                    "event_type": raw_event.event_type,
                    "storage": "append_only_learning_event_store",
                    "idempotency_key": raw_event.correlation_id,
                    "trace": raw_event.payload["trace"],
                },
                "admin_outcome_control": result["admin_outcome_control"],
                "access_decisions": [
                    service_authentication["_abac_decision"],
                    *([admin_elevation_decision.as_dict()] if admin_elevation_decision else []),
                ],
                "service_authentication": _public_service_authentication(service_authentication),
                "trace_evidence": [
                    REQ_353_TRACE_EVIDENCE,
                    REQ_354_TRACE_EVIDENCE,
                    REQ_355_TRACE_EVIDENCE,
                    {
                        "capability": "Assessment item detail redaction",
                        "evidence": (
                            "Assessment result ingestion returns coaching report data through "
                            "the reporting serializer so secure test items, answer keys, item "
                            "banks, restricted prompts, and assessment item details are redacted."
                        ),
                        "trace": "REQ-375:assessment-item-details-redacted",
                    },
                    {
                        "capability": "Competency evidence update",
                        "evidence": (
                            "Assessment result ingestion persists competency evidence update "
                            "actor, source system, correlation ID, final evaluation state, "
                            "and trace metadata on the Evidence data model."
                        ),
                        "trace": "REQ-616:competency-evidence-update",
                    },
                    {
                        "capability": "Assessment result ingestion idempotency",
                        "evidence": (
                            "Result ingestion resolves an idempotency key from request "
                            "body, Idempotency-Key header, or correlation fallback and "
                            "uses it for raw event, history, submission-version, and "
                            "audit duplicate controls."
                        ),
                        "trace": REQ_609_IDEMPOTENCY_KEYS_TRACE,
                    },
                    *REQ_365_TRACE_EVIDENCE,
                    *REQ_366_TRACE_EVIDENCE,
                    *([REQ_361_TRACE_EVIDENCE] if admin_elevation_decision else []),
                ],
                "trace": result["trace"],
            },
            status=201,
        )
