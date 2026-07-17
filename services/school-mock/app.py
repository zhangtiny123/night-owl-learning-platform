import hashlib
import json
import os
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Lock
from urllib.parse import parse_qs, unquote, urlparse

MAX_REQUEST_BYTES = 64 * 1024
STUDENT = {
    "student_ref": "student:Avery",
    "display_name": "Avery Johnson",
    "program_code": "BSCC-SEED",
    "academic_standing": "good",
    "effective_term_id": "demo-term",
    "status": "active",
}
COURSE = {
    "course_code": "D567",
    "title": "Seed Data Validation",
    "status": "active",
    "provider": "mock-lms",
}
COURSE_OUTLINE = {
    "course_code": "D567",
    "units": [
        {
            "unit_key": "seed-data-loading",
            "title": "Seed data loading",
            "resources": [
                {
                    "resource_id": "mock-resource:D567:seed-data-loading",
                    "title": "Seed data loading guide",
                    "resource_type": "reading",
                    "href": "/school-content/D567/seed-data-loading",
                }
            ],
        }
    ],
}

LEARNING_RESOURCE_HTML = """<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Seed data loading guide</title>
    <style>
      :root {
        color-scheme: light;
        font-family: ui-sans-serif, system-ui, sans-serif;
      }
      body { margin: 0; background: #f8fafc; color: #0f172a; }
      main { box-sizing: border-box; max-width: 48rem; margin: 0 auto; padding: 4rem 1.5rem; }
      p { max-width: 65ch; line-height: 1.65; }
      .eyebrow {
        color: #92400e;
        font-size: .75rem;
        font-weight: 700;
        letter-spacing: .16em;
        text-transform: uppercase;
      }
    </style>
  </head>
  <body>
    <main>
      <p class="eyebrow">D567 · Learning resource</p>
      <h1>Seed data loading</h1>
      <p>
        This deterministic lesson confirms that Night Owl can open normalized school-LMS content
        through its controlled same-origin learning boundary.
      </p>
    </main>
  </body>
</html>
"""
LEARNING_RESOURCE_HEADERS = {
    "Cache-Control": "no-store",
    "Content-Security-Policy": (
        "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; "
        "form-action 'none'; frame-ancestors 'none'"
    ),
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
}
MUTATION_IDEMPOTENCY: dict[tuple[str, str], str] = {}
MUTATION_IDEMPOTENCY_LOCK = Lock()


def _json_bytes(payload) -> bytes:
    return json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")


def _stable_reference(prefix: str, payload: dict) -> str:
    digest = hashlib.sha256(_json_bytes(payload)).hexdigest()[:16]
    return f"{prefix}-{digest}"


def _accept_idempotent_mutation(path: str, idempotency_key: str, payload: dict) -> bool:
    payload_hash = hashlib.sha256(_json_bytes(payload)).hexdigest()
    key = (path, idempotency_key)
    with MUTATION_IDEMPOTENCY_LOCK:
        previous_hash = MUTATION_IDEMPOTENCY.setdefault(key, payload_hash)
    return previous_hash == payload_hash


def route_request(
    method: str,
    raw_path: str,
    payload: dict | None = None,
    headers: dict[str, str] | None = None,
):
    parsed = urlparse(raw_path)
    path = unquote(parsed.path).rstrip("/") or "/"
    query = parse_qs(parsed.query)
    payload = payload or {}
    headers = headers or {}

    if method == "GET" and path in {"/health/live", "/health/ready"}:
        return HTTPStatus.OK, {"status": "ok", "service": "night-owl-school-mock"}

    if method == "GET" and path == "/api/v1/sis/students/student:Avery":
        return HTTPStatus.OK, STUDENT

    if method == "GET" and path == "/api/v1/sis/students/student:Avery/enrollments":
        return HTTPStatus.OK, {
            "student_ref": STUDENT["student_ref"],
            "enrollments": [COURSE],
        }

    if method == "GET" and path == "/api/v1/lms/courses/D567":
        return HTTPStatus.OK, COURSE

    if method == "GET" and path == "/api/v1/lms/courses/D567/outline":
        return HTTPStatus.OK, COURSE_OUTLINE

    if method == "POST" and path == "/api/v1/proctoring/sessions":
        idempotency_key = headers.get("Idempotency-Key", "")
        if not idempotency_key:
            return HTTPStatus.BAD_REQUEST, {"error": "idempotency_key_required"}
        required = {"student_ref", "assessment_ref"}
        if not required.issubset(payload):
            return HTTPStatus.BAD_REQUEST, {
                "error": "student_ref and assessment_ref are required"
            }
        if not _accept_idempotent_mutation(path, idempotency_key, payload):
            return HTTPStatus.CONFLICT, {"error": "idempotency_key_payload_mismatch"}
        return HTTPStatus.CREATED, {
            "session_ref": _stable_reference("mock-proctoring", payload),
            "status": "scheduled",
            "launch_url": "http://localhost:8090/proctoring/demo-session",
        }

    if method == "POST" and path == "/api/v1/crm/cases":
        idempotency_key = headers.get("Idempotency-Key", "")
        if not idempotency_key:
            return HTTPStatus.BAD_REQUEST, {"error": "idempotency_key_required"}
        required = {"student_ref", "summary"}
        if not required.issubset(payload):
            return HTTPStatus.BAD_REQUEST, {
                "error": "student_ref and summary are required"
            }
        if not _accept_idempotent_mutation(path, idempotency_key, payload):
            return HTTPStatus.CONFLICT, {"error": "idempotency_key_payload_mismatch"}
        return HTTPStatus.CREATED, {
            "case_ref": _stable_reference("mock-case", payload),
            "status": "open",
        }

    if method == "GET" and path == "/api/v1/crm/cases":
        return HTTPStatus.OK, {
            "student_ref": query.get("student_ref", [""])[0],
            "cases": [],
        }

    return HTTPStatus.NOT_FOUND, {"error": "route_not_found"}


def route_learning_resource(method: str, raw_path: str) -> tuple[HTTPStatus, str] | None:
    parsed = urlparse(raw_path)
    path = unquote(parsed.path).rstrip("/") or "/"
    if method == "GET" and path == "/learn/D567/seed-data-loading":
        return HTTPStatus.OK, LEARNING_RESOURCE_HTML
    return None


class SchoolMockHandler(BaseHTTPRequestHandler):
    server_version = "NightOwlSchoolMock/1.0"

    def do_GET(self):
        self._handle_request()

    def do_POST(self):
        self._handle_request()

    def _handle_request(self):
        learning_resource = route_learning_resource(self.command, self.path)
        if learning_resource is not None:
            status, body = learning_resource
            self._write_html_response(status, body)
            return

        payload = None
        if self.command == "POST":
            content_length = int(self.headers.get("Content-Length", "0"))
            if content_length > MAX_REQUEST_BYTES:
                self._write_response(
                    HTTPStatus.REQUEST_ENTITY_TOO_LARGE,
                    {"error": "request_too_large"},
                )
                return
            try:
                payload = json.loads(self.rfile.read(content_length) or b"{}")
            except (json.JSONDecodeError, UnicodeDecodeError):
                self._write_response(HTTPStatus.BAD_REQUEST, {"error": "invalid_json"})
                return

        status, response = route_request(
            self.command,
            self.path,
            payload,
            {"Idempotency-Key": self.headers.get("Idempotency-Key", "")},
        )
        self._write_response(status, response)

    def _write_response(self, status: HTTPStatus, payload: dict):
        body = _json_bytes(payload)
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _write_html_response(self, status: HTTPStatus, payload: str):
        body = payload.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        for name, value in LEARNING_RESOURCE_HEADERS.items():
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format, *args):
        # Routes include school identifiers, so the local mock does not emit request logs.
        return


def main():
    port = int(os.getenv("PORT", "8081"))
    server = ThreadingHTTPServer(("0.0.0.0", port), SchoolMockHandler)
    print(f"Night Owl school mock listening on port {port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
