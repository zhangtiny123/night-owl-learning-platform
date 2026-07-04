import hashlib
import re
from pathlib import PurePosixPath

from django.conf import settings


REQ_365_OBJECT_STORAGE_TRACE = "REQ-365:encrypted-object-storage"
REQ_365_STORAGE_VALIDATION_TRACE = "REQ-365:target-validation"

DEFAULT_ARTIFACT_BUCKET = "night-owl-encrypted-artifacts"
DEFAULT_ARTIFACT_KMS_KEY_REF = "alias/night-owl-artifact-storage"
DEFAULT_ARTIFACT_ENCRYPTION_ALGORITHM = "aws:kms"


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


def build_encrypted_artifact_storage_records(
    *,
    artifact_refs: list[str],
    source_system: str,
    correlation_id: str,
) -> list[dict[str, str]]:
    bucket = getattr(settings, "ARTIFACT_OBJECT_STORAGE_BUCKET", DEFAULT_ARTIFACT_BUCKET)
    kms_key_ref = getattr(
        settings,
        "ARTIFACT_OBJECT_STORAGE_KMS_KEY_REF",
        DEFAULT_ARTIFACT_KMS_KEY_REF,
    )
    encryption_algorithm = getattr(
        settings,
        "ARTIFACT_OBJECT_STORAGE_ENCRYPTION_ALGORITHM",
        DEFAULT_ARTIFACT_ENCRYPTION_ALGORITHM,
    )

    return attach_object_uris([
        {
            "artifact_ref": artifact_ref,
            "bucket": bucket,
            "object_key": object_key(
                artifact_ref=artifact_ref,
                source_system=source_system,
                correlation_id=correlation_id,
                ordinal=ordinal,
            ),
            "object_uri": "",
            "encryption_mode": "server_side",
            "encryption_algorithm": encryption_algorithm,
            "kms_key_ref": kms_key_ref,
            "trace": REQ_365_OBJECT_STORAGE_TRACE,
        }
        for ordinal, artifact_ref in enumerate(artifact_refs, start=1)
    ])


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
        f"{source_system}:{correlation_id}:{ordinal}:{artifact_ref}".encode("utf-8")
    ).hexdigest()[:24]
    return f"assessment-artifacts/{normalized_source}/{normalized_correlation}/{ordinal:02d}-{digest}{extension}"


def attach_object_uris(storage_records: list[dict[str, str]]) -> list[dict[str, str]]:
    return [
        {
            **record,
            "object_uri": f"s3://{record['bucket']}/{record['object_key']}",
        }
        for record in storage_records
    ]


def _slug(value: str) -> str:
    return re.sub(r"[^a-z0-9-]+", "-", value.strip().lower()).strip("-")
