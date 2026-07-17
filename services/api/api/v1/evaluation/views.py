from rest_framework.request import Request

from api.v1.shared import IsEvaluator, V1APIView, principal_from, versioned_response

from .application import EvaluationUseCases
from .persistence import DjangoEvaluationRepository
from .serializers import AssignedEvidenceSerializer


class EvaluationQueueView(V1APIView):
    permission_classes = [IsEvaluator]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        items = EvaluationUseCases(DjangoEvaluationRepository()).queue(
            principal_from(request).actor_id
        )
        return versioned_response(
            {
                "items": AssignedEvidenceSerializer(items, many=True).data,
                "count": len(items),
            }
        )
