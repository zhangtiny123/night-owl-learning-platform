from django.urls import path

from .views import AuditEventListView

app_name = "audit"

urlpatterns = [
    path("admin/audit-events", AuditEventListView.as_view(), name="event-list"),
]
