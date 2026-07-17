import re
from collections.abc import Collection
from urllib.parse import unquote, urlsplit

RELATIVE_RESOURCE_PATH = re.compile(
    r"^/school-content/[A-Za-z0-9._~!$&'()*+,;=:@%/-]+$"
)


def is_safe_resource_href(href: str, allowed_origins: Collection[str]) -> bool:
    if any(character.isspace() for character in href):
        return False
    try:
        parsed = urlsplit(href)
    except ValueError:
        return False

    decoded_path = parsed.path
    for _ in range(4):
        expanded_path = unquote(decoded_path)
        if expanded_path == decoded_path:
            break
        decoded_path = expanded_path
    else:
        return False
    if "\\" in decoded_path or ".." in decoded_path.split("/"):
        return False
    if not parsed.scheme and not parsed.netloc:
        return (
            RELATIVE_RESOURCE_PATH.fullmatch(parsed.path) is not None
            and not parsed.query
            and not parsed.fragment
        )
    if parsed.scheme != "https" or not parsed.netloc or parsed.username or parsed.password:
        return False
    origin = f"{parsed.scheme}://{parsed.netloc}".rstrip("/")
    return origin in allowed_origins
