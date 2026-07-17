from django.core.exceptions import ObjectDoesNotExist
from django.http import FileResponse
from rest_framework.exceptions import NotFound
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.request import Request

from api.assessment_models import AssessmentArtifact
from api.v1.evaluation.authorization import is_assigned_evaluator
from api.v1.shared import (
    IsStudent,
    IsStudentOrEvaluator,
    V1APIView,
    principal_from,
    versioned_response,
)

from .application import AssessmentUseCases
from .idempotency import require_idempotency_key
from .persistence import DjangoAssessmentRepository
from .serializers import (
    AssessmentAttemptDetailSerializer,
    AssessmentSummarySerializer,
    AttemptMutationSerializer,
    SubmissionMutationSerializer,
)
from .storage import PrivateArtifactStorage
from .submission import create_or_continue_attempt, submit_evidence


def _use_cases() -> AssessmentUseCases:
    return AssessmentUseCases(DjangoAssessmentRepository())


class AssessmentListView(V1APIView):
    permission_classes = [IsStudent]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        try:
            items = _use_cases().assessments(principal_from(request).actor_id)
        except LookupError as exc:
            raise NotFound("Current student assessment context was not found.") from exc
        return versioned_response(
            {
                "items": AssessmentSummarySerializer(items, many=True).data,
                "count": len(items),
            }
        )


class AssessmentAttemptDetailView(V1APIView):
    permission_classes = [IsStudent]

    def get(self, request: Request, attempt_id: int):  # type: ignore[no-untyped-def]
        try:
            attempt = _use_cases().attempt(principal_from(request).actor_id, attempt_id)
        except LookupError as exc:
            raise NotFound("Assessment attempt was not found.") from exc
        return versioned_response(AssessmentAttemptDetailSerializer(attempt).data)


class AssessmentAttemptCreateView(V1APIView):
    permission_classes = [IsStudent]

    def post(self, request: Request, assessment_id: int):  # type: ignore[no-untyped-def]
        attempt, created = create_or_continue_attempt(
            actor_id=principal_from(request).actor_id,
            assessment_id=assessment_id,
        )
        return versioned_response(
            AttemptMutationSerializer(
                {
                    "id": attempt.pk,
                    "assessment_id": attempt.assessment_id,
                    "state": attempt.state,
                    "attempt_number": attempt.attempt_number,
                }
            ).data,
            status_code=201 if created else 200,
        )


class AssessmentSubmissionCreateView(V1APIView):
    permission_classes = [IsStudent]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request: Request, attempt_id: int):  # type: ignore[no-untyped-def]
        key = require_idempotency_key(request.headers.get("Idempotency-Key"))
        outcome = submit_evidence(
            actor_id=principal_from(request).actor_id,
            attempt_id=attempt_id,
            idempotency_key=key,
            files=list(request.FILES.getlist("files")),
        )
        return versioned_response(
            SubmissionMutationSerializer(
                {
                    "id": outcome.submission.pk,
                    "attempt_id": outcome.submission.attempt_id,
                    "state": outcome.submission.state,
                    "processing_state": outcome.job.state,
                    "artifact_ids": list(outcome.submission.artifacts.values_list("id", flat=True)),
                    "submitted_at": outcome.submission.submitted_at,
                }
            ).data,
            status_code=200 if outcome.replayed else 202,
        )


class AssessmentArtifactView(V1APIView):
    permission_classes = [IsStudentOrEvaluator]

    def get(self, request: Request, artifact_id: str):  # type: ignore[no-untyped-def]
        artifact = (
            AssessmentArtifact.objects.select_related(
                "student", "submission__processing_job__evidence"
            )
            .filter(pk=artifact_id)
            .first()
        )
        principal = principal_from(request)
        allowed = False
        if artifact is not None and principal.role == "student":
            allowed = artifact.student.external_ref == principal.actor_id
        elif artifact is not None and principal.role == "evaluator":
            try:
                evidence = artifact.submission.processing_job.evidence
                allowed = evidence is not None and is_assigned_evaluator(
                    evidence, principal.actor_id
                )
            except ObjectDoesNotExist:
                allowed = False
        if artifact is None or not allowed:
            raise NotFound("Assessment artifact was not found.")
        body = PrivateArtifactStorage().open(
            bucket=artifact.bucket,
            object_key=artifact.object_key,
        )
        response = FileResponse(
            body,
            as_attachment=True,
            filename=artifact.display_name,
            content_type=artifact.content_type,
        )
        response["Content-Length"] = str(artifact.byte_size)
        response["Cache-Control"] = "private, no-store"
        response["X-Content-Type-Options"] = "nosniff"
        response["X-API-Version"] = "v1"
        response["Vary"] = "Authorization"
        return response
