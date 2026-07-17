from __future__ import annotations

import json
import subprocess
import sys
import time
from typing import Any

CONSUMER_URL = (
    "http://event-bus:4566/000000000000/night-owl-platform-events-consumer"
)
DLQ_URL = "http://event-bus:4566/000000000000/night-owl-platform-events-dlq"


def _run(command: list[str], *, required: bool = True) -> str:
    result = subprocess.run(command, check=False, capture_output=True, text=True)
    if required and result.returncode:
        detail = result.stderr.strip() or result.stdout.strip()
        raise RuntimeError(f"{' '.join(command)} failed: {detail}")
    return result.stdout.strip()


def _compose_exec(service: str, *command: str, env: dict[str, str] | None = None) -> str:
    invocation = ["docker", "compose", "exec", "-T"]
    for name, value in (env or {}).items():
        invocation.extend(["-e", f"{name}={value}"])
    invocation.extend([service, *command])
    return _run(invocation)


def _queue_command(queue_url: str, *arguments: str) -> str:
    return _compose_exec(
        "event-bus",
        "awslocal",
        "sqs",
        *arguments,
        "--queue-url",
        queue_url,
    )


def _purge(queue_url: str) -> None:
    _queue_command(queue_url, "purge-queue")


def _queue_count(queue_url: str) -> int:
    raw = _queue_command(
        queue_url,
        "get-queue-attributes",
        "--attribute-names",
        "ApproximateNumberOfMessages",
        "--output",
        "json",
    )
    payload = json.loads(raw)
    return int(payload["Attributes"]["ApproximateNumberOfMessages"])


def _wait_for_message(event_id: str) -> dict[str, Any]:
    deadline = time.monotonic() + 15
    while time.monotonic() < deadline:
        raw = _queue_command(
            CONSUMER_URL,
            "receive-message",
            "--max-number-of-messages",
            "10",
            "--visibility-timeout",
            "1",
            "--output",
            "json",
        )
        payload = json.loads(raw or "{}")
        for message in payload.get("Messages", []):
            if event_id in str(message.get("Body", "")):
                return message
        time.sleep(0.5)
    raise RuntimeError("Published Milestone 7 event did not reach the consumer queue.")


def _database_evidence(outbox_id: int, event_id: str) -> dict[str, Any]:
    code = (
        "import json; "
        "from api.integration_models import IntegrationOutboxEvent; "
        "from api.models import LearningEvent; "
        f"row=IntegrationOutboxEvent.objects.get(pk={outbox_id}); "
        "print(json.dumps({"
        "'state':row.state,'attempt_count':row.attempt_count,"
        "'replay_count':row.replay_count,"
        f"'event_count':LearningEvent.objects.filter(event_id='{event_id}').count(),"
        "'outbox_count':IntegrationOutboxEvent.objects.filter(event=row.event).count()}))"
    )
    return json.loads(_compose_exec("api", "python", "manage.py", "shell", "-c", code))


def main() -> int:
    try:
        _purge(CONSUMER_URL)
        _purge(DLQ_URL)
        probe = json.loads(
            _compose_exec(
                "api",
                "python",
                "manage.py",
                "create_integration_probe",
                "--defer-seconds",
                "3600",
            )
        )
        outbox_id = int(probe["outbox_id"])
        event_id = str(probe["event_id"])

        failed = json.loads(
            _compose_exec(
                "api",
                "python",
                "manage.py",
                "publish_outbox",
                "--outbox-id",
                str(outbox_id),
                "--force",
                env={
                    "EVENT_BUS_TOPIC_ARN": (
                        "arn:aws:sns:us-east-1:000000000000:missing-milestone-7-topic"
                    ),
                    "EVENT_OUTBOX_MAX_PUBLISH_ATTEMPTS": "1",
                },
            )
        )
        if failed["dead_lettered"] != 1 or _queue_count(DLQ_URL) != 1:
            raise RuntimeError(f"Forced event failure did not reach the DLQ: {failed}")

        replayed = json.loads(
            _compose_exec(
                "api",
                "python",
                "manage.py",
                "replay_outbox_dlq",
                "--actor-id",
                "operator:compose-smoke",
            )
        )
        if replayed["requeued"] != 1:
            raise RuntimeError(f"DLQ event was not requeued: {replayed}")
        _compose_exec(
            "api",
            "python",
            "manage.py",
            "publish_outbox",
            "--outbox-id",
            str(outbox_id),
        )
        _wait_for_message(event_id)

        evidence = _database_evidence(outbox_id, event_id)
        expected = {
            "state": "published",
            "attempt_count": 1,
            "replay_count": 1,
            "event_count": 1,
            "outbox_count": 1,
        }
        if evidence != expected:
            raise RuntimeError({"expected": expected, "actual": evidence})
    except (KeyError, TypeError, ValueError, RuntimeError) as exc:
        print(f"Milestone 7 event smoke failed: {exc}", file=sys.stderr)
        return 1

    print("Milestone 7 SNS/SQS DLQ and replay smoke passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
