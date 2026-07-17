from rest_framework.exceptions import NotFound
from rest_framework.request import Request

from api.v1.assessment.idempotency import require_idempotency_key
from api.v1.shared import IsEvaluator, V1APIView, principal_from, versioned_response

from .application import EvaluationUseCases
from .decisions import RubricRating, record_decision
from .persistence import DjangoEvaluationRepository
from .serializers import (
    AssignedEvidenceSerializer,
    EvaluationDecisionInputSerializer,
    EvaluationDecisionSerializer,
    EvaluationSubmissionSerializer,
)


class EvaluationQueueView(V1APIView):
    permission_classes = [IsEvaluator]

    def get(self, request: Request):  # type: ignore[no-untyped-def]
        items = EvaluationUseCases(DjangoEvaluationRepository()).queue(
            principal_from(request).actor_id
        )
        return versioned_response(
            {
                "items": AssignedEvidenceSerializer(items, many=True).data,
                "count": len(items),
            }
        )


class EvaluationSubmissionView(V1APIView):
    permission_classes = [IsEvaluator]

    def get(self, request: Request, submission_id: int):  # type: ignore[no-untyped-def]
        try:
            submission = EvaluationUseCases(DjangoEvaluationRepository()).submission(
                principal_from(request).actor_id,
                submission_id,
            )
        except LookupError as exc:
            raise NotFound("Evaluation submission was not found.") from exc
        return versioned_response(EvaluationSubmissionSerializer(submission).data)


class EvaluationDecisionView(V1APIView):
    permission_classes = [IsEvaluator]

    def post(self, request: Request, submission_id: int):  # type: ignore[no-untyped-def]
        key = require_idempotency_key(request.headers.get("Idempotency-Key"))
        serializer = EvaluationDecisionInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated = serializer.validated_data
        result = record_decision(
            evaluator_id=principal_from(request).actor_id,
            submission_id=submission_id,
            idempotency_key=key,
            outcome=str(validated["outcome"]),
            normalized_score=validated["normalized_score"],
            feedback=str(validated["feedback"]),
            ratings=tuple(
                RubricRating(key=str(item["key"]), status=str(item["status"]))
                for item in validated["rubric"]
            ),
        )
        result.notification.refresh_from_db()
        return versioned_response(
            EvaluationDecisionSerializer(
                {
                    "id": result.decision.pk,
                    "evidence_id": result.decision.evidence_id,
                    "outcome": result.decision.outcome,
                    "normalized_score": result.decision.normalized_score,
                    "feedback": result.decision.feedback,
                    "decided_at": result.decision.decided_at,
                    "notification_state": result.notification.state,
                }
            ).data,
            status_code=200 if result.replayed else 201,
        )
