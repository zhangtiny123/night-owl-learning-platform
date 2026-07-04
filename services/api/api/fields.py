import json

from django.core.serializers.json import DjangoJSONEncoder
from django.db import models

from .encryption import decrypt_text, encrypt_text, is_encrypted_value


class EncryptedTextField(models.TextField):
    description = "Text encrypted before database persistence"

    def get_prep_value(self, value):
        prepared = super().get_prep_value(value)
        if prepared is None:
            return None
        return encrypt_text(str(prepared))

    def from_db_value(self, value, expression, connection):
        if value is None:
            return value
        return decrypt_text(value)

    def to_python(self, value):
        value = super().to_python(value)
        if value is None:
            return value
        return decrypt_text(value)


class EncryptedJSONField(models.TextField):
    description = "JSON encrypted before database persistence"

    def __init__(self, *args, encoder=None, **kwargs):
        self.encoder = encoder or DjangoJSONEncoder
        super().__init__(*args, **kwargs)

    def get_prep_value(self, value):
        if value is None:
            return None
        if is_encrypted_value(value):
            return value
        return encrypt_text(json.dumps(value, cls=self.encoder, sort_keys=True, separators=(",", ":")))

    def from_db_value(self, value, expression, connection):
        if value is None:
            return value
        return json.loads(decrypt_text(value))

    def to_python(self, value):
        if value is None or isinstance(value, (dict, list, int, float, bool)):
            return value
        return json.loads(decrypt_text(value))

    def value_to_string(self, obj):
        return json.dumps(self.value_from_object(obj), cls=self.encoder)
