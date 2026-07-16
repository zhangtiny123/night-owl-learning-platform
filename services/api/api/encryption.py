import base64
import hashlib
import hmac
import os

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

ENCRYPTED_VALUE_PREFIX = "nowl:v1"
_KEY_ID = "primary"


def _b64encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).decode("ascii").rstrip("=")


def _b64decode(value: str) -> bytes:
    padding = "=" * (-len(value) % 4)
    return base64.urlsafe_b64decode(f"{value}{padding}")


def is_encrypted_value(value: object) -> bool:
    return isinstance(value, str) and value.startswith(f"{ENCRYPTED_VALUE_PREFIX}:")


def _root_key() -> bytes:
    configured_key = getattr(settings, "DATA_AT_REST_ENCRYPTION_KEY", "")
    key_material = configured_key or settings.SECRET_KEY
    if not key_material:
        raise ImproperlyConfigured("DATA_AT_REST_ENCRYPTION_KEY or SECRET_KEY is required.")
    return key_material.encode("utf-8")


def _derive_key(purpose: bytes) -> bytes:
    return hmac.new(_root_key(), b"night-owl-data-at-rest:" + purpose, hashlib.sha256).digest()


def _keystream(length: int, nonce: bytes) -> bytes:
    key = _derive_key(b"stream")
    blocks: list[bytes] = []
    counter = 0
    while sum(len(block) for block in blocks) < length:
        blocks.append(hmac.new(key, nonce + counter.to_bytes(4, "big"), hashlib.sha256).digest())
        counter += 1
    return b"".join(blocks)[:length]


def encrypt_text(plaintext: str) -> str:
    if is_encrypted_value(plaintext):
        return plaintext

    payload = plaintext.encode("utf-8")
    nonce = os.urandom(16)
    ciphertext = bytes(
        byte ^ mask
        for byte, mask in zip(payload, _keystream(len(payload), nonce), strict=False)
    )
    header = f"{ENCRYPTED_VALUE_PREFIX}:{_KEY_ID}:{_b64encode(nonce)}".encode("ascii")
    tag = hmac.new(_derive_key(b"auth"), header + b":" + ciphertext, hashlib.sha256).digest()
    return f"{header.decode('ascii')}:{_b64encode(ciphertext)}:{_b64encode(tag)}"


def decrypt_text(value: str) -> str:
    if not is_encrypted_value(value):
        return value

    try:
        prefix, version, key_id, encoded_nonce, encoded_ciphertext, encoded_tag = value.split(":")
    except ValueError as exc:
        raise ValueError("Encrypted value is malformed.") from exc

    if prefix != "nowl" or version != "v1" or key_id != _KEY_ID:
        raise ValueError("Encrypted value version or key is unsupported.")

    nonce = _b64decode(encoded_nonce)
    ciphertext = _b64decode(encoded_ciphertext)
    expected_tag = _b64decode(encoded_tag)
    header = f"{ENCRYPTED_VALUE_PREFIX}:{key_id}:{encoded_nonce}".encode("ascii")
    actual_tag = hmac.new(_derive_key(b"auth"), header + b":" + ciphertext, hashlib.sha256).digest()
    if not hmac.compare_digest(actual_tag, expected_tag):
        raise ValueError("Encrypted value authentication failed.")

    plaintext = bytes(
        byte ^ mask
        for byte, mask in zip(
            ciphertext,
            _keystream(len(ciphertext), nonce),
            strict=False,
        )
    )
    return plaintext.decode("utf-8")
