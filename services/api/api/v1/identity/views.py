from rest_framework.request import Request

from api.v1.shared import IsHumanIdentity, V1APIView, principal_from, versioned_response

from .application import read_current_principal
from .serializers import PrincipalSnapshotSerializer


class CurrentPrincipalView(V1APIView):
    permission_classes = [IsHumanIdentity]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        snapshot = read_current_principal(principal_from(request))
        return versioned_response(PrincipalSnapshotSerializer(snapshot).data)
