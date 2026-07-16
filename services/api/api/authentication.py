import hashlib
import hmac
import json
import time
from dataclasses import dataclass
from typing import Any

import jwt
from django.conf import settings
from django.core.cache import cache
from jwt import PyJWKClient
from jwt.exceptions import PyJWTError
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.request import Request

SERVICE_AUTH_HEADERS = frozenset(
    {
        "X-Night-Owl-Service-Id",
        "X-Night-Owl-Service-Audience",
        "X-Night-Owl-Service-Timestamp",
        "X-Night-Owl-Service-Nonce",
        "X-Night-Owl-Service-Signature",
    }
)


@dataclass(frozen=True, slots=True)
class OidcPrincipal:
    """Application identity derived only from a verified credential."""

    subject: str
    actor_id: str
    role: str
    permissions: frozenset[str] = frozenset()
    service_id: str = ""
    audience: str = ""
    authentication_method: str = "oidc"

    @property
    def is_authenticated(self) -> bool:
        return True

    @property
    def is_anonymous(self) -> bool:
        return False

    @property
    def is_service(self) -> bool:
        return bool(self.service_id)

    def get_username(self) -> str:
        return self.actor_id

    def has_entitlement(self, permission: str) -> bool:
        return permission in self.permissions


class OidcJwtAuthentication(BaseAuthentication):
    """Validate Keycloak access tokens and build a narrow application principal."""

    www_authenticate_realm = "night-owl-api"
    _jwks_client: PyJWKClient | None = None
    _jwks_client_url = ""

    def authenticate(self, request: Request) -> tuple[OidcPrincipal, dict[str, Any]] | None:
        authorization = get_authorization_header(request).split()
        if not authorization:
            return None
        if authorization[0].lower() != b"bearer":
            return None
        if len(authorization) != 2:
            raise AuthenticationFailed("Bearer credentials are malformed.")

        try:
            encoded_token = authorization[1].decode("ascii")
        except UnicodeDecodeError as exc:
            raise AuthenticationFailed("Bearer credentials are malformed.") from exc

        claims = self._decode_token(encoded_token)
        return self._principal_from_claims(claims), claims

    def authenticate_header(self, request: Request) -> str:
        return f'Bearer realm="{self.www_authenticate_realm}"'

    def _decode_token(self, encoded_token: str) -> dict[str, Any]:
        issuer = str(settings.OIDC_ISSUER_URL).strip()
        audience = str(settings.OIDC_AUDIENCE).strip()
        algorithms = tuple(settings.OIDC_ALLOWED_ALGORITHMS)
        if not issuer or not audience or not algorithms:
            raise AuthenticationFailed("OIDC authentication is not configured.")

        try:
            signing_key = self._signing_key(encoded_token)
            decoded = jwt.decode(
                encoded_token,
                signing_key,
                algorithms=list(algorithms),
                audience=audience,
                issuer=issuer,
                leeway=int(settings.OIDC_CLOCK_SKEW_SECONDS),
                options={
                    "require": ["aud", "exp", "iat", "iss", "sub"],
                    "verify_signature": True,
                    "verify_aud": True,
                    "verify_exp": True,
                    "verify_iat": True,
                    "verify_iss": True,
                    "verify_nbf": True,
                },
            )
        except (PyJWTError, ValueError, TypeError, json.JSONDecodeError) as exc:
            raise AuthenticationFailed("Bearer token is invalid or expired.") from exc

        if not isinstance(decoded, dict):
            raise AuthenticationFailed("Bearer token claims are invalid.")
        return decoded

    def _signing_key(self, encoded_token: str) -> Any:
        static_jwks = str(settings.OIDC_STATIC_JWKS_JSON).strip()
        if static_jwks:
            key_set = json.loads(static_jwks)
            if not isinstance(key_set, dict) or not isinstance(key_set.get("keys"), list):
                raise AuthenticationFailed("OIDC static JWKS configuration is invalid.")
            keys = key_set["keys"]
            if not all(isinstance(key_data, dict) for key_data in keys):
                raise AuthenticationFailed("OIDC static JWKS configuration is invalid.")
            token_header = jwt.get_unverified_header(encoded_token)
            token_key_id = token_header.get("kid")
            for key_data in keys:
                if key_data.get("kid") == token_key_id:
                    return jwt.PyJWK.from_dict(key_data).key
            raise AuthenticationFailed("Bearer token signing key is unknown.")

        jwks_url = str(settings.OIDC_JWKS_URL).strip()
        if not jwks_url:
            raise AuthenticationFailed("OIDC authentication is not configured.")
        if self.__class__._jwks_client is None or self.__class__._jwks_client_url != jwks_url:
            self.__class__._jwks_client = PyJWKClient(
                jwks_url,
                cache_keys=True,
                timeout=int(settings.OIDC_JWKS_TIMEOUT_SECONDS),
            )
            self.__class__._jwks_client_url = jwks_url
        return self.__class__._jwks_client.get_signing_key_from_jwt(encoded_token).key

    @staticmethod
    def _principal_from_claims(claims: dict[str, Any]) -> OidcPrincipal:
        subject = claims.get("sub")
        actor_id = claims.get("night_owl_actor_id")
        realm_access = claims.get("realm_access")
        token_roles = realm_access.get("roles", []) if isinstance(realm_access, dict) else []
        supported_roles = set(settings.OIDC_SUPPORTED_HUMAN_ROLES)
        application_roles = {
            role for role in token_roles if isinstance(role, str) and role in supported_roles
        }
        if not isinstance(subject, str) or not subject.strip():
            raise AuthenticationFailed("Bearer token subject is missing.")
        if not isinstance(actor_id, str) or not actor_id.strip():
            raise AuthenticationFailed("Bearer token actor claim is missing.")
        if len(application_roles) != 1:
            raise AuthenticationFailed("Bearer token must contain exactly one application role.")

        permissions_claim = claims.get("night_owl_permissions", [])
        if permissions_claim is None:
            permissions_claim = []
        if not isinstance(permissions_claim, list) or not all(
            isinstance(permission, str) for permission in permissions_claim
        ):
            raise AuthenticationFailed("Bearer token permissions claim is invalid.")

        return OidcPrincipal(
            subject=subject.strip(),
            actor_id=actor_id.strip(),
            role=next(iter(application_roles)),
            permissions=frozenset(permissions_claim),
            audience=str(settings.OIDC_AUDIENCE),
        )


class SignedServiceAuthentication(BaseAuthentication):
    """Authenticate internal callbacks with a body-bound, replay-safe HMAC."""

    def authenticate_header(self, request: Request) -> str:
        return 'Bearer realm="night-owl-api"'

    def authenticate(self, request: Request) -> tuple[OidcPrincipal, dict[str, str]] | None:
        if not any(header in request.headers for header in SERVICE_AUTH_HEADERS):
            return None

        service_id = request.headers.get("X-Night-Owl-Service-Id", "").strip()
        audience = request.headers.get("X-Night-Owl-Service-Audience", "").strip()
        timestamp_value = request.headers.get("X-Night-Owl-Service-Timestamp", "").strip()
        nonce = request.headers.get("X-Night-Owl-Service-Nonce", "").strip()
        supplied_signature = request.headers.get("X-Night-Owl-Service-Signature", "").strip()
        expected_audience = str(settings.NIGHT_OWL_SERVICE_AUDIENCE).strip()

        signing_keys = settings.NIGHT_OWL_SERVICE_SIGNING_KEYS
        secret = signing_keys.get(service_id) if isinstance(signing_keys, dict) else None
        if not service_id or not isinstance(secret, str) or len(secret) < 32:
            raise AuthenticationFailed("Service credential is unknown.")
        if not expected_audience or audience != expected_audience:
            raise AuthenticationFailed("Service credential audience is invalid.")
        if not timestamp_value or not nonce or not supplied_signature.startswith("sha256="):
            raise AuthenticationFailed("Service credential is incomplete.")

        try:
            timestamp = int(timestamp_value)
        except ValueError as exc:
            raise AuthenticationFailed("Service credential timestamp is invalid.") from exc

        clock_skew = int(settings.NIGHT_OWL_SERVICE_CLOCK_SKEW_SECONDS)
        if abs(int(time.time()) - timestamp) > clock_skew:
            raise AuthenticationFailed("Service credential is stale.")

        canonical_value = self._canonical_value(
            request,
            audience=audience,
            timestamp=timestamp_value,
            nonce=nonce,
        )
        expected_signature = hmac.new(
            secret.encode("utf-8"),
            canonical_value.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(supplied_signature[7:], expected_signature):
            raise AuthenticationFailed("Service credential signature is invalid.")

        replay_key = hashlib.sha256(f"{service_id}:{nonce}".encode()).hexdigest()
        try:
            nonce_added = cache.add(
                f"service-auth:{replay_key}",
                True,
                timeout=max(clock_skew * 2, 1),
            )
        except Exception as exc:
            raise AuthenticationFailed("Service replay protection is unavailable.") from exc
        if not nonce_added:
            raise AuthenticationFailed("Service credential has already been used.")

        authentication = {
            "service_id": service_id,
            "audience": audience,
            "transport": "signed_hmac",
        }
        bearer_identity = OidcJwtAuthentication().authenticate(request)
        if bearer_identity is not None:
            principal, _claims = bearer_identity
            return principal, authentication

        principal = OidcPrincipal(
            subject=service_id,
            actor_id=service_id,
            role="integration",
            service_id=service_id,
            audience=audience,
            authentication_method="signed_hmac",
        )
        return principal, authentication

    @staticmethod
    def _canonical_value(
        request: Request,
        *,
        audience: str,
        timestamp: str,
        nonce: str,
    ) -> str:
        body_digest = hashlib.sha256(request.body).hexdigest()
        return "\n".join(
            [
                (request.method or "").upper(),
                request._request.get_full_path(),
                audience,
                timestamp,
                nonce,
                body_digest,
            ]
        )
