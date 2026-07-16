#!/bin/sh
set -eu

aws_local() {
  aws --endpoint-url "$EVENT_BUS_ENDPOINT_URL" "$@"
}

dlq_url="$(
  aws_local sqs create-queue \
    --queue-name "$EVENT_BUS_DEAD_LETTER_QUEUE_NAME" \
    --query QueueUrl \
    --output text
)"
dlq_arn="$(
  aws_local sqs get-queue-attributes \
    --queue-url "$dlq_url" \
    --attribute-names QueueArn \
    --query Attributes.QueueArn \
    --output text
)"

queue_url="$(
  aws_local sqs create-queue \
    --queue-name "$EVENT_BUS_QUEUE_NAME" \
    --query QueueUrl \
    --output text
)"

DLQ_ARN="$dlq_arn" python - <<'PY'
import json
import os

redrive_policy = json.dumps(
    {
        "deadLetterTargetArn": os.environ["DLQ_ARN"],
        "maxReceiveCount": os.environ["EVENT_BUS_MAX_RECEIVE_COUNT"],
    },
    separators=(",", ":"),
)
with open("/tmp/queue-attributes.json", "w") as attributes_file:
    json.dump(
        {
            "RedrivePolicy": redrive_policy,
            "VisibilityTimeout": os.environ["EVENT_BUS_VISIBILITY_TIMEOUT_SECONDS"],
        },
        attributes_file,
    )
PY
aws_local sqs set-queue-attributes \
  --queue-url "$queue_url" \
  --attributes file:///tmp/queue-attributes.json

queue_arn="$(
  aws_local sqs get-queue-attributes \
    --queue-url "$queue_url" \
    --attribute-names QueueArn \
    --query Attributes.QueueArn \
    --output text
)"
topic_arn="$(
  aws_local sns create-topic \
    --name "$EVENT_BUS_TOPIC_NAME" \
    --query TopicArn \
    --output text
)"

subscription_arn="$(
  aws_local sns list-subscriptions-by-topic \
    --topic-arn "$topic_arn" \
    --query "Subscriptions[?Endpoint=='$queue_arn'].SubscriptionArn | [0]" \
    --output text
)"
if [ "$subscription_arn" = "None" ]; then
  aws_local sns subscribe \
    --topic-arn "$topic_arn" \
    --protocol sqs \
    --notification-endpoint "$queue_arn" \
    >/dev/null
fi

aws_local sqs get-queue-attributes \
  --queue-url "$queue_url" \
  --attribute-names QueueArn RedrivePolicy VisibilityTimeout \
  >/dev/null

echo "Event bus bootstrap complete."
