import time
from contextlib import suppress
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Barrier, Event, Thread
from time import monotonic
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.request import Request

from django.test import SimpleTestCase

from api.outbound_http import get_bounded_body, probe_status


class ControlledHttpHandler(BaseHTTPRequestHandler):
    target_hits = 0

    def do_GET(self) -> None:
        if self.path == "/redirect":
            self.send_response(302)
            self.send_header("Location", "/target")
            self.end_headers()
            return
        if self.path == "/target":
            type(self).target_hits += 1
            self._write_body(b"unexpected redirect target")
            return
        if self.path == "/slow":
            self.send_response(200)
            self.send_header("Content-Length", "100")
            self.end_headers()
            try:
                for _ in range(100):
                    self.wfile.write(b"x")
                    self.wfile.flush()
                    time.sleep(0.03)
            except (BrokenPipeError, ConnectionResetError):
                pass
            return
        self._write_body(b'{"status":"ok"}')

    def _write_body(self, body: bytes) -> None:
        self.send_response(200)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format: str, *args: object) -> None:
        return


class OutboundHttpTests(SimpleTestCase):
    server: ThreadingHTTPServer
    server_thread: Thread

    def setUp(self) -> None:
        ControlledHttpHandler.target_hits = 0
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), ControlledHttpHandler)
        self.server_thread = Thread(target=self.server.serve_forever, daemon=True)
        self.server_thread.start()

    def tearDown(self) -> None:
        self.server.shutdown()
        self.server.server_close()
        self.server_thread.join(timeout=1)

    def url(self, path: str) -> str:
        return f"http://127.0.0.1:{self.server.server_port}{path}"

    def test_bounded_get_reads_a_successful_body(self) -> None:
        body = get_bounded_body(
            Request(self.url("/body")),
            timeout_seconds=1,
            max_response_bytes=1_024,
        )

        self.assertEqual(body, b'{"status":"ok"}')
        self.assertEqual(
            probe_status(Request(self.url("/body")), timeout_seconds=1),
            200,
        )

    def test_redirect_is_not_followed_or_given_request_headers(self) -> None:
        request = Request(
            self.url("/redirect"),
            headers={"X-Correlation-ID": "must-not-leave-origin"},
        )

        with self.assertRaises(HTTPError) as raised:
            get_bounded_body(
                request,
                timeout_seconds=1,
                max_response_bytes=1_024,
            )

        self.assertEqual(raised.exception.code, 302)
        self.assertEqual(ControlledHttpHandler.target_hits, 0)

    def test_unencodable_url_is_rejected_as_configuration(self) -> None:
        with self.assertRaises(ValueError):
            get_bounded_body(
                Request(self.url("/rocket-🚀")),
                timeout_seconds=1,
                max_response_bytes=1_024,
            )

    def test_trickling_body_is_stopped_by_wall_clock_deadline(self) -> None:
        started = monotonic()

        with self.assertRaises(TimeoutError):
            get_bounded_body(
                Request(self.url("/slow")),
                timeout_seconds=0.1,
                max_response_bytes=1_024,
            )

        self.assertLess(monotonic() - started, 0.75)

    def test_pre_connection_delay_cannot_escape_the_caller_deadline(self) -> None:
        worker_finished = Event()

        def delayed_request(*args: object, **kwargs: object) -> tuple[int, bytes]:
            try:
                time.sleep(0.4)
                return 200, b'{"status":"late"}'
            finally:
                worker_finished.set()

        started = monotonic()
        with (
            patch("api.outbound_http._perform_request", side_effect=delayed_request),
            self.assertRaises(TimeoutError),
        ):
            get_bounded_body(
                Request(self.url("/body")),
                timeout_seconds=0.1,
                max_response_bytes=1_024,
            )

        self.assertLess(monotonic() - started, 0.3)
        self.assertTrue(worker_finished.wait(timeout=1))

    def test_stuck_school_requests_cannot_starve_a_critical_probe(self) -> None:
        school_workers_started = Barrier(9)
        release_school_workers = Event()

        def held_request(
            request: Request,
            *,
            timeout_seconds: float,
            max_response_bytes: int | None,
            require_success: bool,
        ) -> tuple[int, bytes]:
            del request, timeout_seconds, require_success
            if max_response_bytes is None:
                return 204, b""
            school_workers_started.wait(timeout=1)
            release_school_workers.wait(timeout=1)
            return 200, b"{}"

        def time_out_school_request() -> None:
            with suppress(TimeoutError):
                get_bounded_body(
                    Request(self.url("/body")),
                    timeout_seconds=0.1,
                    max_response_bytes=1_024,
                )

        callers = [Thread(target=time_out_school_request) for _ in range(8)]
        with patch("api.outbound_http._perform_request", side_effect=held_request):
            for caller in callers:
                caller.start()
            school_workers_started.wait(timeout=1)
            for caller in callers:
                caller.join(timeout=0.3)
            self.assertFalse(any(caller.is_alive() for caller in callers))

            started = monotonic()
            status_code = probe_status(
                Request(self.url("/body")),
                timeout_seconds=0.1,
            )
            self.assertEqual(status_code, 204)
            self.assertLess(monotonic() - started, 0.3)
            release_school_workers.set()
