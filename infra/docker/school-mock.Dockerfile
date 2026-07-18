FROM python:3.12.13-alpine3.23@sha256:601d3d3797e90e2534782e69c85fafb7971b43f24c7b1b079b7e48dd435e458d

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN addgroup -g 10001 -S app \
    && adduser -u 10001 -S -D -H -G app app

COPY --chown=app:app services/school-mock/app.py /app/app.py

USER app
EXPOSE 8081

CMD ["python", "/app/app.py"]
