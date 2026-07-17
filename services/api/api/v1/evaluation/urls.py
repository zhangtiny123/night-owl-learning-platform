from django.urls import path

from .views import EvaluationQueueView

app_name = "evaluation"

urlpatterns = [
    path("evaluation/queue", EvaluationQueueView.as_view(), name="queue"),
]
