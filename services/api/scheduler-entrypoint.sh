#!/bin/sh
set -u

child_pid=""

shutdown_scheduler() {
    trap - TERM INT
    echo '{"event":"scheduler.shutdown_started","level":"INFO"}'
    kill -TERM "$child_pid" 2>/dev/null || true
    status=0
    wait "$child_pid" || status=$?
    echo '{"event":"scheduler.shutdown_completed","level":"INFO"}'
    exit "$status"
}

trap shutdown_scheduler TERM INT

celery "$@" &
child_pid=$!
status=0
wait "$child_pid" || status=$?
exit "$status"
