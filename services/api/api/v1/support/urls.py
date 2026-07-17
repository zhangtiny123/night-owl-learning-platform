from django.urls import path

from .views import StudentMentorInteractionView

app_name = "support"

urlpatterns = [
    path("me/mentor-interactions", StudentMentorInteractionView.as_view(), name="interactions"),
]
