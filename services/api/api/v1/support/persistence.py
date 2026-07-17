from api.models import MentorInteraction, MentorInteractionVisibility, StudentProfile

from .application import SharedMentorInteraction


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
