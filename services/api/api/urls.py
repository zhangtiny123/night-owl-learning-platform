from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.health, name="health"),
    path("student-context/me", views.StudentContextView.as_view(), name="student-context-me"),
    path("me/student-context", views.StudentContextView.as_view(), name="student-context"),
    path("me/degree-plan", views.DegreePlanView.as_view(), name="degree-plan"),
    path("me/mastery", views.StudentMasteryView.as_view(), name="student-mastery"),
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
