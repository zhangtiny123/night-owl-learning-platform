from django.urls import path

from . import views
from .health import liveness, readiness

urlpatterns = [
    path("health/", views.health, name="health"),
    path("health/live/", liveness, name="health-live"),
    path("health/ready/", readiness, name="health-ready"),
    path("core", views.CoreRestEvidenceView.as_view(), name="core-rest-evidence"),
    path(
        "admin/async-workflows",
        views.AsyncWorkflowEvidenceView.as_view(),
        name="async-workflows",
    ),
    path("admin/object-storage", views.ObjectStorageEvidenceView.as_view(), name="object-storage"),
    path("admin/event-bus", views.EventBusEvidenceView.as_view(), name="event-bus"),
    path(
        "admin/opentelemetry",
        views.OpenTelemetryEvidenceView.as_view(),
        name="opentelemetry",
    ),
    path(
        "admin/waf-rate-limiting",
        views.WafRateLimitEvidenceView.as_view(),
        name="waf-rate-limiting",
    ),
    path("admin/openapi", views.OpenApiEvidenceView.as_view(), name="openapi-evidence"),
    path(
        "admin/mobile-ready-apis",
        views.MobileReadyApiEvidenceView.as_view(),
        name="mobile-ready-apis",
    ),
    path("core/programs", views.CoreProgramListCreateView.as_view(), name="core-programs"),
    path(
        "core/programs/<int:pk>",
        views.CoreProgramDetailView.as_view(),
        name="core-program-detail",
    ),
    path("core/courses", views.CoreCourseListCreateView.as_view(), name="core-courses"),
    path(
        "core/courses/<int:pk>",
        views.CoreCourseDetailView.as_view(),
        name="core-course-detail",
    ),
    path(
        "core/competencies",
        views.CoreCompetencyListCreateView.as_view(),
        name="core-competencies",
    ),
    path(
        "core/competencies/<int:pk>",
        views.CoreCompetencyDetailView.as_view(),
        name="core-competency-detail",
    ),
    path(
        "core/learning-units",
        views.CoreLearningUnitListCreateView.as_view(),
        name="core-learning-units",
    ),
    path(
        "core/learning-units/<int:pk>",
        views.CoreLearningUnitDetailView.as_view(),
        name="core-learning-unit-detail",
    ),
    path(
        "core/assessments",
        views.CoreAssessmentListCreateView.as_view(),
        name="core-assessments",
    ),
    path(
        "core/assessments/<int:pk>",
        views.CoreAssessmentDetailView.as_view(),
        name="core-assessment-detail",
    ),
    path(
        "core/assessment-attempts",
        views.CoreAssessmentAttemptListCreateView.as_view(),
        name="core-assessment-attempts",
    ),
    path(
        "core/assessment-attempts/<int:pk>",
        views.CoreAssessmentAttemptDetailView.as_view(),
        name="core-assessment-attempt-detail",
    ),
    path(
        "core/assessment-attempts/<int:attempt_id>/submission-versions",
        views.CoreAssessmentSubmissionCreateView.as_view(),
        name="core-assessment-submissions",
    ),
    path(
        "core/assessment-attempts/<int:attempt_id>/retake-requests",
        views.CoreAssessmentRetakeRequestCreateView.as_view(),
        name="core-assessment-retake-requests",
    ),
    path(
        "core/assessment-attempts/<int:attempt_id>/retake-approvals",
        views.CoreAssessmentRetakeApprovalCreateView.as_view(),
        name="core-assessment-retake-approvals",
    ),
    path(
        "core/assessment-attempts/<int:attempt_id>/appeals",
        views.CoreAssessmentAppealRequestCreateView.as_view(),
        name="core-assessment-appeals",
    ),
    path(
        "core/degree-plans",
        views.CoreDegreePlanListCreateView.as_view(),
        name="core-degree-plans",
    ),
    path(
        "core/degree-plans/<int:pk>",
        views.CoreDegreePlanDetailView.as_view(),
        name="core-degree-plan-detail",
    ),
    path(
        "core/degree-plan-items",
        views.CoreDegreePlanItemListCreateView.as_view(),
        name="core-degree-plan-items",
    ),
    path(
        "core/degree-plan-items/<int:pk>",
        views.CoreDegreePlanItemDetailView.as_view(),
        name="core-degree-plan-item-detail",
    ),
    path("student-context/me", views.StudentContextView.as_view(), name="student-context-me"),
    path("me/student-context", views.StudentContextView.as_view(), name="student-context"),
    path("me/degree-plan", views.DegreePlanView.as_view(), name="degree-plan"),
    path("me/mastery", views.StudentMasteryView.as_view(), name="student-mastery"),
    path("me/competency-graph", views.CompetencyGraphView.as_view(), name="competency-graph"),
    path("me/dashboard", views.DashboardView.as_view(), name="dashboard"),
    path("courses", views.CourseListView.as_view(), name="courses"),
    path("courses/<int:pk>", views.CourseDetailView.as_view(), name="course-detail"),
    path(
        "me/courses/eligibility",
        views.CourseEligibilityView.as_view(),
        name="course-eligibility",
    ),
    path(
        "competencies/<str:competency_key>/content",
        views.CompetencyContentMappingView.as_view(),
        name="competency-content",
    ),
    path(
        "learning-units/<str:learning_unit_key>/competencies",
        views.LearningContentCompetencyMappingView.as_view(),
        name="learning-content-competencies",
    ),
    path("assessments", views.AssessmentListView.as_view(), name="assessments"),
    path(
        "me/assessments/eligibility",
        views.AssessmentEligibilityView.as_view(),
        name="assessment-eligibility",
    ),
    path(
        "me/assessments/retake-appeal-rules",
        views.RetakeAppealRuleEvaluationView.as_view(),
        name="retake-appeal-rules",
    ),
    path(
        "academic-policy/rules",
        views.OfficialAcademicPolicyRulesView.as_view(),
        name="official-academic-policy-rules",
    ),
    path(
        "integrations/assessment-results",
        views.AssessmentResultIngestionView.as_view(),
        name="assessment-result-ingestion",
    ),
    path(
        "integrations/activity-events",
        views.LearningActivityEventView.as_view(),
        name="learning-activity-events",
    ),
    path("evidence/review", views.EvidenceReviewListView.as_view(), name="evidence-review"),
    path(
        "evidence/review/<int:evidence_id>/integrity-concerns",
        views.SubmissionIntegrityConcernCreateView.as_view(),
        name="submission-integrity-concern",
    ),
    path("staff/<str:role>/workbench", views.StaffWorkbenchView.as_view(), name="staff-workbench"),
    path(
        "staff/mentor/roster-risk-queue",
        views.MentorRosterRiskQueueView.as_view(),
        name="mentor-roster-risk-queue",
    ),
    path(
        "staff/mentor/templates",
        views.MentorWorkflowTemplateView.as_view(),
        name="mentor-workflow-templates",
    ),
    path(
        "staff/mentor/interactions",
        views.MentorInteractionView.as_view(),
        name="mentor-interactions",
    ),
    path(
        "me/mentor-interactions",
        views.StudentVisibleMentorInteractionView.as_view(),
        name="student-visible-mentor-interactions",
    ),
    path("reports/progress", views.ProgressReportView.as_view(), name="progress-report"),
    path("admin/integrations", views.IntegrationCatalogView.as_view(), name="integrations"),
    path("admin/audit-events", views.AuditEventListView.as_view(), name="audit-events"),
]
