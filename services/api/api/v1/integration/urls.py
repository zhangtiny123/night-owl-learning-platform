from django.urls import path

from .views import ActivityEventView

app_name = "integration"

urlpatterns = [
    path("integrations/activity-events", ActivityEventView.as_view(), name="activity-events"),
]
