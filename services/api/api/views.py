from django.http import JsonResponse
from django.utils import timezone
from rest_framework import generics, views
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from .models import Assessment, AuditEvent, Course
from .serializers import AssessmentSerializer, AuditEventSerializer, CourseSerializer


def health(request):
    return JsonResponse({"status": "ok", "service": "night-owl-api"})


class StudentContextView(views.APIView):
    def get(self, request):
        return Response(
            {
                "student": {
                    "display_name": "Avery Johnson",
                    "program": "B.S. Cloud Computing",
                    "term": {"start": "2026-06-01", "end": "2026-11-30"},
                },
                "next_best_action": {
                    "type": "assessment.submit",
                    "label": "Submit performance assessment",
                    "course_code": "D338",
                },
                "generated_at": timezone.now().isoformat(),
            }
        )


class DashboardView(StudentContextView):
    pass


class CourseListView(generics.ListAPIView):
    queryset = Course.objects.all().order_by("code")
    serializer_class = CourseSerializer


class CourseDetailView(generics.RetrieveAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer


class AssessmentListView(generics.ListAPIView):
    queryset = Assessment.objects.select_related("course").prefetch_related("competencies").order_by("title")
    serializer_class = AssessmentSerializer


STAFF_WORKBENCHES = {
    "mentor": {
        "scope": ["assigned_roster", "degree_plan_summary", "assessment_blockers", "support_case_status"],
        "filters": ["risk", "pace", "term_status", "assessment_blocker", "inactivity", "upcoming_deadline"],
    },
    "instructor": {
        "scope": ["assigned_courses", "competency_readiness", "assessment_status", "course_metrics"],
        "filters": ["course", "competency", "assessment_status", "failed_attempt", "low_activity", "support_request"],
    },
    "evaluator": {
        "scope": ["assigned_submissions", "rubric_evidence", "competency_state_updates"],
        "filters": ["assessment_type", "submission_status", "rubric", "age"],
    },
    "support": {
        "scope": ["support_cases", "knowledge_base", "student_service_contacts"],
        "filters": ["course", "competency", "resource_type", "support_topic", "assessment_type"],
    },
    "admin": {
        "scope": ["role_assignments", "integration_health", "audit_log", "analytics_model_registry"],
        "filters": ["actor", "action", "source_system", "integration_status"],
    },
}


def _request_role(request):
    return request.headers.get("X-Night-Owl-Role", "student").lower()


def _enforce_role_scope(request, requested_role):
    active_role = _request_role(request)
    if active_role not in {requested_role, "admin"}:
        raise PermissionDenied("Active role cannot access this staff workbench.")


class StaffWorkbenchView(views.APIView):
    def get(self, request, role):
        if role not in STAFF_WORKBENCHES:
            raise PermissionDenied("Unknown or unsupported staff role.")

        _enforce_role_scope(request, role)
        workbench = STAFF_WORKBENCHES[role]
        return Response(
            {
                "role": role,
                "scope": workbench["scope"],
                "filters": workbench["filters"],
                "generated_at": timezone.now().isoformat(),
            }
        )


class AuditEventListView(generics.ListAPIView):
    queryset = AuditEvent.objects.all().order_by("-occurred_at")
    serializer_class = AuditEventSerializer

    def list(self, request, *args, **kwargs):
        _enforce_role_scope(request, "admin")
        return super().list(request, *args, **kwargs)
