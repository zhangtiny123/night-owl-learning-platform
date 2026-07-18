from rest_framework.exceptions import APIException, NotFound
from rest_framework.request import Request

from api.v1.assessment.idempotency import require_idempotency_key
from api.v1.shared import IsMentor, IsStudent, V1APIView, principal_from, versioned_response

from .application import (
    InteractionIdempotencyConflict,
    MentorInteractionInput,
    SupportUseCases,
)
from .persistence import DjangoSupportRepository
from .serializers import (
    MentorInteractionInputSerializer,
    MentorInteractionMutationSerializer,
    MentorInteractionRecordSerializer,
    MentorRosterStudentSerializer,
    MentorStudentContextSerializer,
    SharedMentorInteractionSerializer,
)


class InteractionConflict(APIException):
    status_code = 409
    default_code = "idempotency_conflict"
    default_detail = "Idempotency-Key is already bound to another interaction request."


def _use_cases() -> SupportUseCases:
    return SupportUseCases(DjangoSupportRepository())


class StudentMentorInteractionView(V1APIView):
    permission_classes = [IsStudent]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        try:
            items = _use_cases().shared_interactions(principal_from(request).actor_id)
        except LookupError as exc:
            raise NotFound("Current student support context was not found.") from exc
        return versioned_response(
            {
                "items": SharedMentorInteractionSerializer(items, many=True).data,
                "count": len(items),
            }
        )


class MentorRosterView(V1APIView):
    permission_classes = [IsMentor]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        items = _use_cases().roster(principal_from(request).actor_id)
        return versioned_response(
            {
                "items": MentorRosterStudentSerializer(items, many=True).data,
                "count": len(items),
                "queue_count": sum(item.risk_level != "stable" for item in items),
            }
        )


class MentorStudentView(V1APIView):
    permission_classes = [IsMentor]

    def get(self, request: Request, student_id: int):  # type: ignore[no-untyped-def]
        try:
            student = _use_cases().student(principal_from(request).actor_id, student_id)
        except LookupError as exc:
            raise NotFound("Assigned student was not found.") from exc
        return versioned_response(MentorStudentContextSerializer(student).data)


class MentorInteractionView(V1APIView):
    permission_classes = [IsMentor]

    def get(self, request: Request, student_id: int):  # type: ignore[no-untyped-def]
        try:
            items = _use_cases().interactions(principal_from(request).actor_id, student_id)
        except LookupError as exc:
            raise NotFound("Assigned student was not found.") from exc
        return versioned_response(
            {
                "items": MentorInteractionRecordSerializer(items, many=True).data,
                "count": len(items),
            }
        )

    def post(self, request: Request, student_id: int):  # type: ignore[no-untyped-def]
        key = require_idempotency_key(request.headers.get("Idempotency-Key"))
        serializer = MentorInteractionInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            mutation = _use_cases().record_interaction(
                principal_from(request).actor_id,
                student_id,
                key,
                MentorInteractionInput(
                    interaction_type=str(data["interaction_type"]),
                    channel=str(data["channel"]),
                    note=str(data["note"]),
                    student_summary=str(data["student_summary"]),
                    visibility=str(data["visibility"]),
                ),
            )
        except LookupError as exc:
            raise NotFound("Assigned student was not found.") from exc
        except InteractionIdempotencyConflict as exc:
            raise InteractionConflict() from exc
        return versioned_response(
            MentorInteractionMutationSerializer(mutation).data,
            status_code=200 if mutation.replayed else 201,
        )
