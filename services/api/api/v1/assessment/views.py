from rest_framework.exceptions import NotFound
from rest_framework.request import Request

from api.v1.shared import IsStudent, V1APIView, principal_from, versioned_response

from .application import AssessmentUseCases
from .persistence import DjangoAssessmentRepository
from .serializers import AssessmentAttemptDetailSerializer, AssessmentSummarySerializer


def _use_cases() -> AssessmentUseCases:
    return AssessmentUseCases(DjangoAssessmentRepository())


class AssessmentListView(V1APIView):
    permission_classes = [IsStudent]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        try:
            items = _use_cases().assessments(principal_from(request).actor_id)
        except LookupError as exc:
            raise NotFound("Current student assessment context was not found.") from exc
        return versioned_response(
            {
                "items": AssessmentSummarySerializer(items, many=True).data,
                "count": len(items),
            }
        )


class AssessmentAttemptDetailView(V1APIView):
    permission_classes = [IsStudent]

    def get(self, request: Request, attempt_id: int):  # type: ignore[no-untyped-def]
        try:
            attempt = _use_cases().attempt(principal_from(request).actor_id, attempt_id)
        except LookupError as exc:
            raise NotFound("Assessment attempt was not found.") from exc
        return versioned_response(AssessmentAttemptDetailSerializer(attempt).data)
