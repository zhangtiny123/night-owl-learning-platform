from rest_framework.exceptions import NotFound
from rest_framework.request import Request

from api.v1.shared import IsStudent, V1APIView, principal_from, versioned_response

from .application import SupportUseCases
from .persistence import DjangoSupportRepository
from .serializers import SharedMentorInteractionSerializer


class StudentMentorInteractionView(V1APIView):
    permission_classes = [IsStudent]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        try:
            items = SupportUseCases(DjangoSupportRepository()).shared_interactions(
                principal_from(request).actor_id
            )
        except LookupError as exc:
            raise NotFound("Current student support context was not found.") from exc
        return versioned_response(
            {
                "items": SharedMentorInteractionSerializer(items, many=True).data,
                "count": len(items),
            }
        )
