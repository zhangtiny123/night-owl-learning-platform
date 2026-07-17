import hashlib
import os
from dataclasses import dataclass
from io import BytesIO
from typing import BinaryIO, Protocol

import boto3
from botocore.client import Config
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

CLIENT_ENCRYPTION_MODE = "client:aesgcm"
CLIENT_ENCRYPTION_PREFIX = b"NOWL1"
CLIENT_ENCRYPTION_NONCE_BYTES = 12


@dataclass(frozen=True, slots=True)
class StoredObject:
    bucket: str
    object_key: str


class ArtifactStorage(Protocol):
    def put(self, *, object_key: str, body: bytes, content_type: str) -> StoredObject: ...

    def exists(self, *, bucket: str, object_key: str) -> bool: ...

    def open(self, *, bucket: str, object_key: str) -> BinaryIO: ...

    def delete(self, *, bucket: str, object_key: str) -> None: ...


class PrivateArtifactStorage:
    def __init__(self) -> None:
        self._bucket = str(settings.ARTIFACT_OBJECT_STORAGE_BUCKET)
        self._client = boto3.client(
            "s3",
            endpoint_url=settings.ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL,
            region_name=settings.ARTIFACT_OBJECT_STORAGE_REGION,
            config=Config(
                signature_version="s3v4",
                s3={"addressing_style": settings.ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE},
            ),
        )

    @property
    def bucket(self) -> str:
        return self._bucket

    def put(self, *, object_key: str, body: bytes, content_type: str) -> StoredObject:
        encryption = str(settings.ARTIFACT_OBJECT_STORAGE_ENCRYPTION_ALGORITHM)
        stored_body = body
        stored_content_type = content_type
        metadata: dict[str, str] | None = None
        if encryption == CLIENT_ENCRYPTION_MODE:
            nonce = os.urandom(CLIENT_ENCRYPTION_NONCE_BYTES)
            stored_body = (
                CLIENT_ENCRYPTION_PREFIX
                + nonce
                + self._cipher().encrypt(
                    nonce,
                    body,
                    self._associated_data(self._bucket, object_key),
                )
            )
            stored_content_type = "application/octet-stream"
            metadata = {
                "night-owl-encryption": "aesgcm-v1",
                "original-content-type": content_type,
            }
        elif encryption not in {"AES256", "aws:kms"}:
            raise ImproperlyConfigured("Artifact storage encryption mode is not supported.")

        options: dict[str, object] = {
            "Bucket": self._bucket,
            "Key": object_key,
            "Body": stored_body,
            "ContentType": stored_content_type,
        }
        if metadata is not None:
            options["Metadata"] = metadata
        if encryption in {"AES256", "aws:kms"}:
            options["ServerSideEncryption"] = encryption
        if encryption == "aws:kms":
            options["SSEKMSKeyId"] = str(settings.ARTIFACT_OBJECT_STORAGE_KMS_KEY_REF)
        self._client.put_object(**options)
        return StoredObject(bucket=self._bucket, object_key=object_key)

    def exists(self, *, bucket: str, object_key: str) -> bool:
        self._client.head_object(Bucket=bucket, Key=object_key)
        return True

    def open(self, *, bucket: str, object_key: str) -> BinaryIO:
        response = self._client.get_object(Bucket=bucket, Key=object_key)
        if str(settings.ARTIFACT_OBJECT_STORAGE_ENCRYPTION_ALGORITHM) == CLIENT_ENCRYPTION_MODE:
            encrypted = response["Body"].read()
            prefix_size = len(CLIENT_ENCRYPTION_PREFIX)
            if not encrypted.startswith(CLIENT_ENCRYPTION_PREFIX):
                raise ValueError("Artifact ciphertext header is invalid.")
            nonce = encrypted[prefix_size : prefix_size + CLIENT_ENCRYPTION_NONCE_BYTES]
            ciphertext = encrypted[prefix_size + CLIENT_ENCRYPTION_NONCE_BYTES :]
            return BytesIO(
                self._cipher().decrypt(
                    nonce,
                    ciphertext,
                    self._associated_data(bucket, object_key),
                )
            )
        return response["Body"]  # type: ignore[no-any-return]

    def delete(self, *, bucket: str, object_key: str) -> None:
        self._client.delete_object(Bucket=bucket, Key=object_key)

    @staticmethod
    def _associated_data(bucket: str, object_key: str) -> bytes:
        return f"{bucket}/{object_key}".encode()

    @staticmethod
    def _cipher() -> AESGCM:
        encryption_key = str(settings.DATA_AT_REST_ENCRYPTION_KEY).strip()
        if not encryption_key:
            raise ImproperlyConfigured(
                "DATA_AT_REST_ENCRYPTION_KEY is required for client artifact encryption."
            )
        return AESGCM(hashlib.sha256(encryption_key.encode()).digest())
