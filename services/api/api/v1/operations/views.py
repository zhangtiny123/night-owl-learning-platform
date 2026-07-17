from rest_framework.request import Request

from api.v1.shared import IsAdministrator, V1APIView, versioned_response

from .application import OperationsUseCases
from .providers import DjangoPlatformHealthProvider
from .serializers import PlatformHealthSerializer


class PlatformHealthView(V1APIView):
    permission_classes = [IsAdministrator]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        health = OperationsUseCases(DjangoPlatformHealthProvider()).platform_health()
        return versioned_response(PlatformHealthSerializer(health).data)
