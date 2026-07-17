from django.urls import path

from .views import AssessmentAttemptDetailView, AssessmentListView

app_name = "assessment"

urlpatterns = [
    path("assessments", AssessmentListView.as_view(), name="assessment-list"),
    path(
        "me/assessment-attempts/<int:attempt_id>",
        AssessmentAttemptDetailView.as_view(),
        name="attempt-detail",
    ),
]
