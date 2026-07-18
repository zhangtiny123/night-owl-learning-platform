import json
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
REPOSITORY_ROOT = BASE_DIR.parent.parent
CONTRACT_SCHEMA_ROOT = Path(
    os.getenv(
        "NIGHT_OWL_CONTRACT_SCHEMA_ROOT",
        REPOSITORY_ROOT / "packages" / "schemas",
    )
)

SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "development-only-change-me")


def env_bool(name, default):
    return os.getenv(name, str(default)).lower() in {"1", "true", "yes", "on"}


DEBUG = env_bool("DJANGO_DEBUG", True)
DEPLOYMENT_ENVIRONMENT = os.getenv("NIGHT_OWL_ENVIRONMENT", "local").strip().lower()
if DEPLOYMENT_ENVIRONMENT not in {"local", "staging", "production"}:
    raise ValueError("NIGHT_OWL_ENVIRONMENT must be local, staging, or production.")
ALLOWED_HOSTS = os.getenv("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1,0.0.0.0").split(",")

OIDC_ISSUER_URL = os.getenv("KEYCLOAK_ISSUER_URL", "")
OIDC_JWKS_URL = os.getenv("KEYCLOAK_JWKS_URL", "")
OIDC_AUDIENCE = os.getenv("KEYCLOAK_AUDIENCE", "night-owl-api")
OIDC_STATIC_JWKS_JSON = os.getenv("KEYCLOAK_STATIC_JWKS_JSON", "")
OIDC_JWKS_TIMEOUT_SECONDS = int(os.getenv("KEYCLOAK_JWKS_TIMEOUT_SECONDS", "2"))
OIDC_CLOCK_SKEW_SECONDS = int(os.getenv("KEYCLOAK_CLOCK_SKEW_SECONDS", "30"))
OIDC_ALLOWED_ALGORITHMS = tuple(
    algorithm.strip()
    for algorithm in os.getenv("KEYCLOAK_ALLOWED_ALGORITHMS", "RS256").split(",")
    if algorithm.strip()
)
if not OIDC_ALLOWED_ALGORITHMS or not set(OIDC_ALLOWED_ALGORITHMS).issubset(
    {"RS256", "RS384", "RS512", "ES256", "ES384", "ES512", "PS256", "PS384", "PS512"}
):
    raise ValueError("KEYCLOAK_ALLOWED_ALGORITHMS must contain only asymmetric JWT algorithms.")
OIDC_SUPPORTED_HUMAN_ROLES = (
    "student",
    "mentor",
    "instructor",
    "author",
    "evaluator",
    "support",
    "admin",
)

NIGHT_OWL_SERVICE_AUDIENCE = os.getenv("NIGHT_OWL_SERVICE_AUDIENCE", OIDC_AUDIENCE)
NIGHT_OWL_SERVICE_CLOCK_SKEW_SECONDS = int(os.getenv("NIGHT_OWL_SERVICE_CLOCK_SKEW_SECONDS", "60"))
_service_signing_keys_json = os.getenv("NIGHT_OWL_SERVICE_SIGNING_KEYS", "")
NIGHT_OWL_SERVICE_SIGNING_KEYS = (
    json.loads(_service_signing_keys_json) if _service_signing_keys_json else {}
)
if not isinstance(NIGHT_OWL_SERVICE_SIGNING_KEYS, dict) or not all(
    isinstance(service_id, str) and isinstance(secret, str)
    for service_id, secret in NIGHT_OWL_SERVICE_SIGNING_KEYS.items()
):
    raise ValueError("NIGHT_OWL_SERVICE_SIGNING_KEYS must be a JSON object of string keys.")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "api",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "api.correlation.CorrelationIdMiddleware",
    "api.security.WafRateLimitMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "night_owl_api.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    }
]

WSGI_APPLICATION = "night_owl_api.wsgi.application"

DATABASE_ENGINE = os.getenv("NIGHT_OWL_DATABASE_ENGINE", "django.db.backends.postgresql")
POSTGRES_SSLMODE = os.getenv("POSTGRES_SSLMODE", "prefer")

if DATABASE_ENGINE == "django.db.backends.postgresql":
    DATABASES = {
        "default": {
            "ENGINE": DATABASE_ENGINE,
            "NAME": os.getenv("POSTGRES_DB", "night_owl"),
            "USER": os.getenv("POSTGRES_USER", "night_owl"),
            "PASSWORD": os.getenv("POSTGRES_PASSWORD", ""),
            "HOST": os.getenv("POSTGRES_HOST", "localhost"),
            "PORT": os.getenv("POSTGRES_PORT", "5432"),
            "CONN_MAX_AGE": int(os.getenv("POSTGRES_CONN_MAX_AGE", "60")),
            "OPTIONS": {
                "sslmode": POSTGRES_SSLMODE,
            },
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": DATABASE_ENGINE,
            "NAME": os.getenv("NIGHT_OWL_SQLITE_PATH", BASE_DIR / "db.sqlite3"),
        }
    }

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

CELERY_BROKER_URL = os.getenv("CELERY_BROKER_URL", "redis://localhost:6379/0")
CELERY_RESULT_BACKEND = os.getenv("CELERY_RESULT_BACKEND", CELERY_BROKER_URL)
CELERY_ACCEPT_CONTENT = ["json"]
CELERY_TASK_SERIALIZER = "json"
CELERY_RESULT_SERIALIZER = "json"
CELERY_TASK_TRACK_STARTED = True
CELERY_TASK_ACKS_LATE = True
CELERY_WORKER_PREFETCH_MULTIPLIER = 1
CELERY_TASK_TIME_LIMIT = int(os.getenv("CELERY_TASK_TIME_LIMIT", "900"))
CELERY_TASK_SOFT_TIME_LIMIT = int(os.getenv("CELERY_TASK_SOFT_TIME_LIMIT", "840"))

REDIS_CACHE_URL = os.getenv("REDIS_CACHE_URL", CELERY_BROKER_URL)
REDIS_CACHE_KEY_PREFIX = os.getenv("REDIS_CACHE_KEY_PREFIX", "night-owl")
REDIS_CACHE_TIMEOUT_SECONDS = int(os.getenv("REDIS_CACHE_TIMEOUT_SECONDS", "300"))

NIGHT_OWL_WAF_RATE_LIMIT_ENABLED = env_bool("NIGHT_OWL_WAF_RATE_LIMIT_ENABLED", True)
NIGHT_OWL_RATE_LIMIT_REQUESTS = int(os.getenv("NIGHT_OWL_RATE_LIMIT_REQUESTS", "10000"))
NIGHT_OWL_RATE_LIMIT_WINDOW_SECONDS = int(os.getenv("NIGHT_OWL_RATE_LIMIT_WINDOW_SECONDS", "60"))
NIGHT_OWL_WAF_BLOCKED_QUERY_PATTERN = os.getenv(
    "NIGHT_OWL_WAF_BLOCKED_QUERY_PATTERN",
    r"(?i)(<script|union(?:\s|\+|%20)+select|/\*|\*/|\bor\b(?:\s|\+|%20)+1=1|drop(?:\s|\+|%20)+table)",
)

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": REDIS_CACHE_URL,
        "KEY_PREFIX": REDIS_CACHE_KEY_PREFIX,
        "TIMEOUT": REDIS_CACHE_TIMEOUT_SECONDS,
    }
}

ARTIFACT_OBJECT_STORAGE_BUCKET = os.getenv(
    "ARTIFACT_OBJECT_STORAGE_BUCKET",
    "night-owl-encrypted-artifacts",
)
ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL = os.getenv(
    "ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL",
    "https://s3.amazonaws.com",
)
ARTIFACT_OBJECT_STORAGE_REGION = os.getenv("ARTIFACT_OBJECT_STORAGE_REGION", "us-east-1")
ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE = os.getenv(
    "ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE",
    "virtual",
)
ARTIFACT_OBJECT_STORAGE_ENCRYPTION_ALGORITHM = os.getenv(
    "ARTIFACT_OBJECT_STORAGE_ENCRYPTION_ALGORITHM",
    "aws:kms",
)
ARTIFACT_OBJECT_STORAGE_KMS_KEY_REF = os.getenv(
    "ARTIFACT_OBJECT_STORAGE_KMS_KEY_REF",
    "alias/night-owl-artifact-storage",
)
ARTIFACT_UPLOAD_MAX_FILES = int(os.getenv("ARTIFACT_UPLOAD_MAX_FILES", "3"))
ARTIFACT_UPLOAD_MAX_FILE_BYTES = int(
    os.getenv("ARTIFACT_UPLOAD_MAX_FILE_BYTES", str(5 * 1024 * 1024))
)

EVENT_BUS_PROVIDER = os.getenv("EVENT_BUS_PROVIDER", "sns-sqs")
EVENT_BUS_TOPIC_NAME = os.getenv("EVENT_BUS_TOPIC_NAME", "night-owl-platform-events")
EVENT_BUS_QUEUE_NAME = os.getenv("EVENT_BUS_QUEUE_NAME", "night-owl-platform-events-consumer")
EVENT_BUS_DEAD_LETTER_QUEUE_NAME = os.getenv(
    "EVENT_BUS_DEAD_LETTER_QUEUE_NAME",
    "night-owl-platform-events-dlq",
)
EVENT_BUS_REGION = os.getenv("EVENT_BUS_REGION", "us-east-1")
EVENT_BUS_ENDPOINT_URL = os.getenv("EVENT_BUS_ENDPOINT_URL", "https://sns.us-east-1.amazonaws.com")
EVENT_BUS_SNS_ENDPOINT_URL = os.getenv("EVENT_BUS_SNS_ENDPOINT_URL", "")
EVENT_BUS_SQS_ENDPOINT_URL = os.getenv("EVENT_BUS_SQS_ENDPOINT_URL", "")
EVENT_BUS_TOPIC_ARN = os.getenv("EVENT_BUS_TOPIC_ARN", "")
EVENT_BUS_DLQ_URL = os.getenv("EVENT_BUS_DLQ_URL", "")
EVENT_BUS_REQUEST_TIMEOUT_SECONDS = float(os.getenv("EVENT_BUS_REQUEST_TIMEOUT_SECONDS", "5"))
EVENT_BUS_SDK_MAX_ATTEMPTS = int(os.getenv("EVENT_BUS_SDK_MAX_ATTEMPTS", "2"))
if not 0 < EVENT_BUS_REQUEST_TIMEOUT_SECONDS <= 10:
    raise ValueError("EVENT_BUS_REQUEST_TIMEOUT_SECONDS must be between 0 and 10 seconds.")
if EVENT_BUS_SDK_MAX_ATTEMPTS not in {1, 2, 3}:
    raise ValueError("EVENT_BUS_SDK_MAX_ATTEMPTS must be one, two, or three.")
EVENT_BUS_MAX_RECEIVE_COUNT = int(os.getenv("EVENT_BUS_MAX_RECEIVE_COUNT", "5"))
EVENT_BUS_VISIBILITY_TIMEOUT_SECONDS = int(os.getenv("EVENT_BUS_VISIBILITY_TIMEOUT_SECONDS", "60"))
EVENT_BUS_RETRY_BACKOFF_SECONDS = tuple(
    int(value.strip())
    for value in os.getenv("EVENT_BUS_RETRY_BACKOFF_SECONDS", "30,120,300").split(",")
    if value.strip()
)
EVENT_OUTBOX_BATCH_SIZE = int(os.getenv("EVENT_OUTBOX_BATCH_SIZE", "25"))
EVENT_OUTBOX_MAX_PUBLISH_ATTEMPTS = int(
    os.getenv("EVENT_OUTBOX_MAX_PUBLISH_ATTEMPTS", "3")
)
EVENT_OUTBOX_LEASE_SECONDS = int(os.getenv("EVENT_OUTBOX_LEASE_SECONDS", "120"))
EVENT_OUTBOX_RETRY_BACKOFF_SECONDS = tuple(
    int(value.strip())
    for value in os.getenv("EVENT_OUTBOX_RETRY_BACKOFF_SECONDS", "10,30,120").split(",")
    if value.strip()
)
EVENT_OUTBOX_DISPATCH_INTERVAL_SECONDS = float(
    os.getenv("EVENT_OUTBOX_DISPATCH_INTERVAL_SECONDS", "5")
)
if not EVENT_OUTBOX_RETRY_BACKOFF_SECONDS:
    raise ValueError("EVENT_OUTBOX_RETRY_BACKOFF_SECONDS must contain at least one value.")
if not 1 <= EVENT_OUTBOX_BATCH_SIZE <= 1_000:
    raise ValueError("EVENT_OUTBOX_BATCH_SIZE must be between 1 and 1000.")
if not 1 <= EVENT_OUTBOX_MAX_PUBLISH_ATTEMPTS <= 10:
    raise ValueError("EVENT_OUTBOX_MAX_PUBLISH_ATTEMPTS must be between 1 and 10.")
if EVENT_OUTBOX_LEASE_SECONDS < 30:
    raise ValueError("EVENT_OUTBOX_LEASE_SECONDS must be at least 30 seconds.")
if any(delay < 0 for delay in EVENT_OUTBOX_RETRY_BACKOFF_SECONDS):
    raise ValueError("EVENT_OUTBOX_RETRY_BACKOFF_SECONDS cannot contain negative values.")
if not 1 <= EVENT_OUTBOX_DISPATCH_INTERVAL_SECONDS <= 300:
    raise ValueError("EVENT_OUTBOX_DISPATCH_INTERVAL_SECONDS must be between 1 and 300 seconds.")
CELERY_BEAT_SCHEDULE = {
    "publish-integration-outbox": {
        "task": "api.tasks.publish_integration_outbox",
        "schedule": EVENT_OUTBOX_DISPATCH_INTERVAL_SECONDS,
    }
}

OTEL_SERVICE_NAME = os.getenv("OTEL_SERVICE_NAME", "night-owl-api")
OTEL_EXPORTER_OTLP_ENDPOINT = os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT", "http://otel-collector:4317")
OTEL_TRACES_EXPORTER = os.getenv("OTEL_TRACES_EXPORTER", "otlp")
OTEL_METRICS_EXPORTER = os.getenv("OTEL_METRICS_EXPORTER", "otlp")
OTEL_PROPAGATORS = os.getenv("OTEL_PROPAGATORS", "tracecontext,baggage")
OTEL_PYTHON_LOG_CORRELATION = env_bool("OTEL_PYTHON_LOG_CORRELATION", True)
OTEL_SDK_DISABLED = env_bool("OTEL_SDK_DISABLED", False)
OBSERVABILITY_LOG_PROVIDER = os.getenv("OBSERVABILITY_LOG_PROVIDER", "CloudWatch")
OBSERVABILITY_LOG_GROUP_PREFIX = os.getenv("OBSERVABILITY_LOG_GROUP_PREFIX", "/aws/ecs/night-owl")
OBSERVABILITY_METRICS_PROVIDER = os.getenv("OBSERVABILITY_METRICS_PROVIDER", "Prometheus")
OTEL_PROMETHEUS_EXPORTER_ENDPOINT = os.getenv("OTEL_PROMETHEUS_EXPORTER_ENDPOINT", "0.0.0.0:9464")

ASSESSMENT_RESULT_SIGNING_KEYS = {}
DEFAULT_ASSESSMENT_EVALUATOR_ID = os.getenv("DEFAULT_ASSESSMENT_EVALUATOR_ID", "evaluator:Priya")
DATA_AT_REST_ENCRYPTION_KEY = os.getenv("NIGHT_OWL_DATA_AT_REST_ENCRYPTION_KEY", "")

EMAIL_BACKEND = os.getenv("EMAIL_BACKEND", "django.core.mail.backends.smtp.EmailBackend")
EMAIL_HOST = os.getenv("EMAIL_HOST", "localhost")
EMAIL_PORT = int(os.getenv("EMAIL_PORT", "1025"))
EMAIL_USE_TLS = env_bool("EMAIL_USE_TLS", False)
DEFAULT_FROM_EMAIL = os.getenv("DEFAULT_FROM_EMAIL", "Night Owl <no-reply@night-owl.local>")

READINESS_DEPENDENCIES = {
    name: url
    for name, url in {
        "object_storage": os.getenv("OBJECT_STORAGE_HEALTH_URL", ""),
        "event_bus": os.getenv("EVENT_BUS_HEALTH_URL", ""),
        "identity": os.getenv("IDENTITY_HEALTH_URL", ""),
        "email": os.getenv("EMAIL_HEALTH_URL", ""),
    }.items()
    if url
}
OPTIONAL_READINESS_DEPENDENCIES = {
    name: url
    for name, url in {
        "school_systems": os.getenv("SCHOOL_SYSTEMS_HEALTH_URL", ""),
    }.items()
    if url
}
READINESS_DEPENDENCY_TIMEOUT_SECONDS = float(os.getenv("READINESS_DEPENDENCY_TIMEOUT_SECONDS", "2"))

SCHOOL_SYSTEMS_BASE_URL = os.getenv("SCHOOL_SYSTEMS_BASE_URL", "")
SCHOOL_SYSTEMS_TIMEOUT_SECONDS = float(os.getenv("SCHOOL_SYSTEMS_TIMEOUT_SECONDS", "2"))
SCHOOL_SYSTEMS_MAX_ATTEMPTS = int(os.getenv("SCHOOL_SYSTEMS_MAX_ATTEMPTS", "2"))
SCHOOL_SYSTEMS_MAX_RESPONSE_BYTES = int(os.getenv("SCHOOL_SYSTEMS_MAX_RESPONSE_BYTES", "65536"))
SCHOOL_SYSTEMS_ALLOWED_RESOURCE_ORIGINS = tuple(
    origin.strip().rstrip("/")
    for origin in os.getenv("SCHOOL_SYSTEMS_ALLOWED_RESOURCE_ORIGINS", "").split(",")
    if origin.strip()
)
SCHOOL_SYSTEMS_SNAPSHOT_TTL_SECONDS = int(
    os.getenv("SCHOOL_SYSTEMS_SNAPSHOT_TTL_SECONDS", "900")
)
SCHOOL_SYSTEMS_CIRCUIT_FAILURE_THRESHOLD = int(
    os.getenv("SCHOOL_SYSTEMS_CIRCUIT_FAILURE_THRESHOLD", "3")
)
SCHOOL_SYSTEMS_CIRCUIT_OPEN_SECONDS = int(
    os.getenv("SCHOOL_SYSTEMS_CIRCUIT_OPEN_SECONDS", "60")
)
OPEN_EDX_ADAPTER_BASE_URL = os.getenv("OPEN_EDX_ADAPTER_BASE_URL", "")

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = env_bool("NIGHT_OWL_ENFORCE_HTTPS", not DEBUG)
SECURE_HSTS_SECONDS = int(
    os.getenv(
        "NIGHT_OWL_HSTS_SECONDS",
        "31536000" if SECURE_SSL_REDIRECT else "0",
    )
)
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SESSION_COOKIE_SECURE = SECURE_SSL_REDIRECT
CSRF_COOKIE_SECURE = SECURE_SSL_REDIRECT
SECURE_REFERRER_POLICY = "same-origin"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "api.authentication.SignedServiceAuthentication",
        "api.authentication.OidcJwtAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_PAGINATION_CLASS": "api.pagination.NightOwlCursorPagination",
    "EXCEPTION_HANDLER": "api.errors.night_owl_exception_handler",
    "PAGE_SIZE": 50,
}

LOG_LEVEL = os.getenv("NIGHT_OWL_LOG_LEVEL", "INFO")
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "observability": {
            "()": "api.logging.StructuredJsonFormatter",
        }
    },
    "filters": {
        "secret_redaction": {
            "()": "api.logging.SecretRedactionFilter",
        }
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "filters": ["secret_redaction"],
            "formatter": "observability",
        }
    },
    "root": {
        "handlers": ["console"],
        "level": LOG_LEVEL,
    },
    "loggers": {
        "django.request": {
            "handlers": ["console"],
            "level": LOG_LEVEL,
            "propagate": False,
        },
        "api": {
            "handlers": ["console"],
            "level": LOG_LEVEL,
            "propagate": False,
        },
    },
}
