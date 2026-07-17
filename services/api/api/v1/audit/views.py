from rest_framework.request import Request

from api.v1.shared import IsAdministrator, V1APIView, versioned_response

from .application import AuditUseCases
from .persistence import DjangoAuditRepository
from .serializers import AuditQuerySerializer, AuditRecordSerializer


class AuditEventListView(V1APIView):
    permission_classes = [IsAdministrator]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        query = AuditQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        limit = query.validated_data["limit"]
        items = AuditUseCases(DjangoAuditRepository()).latest_events(limit)
        return versioned_response(
            {
                "items": AuditRecordSerializer(items, many=True).data,
                "count": len(items),
            }
        )
