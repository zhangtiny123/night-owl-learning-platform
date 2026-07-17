from django.urls import path

from .views import (
    AssessmentArtifactView,
    AssessmentAttemptCreateView,
    AssessmentAttemptDetailView,
    AssessmentListView,
    AssessmentSubmissionCreateView,
)

app_name = "assessment"

urlpatterns = [
    path("assessments", AssessmentListView.as_view(), name="assessment-list"),
    path(
        "assessments/<int:assessment_id>/attempts",
        AssessmentAttemptCreateView.as_view(),
        name="attempt-create",
    ),
    path(
        "me/assessment-attempts/<int:attempt_id>",
        AssessmentAttemptDetailView.as_view(),
        name="attempt-detail",
    ),
    path(
        "me/assessment-attempts/<int:attempt_id>/submissions",
        AssessmentSubmissionCreateView.as_view(),
        name="submission-create",
    ),
    path(
        "assessment-artifacts/<uuid:artifact_id>",
        AssessmentArtifactView.as_view(),
        name="artifact-detail",
    ),
]
