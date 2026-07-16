import hashlib
import hmac
import re
from datetime import timedelta
from pathlib import PurePosixPath
from urllib.parse import quote

from django.conf import settings
from django.utils import timezone

REQ_365_OBJECT_STORAGE_TRACE = "REQ-365:encrypted-object-storage"
REQ_365_STORAGE_VALIDATION_TRACE = "REQ-365:target-validation"
REQ_366_SIGNED_URL_TRACE = "REQ-366:signed-artifact-url"
REQ_366_SHORT_EXPIRATION_TRACE = "REQ-366:short-expiration"
REQ_413_S3_COMPATIBLE_STORAGE_TRACE = "REQ-413:s3-compatible-object-storage"
REQ_413_ENDPOINT_CONFIGURATION_TRACE = "REQ-413:endpoint-configuration"
REQ_413_STORAGE_VALIDATION_TRACE = "REQ-413:target-validation"

DEFAULT_ARTIFACT_BUCKET = "night-owl-encrypted-artifacts"
DEFAULT_ARTIFACT_KMS_KEY_REF = "alias/night-owl-artifact-storage"
DEFAULT_ARTIFACT_ENCRYPTION_ALGORITHM = "aws:kms"
DEFAULT_ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL = "https://s3.amazonaws.com"
DEFAULT_ARTIFACT_OBJECT_STORAGE_REGION = "us-east-1"
DEFAULT_ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE = "virtual"
DEFAULT_ARTIFACT_SIGNED_URL_TTL_SECONDS = 900
MAX_ARTIFACT_SIGNED_URL_TTL_SECONDS = 900


def encrypted_artifact_storage_trace_evidence() -> list[dict[str, str]]:
    return [
        {
            "capability": "Encrypted object storage for uploaded artifacts",
            "evidence": (
                "Submission artifact uploads are persisted as encrypted object-storage "
                "records with bucket, object key, object URI, server-side encryption "
                "algorithm, KMS key reference, and source artifact reference."
            ),
            "trace": REQ_365_OBJECT_STORAGE_TRACE,
        },
        {
            "capability": "Artifact storage target validation",
            "evidence": (
                "Target validation confirms uploaded artifact storage metadata is "
                "encrypted at rest in the data model and that every stored object "
                "record carries encryption metadata."
            ),
            "trace": REQ_365_STORAGE_VALIDATION_TRACE,
        },
    ]


def signed_artifact_url_trace_evidence() -> list[dict[str, str]]:
    return [
        {
            "capability": "Signed artifact access URLs",
            "evidence": (
                "Uploaded artifact storage records include a signed access URL "
                "bound to the object key, expiration timestamp, and request signature."
            ),
            "trace": REQ_366_SIGNED_URL_TRACE,
        },
        {
            "capability": "Short artifact URL expiration",
            "evidence": (
                "Artifact signed URL issuance caps expiration at 15 minutes and "
                "returns the expiration timestamp with each URL for target validation."
            ),
            "trace": REQ_366_SHORT_EXPIRATION_TRACE,
        },
    ]


def s3_compatible_object_storage_trace_evidence() -> list[dict[str, str]]:
    return [
        {
            "capability": "S3-compatible object storage",
            "evidence": (
                "Artifact storage records use S3 bucket/key/URI semantics and carry "
                "endpoint, region, and addressing-style metadata so the same workflow "
                "can target AWS S3 or an S3-compatible object store."
            ),
            "trace": REQ_413_S3_COMPATIBLE_STORAGE_TRACE,
        },
        {
            "capability": "S3-compatible endpoint configuration",
            "evidence": (
                "The API reads ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL, "
                "ARTIFACT_OBJECT_STORAGE_REGION, and "
                "ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE from deployment settings "
                "without embedding access credentials in trace evidence."
            ),
            "trace": REQ_413_ENDPOINT_CONFIGURATION_TRACE,
        },
        {
            "capability": "S3-compatible storage target validation",
            "evidence": (
                "Target validation confirms generated artifact metadata includes "
                "S3-compatible provider, endpoint, region, bucket, key, URI, and "
                "encryption controls for every stored artifact."
            ),
            "trace": REQ_413_STORAGE_VALIDATION_TRACE,
        },
    ]


def object_storage_config() -> dict[str, object]:
    return {
        "provider": "s3-compatible",
        "bucket": getattr(settings, "ARTIFACT_OBJECT_STORAGE_BUCKET", DEFAULT_ARTIFACT_BUCKET),
        "endpoint_url": getattr(
            settings,
            "ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL",
            DEFAULT_ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL,
        ),
        "region": getattr(
            settings,
            "ARTIFACT_OBJECT_STORAGE_REGION",
            DEFAULT_ARTIFACT_OBJECT_STORAGE_REGION,
        ),
        "addressing_style": getattr(
            settings,
            "ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE",
            DEFAULT_ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE,
        ),
        "encryption_algorithm": getattr(
            settings,
            "ARTIFACT_OBJECT_STORAGE_ENCRYPTION_ALGORITHM",
            DEFAULT_ARTIFACT_ENCRYPTION_ALGORITHM,
        ),
        "kms_key_ref": getattr(
            settings,
            "ARTIFACT_OBJECT_STORAGE_KMS_KEY_REF",
            DEFAULT_ARTIFACT_KMS_KEY_REF,
        ),
        "trace": REQ_413_S3_COMPATIBLE_STORAGE_TRACE,
    }


def build_encrypted_artifact_storage_records(
    *,
    artifact_refs: list[str],
    source_system: str,
    correlation_id: str,
) -> list[dict[str, object]]:
    storage_config = object_storage_config()

    return attach_object_uris(
        [
            {
                "artifact_ref": artifact_ref,
                "storage_provider": storage_config["provider"],
                "endpoint_url": storage_config["endpoint_url"],
                "region": storage_config["region"],
                "addressing_style": storage_config["addressing_style"],
                "bucket": storage_config["bucket"],
                "object_key": object_key(
                    artifact_ref=artifact_ref,
                    source_system=source_system,
                    correlation_id=correlation_id,
                    ordinal=ordinal,
                ),
                "object_uri": "",
                "encryption_mode": "server_side",
                "encryption_algorithm": storage_config["encryption_algorithm"],
                "kms_key_ref": storage_config["kms_key_ref"],
                "trace": REQ_365_OBJECT_STORAGE_TRACE,
                "compatibility_trace": REQ_413_S3_COMPATIBLE_STORAGE_TRACE,
            }
            for ordinal, artifact_ref in enumerate(artifact_refs, start=1)
        ]
    )


def object_key(
    *,
    artifact_ref: str,
    source_system: str,
    correlation_id: str,
    ordinal: int,
) -> str:
    normalized_source = _slug(source_system) or "unknown-source"
    normalized_correlation = _slug(correlation_id) or "unknown-correlation"
    extension = PurePosixPath(artifact_ref).suffix.lower()
    digest = hashlib.sha256(
        f"{source_system}:{correlation_id}:{ordinal}:{artifact_ref}".encode()
    ).hexdigest()[:24]
    return (
        f"assessment-artifacts/{normalized_source}/{normalized_correlation}/"
        f"{ordinal:02d}-{digest}{extension}"
    )


def attach_object_uris(storage_records: list[dict[str, object]]) -> list[dict[str, object]]:
    return [
        {
            **record,
            "object_uri": f"s3://{record['bucket']}/{record['object_key']}",
        }
        for record in storage_records
    ]


def attach_signed_access_urls(storage_records: list[dict[str, object]]) -> list[dict[str, object]]:
    return [
        {
            **record,
            "signed_access": build_signed_access(
                str(record["bucket"]),
                str(record["object_key"]),
            ),
        }
        for record in storage_records
    ]


def build_signed_access(bucket: str, object_key: str) -> dict[str, object]:
    ttl_seconds = max(
        1,
        min(
            int(
                getattr(
                    settings,
                    "ARTIFACT_SIGNED_URL_TTL_SECONDS",
                    DEFAULT_ARTIFACT_SIGNED_URL_TTL_SECONDS,
                )
            ),
            MAX_ARTIFACT_SIGNED_URL_TTL_SECONDS,
        ),
    )
    expires_at = timezone.now() + timedelta(seconds=ttl_seconds)
    expires = int(expires_at.timestamp())
    signature = _signature(bucket=bucket, object_key=object_key, expires=expires)
    encoded_key = quote(object_key, safe="")
    return {
        "url": f"/api/artifacts/{encoded_key}?expires={expires}&signature={signature}",
        "expires_at": expires_at.isoformat(),
        "expires_in_seconds": ttl_seconds,
        "trace": REQ_366_SIGNED_URL_TRACE,
    }


def _signature(*, bucket: str, object_key: str, expires: int) -> str:
    signing_key = getattr(settings, "ARTIFACT_SIGNED_URL_SECRET", settings.SECRET_KEY)
    payload = f"{bucket}:{object_key}:{expires}".encode()
    return hmac.new(signing_key.encode("utf-8"), payload, hashlib.sha256).hexdigest()


def _slug(value: str) -> str:
    return re.sub(r"[^a-z0-9-]+", "-", value.strip().lower()).strip("-")
