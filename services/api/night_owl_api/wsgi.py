import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "night_owl_api.settings")

from api.telemetry import configure_telemetry

configure_telemetry(django=True)
application = get_wsgi_application()
