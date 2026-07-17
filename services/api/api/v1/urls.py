from django.urls import include, path

app_name = "v1"

urlpatterns = [
    path("", include("api.v1.identity.urls")),
    path("", include("api.v1.learning.urls")),
    path("", include("api.v1.competency.urls")),
    path("", include("api.v1.assessment.urls")),
    path("", include("api.v1.evaluation.urls")),
    path("", include("api.v1.support.urls")),
    path("", include("api.v1.audit.urls")),
    path("", include("api.v1.operations.urls")),
    path("", include("api.v1.integration.urls")),
]
