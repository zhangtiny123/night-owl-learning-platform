from api.models import Competency, DegreePlan, Evidence, MasteryEvidenceTrailEntry, StudentProfile

from .application import CompetencyMastery, MasteryProof


class DjangoCompetencyRepository:
    def list_mastery(self, actor_id: str) -> tuple[CompetencyMastery, ...] | None:
        student = StudentProfile.objects.filter(external_ref=actor_id).first()
        if student is None:
            return None
        plan = (
            DegreePlan.objects.filter(student=student, active=True)
            .order_by("-updated_at", "-id")
            .first()
        )
        if plan is None:
            return None
        active_course_ids = plan.items.values("course_id")
        competencies = (
            Competency.objects.filter(
                courses__degreeplanitem__degree_plan=plan,
            )
            .distinct()
            .order_by("key", "id")
        )
        latest_evidence: dict[int, Evidence] = {}
        evidence_rows = (
            Evidence.objects.filter(
                student=student,
                attempt__assessment__course_id__in=active_course_ids,
            )
            .prefetch_related("competencies")
            .order_by("updated_at", "id")
        )
        for evidence in evidence_rows:
            for competency in evidence.competencies.all():
                latest_evidence[competency.pk] = evidence
        entries = (
            MasteryEvidenceTrailEntry.objects.filter(
                student=student,
                attempt__assessment__course_id__in=active_course_ids,
            )
            .select_related("competency")
            .order_by("demonstrated_at", "id")
        )
        latest_proof = {entry.competency_id: entry for entry in entries}

        result = []
        for competency in competencies:
            matched_evidence = latest_evidence.get(competency.pk)
            entry = latest_proof.get(competency.pk)
            proof = (
                MasteryProof(
                    evidence_id=entry.evidence_id,
                    source_ref=entry.source_ref,
                    demonstrated_at=entry.demonstrated_at.isoformat(),
                    source_system=entry.source_system,
                    correlation_id=entry.correlation_id,
                    evidence_hash=entry.evidence_hash,
                )
                if entry
                else None
            )
            result.append(
                CompetencyMastery(
                    key=competency.key,
                    title=competency.title,
                    state=matched_evidence.state if matched_evidence else "not_started",
                    proof=proof,
                )
            )
        return tuple(result)
