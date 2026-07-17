from django.urls import path

from .views import PlatformHealthView

app_name = "operations"

urlpatterns = [
    path("admin/platform-health", PlatformHealthView.as_view(), name="platform-health"),
]
