from django.urls import path

from .views import CurrentPrincipalView

app_name = "identity"

urlpatterns = [
    path("me", CurrentPrincipalView.as_view(), name="me"),
]
