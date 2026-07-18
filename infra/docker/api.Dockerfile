FROM python:3.12.13-alpine3.23@sha256:601d3d3797e90e2534782e69c85fafb7971b43f24c7b1b079b7e48dd435e458d

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

COPY services/api/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN addgroup -g 10001 -S app \
    && adduser -u 10001 -S -D -H -G app app
COPY --chown=app:app services/api/ .
COPY --chown=app:app packages/schemas/ /app/packages/schemas/

ENV NIGHT_OWL_CONTRACT_SCHEMA_ROOT=/app/packages/schemas

USER app
EXPOSE 8000

ENTRYPOINT ["/bin/sh", "/app/api-entrypoint.sh"]
CMD ["gunicorn", "night_owl_api.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "2", "--threads", "2", "--timeout", "30", "--graceful-timeout", "30", "--keep-alive", "5", "--max-requests", "1000", "--max-requests-jitter", "100", "--access-logfile", "/dev/null", "--error-logfile", "-"]
