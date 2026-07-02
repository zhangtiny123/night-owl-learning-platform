from django.http import JsonResponse
from django.utils import timezone
from rest_framework import generics, views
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


class AuditEventListView(generics.ListAPIView):
    queryset = AuditEvent.objects.all().order_by("-occurred_at")
    serializer_class = AuditEventSerializer
