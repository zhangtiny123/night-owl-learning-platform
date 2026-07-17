from django.conf import settings
from rest_framework.exceptions import NotFound
from rest_framework.request import Request

from api.v1.shared import IsStudent, V1APIView, principal_from, versioned_response

from .application import (
    EnrolledCourseNotFound,
    LearningUseCases,
    StudentLearningContextNotFound,
)
from .persistence import DjangoLearningRepository
from .providers import SchoolSystemsHttpProvider
from .reliability import ResilientSchoolSystemsProvider
from .school_application import SchoolLearningUseCases
from .serializers import (
    CourseDetailSerializer,
    CourseSummarySerializer,
    CourseWorkspaceSerializer,
    DashboardSnapshotSerializer,
    DegreePlanSnapshotSerializer,
    StudentLearningContextSerializer,
)


def _use_cases() -> LearningUseCases:
    return LearningUseCases(DjangoLearningRepository())


def _school_use_cases() -> SchoolLearningUseCases:
    sis_provider = SchoolSystemsHttpProvider.from_settings()
    lms_provider = SchoolSystemsHttpProvider(
        base_url=settings.OPEN_EDX_ADAPTER_BASE_URL or settings.SCHOOL_SYSTEMS_BASE_URL,
        timeout_seconds=settings.SCHOOL_SYSTEMS_TIMEOUT_SECONDS,
        max_attempts=settings.SCHOOL_SYSTEMS_MAX_ATTEMPTS,
        max_response_bytes=settings.SCHOOL_SYSTEMS_MAX_RESPONSE_BYTES,
        allowed_resource_origins=settings.SCHOOL_SYSTEMS_ALLOWED_RESOURCE_ORIGINS,
    )
    provider = ResilientSchoolSystemsProvider.from_settings(
        sis_provider=sis_provider,
        lms_provider=lms_provider,
    )
    return SchoolLearningUseCases(DjangoLearningRepository(), provider, provider)


class StudentLearningView(V1APIView):
    permission_classes = [IsStudent]

    @staticmethod
    def actor_id(request: Request) -> str:
        return principal_from(request).actor_id

    @staticmethod
    def correlation_id(request: Request) -> str:
        return str(getattr(request, "correlation_id", ""))


class DashboardView(StudentLearningView):
    def get(self, request: Request):  # type: ignore[no-untyped-def]
        try:
            snapshot = _use_cases().dashboard(self.actor_id(request))
        except StudentLearningContextNotFound as exc:
            raise NotFound("Current student learning context was not found.") from exc
        return versioned_response(DashboardSnapshotSerializer(snapshot).data)


class DegreePlanView(StudentLearningView):
    def get(self, request: Request):  # type: ignore[no-untyped-def]
        try:
            snapshot = _use_cases().degree_plan(self.actor_id(request))
        except StudentLearningContextNotFound as exc:
            raise NotFound("Current student degree plan was not found.") from exc
        return versioned_response(DegreePlanSnapshotSerializer(snapshot).data)


class CourseListView(StudentLearningView):
    def get(self, request: Request):  # type: ignore[no-untyped-def]
        try:
            courses = _use_cases().courses(self.actor_id(request))
        except StudentLearningContextNotFound as exc:
            raise NotFound("Current student learning context was not found.") from exc
        return versioned_response(
            {
                "items": CourseSummarySerializer(courses, many=True).data,
                "count": len(courses),
            }
        )


class CourseDetailView(StudentLearningView):
    def get(self, request: Request, course_id: int):  # type: ignore[no-untyped-def]
        try:
            course = _use_cases().course(self.actor_id(request), course_id)
        except EnrolledCourseNotFound as exc:
            raise NotFound("Enrolled course was not found.") from exc
        return versioned_response(CourseDetailSerializer(course).data)


class LearningContextView(StudentLearningView):
    def get(self, request: Request):  # type: ignore[no-untyped-def]
        try:
            context = _school_use_cases().learning_context(
                self.actor_id(request),
                self.correlation_id(request),
            )
        except StudentLearningContextNotFound as exc:
            raise NotFound("Current student learning context was not found.") from exc
        return versioned_response(StudentLearningContextSerializer(context).data)


class CourseWorkspaceView(StudentLearningView):
    def get(self, request: Request, course_id: int):  # type: ignore[no-untyped-def]
        try:
            workspace = _school_use_cases().workspace(
                self.actor_id(request),
                course_id,
                self.correlation_id(request),
            )
        except EnrolledCourseNotFound as exc:
            raise NotFound("Enrolled course was not found.") from exc
        return versioned_response(CourseWorkspaceSerializer(workspace).data)
