from rest_framework.exceptions import NotFound
from rest_framework.request import Request

from api.v1.shared import IsStudent, V1APIView, principal_from, versioned_response

from .application import (
    EnrolledCourseNotFound,
    LearningUseCases,
    StudentLearningContextNotFound,
)
from .persistence import DjangoLearningRepository
from .serializers import (
    CourseDetailSerializer,
    CourseSummarySerializer,
    DashboardSnapshotSerializer,
    DegreePlanSnapshotSerializer,
)


def _use_cases() -> LearningUseCases:
    return LearningUseCases(DjangoLearningRepository())


class StudentLearningView(V1APIView):
    permission_classes = [IsStudent]

    @staticmethod
    def actor_id(request: Request) -> str:
        return principal_from(request).actor_id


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
