import socket
from collections.abc import Callable
from contextlib import suppress
from http.client import HTTPConnection, HTTPException, HTTPResponse, HTTPSConnection
from queue import Empty, Queue
from threading import BoundedSemaphore, Event, Thread, Timer
from time import monotonic
from typing import Any, TypeVar, cast
from urllib.error import HTTPError
from urllib.parse import SplitResult, urlsplit
from urllib.request import Request

ResultT = TypeVar("ResultT")
BODY_REQUEST_SLOTS = BoundedSemaphore(8)
CRITICAL_PROBE_SLOTS = BoundedSemaphore(4)
OPTIONAL_PROBE_SLOTS = BoundedSemaphore(4)


def get_bounded_body(
    request: Request,
    *,
    timeout_seconds: float,
    max_response_bytes: int,
) -> bytes:
    _, body = _run_with_deadline(
        lambda remaining: _perform_request(
            request,
            timeout_seconds=remaining,
            max_response_bytes=max_response_bytes,
            require_success=True,
        ),
        timeout_seconds,
        BODY_REQUEST_SLOTS,
    )
    return body


def probe_status(
    request: Request,
    *,
    timeout_seconds: float,
    optional: bool = False,
) -> int:
    status_code, _ = _run_with_deadline(
        lambda remaining: _perform_request(
            request,
            timeout_seconds=remaining,
            max_response_bytes=None,
            require_success=False,
        ),
        timeout_seconds,
        OPTIONAL_PROBE_SLOTS if optional else CRITICAL_PROBE_SLOTS,
    )
    return status_code


def _run_with_deadline(
    operation: Callable[[float], ResultT],
    timeout_seconds: float,
    request_slots: BoundedSemaphore,
) -> ResultT:
    if timeout_seconds <= 0:
        raise ValueError("Outbound HTTP timeout must be positive.")
    deadline = monotonic() + timeout_seconds
    if not request_slots.acquire(timeout=timeout_seconds):
        raise TimeoutError("Outbound HTTP capacity wait exceeded its deadline.")

    results: Queue[tuple[ResultT | None, Exception | None]] = Queue()

    def execute() -> None:
        try:
            remaining = deadline - monotonic()
            if remaining <= 0:
                raise TimeoutError("Outbound HTTP request exceeded its deadline.")
            results.put((operation(remaining), None))
        except Exception as exc:
            results.put((None, exc))
        finally:
            request_slots.release()

    worker = Thread(target=execute, daemon=True)
    try:
        worker.start()
    except Exception:
        request_slots.release()
        raise

    remaining = deadline - monotonic()
    if remaining <= 0:
        raise TimeoutError("Outbound HTTP request exceeded its deadline.")
    try:
        result, error = results.get(timeout=remaining)
    except Empty as exc:
        raise TimeoutError("Outbound HTTP request exceeded its deadline.") from exc
    if error is not None:
        raise error
    return cast(ResultT, result)


def _perform_request(
    request: Request,
    *,
    timeout_seconds: float,
    max_response_bytes: int | None,
    require_success: bool,
) -> tuple[int, bytes]:
    if timeout_seconds <= 0:
        raise ValueError("Outbound HTTP timeout must be positive.")
    parsed = urlsplit(request.full_url)
    connection = _connection(parsed, timeout_seconds)
    target = parsed.path or "/"
    if parsed.query:
        target = f"{target}?{parsed.query}"

    deadline_reached = Event()
    finished = Event()
    responses: list[HTTPResponse] = []

    def abort_request() -> None:
        if finished.is_set():
            return
        deadline_reached.set()
        response = responses[0] if responses else None
        _shutdown_connection(connection, response)

    timer = Timer(timeout_seconds, abort_request)
    timer.daemon = True
    timer.start()
    response: HTTPResponse | None = None
    try:
        connection.request(request.get_method(), target, headers=dict(request.header_items()))
        if deadline_reached.is_set():
            raise TimeoutError("Outbound HTTP request exceeded its deadline.")
        response = connection.getresponse()
        responses.append(response)
        if deadline_reached.is_set():
            raise TimeoutError("Outbound HTTP request exceeded its deadline.")
        if require_success and response.status >= 300:
            raise HTTPError(
                request.full_url,
                response.status,
                response.reason,
                response.headers,
                None,
            )
        body = response.read(max_response_bytes + 1) if max_response_bytes is not None else b""
        if deadline_reached.is_set():
            raise TimeoutError("Outbound HTTP request exceeded its deadline.")
        return response.status, body
    except (OSError, HTTPException) as exc:
        if deadline_reached.is_set():
            raise TimeoutError("Outbound HTTP request exceeded its deadline.") from exc
        raise
    except UnicodeError as exc:
        raise ValueError("Outbound HTTP URL could not be encoded.") from exc
    finally:
        finished.set()
        timer.cancel()
        _shutdown_connection(connection, response)


def _connection(parsed: SplitResult, timeout_seconds: float) -> HTTPConnection:
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise ValueError("Outbound HTTP URL must use HTTP or HTTPS with a host.")
    if parsed.username or parsed.password or parsed.fragment:
        raise ValueError("Outbound HTTP URL contained unsupported components.")
    port = parsed.port
    if parsed.scheme == "https":
        return HTTPSConnection(parsed.hostname, port=port, timeout=timeout_seconds)
    return HTTPConnection(parsed.hostname, port=port, timeout=timeout_seconds)


def _shutdown_connection(
    connection: HTTPConnection,
    response: HTTPResponse | None,
) -> None:
    sockets = (connection.sock, _response_socket(response))
    seen: set[int] = set()
    for outbound_socket in sockets:
        if outbound_socket is None or id(outbound_socket) in seen:
            continue
        seen.add(id(outbound_socket))
        with suppress(OSError):
            outbound_socket.shutdown(socket.SHUT_RDWR)
        with suppress(OSError):
            outbound_socket.close()
    if response is not None:
        with suppress(OSError):
            response.close()
    with suppress(OSError):
        connection.close()


def _response_socket(response: HTTPResponse | None) -> Any | None:
    stream = getattr(response, "fp", None)
    raw_stream = getattr(stream, "raw", None)
    return getattr(raw_stream, "_sock", None)
