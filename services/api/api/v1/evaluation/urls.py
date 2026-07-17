from django.urls import path

from .views import EvaluationDecisionView, EvaluationQueueView, EvaluationSubmissionView

app_name = "evaluation"

urlpatterns = [
    path("evaluation/queue", EvaluationQueueView.as_view(), name="queue"),
    path(
        "evaluation/submissions/<int:submission_id>",
        EvaluationSubmissionView.as_view(),
        name="submission-detail",
    ),
    path(
        "evaluation/submissions/<int:submission_id>/decision",
        EvaluationDecisionView.as_view(),
        name="submission-decision",
    ),
]
