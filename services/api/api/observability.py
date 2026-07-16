from django.conf import settings

REQ_415_OTEL_INSTRUMENTATION_TRACE = "REQ-415:opentelemetry-instrumentation"
REQ_415_OTEL_EXPORTER_TRACE = "REQ-415:otlp-exporter-configuration"
REQ_415_OTEL_VALIDATION_TRACE = "REQ-415:target-validation"
REQ_424_CLOUDWATCH_TRACE = "REQ-424:cloudwatch-logs"
REQ_424_PROMETHEUS_TRACE = "REQ-424:prometheus-metrics"
REQ_424_TARGET_VALIDATION_TRACE = "REQ-424:target-validation"

DEFAULT_OTEL_SERVICE_NAME = "night-owl-api"
DEFAULT_OTEL_EXPORTER_OTLP_ENDPOINT = "http://otel-collector:4317"
DEFAULT_OTEL_TRACES_EXPORTER = "otlp"
DEFAULT_OTEL_METRICS_EXPORTER = "otlp"
DEFAULT_OBSERVABILITY_LOG_PROVIDER = "CloudWatch"
DEFAULT_OBSERVABILITY_LOG_GROUP_PREFIX = "/aws/ecs/night-owl"
DEFAULT_OBSERVABILITY_METRICS_PROVIDER = "Prometheus"
DEFAULT_OTEL_PROMETHEUS_EXPORTER_ENDPOINT = "0.0.0.0:9464"


def opentelemetry_config() -> dict[str, str]:
    return {
        "service_name": getattr(settings, "OTEL_SERVICE_NAME", DEFAULT_OTEL_SERVICE_NAME),
        "exporter_otlp_endpoint": getattr(
            settings,
            "OTEL_EXPORTER_OTLP_ENDPOINT",
            DEFAULT_OTEL_EXPORTER_OTLP_ENDPOINT,
        ),
        "traces_exporter": getattr(
            settings,
            "OTEL_TRACES_EXPORTER",
            DEFAULT_OTEL_TRACES_EXPORTER,
        ),
        "metrics_exporter": getattr(
            settings,
            "OTEL_METRICS_EXPORTER",
            DEFAULT_OTEL_METRICS_EXPORTER,
        ),
        "propagators": getattr(settings, "OTEL_PROPAGATORS", "tracecontext,baggage"),
        "credential_policy": "deployment-secret-only",
        "trace": REQ_415_OTEL_INSTRUMENTATION_TRACE,
    }


def monitoring_provider_config() -> dict[str, str]:
    return {
        "log_provider": getattr(
            settings,
            "OBSERVABILITY_LOG_PROVIDER",
            DEFAULT_OBSERVABILITY_LOG_PROVIDER,
        ),
        "log_group_prefix": getattr(
            settings,
            "OBSERVABILITY_LOG_GROUP_PREFIX",
            DEFAULT_OBSERVABILITY_LOG_GROUP_PREFIX,
        ),
        "metrics_provider": getattr(
            settings,
            "OBSERVABILITY_METRICS_PROVIDER",
            DEFAULT_OBSERVABILITY_METRICS_PROVIDER,
        ),
        "prometheus_exporter_endpoint": getattr(
            settings,
            "OTEL_PROMETHEUS_EXPORTER_ENDPOINT",
            DEFAULT_OTEL_PROMETHEUS_EXPORTER_ENDPOINT,
        ),
        "credential_policy": "deployment-secret-only",
        "trace": REQ_424_CLOUDWATCH_TRACE,
    }


def opentelemetry_trace_evidence() -> list[dict[str, str]]:
    return [
        {
            "capability": "OpenTelemetry Django instrumentation",
            "evidence": (
                "The API runtime declares OpenTelemetry SDK, OTLP exporter, Django, "
                "requests, psycopg, Celery, and logging instrumentation dependencies "
                "so backend requests, database calls, async workflow tasks, and logs "
                "can share trace context."
            ),
            "trace": REQ_415_OTEL_INSTRUMENTATION_TRACE,
        },
        {
            "capability": "OTLP exporter configuration",
            "evidence": (
                "The API reads OTEL_SERVICE_NAME, OTEL_EXPORTER_OTLP_ENDPOINT, "
                "OTEL_TRACES_EXPORTER, OTEL_METRICS_EXPORTER, and OTEL_PROPAGATORS "
                "from deployment settings without embedding collector credentials."
            ),
            "trace": REQ_415_OTEL_EXPORTER_TRACE,
        },
        {
            "capability": "OpenTelemetry target validation",
            "evidence": (
                "Target validation confirms OpenTelemetry dependencies, runtime "
                "settings, deployment environment wiring, admin trace evidence, "
                "and browser-visible platform-health evidence."
            ),
            "trace": REQ_415_OTEL_VALIDATION_TRACE,
        },
    ]


def monitoring_provider_trace_evidence() -> list[dict[str, str]]:
    return [
        {
            "capability": "CloudWatch service logs",
            "evidence": (
                "Terraform provisions CloudWatch log groups for the API and web service "
                "runtime logs with managed retention, and deployment settings keep the "
                "log group prefix configurable without embedding AWS credentials."
            ),
            "trace": REQ_424_CLOUDWATCH_TRACE,
        },
        {
            "capability": "Prometheus-compatible metrics",
            "evidence": (
                "The OpenTelemetry Collector exposes a Prometheus metrics exporter so "
                "platform metrics can be scraped by Prometheus, Grafana, Datadog, or an "
                "equivalent OTLP-compatible monitoring backend."
            ),
            "trace": REQ_424_PROMETHEUS_TRACE,
        },
        {
            "capability": "CloudWatch plus equivalent target validation",
            "evidence": (
                "Target validation confirms CloudWatch log group infrastructure, "
                "Prometheus-compatible collector export configuration, admin trace "
                "evidence, and browser-visible platform-health evidence."
            ),
            "trace": REQ_424_TARGET_VALIDATION_TRACE,
        },
    ]
