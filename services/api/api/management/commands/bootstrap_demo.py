import os

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.management import BaseCommand, call_command
from django.db import transaction

from api.models import (
    Assessment,
    AssessmentAttempt,
    AssessmentRubricDimension,
    Course,
    DegreePlan,
    DegreePlanItem,
    MentorInteraction,
    MentorInteractionVisibility,
    MentorStudentAssignment,
    Program,
    StudentProfile,
)

DEMO_USERS = (
    {
        "username": "student.avery",
        "first_name": "Avery",
        "last_name": "Johnson",
        "email": "student.avery@example.test",
        "role": "student",
    },
    {
        "username": "evaluator.priya",
        "first_name": "Priya",
        "last_name": "Shah",
        "email": "evaluator.priya@example.test",
        "role": "evaluator",
    },
    {
        "username": "mentor.morgan",
        "first_name": "Morgan",
        "last_name": "Lee",
        "email": "mentor.morgan@example.test",
        "role": "mentor",
    },
    {
        "username": "support.casey",
        "first_name": "Casey",
        "last_name": "Nguyen",
        "email": "support.casey@example.test",
        "role": "support",
    },
    {
        "username": "admin.alex",
        "first_name": "Alex",
        "last_name": "Chen",
        "email": "admin.alex@example.test",
        "role": "admin",
        "is_staff": True,
        "is_superuser": True,
    },
)


class Command(BaseCommand):
    help = "Create deterministic local demo users and connected learning data."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset-passwords",
            action="store_true",
            help="Reset local Django demo passwords to NIGHT_OWL_DEMO_PASSWORD.",
        )

    def handle(self, *args, **options):
        password = os.getenv("NIGHT_OWL_DEMO_PASSWORD", "NightOwl123!")

        with transaction.atomic():
            if not Program.objects.filter(code="BSCC-SEED").exists():
                call_command("loaddata", "initial_seed", verbosity=0)

            groups = {
                role: Group.objects.get_or_create(name=role)[0]
                for role in ("student", "evaluator", "mentor", "support", "admin")
            }
            users = self._upsert_users(groups, password, options["reset_passwords"])
            student = self._upsert_student_data(users["student.avery"])
            self._upsert_mentor_data(student)

        self.stdout.write(
            self.style.SUCCESS(
                "Demo bootstrap complete: 5 identities, 1 student profile, "
                "1 degree plan, 1 assessment attempt, and 1 mentor assignment are available."
            )
        )

    def _upsert_users(self, groups, password, reset_passwords):
        user_model = get_user_model()
        users = {}
        role_groups = list(groups.values())

        for definition in DEMO_USERS:
            defaults = {
                "first_name": definition["first_name"],
                "last_name": definition["last_name"],
                "email": definition["email"],
                "is_staff": definition.get("is_staff", False),
                "is_superuser": definition.get("is_superuser", False),
                "is_active": True,
            }
            user, created = user_model.objects.update_or_create(
                username=definition["username"],
                defaults=defaults,
            )
            if created or reset_passwords:
                user.set_password(password)
                user.save(update_fields=["password"])
            user.groups.remove(*role_groups)
            user.groups.add(groups[definition["role"]])
            users[definition["username"]] = user

        return users

    @staticmethod
    def _upsert_student_data(student_user):
        program = Program.objects.get(code="BSCC-SEED")
        course = Course.objects.get(code="D567")
        assessment = Assessment.objects.get(title="Seed Data Validation Check")
        student, _ = StudentProfile.objects.update_or_create(
            user=student_user,
            defaults={
                "program": program,
                "program_name": program.title,
                "external_ref": "student:Avery",
            },
        )
        degree_plan, _ = DegreePlan.objects.update_or_create(
            student=student,
            active=True,
            defaults={"program": program, "program_name": program.title},
        )
        DegreePlanItem.objects.update_or_create(
            degree_plan=degree_plan,
            course=course,
            defaults={"status": "active", "term_label": "Demo term"},
        )
        AssessmentAttempt.objects.get_or_create(
            assessment=assessment,
            student=student,
            attempt_number=1,
            defaults={"state": "eligible"},
        )
        dimension, _ = AssessmentRubricDimension.objects.update_or_create(
            assessment=assessment,
            key="evidence-quality",
            defaults={
                "label": "Evidence quality",
                "description": "The evidence clearly demonstrates the required competency.",
            },
        )
        dimension.competencies.set(assessment.competencies.all())
        return student

    @staticmethod
    def _upsert_mentor_data(student):
        MentorStudentAssignment.objects.update_or_create(
            mentor_id="mentor:Morgan",
            student=student,
            defaults={
                "mentor_name": "Morgan Lee",
                "active": True,
                "source_system": "night-owl-bootstrap",
            },
        )
        if not MentorInteraction.objects.filter(
            correlation_id="demo-mentor-avery-welcome"
        ).exists():
            MentorInteraction.record_interaction(
                student=student,
                mentor_id="mentor:Morgan",
                mentor_name="Morgan Lee",
                interaction_type="check_in",
                channel="student_portal",
                body="Confirmed the recovery plan and the next assessment step.",
                student_summary="Morgan confirmed your recovery plan and next assessment step.",
                visibility=MentorInteractionVisibility.STUDENT_SHARED,
                correlation_id="demo-mentor-avery-welcome",
                source_system="night-owl-bootstrap",
            )
