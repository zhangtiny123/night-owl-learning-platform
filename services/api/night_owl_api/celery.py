import os

from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "night_owl_api.settings")

app = Celery("night_owl_api")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()
