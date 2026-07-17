from jsonschema import ValidationError as JsonSchemaValidationError
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import BasePermission
from rest_framework.request import Request

from api.v1.shared import (
    IsAdministratorOrIntegration,
    IsSignedIntegrationService,
    V1APIView,
    versioned_response,
)

from .application import DuplicateCanonicalEvent, IntegrationUseCases
from .persistence import DjangoCanonicalEventRepository
from .serializers import CanonicalEventSerializer, IntegrationEventQuerySerializer


def _use_cases() -> IntegrationUseCases:
    return IntegrationUseCases(DjangoCanonicalEventRepository())


class ActivityEventView(V1APIView):
    def get_permissions(self):  # type: ignore[no-untyped-def]
        permission_types: list[type[BasePermission]] = (
            [IsSignedIntegrationService]
            if self.request.method == "POST"
            else [IsAdministratorOrIntegration]
        )
        return [permission_type() for permission_type in permission_types]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        query = IntegrationEventQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        items = _use_cases().latest(query.validated_data["limit"])
        return versioned_response(
            {
                "items": CanonicalEventSerializer(items, many=True).data,
                "count": len(items),
            }
        )

    def post(self, request: Request):  # type: ignore[no-untyped-def]
        serializer = CanonicalEventSerializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
            event = serializer.to_contract(serializer.validated_data)
            accepted = _use_cases().accept(event)
        except JsonSchemaValidationError as exc:
            raise ValidationError({"event": exc.message}) from exc
        except DuplicateCanonicalEvent as exc:
            raise ValidationError({"event": str(exc)}) from exc
        return versioned_response(CanonicalEventSerializer(accepted).data, status_code=201)
