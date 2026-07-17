from dataclasses import dataclass

from api.authentication import OidcPrincipal


@dataclass(frozen=True, slots=True)
class PrincipalSnapshot:
    subject: str
    actor_id: str
    role: str
    permissions: tuple[str, ...]


def read_current_principal(principal: OidcPrincipal) -> PrincipalSnapshot:
    return PrincipalSnapshot(
        subject=principal.subject,
        actor_id=principal.actor_id,
        role=principal.role,
        permissions=tuple(sorted(principal.permissions)),
    )
