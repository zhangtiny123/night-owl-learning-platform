from __future__ import annotations

import argparse
import hashlib
import json
import os
import subprocess
import sys
import uuid
from datetime import UTC, datetime
from pathlib import Path, PurePosixPath
from typing import Any, BinaryIO, TextIO

REPO_ROOT = Path(__file__).resolve().parents[1]
MANIFEST_NAME = "manifest.json"
DATABASE_DUMP_NAME = "postgres.dump"
OBJECTS_DIRECTORY = "objects"
BACKUP_FORMAT_VERSION = 1
DEFAULT_BUCKET = "night-owl-encrypted-artifacts"
INSPECTED_TABLES = (
    "auth_user",
    "api_studentprofile",
    "api_learningevent",
    "django_migrations",
)


class BackupError(RuntimeError):
    pass


def _env(name: str, default: str) -> str:
    return os.getenv(name, default)


def _compose(*args: str) -> list[str]:
    return ["docker", "compose", *args]


def _run(
    command: list[str],
    *,
    input_file: BinaryIO | None = None,
    stdout_file: BinaryIO | None = None,
    capture_output: bool = False,
) -> subprocess.CompletedProcess[Any]:
    result = subprocess.run(
        command,
        cwd=REPO_ROOT,
        stdin=input_file,
        stdout=stdout_file if stdout_file is not None else subprocess.PIPE if capture_output else None,
        stderr=subprocess.PIPE,
        check=False,
        text=False,
    )
    if result.returncode:
        detail = (result.stderr or b"").decode("utf-8", errors="replace").strip()
        raise BackupError(f"Command failed ({command[0]} {command[1]}): {detail}")
    return result


def _sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def _safe_backup_directory(path: Path, *, create: bool) -> Path:
    resolved = path.expanduser().resolve()
    if resolved == REPO_ROOT or REPO_ROOT in resolved.parents:
        raise BackupError("Backup directories must be outside the source repository.")
    if create:
        if resolved.exists() and any(resolved.iterdir()):
            raise BackupError(f"Backup directory is not empty: {resolved}")
        resolved.mkdir(parents=True, exist_ok=True)
    elif not resolved.is_dir():
        raise BackupError(f"Backup directory does not exist: {resolved}")
    return resolved


def _database_command(tool: str, database: str, *args: str) -> list[str]:
    database_arguments = ("--dbname", database) if tool in {"psql", "pg_restore"} else (database,)
    return _compose(
        "exec",
        "-T",
        "postgres",
        tool,
        "-U",
        _env("POSTGRES_USER", "night_owl"),
        *args,
        *database_arguments,
    )


def _dump_database(destination: Path) -> None:
    command = _database_command(
        "pg_dump",
        _env("POSTGRES_DB", "night_owl"),
        "--format=custom",
        "--no-owner",
        "--no-privileges",
    )
    with destination.open("wb") as output:
        _run(command, stdout_file=output)


def _query_scalar(database: str, sql: str) -> str:
    result = _run(
        _database_command("psql", database, "--no-psqlrc", "--tuples-only", "--no-align", "-c", sql),
        capture_output=True,
    )
    return (result.stdout or b"").decode().strip()


def _inspect_dump(dump_path: Path) -> dict[str, object]:
    database = f"night_owl_restore_{uuid.uuid4().hex[:12]}"
    _run(_database_command("createdb", database))
    try:
        with dump_path.open("rb") as source:
            _run(
                _database_command(
                    "pg_restore",
                    database,
                    "--exit-on-error",
                    "--no-owner",
                    "--no-privileges",
                ),
                input_file=source,
            )
        counts = {
            table: int(_query_scalar(database, f"SELECT COUNT(*) FROM {table}"))
            for table in INSPECTED_TABLES
        }
        latest_migration = _query_scalar(
            database,
            "SELECT name FROM django_migrations WHERE app = 'api' ORDER BY name DESC LIMIT 1",
        )
        return {"counts": counts, "latest_api_migration": latest_migration}
    finally:
        _run(_database_command("dropdb", database, "--if-exists"))


def _object_container_command(
    backup_directory: Path,
    shell_command: str,
    *,
    environment: dict[str, str],
    capture_output: bool = False,
) -> subprocess.CompletedProcess[Any]:
    command = _compose("run", "--rm", "-T", "--no-deps")
    for name, value in environment.items():
        command.extend(("--env", f"{name}={value}"))
    command.extend(
        (
            "--volume",
            f"{backup_directory}:/backup",
            "--entrypoint",
            "/bin/sh",
            "object-storage-init",
            "-c",
            shell_command,
        )
    )
    return _run(command, capture_output=capture_output)


def _mirror_objects_for_backup(backup_directory: Path, bucket: str) -> None:
    (backup_directory / OBJECTS_DIRECTORY).mkdir(parents=True, exist_ok=True)
    _object_container_command(
        backup_directory,
        """
set -eu
mc alias set backup http://object-storage:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null
mc mirror --overwrite "backup/$BACKUP_BUCKET" /backup/objects >/dev/null
""",
        environment={"BACKUP_BUCKET": bucket},
    )


def _object_entries(backup_directory: Path) -> list[dict[str, object]]:
    object_root = backup_directory / OBJECTS_DIRECTORY
    entries: list[dict[str, object]] = []
    for path in sorted(object_root.rglob("*")):
        if not path.is_file():
            continue
        relative = path.relative_to(object_root).as_posix()
        entries.append({"key": relative, "sha256": _sha256(path), "size": path.stat().st_size})
    return entries


def _write_manifest(
    backup_directory: Path,
    *,
    database_evidence: dict[str, object],
    bucket: str,
    objects: list[dict[str, object]],
) -> dict[str, object]:
    dump_path = backup_directory / DATABASE_DUMP_NAME
    manifest: dict[str, object] = {
        "created_at": datetime.now(UTC).isoformat(),
        "database": {
            "dump": DATABASE_DUMP_NAME,
            "format": "postgresql-custom",
            "sha256": _sha256(dump_path),
            **database_evidence,
        },
        "format_version": BACKUP_FORMAT_VERSION,
        "object_storage": {"bucket": bucket, "objects": objects},
    }
    (backup_directory / MANIFEST_NAME).write_text(
        json.dumps(manifest, indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )
    return manifest


def create_backup(backup_path: Path) -> dict[str, object]:
    backup_directory = _safe_backup_directory(backup_path, create=True)
    dump_path = backup_directory / DATABASE_DUMP_NAME
    bucket = _env("ARTIFACT_OBJECT_STORAGE_BUCKET", DEFAULT_BUCKET)
    _dump_database(dump_path)
    database_evidence = _inspect_dump(dump_path)
    _mirror_objects_for_backup(backup_directory, bucket)
    return _write_manifest(
        backup_directory,
        database_evidence=database_evidence,
        bucket=bucket,
        objects=_object_entries(backup_directory),
    )


def _load_manifest(backup_directory: Path) -> dict[str, Any]:
    manifest_path = backup_directory / MANIFEST_NAME
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise BackupError("Backup manifest is missing or invalid.") from exc
    if manifest.get("format_version") != BACKUP_FORMAT_VERSION:
        raise BackupError("Backup manifest format version is unsupported.")
    return manifest


def _safe_object_path(object_root: Path, key: str) -> Path:
    pure_key = PurePosixPath(key)
    if pure_key.is_absolute() or ".." in pure_key.parts or not pure_key.parts:
        raise BackupError("Backup manifest contains an unsafe object key.")
    path = object_root.joinpath(*pure_key.parts).resolve()
    if object_root.resolve() not in path.parents:
        raise BackupError("Backup manifest object path escapes the backup directory.")
    return path


def _validate_files(backup_directory: Path, manifest: dict[str, Any]) -> None:
    database = manifest.get("database", {})
    dump_path = backup_directory / str(database.get("dump", ""))
    if not dump_path.is_file() or _sha256(dump_path) != database.get("sha256"):
        raise BackupError("PostgreSQL dump checksum validation failed.")

    object_root = backup_directory / OBJECTS_DIRECTORY
    expected_objects = manifest.get("object_storage", {}).get("objects", [])
    if not isinstance(expected_objects, list):
        raise BackupError("Object manifest is invalid.")
    for item in expected_objects:
        if not isinstance(item, dict):
            raise BackupError("Object manifest entry is invalid.")
        path = _safe_object_path(object_root, str(item.get("key", "")))
        if (
            not path.is_file()
            or path.stat().st_size != item.get("size")
            or _sha256(path) != item.get("sha256")
        ):
            raise BackupError(f"Object checksum validation failed: {item.get('key', 'unknown')}")


def _verify_object_restore(
    backup_directory: Path,
    manifest: dict[str, Any],
) -> dict[str, int]:
    bucket = f"night-owl-restore-{uuid.uuid4().hex[:12]}"
    expected = {
        str(item["key"]): int(item["size"])
        for item in manifest["object_storage"]["objects"]
    }
    environment = {"VERIFY_BUCKET": bucket}
    try:
        result = _object_container_command(
            backup_directory,
            """
set -eu
mc alias set restore http://object-storage:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null
mc mb "restore/$VERIFY_BUCKET" >/dev/null
mc mirror --overwrite /backup/objects "restore/$VERIFY_BUCKET" >/dev/null
mc ls --recursive --json "restore/$VERIFY_BUCKET"
""",
            environment=environment,
            capture_output=True,
        )
        restored: dict[str, int] = {}
        for line in (result.stdout or b"").decode().splitlines():
            item = json.loads(line)
            if item.get("type") == "file":
                restored[str(item["key"])] = int(item["size"])
        if restored != expected:
            raise BackupError("Isolated object restore does not match the backup manifest.")
        return {"objects": len(restored), "bytes": sum(restored.values())}
    finally:
        _object_container_command(
            backup_directory,
            """
set -eu
mc alias set restore http://object-storage:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null
mc rb --force "restore/$VERIFY_BUCKET" >/dev/null 2>&1 || true
""",
            environment=environment,
        )


def verify_backup(backup_path: Path) -> dict[str, object]:
    backup_directory = _safe_backup_directory(backup_path, create=False)
    manifest = _load_manifest(backup_directory)
    _validate_files(backup_directory, manifest)
    restored_database = _inspect_dump(backup_directory / DATABASE_DUMP_NAME)
    expected_database = manifest["database"]
    if restored_database["counts"] != expected_database.get("counts"):
        raise BackupError("Isolated database restore row counts do not match the manifest.")
    if restored_database["latest_api_migration"] != expected_database.get("latest_api_migration"):
        raise BackupError("Isolated database restore migration state does not match the manifest.")
    object_evidence = _verify_object_restore(backup_directory, manifest)
    return {
        "database": restored_database,
        "files_validated": 1 + len(manifest["object_storage"]["objects"]),
        "object_storage": object_evidence,
        "status": "verified",
    }


def _parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Create and verify isolated PostgreSQL/object-storage backups for Night Owl."
    )
    subparsers = parser.add_subparsers(dest="command", required=True)
    backup = subparsers.add_parser("backup", help="Create a new backup and checksummed manifest.")
    backup.add_argument("--output", type=Path, required=True)
    verify = subparsers.add_parser("verify", help="Verify a backup through isolated restore targets.")
    verify.add_argument("--backup", type=Path, required=True)
    return parser


def main() -> int:
    args = _parser().parse_args()
    try:
        if args.command == "backup":
            result = create_backup(args.output)
        else:
            result = verify_backup(args.backup)
    except BackupError as exc:
        print(f"Backup operation failed: {exc}", file=sys.stderr)
        return 1
    print(json.dumps(result, indent=2, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
