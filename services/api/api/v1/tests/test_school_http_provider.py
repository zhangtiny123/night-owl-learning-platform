import json
from collections.abc import Callable, Iterator
from email.message import Message
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request

from django.test import SimpleTestCase

from api.v1.learning.provider_contracts import SchoolProviderError
from api.v1.learning.providers import SchoolSystemsHttpProvider


class FakeHttpResponse:
    def __init__(self, payload: Any) -> None:
        self._body = payload if isinstance(payload, bytes) else json.dumps(payload).encode("utf-8")

    def __enter__(self) -> "FakeHttpResponse":
        return self

    def __exit__(self, *args: object) -> None:
        return None

    def read(self, limit: int = -1) -> bytes:
        return self._body if limit < 0 else self._body[:limit]


class SchoolSystemsHttpProviderTests(SimpleTestCase):
    def provider(
        self,
        opener: Callable[..., Any],
        *,
        max_bytes: int = 65_536,
        allowed_origins: tuple[str, ...] = (),
    ) -> SchoolSystemsHttpProvider:
        def http_get(
            request: Request,
            *,
            timeout_seconds: float,
            max_response_bytes: int,
        ) -> bytes:
            with opener(request, timeout=timeout_seconds) as response:
                body = response.read(max_response_bytes + 1)
            if not isinstance(body, bytes):
                raise TypeError("Fake school response body must be bytes.")
            return body

        return SchoolSystemsHttpProvider(
            base_url="http://school.test/api/v1",
            timeout_seconds=1,
            max_attempts=2,
            max_response_bytes=max_bytes,
            allowed_resource_origins=allowed_origins,
            http_get_impl=http_get,
        )

    @staticmethod
    def course_payload(course_code: str = "D567") -> dict[str, Any]:
        return {
            "course_code": course_code,
            "title": "Seed course",
            "status": "active",
            "provider": "mock-lms",
        }

    @staticmethod
    def outline_payload(
        *,
        course_code: str = "D567",
        href: str = "/school-content/D567/seed-unit",
    ) -> dict[str, Any]:
        return {
            "course_code": course_code,
            "units": [
                {
                    "unit_key": "seed-unit",
                    "title": "Seed unit",
                    "resources": [
                        {
                            "resource_id": "seed-reading",
                            "title": "Seed reading",
                            "resource_type": "reading",
                            "href": href,
                        }
                    ],
                }
            ],
        }

    def test_sis_contract_encodes_identity_and_normalizes_correlation_header(self) -> None:
        requests: list[Request] = []
        responses = iter(
            (
                FakeHttpResponse(
                    {
                        "student_ref": "student:Avery",
                        "display_name": "Avery",
                        "program_code": "BSCC",
                        "academic_standing": "good",
                        "status": "active",
                        "effective_term_id": "term-2026-07",
                    }
                ),
                FakeHttpResponse(
                    {
                        "student_ref": "student:Avery",
                        "enrollments": [
                            {
                                "course_code": "D567",
                                "title": "Seed course",
                                "status": "active",
                                "provider": "mock-lms",
                            }
                        ],
                    }
                ),
            )
        )

        def open_request(request: Request, *, timeout: float) -> FakeHttpResponse:
            self.assertEqual(timeout, 1)
            requests.append(request)
            return next(responses)

        result = self.provider(open_request).learning_context(
            "student:Avery",
            "unsafe\r\nheader",
        )

        self.assertIn("student%3AAvery", requests[0].full_url)
        self.assertEqual(dict(requests[0].header_items())["X-correlation-id"], "unsafe-header")
        self.assertEqual(result.active_course_codes, ("D567",))

    def test_lms_contract_accepts_only_safe_normalized_resources(self) -> None:
        responses = iter(
            (
                FakeHttpResponse(self.course_payload()),
                FakeHttpResponse(self.outline_payload()),
            )
        )

        outline = self.provider(lambda request, timeout: next(responses)).course_outline(
            "D567",
            "m5-lms",
        )

        self.assertEqual(outline.units[0].resources[0].resource_type, "reading")

    def test_malformed_oversized_mismatched_and_unsafe_payloads_fail_closed(self) -> None:
        cases = (
            FakeHttpResponse(b"not-json"),
            FakeHttpResponse(b"x" * 1_025),
            FakeHttpResponse(
                {
                    "student_ref": "student:Other",
                    "status": "active",
                    "academic_standing": "good",
                }
            ),
        )
        for first_response in cases:
            with (
                self.subTest(first_response=first_response),
                self.assertRaises(SchoolProviderError),
            ):
                self.provider(
                    lambda request, timeout, response=first_response: response,
                    max_bytes=1_024,
                ).learning_context("student:Avery", "m5-invalid")

        responses = iter(
            (
                FakeHttpResponse(self.course_payload()),
                FakeHttpResponse(self.outline_payload(href="https://evil.example/resource")),
            )
        )
        with self.assertRaises(SchoolProviderError):
            self.provider(lambda request, timeout: next(responses)).course_outline(
                "D567",
                "m5-unsafe",
            )

    def test_retryable_http_failure_has_a_bounded_second_attempt(self) -> None:
        calls = 0
        response_values: list[HTTPError | FakeHttpResponse] = [
            HTTPError("http://school.test", 503, "Unavailable", Message(), None),
            FakeHttpResponse(
                {
                    "student_ref": "student:Avery",
                    "status": "active",
                    "academic_standing": "good",
                }
            ),
            FakeHttpResponse({"student_ref": "student:Avery", "enrollments": []}),
        ]
        responses: Iterator[HTTPError | FakeHttpResponse] = iter(response_values)

        def open_request(request: Request, *, timeout: float) -> FakeHttpResponse:
            nonlocal calls
            calls += 1
            response = next(responses)
            if isinstance(response, HTTPError):
                raise response
            return response

        result = self.provider(open_request).learning_context("student:Avery", "m5-retry")

        self.assertEqual(result.active_course_codes, ())
        self.assertEqual(calls, 3)

    def test_non_retryable_4xx_fails_after_one_attempt(self) -> None:
        calls = 0

        def open_request(request: Request, *, timeout: float) -> FakeHttpResponse:
            nonlocal calls
            calls += 1
            raise HTTPError(request.full_url, 404, "Not found", Message(), None)

        with self.assertRaises(SchoolProviderError):
            self.provider(open_request).learning_context("student:Avery", "m5-404")

        self.assertEqual(calls, 1)

    def test_retryable_5xx_and_network_timeout_exhaust_two_attempts(self) -> None:
        for failure in (
            HTTPError("http://school.test", 503, "Unavailable", Message(), None),
            TimeoutError("provider timed out"),
            URLError("network unavailable"),
        ):
            calls = 0

            def open_request(
                request: Request,
                *,
                timeout: float,
                current_failure: Exception = failure,
            ) -> FakeHttpResponse:
                nonlocal calls
                calls += 1
                raise current_failure

            with self.subTest(failure=type(failure).__name__), self.assertRaises(
                SchoolProviderError
            ):
                self.provider(open_request).learning_context("student:Avery", "m5-exhausted")
            self.assertEqual(calls, 2)

    def test_lms_course_and_outline_code_mismatches_fail_closed(self) -> None:
        mismatched_payloads = (
            (self.course_payload("OTHER"), {"course_code": "D567", "units": []}),
            (self.course_payload(), {"course_code": "OTHER", "units": []}),
        )
        for course_payload, outline_payload in mismatched_payloads:
            responses = iter((FakeHttpResponse(course_payload), FakeHttpResponse(outline_payload)))
            with self.subTest(outline=outline_payload), self.assertRaises(SchoolProviderError):
                self.provider(
                    lambda request, timeout, current=responses: next(current)
                ).course_outline("D567", "m5-code-mismatch")

    def test_configured_https_resource_origin_is_accepted(self) -> None:
        allowed_href = "https://content.school.example/reading/1"
        responses = iter(
            (
                FakeHttpResponse(self.course_payload()),
                FakeHttpResponse(self.outline_payload(href=allowed_href)),
            )
        )

        outline = self.provider(
            lambda request, timeout: next(responses),
            allowed_origins=("https://content.school.example",),
        ).course_outline("D567", "m5-allowed-origin")

        self.assertEqual(outline.units[0].resources[0].href, allowed_href)

    def test_relative_resource_links_reject_query_fragments_and_traversal(self) -> None:
        provider = self.provider(lambda request, timeout: FakeHttpResponse({}))

        self.assertTrue(provider._safe_resource_href("/school-content/D567/reading-1"))
        for unsafe_href in (
            "/school-content/D567/reading-1?token=secret",
            "/school-content/D567/reading-1#fragment",
            "/school-content/D567/../admin",
            "/school-content/D567/%2e%2e/admin",
            "/school-content/D567/%252e%252e/admin",
            "/school-content/D567/%5c..%5cadmin",
            "/school-content/D567/reading 1",
            "https://[",
        ):
            with self.subTest(href=unsafe_href):
                self.assertFalse(provider._safe_resource_href(unsafe_href))
