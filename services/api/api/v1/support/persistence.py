import hashlib

from django.db import transaction
from django.db.models import Max, Prefetch

from api.models import (
    AssessmentAttempt,
    CourseState,
    DegreePlan,
    DegreePlanItem,
    LearningEvent,
    MentorInteraction,
    MentorInteractionVisibility,
    MentorStudentAssignment,
    StudentProfile,
)

from .application import (
    InteractionIdempotencyConflict,
    MentorCourseContext,
    MentorInteractionInput,
    MentorInteractionMutation,
    MentorInteractionRecord,
    MentorRosterStudent,
    MentorStudentContext,
    SharedMentorInteraction,
)
from .risk import RISK_ORDER, project_risk


class DjangoSupportRepository:
    def student_shared_interactions(
        self, actor_id: str
    ) -> tuple[SharedMentorInteraction, ...] | None:
        student = StudentProfile.objects.filter(external_ref=actor_id).first()
        if student is None:
            return None
        interactions = MentorInteraction.objects.filter(
            student=student,
            visibility=MentorInteractionVisibility.STUDENT_SHARED,
            access_scope="student_visible",
        ).order_by("-occurred_at", "-id")
        return tuple(
            SharedMentorInteraction(
                id=interaction.pk,
                mentor_name=interaction.mentor_name,
                interaction_type=interaction.interaction_type,
                channel=interaction.channel,
                occurred_at=interaction.occurred_at.isoformat(),
                summary=interaction.student_summary,
                delivery_status=interaction.delivery_status,
            )
            for interaction in interactions
        )

    def mentor_roster(self, mentor_id: str) -> tuple[MentorRosterStudent, ...]:
        return self._roster(mentor_id)

    def mentor_student(
        self, mentor_id: str, student_id: int
    ) -> MentorStudentContext | None:
        roster = self._roster(mentor_id, student_id=student_id)
        if not roster:
            return None
        plan = self._latest_plan(student_id)
        courses = () if plan is None else tuple(
            MentorCourseContext(
                id=item.course_id,
                code=item.course.code,
                title=item.course.title,
                status=item.status,
                term_label=item.term_label,
            )
            for item in self._latest_plan_items(plan)
        )
        return MentorStudentContext(student=roster[0], courses=courses)

    def mentor_interactions(
        self, mentor_id: str, student_id: int
    ) -> tuple[MentorInteractionRecord, ...] | None:
        if not MentorStudentAssignment.objects.filter(
            mentor_id=mentor_id,
            student_id=student_id,
            active=True,
        ).exists():
            return None
        interactions = MentorInteraction.objects.filter(
            mentor_id=mentor_id,
            student_id=student_id,
        ).order_by("-occurred_at", "-id")
        return tuple(self._interaction_record(interaction) for interaction in interactions)

    @transaction.atomic
    def record_mentor_interaction(
        self,
        mentor_id: str,
        student_id: int,
        idempotency_key: str,
        interaction: MentorInteractionInput,
    ) -> MentorInteractionMutation | None:
        assignment = (
            MentorStudentAssignment.objects.select_for_update()
            .select_related("student")
            .filter(mentor_id=mentor_id, student_id=student_id, active=True)
            .first()
        )
        if assignment is None:
            return None
        correlation_id = self._interaction_correlation(
            mentor_id,
            student_id,
            idempotency_key,
        )
        existing = MentorInteraction.objects.filter(correlation_id=correlation_id).first()
        if existing is not None:
            if not self._same_interaction(existing, interaction):
                raise InteractionIdempotencyConflict(
                    "Idempotency-Key is already bound to another interaction request."
                )
            return MentorInteractionMutation(
                interaction=self._interaction_record(existing),
                replayed=True,
            )
        created = MentorInteraction.record_interaction(
            student=assignment.student,
            mentor_id=assignment.mentor_id,
            mentor_name=assignment.mentor_name,
            interaction_type=interaction.interaction_type,
            channel=interaction.channel,
            body=interaction.note,
            student_summary=interaction.student_summary,
            visibility=interaction.visibility,
            correlation_id=correlation_id,
            source_system="night-owl-api",
        )
        return MentorInteractionMutation(
            interaction=self._interaction_record(created),
            replayed=False,
        )

    def _roster(
        self,
        mentor_id: str,
        *,
        student_id: int | None = None,
    ) -> tuple[MentorRosterStudent, ...]:
        assignments = MentorStudentAssignment.objects.select_related(
            "student__user",
            "student__program",
        ).filter(mentor_id=mentor_id, active=True)
        if student_id is not None:
            assignments = assignments.filter(student_id=student_id)
        rows = list(assignments)
        if not rows:
            return ()
        student_ids = [row.student_id for row in rows]
        student_refs = [row.student.external_ref for row in rows]

        plans_by_student: dict[int, DegreePlan] = {}
        plans = (
            DegreePlan.objects.filter(student_id__in=student_ids, active=True)
            .prefetch_related(
                Prefetch(
                    "items",
                    queryset=DegreePlanItem.objects.select_related("course").order_by(
                        "course_id", "-updated_at", "-id"
                    ),
                )
            )
            .order_by("student_id", "-updated_at", "-id")
        )
        for plan in plans:
            plans_by_student.setdefault(plan.student_id, plan)

        attempts_by_student: dict[int, AssessmentAttempt] = {}
        attempts = AssessmentAttempt.objects.filter(student_id__in=student_ids).order_by(
            "student_id", "-attempt_number", "-updated_at", "-id"
        )
        for attempt in attempts:
            attempts_by_student.setdefault(attempt.student_id, attempt)

        activity_by_ref = {
            row["actor_id"]: row["last_at"]
            for row in LearningEvent.objects.filter(actor_id__in=student_refs)
            .values("actor_id")
            .annotate(last_at=Max("occurred_at"))
        }
        contact_by_student = {
            row["student_id"]: row["last_at"]
            for row in MentorInteraction.objects.filter(
                mentor_id=mentor_id,
                student_id__in=student_ids,
            )
            .values("student_id")
            .annotate(last_at=Max("occurred_at"))
        }

        roster: list[MentorRosterStudent] = []
        for assignment in rows:
            student = assignment.student
            student_plan = plans_by_student.get(student.pk)
            items = () if student_plan is None else self._latest_plan_items(student_plan)
            latest_attempt = attempts_by_student.get(student.pk)
            assessment_state = latest_attempt.state if latest_attempt else None
            risk = project_risk(
                course_states=tuple(item.status for item in items),
                assessment_state=assessment_state,
            )
            active_item = next(
                (
                    item
                    for item in items
                    if item.status
                    not in {CourseState.COMPLETED, CourseState.WITHDRAWN, CourseState.WAIVED}
                ),
                items[0] if items else None,
            )
            last_activity = activity_by_ref.get(student.external_ref)
            last_contact = contact_by_student.get(student.pk)
            roster.append(
                MentorRosterStudent(
                    student_id=student.pk,
                    student_ref=student.external_ref,
                    display_name=student.user.get_full_name() or student.user.get_username(),
                    program_name=student.program.title if student.program else student.program_name,
                    risk_level=risk.level,
                    risk_reasons=risk.reasons,
                    active_course_code=active_item.course.code if active_item else None,
                    active_course_title=active_item.course.title if active_item else None,
                    assessment_state=assessment_state,
                    last_activity_at=last_activity.isoformat() if last_activity else None,
                    last_contact_at=last_contact.isoformat() if last_contact else None,
                )
            )
        return tuple(
            sorted(
                roster,
                key=lambda item: (RISK_ORDER[item.risk_level], item.display_name, item.student_id),
            )
        )

    @staticmethod
    def _latest_plan(student_id: int) -> DegreePlan | None:
        return (
            DegreePlan.objects.prefetch_related(
                Prefetch(
                    "items",
                    queryset=DegreePlanItem.objects.select_related("course").order_by(
                        "course_id", "-updated_at", "-id"
                    ),
                )
            )
            .filter(student_id=student_id, active=True)
            .order_by("-updated_at", "-id")
            .first()
        )

    @staticmethod
    def _latest_plan_items(plan: DegreePlan) -> tuple[DegreePlanItem, ...]:
        latest: dict[int, DegreePlanItem] = {}
        for item in plan.items.all():
            latest.setdefault(item.course_id, item)
        return tuple(sorted(latest.values(), key=lambda item: (item.pk, item.course_id)))

    @staticmethod
    def _interaction_record(interaction: MentorInteraction) -> MentorInteractionRecord:
        return MentorInteractionRecord(
            id=interaction.pk,
            student_id=interaction.student_id,
            mentor_name=interaction.mentor_name,
            interaction_type=interaction.interaction_type,
            channel=interaction.channel,
            occurred_at=interaction.occurred_at.isoformat(),
            note=interaction.body,
            student_summary=interaction.student_summary,
            visibility=interaction.visibility,
            delivery_status=interaction.delivery_status,
        )

    @staticmethod
    def _same_interaction(
        existing: MentorInteraction,
        requested: MentorInteractionInput,
    ) -> bool:
        return (
            existing.interaction_type == requested.interaction_type
            and existing.channel == requested.channel
            and existing.body == requested.note
            and existing.student_summary == requested.student_summary
            and existing.visibility == requested.visibility
        )

    @staticmethod
    def _interaction_correlation(mentor_id: str, student_id: int, key: str) -> str:
        digest = hashlib.sha256(f"{mentor_id}:{student_id}:{key}".encode()).hexdigest()[:48]
        return f"mentor-interaction:{digest}"
