import json
import logging
import re
from collections.abc import Mapping, Sequence
from datetime import datetime, timezone
from typing import Any


REDACTED_LOG_VALUE = "[REDACTED]"
STANDARD_LOG_RECORD_ATTRIBUTES = frozenset(logging.makeLogRecord({}).__dict__) | {
    "asctime",
    "message",
}

SENSITIVE_LOG_FIELD_PATTERN = re.compile(
    r"(^|_)(authorization|password|passcode|secret|credential|token|api_?key|access_?key|"
    r"private_?key|session_?id|ssn|social_?security|email|phone|birth_?date|"
    r"date_?of_?birth|address)(_|$)",
    re.IGNORECASE,
)
DIRECT_PII_FIELD_PATTERN = re.compile(
    r"(^|_)(email|phone|mobile|address|birth_?date|date_?of_?birth|ssn|social_?security|"
    r"first_?name|last_?name|full_?name|legal_?name|preferred_?name|display_?name|"
    r"student_?name|mentor_?name|user_?name|username|ip_?address|user_?agent)(_|$)",
    re.IGNORECASE,
)
BEARER_TOKEN_PATTERN = re.compile(r"\bbearer\s+[a-z0-9._~+/-]+=*", re.IGNORECASE)
CREDENTIAL_ASSIGNMENT_PATTERN = re.compile(
    r"\b(password|passcode|secret|credential|token|api[_-]?key|authorization|auth[_-]?token|"
    r"access[_-]?token|refresh[_-]?token|private[_-]?key|session[_-]?id)\b\s*[:=]\s*"
    r"(?:bearer\s+)?[^,\s|;]+",
    re.IGNORECASE,
)
EMAIL_ADDRESS_PATTERN = re.compile(r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.IGNORECASE)
SOCIAL_SECURITY_NUMBER_PATTERN = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")
PHONE_NUMBER_PATTERN = re.compile(r"(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b")


def normalize_log_field_name(field_name: str) -> str:
    return re.sub(r"([a-z])([A-Z])", r"\1_\2", field_name)


def is_sensitive_log_field(field_name: str) -> bool:
    return bool(SENSITIVE_LOG_FIELD_PATTERN.search(normalize_log_field_name(field_name)))


def is_direct_pii_field(field_name: str) -> bool:
    return bool(DIRECT_PII_FIELD_PATTERN.search(normalize_log_field_name(field_name)))


def redact_sensitive_log_text(value: str) -> str:
    redacted = CREDENTIAL_ASSIGNMENT_PATTERN.sub(
        lambda match: f"{match.group(1)}={REDACTED_LOG_VALUE}",
        value,
    )
    redacted = BEARER_TOKEN_PATTERN.sub(f"Bearer {REDACTED_LOG_VALUE}", redacted)
    redacted = EMAIL_ADDRESS_PATTERN.sub(REDACTED_LOG_VALUE, redacted)
    redacted = SOCIAL_SECURITY_NUMBER_PATTERN.sub(REDACTED_LOG_VALUE, redacted)
    return PHONE_NUMBER_PATTERN.sub(REDACTED_LOG_VALUE, redacted)


def redact_log_value(field_name: str, value: Any) -> Any:
    if is_sensitive_log_field(field_name) or is_direct_pii_field(field_name):
        return REDACTED_LOG_VALUE

    if isinstance(value, str):
        return redact_sensitive_log_text(value)

    if value is None or isinstance(value, bool | int | float):
        return value

    if isinstance(value, Mapping):
        return redact_log_record(value)

    if isinstance(value, tuple):
        return tuple(redact_log_value(field_name, item) for item in value)

    if isinstance(value, Sequence) and not isinstance(value, bytes | bytearray):
        return [redact_log_value(field_name, item) for item in value]

    return value


def redact_log_record(record: Mapping[str, Any]) -> dict[str, Any]:
    return {key: redact_log_value(str(key), value) for key, value in record.items()}


class SecretRedactionFilter(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        record.msg = redact_log_value("message", record.msg)
        if isinstance(record.args, Mapping):
            record.args = redact_log_record(record.args)
        elif isinstance(record.args, tuple):
            record.args = tuple(redact_log_value("arg", arg) for arg in record.args)
        elif record.args:
            record.args = redact_log_value("arg", record.args)
        if record.stack_info:
            record.stack_info = redact_sensitive_log_text(record.stack_info)
        return True


class StructuredJsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "timestamp": datetime.fromtimestamp(record.created, timezone.utc)
            .isoformat(timespec="milliseconds")
            .replace("+00:00", "Z"),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }

        if isinstance(record.msg, Mapping):
            payload.update(record.msg)
            payload["message"] = str(record.msg.get("message", payload["message"]))

        payload.update(
            {
                key: value
                for key, value in record.__dict__.items()
                if key not in STANDARD_LOG_RECORD_ATTRIBUTES and not key.startswith("_")
            }
        )

        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)
        if record.stack_info:
            payload["stack"] = self.formatStack(record.stack_info)

        return json.dumps(redact_log_record(payload), sort_keys=True, default=str)
