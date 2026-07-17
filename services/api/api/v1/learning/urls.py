from django.urls import path

from .views import (
    CourseDetailView,
    CourseListView,
    CourseWorkspaceView,
    DashboardView,
    DegreePlanView,
    LearningContextView,
)

app_name = "learning"

urlpatterns = [
    path("me/dashboard", DashboardView.as_view(), name="dashboard"),
    path("me/degree-plan", DegreePlanView.as_view(), name="degree-plan"),
    path("me/learning-context", LearningContextView.as_view(), name="learning-context"),
    path("courses", CourseListView.as_view(), name="course-list"),
    path(
        "courses/<int:course_id>/workspace",
        CourseWorkspaceView.as_view(),
        name="course-workspace",
    ),
    path("courses/<int:course_id>", CourseDetailView.as_view(), name="course-detail"),
]
