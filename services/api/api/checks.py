from urllib.parse import urlparse

from django.conf import settings
from django.core.checks import Error, Tags, register


def _https_url(value: object) -> bool:
    parsed = urlparse(str(value).strip())
    return parsed.scheme == "https" and bool(parsed.netloc)


@register(Tags.security, deploy=True)
def check_production_configuration(  # type: ignore[no-untyped-def]
    _app_configs=None,
    **_kwargs,
) -> list[Error]:
    if settings.DEPLOYMENT_ENVIRONMENT == "local":
        return []

    errors: list[Error] = []
    if settings.DEBUG:
        errors.append(
            Error("DJANGO_DEBUG must be false outside local development.", id="night_owl.E000")
        )
    secret_key = str(settings.SECRET_KEY)
    if len(secret_key) < 32 or "development" in secret_key.lower() or "local" in secret_key.lower():
        errors.append(
            Error(
                "DJANGO_SECRET_KEY must be a unique production secret of at least 32 characters.",
                id="night_owl.E001",
            )
        )
    data_key = str(settings.DATA_AT_REST_ENCRYPTION_KEY)
    if len(data_key) < 32 or "development" in data_key.lower() or "local" in data_key.lower():
        errors.append(
            Error(
                "NIGHT_OWL_DATA_AT_REST_ENCRYPTION_KEY must be a production key "
                "of at least 32 characters.",
                id="night_owl.E002",
            )
        )
    if not settings.SECURE_SSL_REDIRECT:
        errors.append(
            Error("HTTPS enforcement is required outside local development.", id="night_owl.E003")
        )
    if not settings.ALLOWED_HOSTS or any(
        not str(host).strip() or str(host).strip() == "*" for host in settings.ALLOWED_HOSTS
    ):
        errors.append(
            Error("DJANGO_ALLOWED_HOSTS must be explicit in production.", id="night_owl.E004")
        )
    if not _https_url(settings.OIDC_ISSUER_URL) or not _https_url(settings.OIDC_JWKS_URL):
        errors.append(Error("OIDC issuer and JWKS endpoints must use HTTPS.", id="night_owl.E005"))
    if not _https_url(settings.ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL):
        errors.append(Error("Artifact object storage must use HTTPS.", id="night_owl.E006"))
    signing_keys = settings.NIGHT_OWL_SERVICE_SIGNING_KEYS
    if not isinstance(signing_keys, dict) or not signing_keys or any(
        not isinstance(service_id, str)
        or not service_id.strip()
        or not isinstance(key, str)
        or len(key) < 32
        for service_id, key in signing_keys.items()
    ):
        errors.append(
            Error(
                "Every service signing key must contain at least 32 characters.",
                id="night_owl.E007",
            )
        )
    return errors
