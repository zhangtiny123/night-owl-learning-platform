from dataclasses import dataclass

from django.conf import settings
from rest_framework.authentication import BaseAuthentication
from rest_framework.request import Request


@dataclass(frozen=True, slots=True)
class LegacyRequestPrincipal:
    """Minimal principal for the pre-identity local compatibility boundary."""

    actor_id: str
    role: str

    @property
    def is_authenticated(self) -> bool:
        return True

    @property
    def is_anonymous(self) -> bool:
        return False

    def get_username(self) -> str:
        return self.actor_id or f"legacy:{self.role}"


class LegacyHeaderAuthentication(BaseAuthentication):
    """Admit legacy role-header requests only in explicitly enabled environments.

    Existing views still perform their own RBAC, ABAC, and service-to-service checks.
    This adapter only bridges those checks to DRF's authenticated-write requirement
    until the identity milestone replaces the generated header protocol.
    """

    def authenticate(
        self,
        request: Request,
    ) -> tuple[LegacyRequestPrincipal, None] | None:
        if not settings.NIGHT_OWL_LEGACY_HEADER_AUTH_ENABLED:
            return None

        actor_id = request.headers.get("X-Night-Owl-Actor-Id", "").strip()
        role = request.headers.get("X-Night-Owl-Role", "student").strip().lower()
        return LegacyRequestPrincipal(actor_id=actor_id, role=role or "student"), None
