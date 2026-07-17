import re

from rest_framework.exceptions import ValidationError

IDEMPOTENCY_KEY_PATTERN = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$")


def require_idempotency_key(value: str | None) -> str:
    key = (value or "").strip()
    if not IDEMPOTENCY_KEY_PATTERN.fullmatch(key):
        raise ValidationError(
            {"idempotency_key": "Idempotency-Key must be 8-120 safe ASCII characters."}
        )
    return key
