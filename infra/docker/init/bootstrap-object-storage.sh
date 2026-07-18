#!/bin/sh
set -eu

alias_name=night-owl-local
bucket_name=night-owl-encrypted-artifacts
retention_days=${ARTIFACT_RETENTION_DAYS:-2555}
noncurrent_retention_days=${ARTIFACT_NONCURRENT_RETENTION_DAYS:-90}

case "$retention_days:$noncurrent_retention_days" in
  *[!0-9:]*|:*|*:)
    echo "Artifact retention values must be positive whole days." >&2
    exit 1
    ;;
esac

if [ "$retention_days" -lt 1 ] || [ "$noncurrent_retention_days" -lt 1 ]; then
  echo "Artifact retention values must be positive whole days." >&2
  exit 1
fi

mc alias set \
  "$alias_name" \
  http://object-storage:9000 \
  "$MINIO_ROOT_USER" \
  "$MINIO_ROOT_PASSWORD"
mc mb --ignore-existing "$alias_name/$bucket_name"
mc version enable "$alias_name/$bucket_name"
mc anonymous set none "$alias_name/$bucket_name"
existing_rules=$(mc ilm rule ls --json "$alias_name/$bucket_name" 2>/dev/null || true)
retention_matches=false
case "$existing_rules" in
  *"\"Days\":$retention_days"*"\"NoncurrentDays\":$noncurrent_retention_days"*'"NewerNoncurrentVersions":2'*)
    retention_matches=true
    ;;
esac
if [ "$retention_matches" != true ]; then
  case "$existing_rules" in
    *'"Rules"'*) mc ilm rule remove --all --force "$alias_name/$bucket_name" ;;
  esac
  mc ilm rule add \
    --expire-days "$retention_days" \
    --noncurrent-expire-days "$noncurrent_retention_days" \
    --noncurrent-expire-newer 2 \
    "$alias_name/$bucket_name"
fi
mc stat "$alias_name/$bucket_name"
mc ilm rule ls "$alias_name/$bucket_name"

echo "Object storage bootstrap complete."
