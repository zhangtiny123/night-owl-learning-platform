import json
from collections.abc import Iterable
from decimal import Decimal
from io import BytesIO
from typing import BinaryIO, cast
from unittest.mock import MagicMock, patch

from django.contrib.auth import get_user_model
from django.core import mail
from django.core.exceptions import (
    ImproperlyConfigured,
)
from django.core.exceptions import (
    ValidationError as DjangoValidationError,
)
from django.core.files.uploadedfile import SimpleUploadedFile
from django.http import StreamingHttpResponse
from django.test import override_settings
from rest_framework.exceptions import ValidationError

from api.assessment_models import (
    AssessmentArtifact,
    AssessmentProcessingJob,
    EvaluationDecision,
    StudentNotification,
)
from api.integration_models import IntegrationOutboxEvent
from api.models import (
    Assessment,
    AssessmentAttempt,
    AssessmentRubricDimension,
    AuditEvent,
    Competency,
    Course,
    DegreePlan,
    DegreePlanItem,
    Evidence,
    MasteryEvidenceTrailEntry,
    Program,
    StudentProfile,
    SubmissionVersion,
)
from api.test_support import AuthenticatedTestCase, bearer_headers
from api.v1.assessment.processing import process_submission
from api.v1.assessment.storage import PrivateArtifactStorage, StoredObject
from api.v1.assessment.submission import (
    create_or_continue_attempt,
    submit_evidence,
    validate_uploads,
)
from api.v1.evaluation.decisions import (
    DecisionConflict,
    RubricRating,
    record_decision,
)

from .contract_assertions import assert_openapi_response


class InMemoryArtifactStorage:
    def __init__(self) -> None:
        self.objects: dict[tuple[str, str], bytes] = {}
        self.bucket = "assessment-test"

    def put(self, *, object_key: str, body: bytes, content_type: str) -> StoredObject:
        del content_type
        self.objects[(self.bucket, object_key)] = body
        return StoredObject(bucket=self.bucket, object_key=object_key)

    def exists(self, *, bucket: str, object_key: str) -> bool:
        if (bucket, object_key) not in self.objects:
            raise FileNotFoundError(object_key)
        return True

    def open(self, *, bucket: str, object_key: str) -> BinaryIO:
        return BytesIO(self.objects[(bucket, object_key)])

    def delete(self, *, bucket: str, object_key: str) -> None:
        self.objects.pop((bucket, object_key), None)


@override_settings(EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
class AssessmentSubmissionEvaluationTests(AuthenticatedTestCase):
    def setUp(self) -> None:
        program = Program.objects.create(
            code="BS-M6",
            title="Milestone 6 Program",
            credential="Certificate",
        )
        self.course = Course.objects.create(
            program=program,
            code="M6-101",
            title="Assessment Delivery",
        )
        self.competency = Competency.objects.create(
            key="M6-EVIDENCE",
            title="Submit trustworthy evidence",
            plain_language="Provide evidence and receive an evaluation.",
        )
        self.competency.courses.add(self.course)
        self.assessment = Assessment.objects.create(
            course=self.course,
            title="Milestone 6 Performance Task",
            assessment_type="Performance",
        )
        self.assessment.competencies.add(self.competency)
        dimension = AssessmentRubricDimension.objects.create(
            assessment=self.assessment,
            key="evidence-quality",
            label="Evidence quality",
            description="Evidence demonstrates the required competency.",
        )
        dimension.competencies.add(self.competency)
        user = get_user_model().objects.create_user(
            username="m6-student",
            email="m6-student@example.test",
        )
        self.student = StudentProfile.objects.create(
            user=user,
            program=program,
            program_name=program.title,
            external_ref="student:m6",
        )
        plan = DegreePlan.objects.create(
            student=self.student,
            program=program,
            program_name=program.title,
            active=True,
        )
        DegreePlanItem.objects.create(
            degree_plan=plan,
            course=self.course,
            status="ready_for_assessment",
        )
        self.attempt = AssessmentAttempt.objects.create(
            assessment=self.assessment,
            student=self.student,
            state="eligible",
            attempt_number=1,
        )
        self.student_headers = bearer_headers(
            role="student",
            actor_id=self.student.external_ref,
        )
        self.evaluator_headers = bearer_headers(
            role="evaluator",
            actor_id="evaluator:Priya",
        )
        self.storage = InMemoryArtifactStorage()

    @staticmethod
    def _text_file(name: str = "evidence.txt") -> SimpleUploadedFile:
        return SimpleUploadedFile(
            name,
            b"Evidence demonstrating the required competency.\n",
            content_type="text/plain",
        )

    def _submit_and_process(self) -> SubmissionVersion:
        outcome = submit_evidence(
            actor_id=self.student.external_ref,
            attempt_id=self.attempt.pk,
            idempotency_key="student-submit-0001",
            files=[self._text_file()],
            storage=self.storage,
        )
        process_submission(outcome.job.pk, storage=self.storage)
        return outcome.submission

    def test_attempt_and_submission_replays_do_not_duplicate_side_effects(self) -> None:
        attempt, created = create_or_continue_attempt(
            actor_id=self.student.external_ref,
            assessment_id=self.assessment.pk,
        )
        first = submit_evidence(
            actor_id=self.student.external_ref,
            attempt_id=attempt.pk,
            idempotency_key="student-submit-0001",
            files=[self._text_file()],
            storage=self.storage,
        )
        replay = submit_evidence(
            actor_id=self.student.external_ref,
            attempt_id=attempt.pk,
            idempotency_key="student-submit-0001",
            files=[],
            storage=self.storage,
        )

        self.assertFalse(created)
        self.assertFalse(first.replayed)
        self.assertTrue(replay.replayed)
        self.assertEqual(first.submission.pk, replay.submission.pk)
        self.assertEqual(SubmissionVersion.objects.count(), 1)
        self.assertEqual(AssessmentArtifact.objects.count(), 1)
        self.assertEqual(AssessmentProcessingJob.objects.count(), 1)
        self.assertEqual(len(self.storage.objects), 1)

    def test_file_policy_rejects_signature_mismatch_and_duplicate_content(self) -> None:
        fake_pdf = SimpleUploadedFile(
            "evidence.pdf",
            b"This is not a PDF.",
            content_type="application/pdf",
        )
        duplicate_a = self._text_file("one.txt")
        duplicate_b = self._text_file("two.txt")

        with self.assertRaisesMessage(ValidationError, "does not match"):
            validate_uploads([fake_pdf])
        with self.assertRaisesMessage(ValidationError, "same file"):
            validate_uploads([duplicate_a, duplicate_b])

    def test_file_policy_rejects_empty_oversize_and_excess_files(self) -> None:
        empty = SimpleUploadedFile("empty.txt", b"", content_type="text/plain")
        oversized = SimpleUploadedFile(
            "oversized.txt",
            b"E" * (5 * 1024 * 1024 + 1),
            content_type="text/plain",
        )
        excess = [self._text_file(f"evidence-{index}.txt") for index in range(4)]

        with self.assertRaisesMessage(ValidationError, "non-empty"):
            validate_uploads([empty])
        with self.assertRaisesMessage(ValidationError, "no larger than 5 MiB"):
            validate_uploads([oversized])
        with self.assertRaisesMessage(ValidationError, "between 1 and 3"):
            validate_uploads(excess)

    def test_missing_key_and_cross_student_submission_leave_no_side_effects(self) -> None:
        url = f"/api/v1/me/assessment-attempts/{self.attempt.pk}/submissions"
        missing_key = self.client.post(
            url,
            data={"files": [self._text_file()]},
            format="multipart",
            headers=self.student_headers,
        )
        with patch(
            "api.v1.assessment.submission.PrivateArtifactStorage",
            return_value=self.storage,
        ):
            cross_student = self.client.post(
                url,
                data={"files": [self._text_file("other.txt")]},
                format="multipart",
                headers={
                    **bearer_headers(role="student", actor_id="student:Other"),
                    "Idempotency-Key": "student-submit-other-0001",
                },
            )

        self.assertEqual(missing_key.status_code, 400)
        self.assertEqual(cross_student.status_code, 404)
        self.assertFalse(SubmissionVersion.objects.exists())
        self.assertFalse(AssessmentArtifact.objects.exists())
        self.assertEqual(self.storage.objects, {})

    @override_settings(
        ARTIFACT_OBJECT_STORAGE_ENCRYPTION_ALGORITHM="client:aesgcm",
        DATA_AT_REST_ENCRYPTION_KEY="test-only-artifact-key",
    )
    @patch("api.v1.assessment.storage.boto3.client")
    def test_local_storage_encrypts_artifacts_before_upload(
        self, client_factory: MagicMock
    ) -> None:
        client = client_factory.return_value
        plaintext = b"Private assessment evidence"
        storage = PrivateArtifactStorage()

        storage.put(
            object_key="student/attempt/artifact",
            body=plaintext,
            content_type="text/plain",
        )

        uploaded = client.put_object.call_args.kwargs["Body"]
        self.assertNotEqual(uploaded, plaintext)
        self.assertNotIn(plaintext, uploaded)
        self.assertNotIn("ServerSideEncryption", client.put_object.call_args.kwargs)
        client.get_object.return_value = {"Body": BytesIO(uploaded)}
        self.assertEqual(
            storage.open(
                bucket=storage.bucket,
                object_key="student/attempt/artifact",
            ).read(),
            plaintext,
        )

    @override_settings(
        ARTIFACT_OBJECT_STORAGE_ENCRYPTION_ALGORITHM="client:aesgcm",
        DATA_AT_REST_ENCRYPTION_KEY="",
    )
    @patch("api.v1.assessment.storage.boto3.client")
    def test_local_storage_requires_an_encryption_key(
        self, client_factory: MagicMock
    ) -> None:
        storage = PrivateArtifactStorage()

        with self.assertRaisesMessage(
            ImproperlyConfigured,
            "DATA_AT_REST_ENCRYPTION_KEY is required",
        ):
            storage.put(
                object_key="student/attempt/artifact",
                body=b"Private assessment evidence",
                content_type="text/plain",
            )

        client_factory.return_value.put_object.assert_not_called()

    def test_worker_retry_creates_one_evidence_and_assignment(self) -> None:
        submission = self._submit_and_process()
        job = submission.processing_job
        first_evidence_id = process_submission(
            job.pk,
            storage=self.storage,
        )

        self.assertEqual(Evidence.objects.count(), 1)
        self.assertEqual(first_evidence_id, Evidence.objects.get().pk)
        self.assertEqual(
            AuditEvent.objects.filter(action="assessment.evaluator_queue_assigned").count(),
            1,
        )
        job.refresh_from_db()
        self.assertEqual(job.state, "completed")

    def test_artifact_download_is_owner_and_latest_assignment_scoped(self) -> None:
        submission = self._submit_and_process()
        artifact = submission.artifacts.get()

        with patch(
            "api.v1.assessment.views.PrivateArtifactStorage",
            return_value=self.storage,
        ):
            owner = self.client.get(
                f"/api/v1/assessment-artifacts/{artifact.pk}",
                headers=self.student_headers,
            )
            assigned = self.client.get(
                f"/api/v1/assessment-artifacts/{artifact.pk}",
                headers=self.evaluator_headers,
            )
            unassigned = self.client.get(
                f"/api/v1/assessment-artifacts/{artifact.pk}",
                headers=bearer_headers(role="evaluator", actor_id="evaluator:Other"),
            )
            other_student = self.client.get(
                f"/api/v1/assessment-artifacts/{artifact.pk}",
                headers=bearer_headers(role="student", actor_id="student:Other"),
            )

        self.assertEqual(owner.status_code, 200)
        self.assertEqual(
            b"".join(
                cast(
                    Iterable[bytes],
                    cast(StreamingHttpResponse, owner).streaming_content,
                )
            ),
            self.storage.objects[(artifact.bucket, artifact.object_key)],
        )
        self.assertEqual(assigned.status_code, 200)
        self.assertEqual(unassigned.status_code, 404)
        self.assertEqual(other_student.status_code, 404)
        self.assertEqual(owner["Cache-Control"], "private, no-store")
        self.assertNotIn(artifact.object_key, str(owner.headers))

    def test_decision_is_atomic_idempotent_and_notifies_without_content(self) -> None:
        submission = self._submit_and_process()
        ratings = (RubricRating(key="evidence-quality", status="met"),)
        with self.captureOnCommitCallbacks(execute=True):
            first = record_decision(
                evaluator_id="evaluator:Priya",
                submission_id=submission.pk,
                idempotency_key="evaluator-decision-0001",
                outcome="passed",
                normalized_score=Decimal("94.00"),
                feedback="The evidence clearly demonstrates the required competency.",
                ratings=ratings,
            )
        replay = record_decision(
            evaluator_id="evaluator:Priya",
            submission_id=submission.pk,
            idempotency_key="evaluator-decision-0001",
            outcome="passed",
            normalized_score=Decimal("94.00"),
            feedback="The evidence clearly demonstrates the required competency.",
            ratings=ratings,
        )
        with self.assertRaises(DecisionConflict):
            record_decision(
                evaluator_id="evaluator:Priya",
                submission_id=submission.pk,
                idempotency_key="evaluator-decision-0002",
                outcome="not_passed",
                normalized_score=Decimal("40.00"),
                feedback="A conflicting final decision must not be accepted.",
                ratings=ratings,
            )

        self.assertFalse(first.replayed)
        self.assertTrue(replay.replayed)
        self.assertEqual(EvaluationDecision.objects.count(), 1)
        self.assertEqual(StudentNotification.objects.count(), 1)
        self.assertEqual(MasteryEvidenceTrailEntry.objects.count(), 1)
        self.assertEqual(IntegrationOutboxEvent.objects.count(), 1)
        self.assertEqual(
            IntegrationOutboxEvent.objects.get().event.event_type,
            "assessment.result_received",
        )
        self.attempt.refresh_from_db()
        self.assertEqual(self.attempt.state, "passed")
        self.assertEqual(len(mail.outbox), 1)
        message_text = f"{mail.outbox[0].subject}\n{mail.outbox[0].body}"
        self.assertNotIn(self.assessment.title, message_text)
        self.assertNotIn("94", message_text)
        self.assertNotIn("competency", message_text.lower())
        with self.assertRaises(DjangoValidationError):
            EvaluationDecision.objects.filter(pk=first.decision.pk).update(outcome="not_passed")
        with self.assertRaises(DjangoValidationError):
            EvaluationDecision.objects.filter(pk=first.decision.pk).delete()

    def test_evaluator_detail_and_decision_response_match_openapi(self) -> None:
        submission = self._submit_and_process()
        detail = self.client.get(
            f"/api/v1/evaluation/submissions/{submission.pk}",
            headers=self.evaluator_headers,
        )
        decision = self.client.post(
            f"/api/v1/evaluation/submissions/{submission.pk}/decision",
            data=json.dumps(
                {
                    "outcome": "passed",
                    "normalized_score": "91.00",
                    "feedback": "The submitted evidence meets the complete rubric.",
                    "rubric": [{"key": "evidence-quality", "status": "met"}],
                }
            ),
            content_type="application/json",
            headers={
                **self.evaluator_headers,
                "Idempotency-Key": "evaluator-decision-0001",
            },
        )

        self.assertEqual(detail.status_code, 200)
        assert_openapi_response("/evaluation/submissions/{submission_id}", "get", detail)
        self.assertEqual(decision.status_code, 201, decision.content)
        assert_openapi_response(
            "/evaluation/submissions/{submission_id}/decision", "post", decision
        )
