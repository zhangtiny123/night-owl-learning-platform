#!/bin/sh
set -eu

alias_name=night-owl-local
bucket_name=night-owl-encrypted-artifacts

mc alias set \
  "$alias_name" \
  http://object-storage:9000 \
  "$MINIO_ROOT_USER" \
  "$MINIO_ROOT_PASSWORD"
mc mb --ignore-existing "$alias_name/$bucket_name"
mc version enable "$alias_name/$bucket_name"
mc anonymous set none "$alias_name/$bucket_name"
mc stat "$alias_name/$bucket_name"

echo "Object storage bootstrap complete."
