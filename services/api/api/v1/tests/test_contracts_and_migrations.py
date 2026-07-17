import ast
import json
import uuid
from datetime import datetime
from pathlib import Path
from unittest.mock import patch

from django.conf import settings
from django.db import connection
from django.db.migrations.executor import MigrationExecutor
from jsonschema.exceptions import ValidationError as JsonSchemaValidationError
from openapi_schema_validator import OAS31Validator
from referencing import Registry
from referencing.jsonschema import DRAFT202012

from api.contracts import (
    _event_validator_v1,
    django_v1_operations,
    load_event_schema_v1,
    openapi_v1_operations,
    validate_event_v1,
    validate_openapi_v1,
)
from api.test_support import AuthenticatedTestCase, AuthenticatedTransactionTestCase
from api.v1.integration.application import CanonicalEvent
from api.v1.integration.persistence import DjangoCanonicalEventRepository
from api.v1.learning.persistence import DjangoLearningRepository


class V1MachineContractTests(AuthenticatedTestCase):
    def test_openapi_is_structurally_valid_and_exactly_covers_v1_route_methods(self) -> None:
        contract = validate_openapi_v1()

        self.assertEqual(contract["openapi"], "3.1.0")
        self.assertEqual(contract["info"]["version"], "1.1.0")
        self.assertEqual(openapi_v1_operations(contract), django_v1_operations())
        self.assertEqual(len(openapi_v1_operations(contract)), 16)

    def test_canonical_event_schema_is_valid_and_accepts_a_v1_example(self) -> None:
        schema = load_event_schema_v1()
        event = {
            "event_id": "c1805b9a-9ea7-44bb-9f7f-539918f3a30b",
            "event_type": "course.opened",
            "event_domain": "learning_activity",
            "actor_id": "student:contract-test",
            "subject_id": "course:REC-101",
            "timestamp": "2026-07-16T18:00:00Z",
            "source_service": "night-owl-api",
            "correlation_id": "contract-test-course-opened",
            "schema_version": "1.0.0",
            "previous_state": {},
            "new_state": {"opened": True},
            "payload": {
                "course_code": "REC-101",
                "course_name": "Recovery Engineering",
                "resource_name": "Recovery Lab",
                "vendor_name": "School LMS",
            },
        }

        validate_event_v1(event)
        validate_event_v1({**event, "reason": None})

        self.assertEqual(
            schema["$id"],
            "https://night-owl.example/schemas/events/v1/canonical-event.schema.json",
        )

    def test_openapi_canonical_event_schema_matches_runtime_validation(self) -> None:
        contract = validate_openapi_v1()
        event_schema = load_event_schema_v1()
        canonical_schema = contract["components"]["schemas"]["CanonicalEvent"]
        contract_uri = "urn:night-owl:openapi:v1"
        registry = Registry().with_resource(
            contract_uri,
            DRAFT202012.create_resource(contract),
        )
        validator = OAS31Validator(
            {"$ref": f"{contract_uri}#/components/schemas/CanonicalEvent"},
            registry=registry,
        )
        valid_event = {
            "event_id": "c1805b9a-9ea7-44bb-9f7f-539918f3a30b",
            "event_type": "course.opened",
            "event_domain": "learning_activity",
            "actor_id": "student:contract-test",
            "subject_id": "course:REC-101",
            "timestamp": "2026-07-16T18:00:00Z",
            "source_service": "night-owl-api",
            "correlation_id": "contract-test-course-opened",
            "schema_version": "1.0.0",
            "previous_state": {},
            "new_state": {"opened": True},
            "payload": {
                "course_code": "REC-101",
                "course_name": "Recovery Engineering",
                "resource_name": "Recovery Lab",
                "vendor_name": "School LMS",
            },
        }

        self.assertEqual(
            contract["components"]["schemas"]["CanonicalEventType"]["enum"],
            event_schema["$defs"]["EventType"]["enum"],
        )
        self.assertEqual(
            contract["components"]["schemas"]["CanonicalEventDomain"]["enum"],
            event_schema["$defs"]["EventDomain"]["enum"],
        )
        self.assertEqual(canonical_schema["additionalProperties"], False)
        validator.validate(valid_event)

        invalid_events = (
            {**valid_event, "event_type": "anything"},
            {**valid_event, "payload": {"contact": {"name": "Avery"}}},
            {**valid_event, "payload": {"contact_name": "Avery"}},
            {**valid_event, "payload": {"instructor_name": "Morgan"}},
            {**valid_event, "payload": {"mobile": "+1 206 555 0188"}},
            {**valid_event, "payload": {"social_security": "123-45-6789"}},
            {**valid_event, "payload": {"date_of_birth": "2000-01-01"}},
        )
        for invalid_event in invalid_events:
            with self.subTest(invalid_event=invalid_event):
                with self.assertRaises(JsonSchemaValidationError):
                    validator.validate(invalid_event)
                with self.assertRaises(JsonSchemaValidationError):
                    validate_event_v1(invalid_event)

    def test_canonical_event_validator_is_cached_between_events(self) -> None:
        event = {
            "event_id": "c1805b9a-9ea7-44bb-9f7f-539918f3a30b",
            "event_type": "course.opened",
            "event_domain": "learning_activity",
            "actor_id": "student:contract-test",
            "subject_id": "course:REC-101",
            "timestamp": "2026-07-16T18:00:00Z",
            "source_service": "night-owl-api",
            "correlation_id": "contract-test-validator-cache",
            "schema_version": "1.0.0",
            "previous_state": {},
            "new_state": {"opened": True},
        }
        _event_validator_v1.cache_clear()
        try:
            with patch(
                "api.contracts.load_event_schema_v1",
                wraps=load_event_schema_v1,
            ) as schema_loader:
                validate_event_v1(event)
                validate_event_v1(event)

            self.assertEqual(schema_loader.call_count, 1)
        finally:
            _event_validator_v1.cache_clear()

    def test_canonical_event_v1_preserves_the_existing_version_one_catalog(self) -> None:
        schema = load_event_schema_v1()
        legacy_schema = json.loads(
            (settings.CONTRACT_SCHEMA_ROOT / "events" / "canonical-event.schema.json").read_text(
                encoding="utf-8"
            )
        )

        for definition_name in ("EventType", "EventDomain"):
            legacy_values = set(legacy_schema["$defs"][definition_name]["enum"])
            versioned_values = set(schema["$defs"][definition_name]["enum"])
            self.assertTrue(
                legacy_values.issubset(versioned_values),
                f"v1 removed existing {definition_name} values: "
                f"{sorted(legacy_values - versioned_values)}",
            )

        validate_event_v1(
            {
                "event_id": "778bed5e-ff5a-478a-ac33-6c68a7da455e",
                "event_type": "assessment.coaching_report_available",
                "event_domain": "progress_state",
                "actor_id": "system:assessment-results",
                "subject_id": "assessment-attempt:42",
                "timestamp": "2026-07-16T18:00:00Z",
                "source_service": "night-owl-api",
                "correlation_id": "existing-version-one-producer",
                "schema_version": "1.0.0",
                "previous_state": {},
                "new_state": {"report_available": True},
            }
        )

    def test_v1_modules_do_not_import_generated_transport_monoliths(self) -> None:
        module_root = Path(settings.BASE_DIR) / "api" / "v1"
        forbidden_modules = {"api.views", "api.serializers"}
        violations = []

        for source_path in sorted(module_root.rglob("*.py")):
            tree = ast.parse(source_path.read_text(encoding="utf-8"), filename=str(source_path))
            for node in ast.walk(tree):
                if isinstance(node, ast.ImportFrom) and node.module in forbidden_modules:
                    violations.append(f"{source_path.relative_to(module_root)}:{node.lineno}")
                if isinstance(node, ast.Import):
                    for imported in node.names:
                        if imported.name in forbidden_modules:
                            violations.append(
                                f"{source_path.relative_to(module_root)}:{node.lineno}"
                            )

        self.assertEqual(violations, [])


class V1ForwardMigrationTests(AuthenticatedTransactionTestCase):
    reset_sequences = True

    def test_release_one_rows_survive_forward_migration_and_feed_v1_repository(self) -> None:
        executor = MigrationExecutor(connection)
        before_target = [("api", "0025_assessment_type_lab_external_vendor")]
        after_target = [("api", "0027_canonicaleventidempotencykey")]
        executor.migrate(before_target)
        before_apps = executor.loader.project_state(before_target).apps

        User = before_apps.get_model("auth", "User")
        Program = before_apps.get_model("api", "Program")
        Course = before_apps.get_model("api", "Course")
        Competency = before_apps.get_model("api", "Competency")
        StudentProfile = before_apps.get_model("api", "StudentProfile")
        DegreePlan = before_apps.get_model("api", "DegreePlan")
        DegreePlanItem = before_apps.get_model("api", "DegreePlanItem")
        Assessment = before_apps.get_model("api", "Assessment")
        AssessmentAttempt = before_apps.get_model("api", "AssessmentAttempt")
        Evidence = before_apps.get_model("api", "Evidence")
        AuditEvent = before_apps.get_model("api", "AuditEvent")
        LearningEvent = before_apps.get_model("api", "LearningEvent")

        user = User.objects.create(username="forward-migration-student")
        program = Program.objects.create(
            code="BS-FORWARD",
            title="Forward Migration",
            credential="Bachelor of Science",
        )
        course = Course.objects.create(
            program=program,
            code="FWD-101",
            title="Forward-Compatible Data",
        )
        competency = Competency.objects.create(
            key="FWD-DATA",
            title="Preserve persisted data",
            plain_language="Keep identifiers and relationships stable across migration.",
        )
        competency.courses.add(course)
        student = StudentProfile.objects.create(
            user=user,
            program=program,
            program_name=program.title,
            external_ref="student:forward-migration",
        )
        plan = DegreePlan.objects.create(
            student=student,
            program=program,
            program_name=program.title,
            active=True,
        )
        DegreePlanItem.objects.create(
            degree_plan=plan,
            course=course,
            status="active",
            term_label="Migration term",
        )
        assessment = Assessment.objects.create(
            course=course,
            title="Forward Migration Assessment",
            assessment_type="Performance",
        )
        assessment.competencies.add(competency)
        attempt = AssessmentAttempt.objects.create(
            assessment=assessment,
            student=student,
            state="submitted",
            attempt_number=1,
        )
        evidence = Evidence.objects.create(
            student=student,
            attempt=attempt,
            state="under_review",
            source_ref="submission:forward-migration",
        )
        evidence.competencies.add(competency)
        AuditEvent.objects.create(
            actor_id=student.external_ref,
            subject_id=evidence.source_ref,
            action="assessment.submission_created",
            source_system="night-owl-api",
            correlation_id="forward-migration-audit",
            previous_state={},
            new_state={"attempt_id": attempt.pk},
            reason="Forward migration fixture.",
        )
        learning_event = LearningEvent.objects.create(
            event_id=uuid.uuid4(),
            event_type="course.opened",
            actor_id=student.external_ref,
            subject_id=f"course:{course.code}",
            occurred_at=datetime.fromisoformat("2026-07-15T18:00:00+00:00"),
            source_service="night-owl-api",
            correlation_id="forward-migration-canonical-event",
            schema_version="1.0.0",
            payload={
                "contract": "canonical-event-v1",
                "event_domain": "learning_activity",
                "previous_state": {},
                "new_state": {"opened": True},
                "reason": None,
                "payload": {"course_code": course.code},
            },
        )
        legacy_activity_event = LearningEvent.objects.create(
            event_id=uuid.uuid4(),
            event_type="course.completed",
            actor_id=student.external_ref,
            subject_id=f"course:{course.code}",
            occurred_at=datetime.fromisoformat("2026-07-16T18:00:00+00:00"),
            source_service="legacy-lms",
            correlation_id="forward-migration-legacy-activity",
            schema_version="0.9.0",
            payload={
                "event_domain": "completion_activity",
                "completion_percent": 100,
                "trace": "REQ-309:completion-activity-events",
            },
        )

        executor = MigrationExecutor(connection)
        executor.migrate(after_target)
        after_apps = executor.loader.project_state(after_target).apps

        self.assertTrue(
            after_apps.get_model("api", "Evidence").objects.filter(pk=evidence.pk).exists()
        )
        self.assertTrue(
            after_apps.get_model("api", "AuditEvent")
            .objects.filter(correlation_id="forward-migration-audit")
            .exists()
        )
        CanonicalEventIdempotencyKey = after_apps.get_model(
            "api", "CanonicalEventIdempotencyKey"
        )
        self.assertTrue(
            CanonicalEventIdempotencyKey.objects.filter(
                correlation_id="forward-migration-canonical-event",
                event_id=learning_event.pk,
                created_at=learning_event.occurred_at,
            )
            .exists()
        )
        self.assertTrue(
            CanonicalEventIdempotencyKey.objects.filter(
                correlation_id="forward-migration-legacy-activity",
                event_id=legacy_activity_event.pk,
                created_at=legacy_activity_event.occurred_at,
            )
            .exists()
        )
        post_deploy_event = CanonicalEvent(
            event_id=str(uuid.uuid4()),
            event_type="course.opened",
            event_domain="learning_activity",
            actor_id=student.external_ref,
            subject_id=f"course:{course.code}",
            timestamp="2000-01-01T00:00:00+00:00",
            source_service="night-owl-api",
            correlation_id="post-migration-canonical-event",
            schema_version="1.0.0",
            previous_state={},
            new_state={"opened": True},
            reason=None,
            payload={},
        )
        DjangoCanonicalEventRepository().append(post_deploy_event)
        latest_events = DjangoCanonicalEventRepository().latest(limit=10)
        self.assertEqual(
            [event.correlation_id for event in latest_events[:3]],
            [
                "post-migration-canonical-event",
                "forward-migration-legacy-activity",
                "forward-migration-canonical-event",
            ],
        )
        migrated_events = {
            event.correlation_id: event
            for event in latest_events
        }
        migrated_legacy_event = migrated_events["forward-migration-legacy-activity"]
        self.assertEqual(migrated_legacy_event.event_type, "course.completed")
        self.assertEqual(migrated_legacy_event.event_domain, "learning_activity")
        self.assertEqual(migrated_legacy_event.schema_version, "1.0.0")
        self.assertEqual(migrated_legacy_event.payload, {})
        context = DjangoLearningRepository().get_context("student:forward-migration")
        self.assertIsNotNone(context)
        assert context is not None
        self.assertEqual(context.degree_plan.id, plan.pk)
        self.assertEqual(context.degree_plan.items[0].code, "FWD-101")
