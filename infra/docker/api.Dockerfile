FROM python:3.12.4-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

COPY services/api/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN groupadd --gid 10001 app \
    && useradd --uid 10001 --gid app --no-create-home --shell /usr/sbin/nologin app
COPY --chown=app:app services/api/ .
COPY --chown=app:app packages/schemas/ /app/packages/schemas/

ENV NIGHT_OWL_CONTRACT_SCHEMA_ROOT=/app/packages/schemas

USER app
EXPOSE 8000

CMD ["gunicorn", "night_owl_api.wsgi:application", "--bind", "0.0.0.0:8000", "--access-logfile", "-", "--error-logfile", "-"]
