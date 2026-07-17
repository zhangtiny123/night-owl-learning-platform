from django.urls import path

from .views import CourseDetailView, CourseListView, DashboardView, DegreePlanView

app_name = "learning"

urlpatterns = [
    path("me/dashboard", DashboardView.as_view(), name="dashboard"),
    path("me/degree-plan", DegreePlanView.as_view(), name="degree-plan"),
    path("courses", CourseListView.as_view(), name="course-list"),
    path("courses/<int:course_id>", CourseDetailView.as_view(), name="course-detail"),
]
