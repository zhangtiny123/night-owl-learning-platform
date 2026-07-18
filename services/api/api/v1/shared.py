from typing import Any

from rest_framework.permissions import BasePermission
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from api.authentication import OidcPrincipal

API_VERSION = "v1"
PRIVATE_CACHE_CONTROL = "private, no-store"


def principal_from(request: Request) -> OidcPrincipal:
    principal = request.user
    if not isinstance(principal, OidcPrincipal):
        raise TypeError("The v1 API requires a verified Night Owl principal.")
    return principal


class RolePermission(BasePermission):
    allowed_roles: frozenset[str] = frozenset()
    require_service = False

    def has_permission(self, request: Request, view: Any) -> bool:
        principal = request.user
        return (
            isinstance(principal, OidcPrincipal)
            and principal.role in self.allowed_roles
            and (not self.require_service or principal.is_service)
        )


class IsHumanIdentity(RolePermission):
    allowed_roles = frozenset(
        {"student", "mentor", "instructor", "author", "evaluator", "support", "admin"}
    )


class IsStudent(RolePermission):
    allowed_roles = frozenset({"student"})


class IsMentor(RolePermission):
    allowed_roles = frozenset({"mentor"})


class IsEvaluator(RolePermission):
    allowed_roles = frozenset({"evaluator"})


class IsStudentOrEvaluator(RolePermission):
    allowed_roles = frozenset({"student", "evaluator"})


class IsAdministrator(RolePermission):
    allowed_roles = frozenset({"admin"})


class IsAdministratorOrIntegration(RolePermission):
    allowed_roles = frozenset({"admin", "integration"})


class IsSignedIntegrationService(RolePermission):
    allowed_roles = frozenset({"integration"})
    require_service = True


def versioned_response(data: Any, *, status_code: int = 200) -> Response:
    response = Response(
        {"api_version": API_VERSION, "data": data},
        status=status_code,
    )
    response["Cache-Control"] = PRIVATE_CACHE_CONTROL
    response["X-API-Version"] = API_VERSION
    response["Vary"] = "Authorization"
    return response


class V1APIView(APIView):
    """Shared v1 transport policy without domain behavior."""

    def finalize_response(
        self,
        request: Request,
        response: Response,
        *args: Any,
        **kwargs: Any,
    ) -> Response:
        finalized = super().finalize_response(request, response, *args, **kwargs)
        finalized["X-API-Version"] = API_VERSION
        if "Cache-Control" not in finalized:
            finalized["Cache-Control"] = PRIVATE_CACHE_CONTROL
        return finalized
