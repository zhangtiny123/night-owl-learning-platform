import hashlib
import json
from typing import cast
from urllib.request import Request

from django.core.cache.backends.locmem import LocMemCache
from django.test import SimpleTestCase

from api.encryption import is_encrypted_value
from api.v1.integration.http import ProviderJsonHttpClient, ProviderTransportError
from api.v1.integration.provider_contracts import SchoolOperationsProviderError
from api.v1.integration.providers import SchoolOperationsHttpProvider
from api.v1.learning.provider_contracts import (
    LearningResource,
    LmsCourseOutline,
    LmsLearningUnit,
    SchoolProviderError,
    SisAcademicContext,
    SisLearningContext,
)
from api.v1.learning.reliability import ResilientSchoolSystemsProvider


class StubSchoolProvider:
    def __init__(self) -> None:
        self.sis_calls = 0
        self.lms_calls = 0
        self.fail_sis = False
        self.fail_lms = False
        self.lms_result: LmsCourseOutline | None = None

    def learning_context(self, student_ref: str, correlation_id: str) -> SisLearningContext:
        del correlation_id
        self.sis_calls += 1
        if self.fail_sis:
            raise SchoolProviderError("private SIS failure")
        return SisLearningContext(
            academic_context=SisAcademicContext("active", "good", "term-1"),
            active_course_codes=("D567",),
        )

    def course_outline(self, course_code: str, correlation_id: str) -> LmsCourseOutline:
        del correlation_id
        self.lms_calls += 1
        if self.fail_lms:
            raise SchoolProviderError("private LMS failure")
        return self.lms_result or LmsCourseOutline(course_code=course_code, units=())


class ProviderReliabilityTests(SimpleTestCase):
    def setUp(self) -> None:
        self.cache = LocMemCache("milestone-7-provider", {})
        self.cache.clear()
        self.delegate = StubSchoolProvider()
        self.provider = ResilientSchoolSystemsProvider(
            sis_provider=self.delegate,
            lms_provider=self.delegate,
            cache_backend=self.cache,
            snapshot_ttl_seconds=60,
            circuit_failure_threshold=2,
            circuit_open_seconds=60,
        )

    def test_success_writes_encrypted_snapshot_and_failure_returns_stale_value(self) -> None:
        live = self.provider.learning_context("student:Avery", "m7-live")
        self.delegate.fail_sis = True
        stale = self.provider.learning_context("student:Avery", "m7-stale")

        digest = hashlib.sha256(b"student:Avery").hexdigest()[:32]
        key = f"school-provider:v1:snapshot:sis:{digest}"
        stored = self.cache.get(key)
        self.assertTrue(is_encrypted_value(stored))
        self.assertNotIn("student:Avery", key)
        self.assertNotIn("student:Avery", str(stored))
        self.assertEqual(live.source, "live")
        self.assertEqual(stale.source, "cached")
        self.assertEqual(stale.active_course_codes, ("D567",))

    def test_open_circuit_suppresses_calls_and_uses_cached_outline(self) -> None:
        self.provider.course_outline("D567", "m7-seed")
        self.delegate.fail_lms = True

        first_stale = self.provider.course_outline("D567", "m7-failure-1")
        second_stale = self.provider.course_outline("D567", "m7-failure-2")
        open_stale = self.provider.course_outline("D567", "m7-open")

        self.assertEqual(first_stale.source, "cached")
        self.assertEqual(second_stale.source, "cached")
        self.assertEqual(open_stale.source, "cached")
        self.assertEqual(self.delegate.lms_calls, 3)

    def test_open_circuit_without_snapshot_fails_closed(self) -> None:
        self.delegate.fail_sis = True
        for correlation_id in ("m7-failure-1", "m7-failure-2"):
            with self.assertRaises(SchoolProviderError):
                self.provider.learning_context("student:missing", correlation_id)

        with self.assertRaises(SchoolProviderError):
            self.provider.learning_context("student:missing", "m7-open")
        self.assertEqual(self.delegate.sis_calls, 2)

    def test_cached_lms_links_are_revalidated_against_current_origin_policy(self) -> None:
        self.delegate.lms_result = LmsCourseOutline(
            course_code="D567",
            units=(
                LmsLearningUnit(
                    key="unit-1",
                    title="Unit 1",
                    resources=(
                        LearningResource(
                            id="resource-1",
                            title="External resource",
                            resource_type="reading",
                            href="https://lms.example.test/resource-1",
                        ),
                    ),
                ),
            ),
        )
        allowed = ResilientSchoolSystemsProvider(
            sis_provider=self.delegate,
            lms_provider=self.delegate,
            cache_backend=self.cache,
            snapshot_ttl_seconds=60,
            circuit_failure_threshold=2,
            circuit_open_seconds=60,
            allowed_resource_origins=("https://lms.example.test",),
        )
        allowed.course_outline("D567", "m7-allowed-origin")
        self.delegate.fail_lms = True
        restricted = ResilientSchoolSystemsProvider(
            sis_provider=self.delegate,
            lms_provider=self.delegate,
            cache_backend=self.cache,
            snapshot_ttl_seconds=60,
            circuit_failure_threshold=2,
            circuit_open_seconds=60,
            allowed_resource_origins=(),
        )

        with self.assertRaises(SchoolProviderError):
            restricted.course_outline("D567", "m7-restricted-origin")


class ProviderTransportAndAdapterTests(SimpleTestCase):
    def test_shared_transport_sends_bounded_idempotent_json_mutation(self) -> None:
        requests: list[Request] = []

        def response(
            request: Request,
            *,
            timeout_seconds: float,
            max_response_bytes: int,
        ) -> bytes:
            requests.append(request)
            self.assertEqual(timeout_seconds, 1)
            self.assertEqual(max_response_bytes, 4_096)
            return json.dumps(
                {
                    "session_ref": "session-1",
                    "status": "scheduled",
                    "launch_url": "https://proctoring.example.test/session-1",
                }
            ).encode()

        transport = ProviderJsonHttpClient(
            base_url="https://school.example.test/api/v1",
            timeout_seconds=1,
            max_attempts=2,
            max_response_bytes=4_096,
            http_impl=response,
        )
        result = SchoolOperationsHttpProvider(transport).schedule_session(
            student_ref="student:Avery",
            assessment_ref="assessment:D567",
            correlation_id="m7-provider",
            idempotency_key="m7-proctoring-session",
        )

        self.assertEqual(result.session_ref, "session-1")
        self.assertEqual(requests[0].get_method(), "POST")
        self.assertEqual(requests[0].get_header("Idempotency-key"), "m7-proctoring-session")
        self.assertEqual(
            json.loads(cast(bytes, requests[0].data) or b"{}"),
            {"assessment_ref": "assessment:D567", "student_ref": "student:Avery"},
        )

    def test_mutation_without_idempotency_key_is_rejected_before_transport(self) -> None:
        calls = 0

        def should_not_call(*args: object, **kwargs: object) -> bytes:
            nonlocal calls
            calls += 1
            return b"{}"

        client = ProviderJsonHttpClient(
            base_url="https://school.example.test",
            timeout_seconds=1,
            max_attempts=1,
            max_response_bytes=4_096,
            http_impl=should_not_call,
        )
        with self.assertRaises(ProviderTransportError):
            client.request_object(
                "/crm/cases",
                "m7-crm",
                method="POST",
                payload={"summary": "help"},
            )
        self.assertEqual(calls, 0)

    def test_crm_adapter_rejects_unexpected_response_fields(self) -> None:
        client = ProviderJsonHttpClient(
            base_url="https://school.example.test",
            timeout_seconds=1,
            max_attempts=1,
            max_response_bytes=4_096,
            http_impl=lambda *args, **kwargs: b'{"case_ref":"case-1","status":"open","pii":"x"}',
        )
        with self.assertRaises(SchoolOperationsProviderError):
            SchoolOperationsHttpProvider(client).create_case(
                student_ref="student:Avery",
                summary="Needs help",
                correlation_id="m7-crm",
                idempotency_key="m7-crm-case-create",
            )
