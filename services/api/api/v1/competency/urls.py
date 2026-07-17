from django.urls import path

from .views import MasteryView

app_name = "competency"

urlpatterns = [
    path("me/mastery", MasteryView.as_view(), name="mastery"),
]
