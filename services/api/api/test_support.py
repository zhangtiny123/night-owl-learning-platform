import hashlib
import hmac
import json
import time
import uuid
from collections.abc import Mapping
from datetime import UTC, datetime, timedelta
from typing import Any

import jwt
from cryptography.hazmat.primitives.asymmetric import rsa
from django.test import Client, override_settings
from django.test import TestCase as DjangoTestCase
from django.test import TransactionTestCase as DjangoTransactionTestCase

TEST_ISSUER = "https://identity.example.test/realms/night-owl"
TEST_AUDIENCE = "night-owl-api"
TEST_KEY_ID = "night-owl-test-key"
TEST_PRIVATE_KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)
TEST_PUBLIC_JWK = jwt.algorithms.RSAAlgorithm.to_jwk(TEST_PRIVATE_KEY.public_key(), as_dict=True)
TEST_PUBLIC_JWK.update({"kid": TEST_KEY_ID, "use": "sig", "alg": "RS256"})
TEST_JWKS_JSON = json.dumps({"keys": [TEST_PUBLIC_JWK]})
TEST_SERVICE_KEY = hashlib.sha256(b"night-owl-test-service-signing-key").hexdigest()
TEST_SERVICE_SIGNING_KEYS = {
    "svc:integration-gateway": TEST_SERVICE_KEY,
    "svc:academic-operations": TEST_SERVICE_KEY,
}

DEFAULT_ACTORS = {
    "student": "student:Avery",
    "mentor": "mentor:Morgan",
    "instructor": "instructor:Nia",
    "author": "author:Riley",
    "evaluator": "evaluator:Priya",
    "support": "support:Casey",
    "admin": "admin:Alex",
}


def issue_test_access_token(
    *,
    role: str = "student",
    actor_id: str | None = None,
    permissions: list[str] | None = None,
    expires_at: datetime | None = None,
    issued_at: datetime | None = None,
    audience: str = TEST_AUDIENCE,
    issuer: str = TEST_ISSUER,
    additional_roles: list[str] | None = None,
) -> str:
    now = issued_at or datetime.now(UTC)
    claims = {
        "iss": issuer,
        "aud": audience,
        "sub": f"test-subject:{actor_id or DEFAULT_ACTORS.get(role, role)}",
        "iat": now,
        "exp": expires_at or now + timedelta(minutes=5),
        "night_owl_actor_id": actor_id or DEFAULT_ACTORS.get(role, f"{role}:Test"),
        "realm_access": {"roles": [role, *(additional_roles or [])]},
        "night_owl_permissions": permissions or [],
    }
    return jwt.encode(
        claims,
        TEST_PRIVATE_KEY,
        algorithm="RS256",
        headers={"kid": TEST_KEY_ID},
    )


def bearer_headers(**token_options: Any) -> dict[str, str]:
    return {"Authorization": f"Bearer {issue_test_access_token(**token_options)}"}


def signed_service_headers(
    *,
    method: str,
    path: str,
    body: bytes = b"",
    service_id: str = "svc:integration-gateway",
    audience: str = TEST_AUDIENCE,
    timestamp: int | None = None,
    nonce: str | None = None,
    secret: str = TEST_SERVICE_KEY,
) -> dict[str, str]:
    timestamp_value = str(timestamp if timestamp is not None else int(time.time()))
    nonce_value = nonce or str(uuid.uuid4())
    canonical_value = "\n".join(
        [
            method.upper(),
            path,
            audience,
            timestamp_value,
            nonce_value,
            hashlib.sha256(body).hexdigest(),
        ]
    )
    signature = hmac.new(
        secret.encode("utf-8"),
        canonical_value.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()
    return {
        "X-Night-Owl-Service-Id": service_id,
        "X-Night-Owl-Service-Audience": audience,
        "X-Night-Owl-Service-Timestamp": timestamp_value,
        "X-Night-Owl-Service-Nonce": nonce_value,
        "X-Night-Owl-Service-Signature": f"sha256={signature}",
    }


class OidcTestClient(Client):
    """Translate legacy test fixture hints into real signed credentials.

    Runtime code never sees the old actor, role, elevation, or transport headers. This keeps the
    pre-recovery behavior suite useful while making the credential boundary explicit in new tests.
    """

    def generic(
        self,
        method: str,
        path: str,
        data: Any = "",
        content_type: str | None = "application/octet-stream",
        secure: bool = False,
        *,
        headers: Mapping[str, Any] | None = None,
        **extra: Any,
    ) -> Any:
        request_headers = dict(headers or {})
        role = request_headers.pop("X-Night-Owl-Role", "student").lower()
        actor_id = request_headers.pop("X-Night-Owl-Actor-Id", "")
        elevated_permission = request_headers.pop("X-Night-Owl-Elevated-Permission", "")
        request_headers.pop("X-Night-Owl-Trusted-Transport", None)

        service_id = request_headers.get("X-Night-Owl-Service-Id", "")
        if service_id:
            request_headers.pop("X-Night-Owl-Service-Audience", None)
            body = data.encode("utf-8") if isinstance(data, str) else bytes(data)
            request_headers.update(
                signed_service_headers(
                    method=method,
                    path=path,
                    body=body,
                    service_id=service_id,
                )
            )

        if "Authorization" not in request_headers and role != "integration":
            permissions = [elevated_permission] if elevated_permission else []
            request_headers.update(
                bearer_headers(
                    role=role,
                    actor_id=actor_id or DEFAULT_ACTORS.get(role),
                    permissions=permissions,
                )
            )

        return super().generic(
            method,
            path,
            data,
            content_type,
            secure,
            headers=request_headers,
            **extra,
        )


TEST_AUTH_SETTINGS = {
    "OIDC_ISSUER_URL": TEST_ISSUER,
    "OIDC_JWKS_URL": "",
    "OIDC_AUDIENCE": TEST_AUDIENCE,
    "OIDC_STATIC_JWKS_JSON": TEST_JWKS_JSON,
    "OIDC_ALLOWED_ALGORITHMS": ("RS256",),
    "OIDC_SUPPORTED_HUMAN_ROLES": (
        "student",
        "mentor",
        "instructor",
        "author",
        "evaluator",
        "support",
        "admin",
    ),
    "NIGHT_OWL_SERVICE_AUDIENCE": TEST_AUDIENCE,
    "NIGHT_OWL_SERVICE_SIGNING_KEYS": TEST_SERVICE_SIGNING_KEYS,
    "NIGHT_OWL_SERVICE_CLOCK_SKEW_SECONDS": 60,
}


@override_settings(**TEST_AUTH_SETTINGS)
class AuthenticatedTestCase(DjangoTestCase):
    client_class = OidcTestClient


@override_settings(**TEST_AUTH_SETTINGS)
class AuthenticatedTransactionTestCase(DjangoTransactionTestCase):
    client_class = OidcTestClient
