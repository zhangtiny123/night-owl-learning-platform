from django.utils import timezone
from rest_framework.exceptions import APIException, NotFound
from rest_framework.request import Request

from api.v1.assessment.idempotency import require_idempotency_key
from api.v1.integration.outbox import (
    OutboxRetryIdempotencyConflict,
    OutboxRetryNotAllowed,
    replay_dead_letters,
    retry_failed_outbox,
)
from api.v1.shared import IsAdministrator, V1APIView, principal_from, versioned_response

from .application import OperationsUseCases
from .persistence import DjangoEventDeliveryRepository
from .providers import DjangoPlatformHealthProvider
from .serializers import (
    DeadLetterReplayInputSerializer,
    DeadLetterReplayResultSerializer,
    OperationalReasonSerializer,
    OutboxRetryResultSerializer,
    PlatformHealthSerializer,
)


class OperationalConflict(APIException):
    status_code = 409
    default_code = "operational_conflict"
    default_detail = "The requested operational transition is not available."


def _use_cases() -> OperationsUseCases:
    return OperationsUseCases(
        DjangoPlatformHealthProvider(),
        DjangoEventDeliveryRepository(),
    )


class PlatformHealthView(V1APIView):
    permission_classes = [IsAdministrator]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        health = _use_cases().platform_health(checked_at=timezone.now().isoformat())
        return versioned_response(PlatformHealthSerializer(health).data)


class OutboxRetryView(V1APIView):
    permission_classes = [IsAdministrator]

    def post(self, request: Request, outbox_id: int):  # type: ignore[no-untyped-def]
        key = require_idempotency_key(request.headers.get("Idempotency-Key"))
        serializer = OperationalReasonSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            row, audit, replayed = retry_failed_outbox(
                actor_id=principal_from(request).actor_id,
                outbox_id=outbox_id,
                idempotency_key=key,
                reason=str(serializer.validated_data["reason"]),
            )
            item = _use_cases().outbox_item(row.pk)
        except LookupError as exc:
            raise NotFound("Integration outbox event was not found.") from exc
        except (OutboxRetryNotAllowed, OutboxRetryIdempotencyConflict) as exc:
            raise OperationalConflict(str(exc)) from exc
        return versioned_response(
            OutboxRetryResultSerializer(
                {"outbox": item, "audit_id": audit.pk, "replayed": replayed}
            ).data
        )


class DeadLetterReplayView(V1APIView):
    permission_classes = [IsAdministrator]

    def post(self, request: Request):  # type: ignore[no-untyped-def]
        serializer = DeadLetterReplayInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        stats = replay_dead_letters(
            actor_id=principal_from(request).actor_id,
            limit=serializer.validated_data["limit"],
            reason=str(serializer.validated_data["reason"]),
        )
        return versioned_response(DeadLetterReplayResultSerializer(stats).data)
