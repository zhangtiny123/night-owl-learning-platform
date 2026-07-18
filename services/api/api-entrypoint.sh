#!/bin/sh
set -eu

environment="${NIGHT_OWL_ENVIRONMENT:-local}"
if [ "$environment" != "local" ]; then
    python manage.py check --deploy --fail-level ERROR
fi

exec "$@"
