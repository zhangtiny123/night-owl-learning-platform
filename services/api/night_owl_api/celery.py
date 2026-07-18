import os

from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "night_owl_api.settings")

from api.telemetry import configure_telemetry

configure_telemetry(celery=True)
app = Celery("night_owl_api")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()
