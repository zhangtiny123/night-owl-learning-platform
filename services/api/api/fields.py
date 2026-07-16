import json
from typing import Any

from django.core.serializers.json import DjangoJSONEncoder
from django.db import models

from .encryption import decrypt_text, encrypt_text, is_encrypted_value


class EncryptedTextField(models.TextField):  # type: ignore[type-arg]
    description = "Text encrypted before database persistence"

    def get_prep_value(self, value: Any) -> str | None:
        prepared = super().get_prep_value(value)
        if prepared is None:
            return None
        return encrypt_text(str(prepared))

    def from_db_value(self, value: str | None, expression: Any, connection: Any) -> str | None:
        if value is None:
            return value
        return decrypt_text(value)

    def to_python(self, value: Any) -> str | None:
        value = super().to_python(value)
        if value is None:
            return value
        return decrypt_text(value)


class EncryptedJSONField(models.TextField):  # type: ignore[type-arg]
    description = "JSON encrypted before database persistence"

    def __init__(
        self,
        *args: Any,
        encoder: type[json.JSONEncoder] | None = None,
        **kwargs: Any,
    ) -> None:
        self.encoder = encoder or DjangoJSONEncoder
        super().__init__(*args, **kwargs)

    def get_prep_value(self, value: Any) -> str | None:
        if value is None:
            return None
        if is_encrypted_value(value):
            return str(value)
        serialized = json.dumps(
            value,
            cls=self.encoder,
            sort_keys=True,
            separators=(",", ":"),
        )
        return encrypt_text(serialized)

    def from_db_value(self, value: str | None, expression: Any, connection: Any) -> Any:
        if value is None:
            return value
        return json.loads(decrypt_text(value))

    def to_python(self, value: Any) -> Any:
        if value is None or isinstance(value, dict | list | int | float | bool):
            return value
        return json.loads(decrypt_text(value))

    def value_to_string(self, obj: models.Model) -> str:
        return json.dumps(self.value_from_object(obj), cls=self.encoder)
