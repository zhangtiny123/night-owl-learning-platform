from __future__ import annotations

import json
import os
import statistics
import sys
import time
import uuid
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import asdict, dataclass
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

BASE_URL = os.getenv("NIGHT_OWL_PERFORMANCE_BASE_URL", "http://127.0.0.1:8080").rstrip("/")
TIMEOUT_SECONDS = float(os.getenv("NIGHT_OWL_PERFORMANCE_TIMEOUT_SECONDS", "5"))


@dataclass(frozen=True)
class Measurement:
    endpoint: str
    errors: int
    p50_ms: float
    p95_ms: float
    p99_ms: float
    requests: int
    throughput_rps: float


def _percentile(values: list[float], percentile: float) -> float:
    ordered = sorted(values)
    index = max(0, min(len(ordered) - 1, int(round((len(ordered) - 1) * percentile))))
    return round(ordered[index], 3)


def _request(path: str, expected_status: str) -> float:
    request = Request(
        f"{BASE_URL}{path}",
        headers={
            "User-Agent": "night-owl-performance-check/1.0",
            "X-Correlation-ID": f"m9-performance-{uuid.uuid4()}",
        },
    )
    started_at = time.perf_counter()
    with urlopen(request, timeout=TIMEOUT_SECONDS) as response:
        payload = json.loads(response.read())
        if response.status != 200 or payload.get("status") != expected_status:
            raise RuntimeError(f"Unexpected response for {path}: {response.status} {payload}")
    return (time.perf_counter() - started_at) * 1000


def _measure(
    path: str,
    *,
    expected_status: str,
    requests: int,
    concurrency: int,
) -> Measurement:
    _request(path, expected_status)
    latencies: list[float] = []
    errors: list[str] = []
    started_at = time.perf_counter()
    with ThreadPoolExecutor(max_workers=concurrency) as executor:
        futures = [executor.submit(_request, path, expected_status) for _ in range(requests)]
        for future in as_completed(futures):
            try:
                latencies.append(future.result())
            except (HTTPError, OSError, RuntimeError, TimeoutError, URLError, ValueError) as exc:
                errors.append(str(exc))
    duration = time.perf_counter() - started_at
    if not latencies:
        raise RuntimeError(f"Every request failed for {path}: {errors[:3]}")
    return Measurement(
        endpoint=path,
        errors=len(errors),
        p50_ms=round(statistics.median(latencies), 3),
        p95_ms=_percentile(latencies, 0.95),
        p99_ms=_percentile(latencies, 0.99),
        requests=requests,
        throughput_rps=round(requests / duration, 3),
    )


def main() -> int:
    try:
        liveness = _measure(
            "/api/health/live/",
            expected_status="ok",
            requests=100,
            concurrency=20,
        )
        readiness = _measure(
            "/api/health/ready/",
            expected_status="ready",
            requests=20,
            concurrency=10,
        )
    except RuntimeError as exc:
        print(f"Performance check failed: {exc}", file=sys.stderr)
        return 1

    report = {"liveness": asdict(liveness), "readiness": asdict(readiness)}
    print(json.dumps(report, indent=2, sort_keys=True))
    failures: list[str] = []
    if liveness.errors or liveness.p95_ms > 500:
        failures.append("liveness requires zero errors and p95 <= 500 ms")
    if readiness.errors or readiness.p95_ms > 3000:
        failures.append("readiness requires zero errors and p95 <= 3000 ms")
    if failures:
        for failure in failures:
            print(f"- {failure}", file=sys.stderr)
        return 1
    print("Night Owl concurrency and performance budgets passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
