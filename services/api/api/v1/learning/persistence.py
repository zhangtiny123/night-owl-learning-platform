from django.db.models import Prefetch

from api.models import Course, DegreePlan, DegreePlanItem, StudentProfile

from .application import (
    AssessmentSummary,
    CompetencySummary,
    CourseDetail,
    CourseSummary,
    DegreePlanSnapshot,
    LearningContext,
    LearningUnitSummary,
    StudentSnapshot,
)


class DjangoLearningRepository:
    def get_context(self, actor_id: str) -> LearningContext | None:
        student = (
            StudentProfile.objects.select_related("user", "program")
            .filter(external_ref=actor_id)
            .first()
        )
        if student is None:
            return None
        plan = (
            DegreePlan.objects.select_related("program")
            .prefetch_related(
                Prefetch(
                    "items",
                    queryset=DegreePlanItem.objects.select_related("course"),
                )
            )
            .filter(student=student, active=True)
            .order_by("-updated_at", "-id")
            .first()
        )
        if plan is None:
            return None

        display_name = student.user.get_full_name() or student.user.get_username()
        student_snapshot = StudentSnapshot(
            external_ref=student.external_ref,
            display_name=display_name,
            program_code=student.program.code if student.program else None,
            program_title=student.program.title if student.program else student.program_name,
        )
        latest_items_by_course: dict[int, DegreePlanItem] = {}
        ordered_items = sorted(
            plan.items.all(),
            key=lambda row: (row.course_id, row.updated_at, row.pk),
        )
        for item in ordered_items:
            latest_items_by_course[item.course_id] = item
        items = tuple(
            CourseSummary(
                id=item.course_id,
                code=item.course.code,
                title=item.course.title,
                description=item.course.description,
                status=item.status,
                term_label=item.term_label,
                blocker_reason=item.blocker_reason,
            )
            for item in sorted(latest_items_by_course.values(), key=lambda row: row.pk)
        )
        degree_plan = DegreePlanSnapshot(
            id=plan.pk,
            program_code=plan.program.code if plan.program else None,
            program_title=plan.program.title if plan.program else plan.program_name,
            active=plan.active,
            items=items,
        )
        return LearningContext(student=student_snapshot, degree_plan=degree_plan)

    def get_enrolled_course(self, actor_id: str, course_id: int) -> CourseDetail | None:
        plan = (
            DegreePlan.objects.prefetch_related("items")
            .filter(student__external_ref=actor_id, active=True)
            .order_by("-updated_at", "-id")
            .first()
        )
        if plan is None:
            return None
        item = max(
            (candidate for candidate in plan.items.all() if candidate.course_id == course_id),
            key=lambda candidate: (candidate.updated_at, candidate.pk),
            default=None,
        )
        if item is None:
            return None
        course = (
            Course.objects.prefetch_related(
                "competencies",
                "learning_units__competencies",
                "assessments",
            )
            .filter(pk=course_id)
            .first()
        )
        if course is None:
            return None

        competencies = tuple(
            CompetencySummary(
                key=competency.key,
                title=competency.title,
                plain_language=competency.plain_language,
            )
            for competency in sorted(
                course.competencies.all(),
                key=lambda row: (row.key, row.pk),
            )
        )
        learning_units = tuple(
            LearningUnitSummary(
                key=unit.key,
                title=unit.title,
                description=unit.description,
                competencies=tuple(
                    CompetencySummary(
                        key=competency.key,
                        title=competency.title,
                        plain_language=competency.plain_language,
                    )
                    for competency in sorted(
                        unit.competencies.all(),
                        key=lambda row: (row.key, row.pk),
                    )
                ),
            )
            for unit in sorted(
                course.learning_units.all(),
                key=lambda row: (row.key, row.pk),
            )
        )
        assessments = tuple(
            AssessmentSummary(
                id=assessment.pk,
                title=assessment.title,
                assessment_type=assessment.assessment_type,
            )
            for assessment in sorted(
                course.assessments.all(),
                key=lambda row: (row.title, row.pk),
            )
        )
        return CourseDetail(
            id=course.pk,
            code=course.code,
            title=course.title,
            description=course.description,
            status=item.status,
            term_label=item.term_label,
            competencies=competencies,
            learning_units=learning_units,
            assessments=assessments,
        )
