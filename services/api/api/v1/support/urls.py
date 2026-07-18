from django.urls import path

from .views import (
    MentorInteractionView,
    MentorRosterView,
    MentorStudentView,
    StudentMentorInteractionView,
)

app_name = "support"

urlpatterns = [
    path("me/mentor-interactions", StudentMentorInteractionView.as_view(), name="interactions"),
    path("mentor/roster", MentorRosterView.as_view(), name="mentor-roster"),
    path(
        "mentor/students/<int:student_id>",
        MentorStudentView.as_view(),
        name="mentor-student",
    ),
    path(
        "mentor/students/<int:student_id>/interactions",
        MentorInteractionView.as_view(),
        name="mentor-student-interactions",
    ),
]
