# Night Owl Learning Platform

Cloud-native, accessibility-first scaffold for a WGU-style competency-based learning platform.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Radix-oriented component patterns
- Backend: Python, Django, Django REST Framework
- Data: PostgreSQL-ready Django models, event schema foundations, OpenAPI contract
- Platform: Docker, Kubernetes manifests, Terraform skeleton, GitHub Actions validation

## Project Layout

```text
apps/web/          React student, faculty, evaluator, and admin shell
services/api/      Django API skeleton and domain models
packages/schemas/  OpenAPI and canonical event schemas
infra/             Docker Compose, Kubernetes, and Terraform placeholders
```

## Run Locally

```bash
pnpm install
pnpm dev
```

In another terminal:

```bash
cd services/api
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8000
```

## Verification

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:a11y
pnpm test:e2e
pnpm build

cd services/api
python manage.py check
python manage.py test
ruff check .
mypy .
pytest
```

BuildLoop metadata in `.buildloop/workspace.json` marks all frontend validation targets as required for feature completion. Do not mark feature work complete when any required target is skipped.

The scaffold avoids hard-coded secrets and keeps vendor integrations behind adapters so Open edX, assessment, proctoring, SIS, CRM, and notification providers can be replaced without rewriting core domain logic.

## Requirement Traceability

| Requirement | Evidence |
| --- | --- |
| REQ-006: Evaluators who review performance assessments and rubric-based submissions. | `apps/web/src/App.tsx` exposes an evaluator queue scoped to assigned submissions, filters performance assessment reviews, shows rubric criteria, score totals, competency evidence updates, and audit trail before finalizing results. |
| REQ-006 validation | `apps/web/src/App.test.tsx` covers evaluator queue filters and rubric decision evidence; `apps/web/tests/e2e.spec.ts` verifies the student submission to evaluator rubric review to finalized audit trail workflow. |
| REQ-006 API support | `services/api/api/views.py`, `services/api/api/serializers.py`, and `services/api/api/tests.py` expose and verify evaluator-authorized evidence review with assessment, competency, and activity context. |
| REQ-007: Assessment faculty and assessment operations teams. | `apps/web/src/data/mockPlatform.ts` defines assessment faculty teams and assessment operations teams with responsibilities, coverage, escalation queues, service levels, and source systems; `apps/web/src/App.tsx` exposes those teams in instructor, support, and admin workbenches and role assignments. |
| REQ-007 validation | `apps/web/src/App.test.tsx` and `apps/web/tests/e2e.spec.ts` verify assessment faculty team visibility, assessment operations team visibility, and admin role assignment evidence. |
| REQ-007 API support | `services/api/api/views.py` and `services/api/api/tests.py` expose and verify staff workbench scopes for `assessment_faculty_teams`, `assessment_operations_teams`, and `assessment_team_assignments`. |
| REQ-008: Curriculum authors and course designers. | `apps/web/src/data/mockPlatform.ts` defines curriculum author and course designer assignments plus design review readiness evidence; `apps/web/src/App.tsx` exposes the curriculum author role, blueprint navigation, course design review filters, competency coverage, resource readiness, assessment alignment, and accessibility review status. |
| REQ-008 validation | `apps/web/src/App.test.tsx` and `apps/web/tests/e2e.spec.ts` verify curriculum author navigation, author/designer assignments, design review filtering, and admin role assignment evidence. |
| REQ-008 API support | `services/api/api/views.py` and `services/api/api/tests.py` expose and verify the `author` staff workbench scope for curriculum blueprints, competency maps, learning resources, assessment alignment, and accessibility review. |
| REQ-009: Student support teams. | `apps/web/src/data/mockPlatform.ts` defines student success, technical learning, and accessibility support teams with coverage, channels, service levels, responsibilities, and escalation paths; `apps/web/src/App.tsx` exposes those teams in student, support, and admin workbenches and links support cases to assigned teams. |
| REQ-009 validation | `apps/web/src/App.test.tsx` and `apps/web/tests/e2e.spec.ts` verify support-team visibility, support case filtering by team, and admin role assignment evidence. |
| REQ-009 API support | `services/api/api/views.py` and `services/api/api/tests.py` expose and verify the support staff workbench scope for `student_support_teams`, `support_team` filters, and admin `student_support_team_assignments`. |
| REQ-010: Academic operations administrators. | `apps/web/src/data/mockPlatform.ts` defines academic operations administrators with portfolios, academic calendar and enrollment exception scopes, source systems, responsibilities, escalation paths, and active status; `apps/web/src/App.tsx` exposes those administrators in role assignments, feature flag targeting, access scope, and the admin operations panel. |
| REQ-010 validation | `apps/web/src/App.test.tsx` and `apps/web/tests/e2e.spec.ts` verify academic operations administrator role evidence, administrator portfolios, responsibilities, and admin workspace visibility. |
| REQ-010 API support | `services/api/api/views.py` and `services/api/api/tests.py` expose and verify admin workbench scopes for `academic_operations_administrator_assignments`, `academic_calendar_controls`, `enrollment_exception_queues`, academic operations filters, and assignment responsibilities. |
| REQ-011: Engineering, DevOps, data, and platform teams maintaining the system. | `apps/web/src/data/mockPlatform.ts` defines engineering reliability, DevOps platform operations, data platform stewardship, and platform integrations teams with ownership, service levels, responsibilities, systems, escalation paths, and active status; `apps/web/src/App.tsx` exposes those maintenance teams in admin role assignments, admin access scope, and the platform maintenance panel. |
| REQ-011 validation | `apps/web/src/App.test.tsx` and `apps/web/tests/e2e.spec.ts` verify maintenance-team role evidence, team visibility, and representative responsibilities for engineering, DevOps, data, and platform teams. |
| REQ-011 API support | `services/api/api/views.py` and `services/api/api/tests.py` expose and verify admin workbench scopes for `engineering_maintenance_team_assignments`, `devops_platform_operation_assignments`, `data_platform_stewardship_assignments`, and `platform_integration_team_assignments`. |
| REQ-013: WGU-style self-paced learning acceleration. | `apps/web/src/data/mockPlatform.ts` defines self-paced acceleration readiness evidence, target accelerated course, and learner steps for students who already know the material; `apps/web/src/App.tsx` exposes the acceleration panel, request actions, requested state, and `degree_plan.acceleration_requested` audit event. |
| REQ-013 validation | `apps/web/src/App.test.tsx` verifies acceleration readiness evidence, request behavior, disabled requested state, and admin audit visibility; `apps/web/tests/e2e.spec.ts` verifies the same workflow in browser validation. |
| REQ-014: Clean integration layer for Open edX-style courseware, third-party tools, assessment vendors, proctoring vendors, Salesforce/contact-center systems, and student information systems. | `apps/web/src/integrations/adapters.ts` defines typed adapter boundaries for learning content, third-party tool launches, assessments, proctoring, Salesforce/contact-center interactions, SIS enrollment reads, and contact-center case handling; `services/api/api/integrations.py` exposes the same backend integration catalog and adapter operations. |
| REQ-014 validation | `apps/web/src/App.test.tsx`, `apps/web/tests/e2e.spec.ts`, and `services/api/api/tests.py` verify required adapter boundaries, platform health visibility, admin-scoped API catalog access, and operation coverage for courseware, tools, assessment, proctoring, CRM/contact center, and SIS systems. |
| REQ-016: Canonical event observability for learning activity, assessment results, mentor interactions, and progress state. | `apps/web/src/events/canonicalEvents.ts` defines the canonical event type list, domain map, observable domains, factory, and audit-log projection; `packages/schemas/events/canonical-event.schema.json` mirrors the canonical contract with `event_domain`; `apps/web/src/data/mockPlatform.ts` seeds learning, assessment, mentor, and progress events as canonical records; `apps/web/src/App.tsx` records runtime workflow actions as canonical events and exposes the admin canonical event stream. |
| REQ-016 validation | `apps/web/src/App.test.tsx` verifies seeded canonical event types, event domains, schema version/event ids, domain coverage for the four required observable areas, the audit projection, and admin visibility of the canonical event stream. |
| REQ-017: Improve platform reliability, upgradeability, and data extraction compared with a tightly coupled LMS-only architecture. | `apps/web/src/integrations/adapters.ts` defines per-adapter reliability controls, versioned upgrade contracts, extraction feeds, and LMS-only risk reduction evidence; `apps/web/src/data/mockPlatform.ts` aggregates the REQ-017 platform evidence; `apps/web/src/App.tsx` exposes the admin platform-health comparison; `services/api/api/integrations.py` and `services/api/api/views.py` expose the same evidence through the admin integration catalog. |
| REQ-017 validation | `apps/web/src/App.test.tsx`, `apps/web/tests/e2e.spec.ts`, and `services/api/api/tests.py` verify reliability controls, adapter contract versioning, extraction feeds, LMS-only comparison evidence, and admin-scoped API exposure. |
| REQ-018: Competency-based learning progression by demonstrated mastery rather than semester or term end. | `apps/web/src/data/mockPlatform.ts` defines the mastery progression rule, no-term-end dependency, evidence, and checkpoints; `apps/web/src/App.tsx` exposes the student progression workflow showing assessment evidence, demonstrated mastery, immediate progress updates, and next milestone unlocks. |
| REQ-018 validation | `apps/web/src/App.test.tsx` and `apps/web/tests/e2e.spec.ts` verify that students see competency-based progression, demonstrated mastery as the unlock trigger, and explicit no-term-end-wait evidence. |
| REQ-020: WGU has publicly discussed Open edX-related work, including better data extraction, libraries of atomic learning units, and improved upgrade experience. | `apps/web/src/data/mockPlatform.ts` defines public Open edX discussion evidence for better data extraction, reusable libraries of atomic learning units, and improved upgrade experience; `apps/web/src/App.tsx` exposes that evidence in the admin platform-health panel; `services/api/api/integrations.py` and `services/api/api/views.py` expose the same trace evidence through the admin integration catalog. |
| REQ-020 validation | `apps/web/src/App.test.tsx`, `apps/web/tests/e2e.spec.ts`, and `services/api/api/tests.py` verify the three WGU Open edX discussion topics and REQ-020 trace IDs. |
| REQ-021: Open edX's documented platform stack uses Django for backend services and React micro-frontends for frontend applications, which aligns with a Python/Django/React engineering stack. | `apps/web/src/data/mockPlatform.ts` defines Open edX documented stack evidence for Django backend services, React MFEs, and Python/Django/React stack alignment; `apps/web/src/App.tsx` exposes that evidence in the admin platform-health panel; `services/api/api/integrations.py` and `services/api/api/views.py` expose the same trace evidence through the admin integration catalog. |
| REQ-021 validation | `apps/web/src/App.test.tsx`, `apps/web/tests/e2e.spec.ts`, and `services/api/api/tests.py` verify documented Django backend services, React micro-frontends, Python/Django/React stack alignment, and REQ-021 trace IDs. |
| REQ-022: Courseware is one part of the platform while WGU-specific value lives in degree planning, competency tracking, assessment orchestration, mentoring, analytics, and student-support workflows. | `apps/web/src/data/mockPlatform.ts` defines WGU platform value evidence that treats courseware as a replaceable learning-content component and separately traces degree planning, competency tracking, assessment orchestration, mentoring, analytics, and student support; `apps/web/src/App.tsx` exposes that evidence in the admin platform-health panel; `services/api/api/integrations.py` and `services/api/api/views.py` expose the same trace evidence through the admin integration catalog. |
| REQ-022 validation | `apps/web/src/App.test.tsx`, `apps/web/tests/e2e.spec.ts`, and `services/api/api/tests.py` verify the REQ-022 trace IDs and required platform value areas. |
| REQ-027: Use class-variance-authority or equivalent variant utilities for component states. | `apps/web/src/components/ui.tsx` uses `class-variance-authority` variants for button intent, badge tone, alert tone, status state, and tab active/disabled state styling instead of ad hoc component state class branches. |
| REQ-027 validation | `apps/web/src/components/ui.test.tsx` renders representative component states and verifies the CVA-backed state classes applied to buttons, badges, alerts, status states, and tabs. |
| REQ-028: Use TanStack Query for server-state fetching, caching, retries, and optimistic updates. | `apps/web/src/queryClient.ts` configures TanStack Query cache and retry defaults; `apps/web/src/data/platformServerState.ts` defines the platform server-state query key, fetch gateway, mutation gateway, optimistic acceleration cache helper, rollback-safe reset helper, and trace evidence; `apps/web/src/App.tsx` reads platform state through `useQuery`, updates submissions and assessment results through `useMutation`, and applies an optimistic acceleration request in `onMutate` with rollback on error. |
| REQ-028 validation | `apps/web/src/App.test.tsx` verifies QueryClient stale/cache/retry defaults, REQ-028 trace IDs, admin evidence rendering, and the optimistic acceleration UI state. |
| REQ-029: Competency-first progress based on demonstrated mastery, not content clicks or grades. | `apps/web/src/data/mockPlatform.ts` defines the competency-first progress policy, accepted demonstrated-mastery signals, excluded click/resource/grade signals, and REQ-029 trace IDs; `apps/web/src/App.tsx` exposes the policy on the student degree-plan workflow and admin platform evidence panel. |
| REQ-029 validation | `apps/web/src/App.test.tsx` and `apps/web/tests/e2e.spec.ts` verify that progress is described as `mastered competencies / required competencies`, accepted signals require evaluator-approved competency evidence, and content clicks, resource completion, and raw grades are excluded as standalone progress signals. |
| REQ-031: Human-supported role-specific tools for mentors, instructors, evaluators, and support staff. | `apps/web/src/data/mockPlatform.ts` defines `humanSupportRoleTools` with mentor, instructor, evaluator, and support staff tool evidence and REQ-031 trace IDs; `apps/web/src/App.tsx` exposes scoped role-specific tool panels in each human-support workbench and a combined admin platform-health evidence section. |
| REQ-031 validation | `apps/web/src/App.test.tsx` verifies the REQ-031 trace IDs, role coverage, role-specific tool panels, and admin evidence; `apps/web/tests/e2e.spec.ts` verifies the tools are visible in browser flows for mentors, instructors, evaluators, support staff, and admin trace review. |
| REQ-034: API-first: Web, mobile, staff tools, and integrations should use consistent backend APIs. | `packages/schemas/openapi/night-owl-api.yaml` marks shared web, mobile, staff, and integration consumers on backend API surfaces; `apps/web/src/data/mockPlatform.ts` defines `apiFirstBackendApiEvidence`; `apps/web/src/App.tsx` exposes the evidence in admin platform health; `services/api/api/integrations.py` and `services/api/api/views.py` expose matching backend evidence through the admin integration catalog. |
| REQ-034 validation | `apps/web/src/App.test.tsx` verifies REQ-034 trace IDs, consumer coverage, shared web/mobile API endpoints, and admin evidence rendering; `services/api/api/tests.py` verifies backend catalog evidence and endpoint consistency. |
| REQ-036: Audit-ready: Academic actions must be traceable. | `apps/web/src/events/canonicalEvents.ts` requires canonical audit fields for actor, subject, timestamp, source service, correlation ID, and event ID; `apps/web/src/data/mockPlatform.ts` defines `academicActionAuditEvidence` and seeded canonical academic action records for assessment, competency, degree-plan, learning, and mentoring actions; `apps/web/src/App.tsx` exposes the REQ-036 audit evidence in the admin platform-health panel. |
| REQ-036 validation | `apps/web/src/App.test.tsx` verifies REQ-036 trace IDs, required audit metadata on academic canonical events, and admin evidence rendering; `apps/web/tests/e2e.spec.ts` verifies REQ-036 evidence visibility in the browser admin workflow. |
| REQ-037: Observable student-impacting journeys, not just server metrics. | `apps/web/src/data/mockPlatform.ts` defines `studentJourneyObservability` for dashboard-to-next-action, assessment-submission-to-result, and support-case-to-resolution journeys with owners, canonical signals, SLOs, student impact, service-metric-only gaps, and trace IDs; `apps/web/src/App.tsx` exposes those monitors in the admin platform-health panel. |
| REQ-037 validation | `apps/web/src/App.test.tsx` verifies REQ-037 trace IDs, owners, student-impact statements, journey signals, and admin rendering; `apps/web/tests/e2e.spec.ts` verifies REQ-037 evidence visibility in the browser admin workflow. |
| REQ-038: Upgradeable: Avoid deep customizations that make future LMS or platform upgrades painful. | `apps/web/src/data/mockPlatform.ts` defines `upgradeabilityGuardrails` covering extension points over forks, platform workflow boundaries outside LMS core, and versioned contracts; `apps/web/src/App.tsx` exposes those guardrails in admin platform health; `services/api/api/integrations.py` and `services/api/api/views.py` expose matching backend catalog evidence. |
| REQ-038 validation | `apps/web/src/App.test.tsx`, `apps/web/tests/e2e.spec.ts`, and `services/api/api/tests.py` verify REQ-038 trace IDs, avoided deep customization patterns, stable extension points, admin rendering, and API catalog exposure. |
| REQ-039: Student Dashboard. | `apps/web/src/App.tsx` exposes the default student dashboard with personal program and term summary, degree progress, next best action, active course and degree-plan access, blockers, acceleration, support resources, support teams, messages, and REQ-039 trace evidence. |
| REQ-039 validation | `apps/web/src/App.test.tsx` verifies dashboard content, state handling, and REQ-039 trace IDs; `apps/web/tests/e2e.spec.ts` verifies the dashboard in browser flows and captures desktop and mobile screenshots. |
| REQ-040: Current term course summary. | `apps/web/src/data/mockPlatform.ts` defines the learner's current term dates plus completed, active, and remaining course counts; `apps/web/src/App.tsx` exposes those values in a dedicated REQ-040 current term course summary region with trace evidence. |
| REQ-040 validation | `apps/web/src/App.test.tsx` verifies visible term start date, term end date, completed courses, active courses, remaining courses, and REQ-040 trace IDs; `apps/web/tests/e2e.spec.ts` verifies the same summary in browser flows and screenshot coverage. |
| REQ-043: Upcoming assessment appointments, mentor meetings, and support tasks. | `apps/web/src/data/mockPlatform.ts` defines typed upcoming student items and REQ-043 trace evidence for assessment appointments, mentor meetings, and support tasks; `apps/web/src/App.tsx` exposes them in a dedicated student dashboard region with dates, owners, statuses, details, and actions. |
| REQ-043 validation | `apps/web/src/App.test.tsx` verifies visible upcoming assessment appointment, mentor meeting, support task, action labels, and REQ-043 trace IDs; `apps/web/tests/e2e.spec.ts` verifies the same dashboard region in browser flows and screenshot coverage. |
| REQ-046: Dashboard loads core student state within performance budget. | `apps/web/src/data/mockPlatform.ts` defines the core student dashboard state contract, composed state helper, 1000 ms budget, 720 ms p95 load evidence, and REQ-046 trace IDs; `apps/web/src/App.tsx` exposes the budget status and core state evidence on the student dashboard and admin platform-health panel. |
| REQ-046 validation | `apps/web/src/App.test.tsx` verifies the composed core student state fields, budget comparison, trace IDs, and student/admin rendering; `apps/web/tests/e2e.spec.ts` verifies REQ-046 evidence visibility in browser flows. |
| REQ-048: Degree Plan. | `apps/web/src/data/mockPlatform.ts` defines degree-plan requirements, blocker context, acceleration target data, and REQ-048 trace evidence; `apps/web/src/App.tsx` exposes a dedicated `/student/degree-plan` screen with program progress, requirement statuses, current-term planning, blocked requirements, and course navigation. |
| REQ-048 validation | `apps/web/src/App.test.tsx` verifies the dedicated Degree Plan screen, requirement rows, blocker action, and REQ-048 trace IDs; `apps/web/tests/e2e.spec.ts` verifies the same screen and blocker-to-course workflow in browser validation. |
| REQ-051: User can see prerequisites, term assignments, course status, and assessment status. | `apps/web/src/data/mockPlatform.ts` defines per-course prerequisite status, term assignment, course status, assessment status, and REQ-051 trace evidence; `apps/web/src/App.tsx` exposes those fields in the student dashboard course visibility summary and selected course workspace. |
| REQ-051 validation | `apps/web/src/App.test.tsx` verifies visible prerequisites, term assignments, course status, assessment status, and REQ-051 trace IDs; `apps/web/tests/e2e.spec.ts` verifies the same learner-visible fields in browser dashboard and course workspace flows. |
| REQ-052: User can request to add an eligible course after completing planned term work. | `apps/web/src/data/mockPlatform.ts` defines planned-term completion status, eligible course add readiness, request labels, and REQ-052 trace evidence; `apps/web/src/App.tsx` exposes a dedicated eligible course add request region that submits the eligible course through the existing server-state request workflow and moves it into mentor review. |
| REQ-052 validation | `apps/web/src/App.test.tsx` verifies planned-term completion evidence, eligible course add request behavior, disabled requested state, trace IDs, and audit visibility; `apps/web/tests/e2e.spec.ts` verifies the same workflow in browser validation. |
| REQ-053: Mentor can approve, deny, or modify acceleration requests. | `apps/web/src/data/platformServerState.ts` stores typed acceleration request records and records mentor approve, deny, and modify decisions as canonical audit events; `apps/web/src/App.tsx` exposes the mentor acceleration request review panel with approve, deny, and modify actions; `apps/web/src/data/mockPlatform.ts` defines REQ-053 trace evidence. |
| REQ-053 validation | `apps/web/src/App.test.tsx` verifies mentor approve, deny, and modify outcomes, disabled post-decision actions, trace evidence, and admin audit visibility; `apps/web/tests/e2e.spec.ts` verifies the browser approval workflow. |
| REQ-054: System records all degree-plan changes with actor, timestamp, reason, previous state, and new state. | `apps/web/src/data/platformServerState.ts` stores typed degree-plan change records for seeded course add/completion changes plus student acceleration requests and mentor decisions; `apps/web/src/App.tsx` exposes the admin degree-plan change history with actor, timestamp, reason, previous state, new state, and REQ-054 trace evidence. |
| REQ-054 validation | `apps/web/src/App.test.tsx` verifies seeded and runtime degree-plan change records plus admin rendering of all required fields; `apps/web/tests/e2e.spec.ts` verifies the browser acceleration workflow writes visible REQ-054 history evidence. |
| REQ-055: System prevents students from self-enrolling in courses that violate prerequisites, program rules, or academic policy. | `apps/web/src/data/platformServerState.ts` validates self-enrollment requests before course-add mutation and rejects blocked requests; `apps/web/src/data/mockPlatform.ts` defines prerequisite, program-rule, and academic-policy violation evidence; `apps/web/src/App.tsx` exposes a disabled blocked self-enrollment action with the policy reasons and REQ-055 trace evidence. |
| REQ-055 validation | `apps/web/src/App.test.tsx` verifies allowed and blocked validation outcomes, rejected invalid self-enrollment mutation calls, disabled UI state, and REQ-055 trace IDs; `apps/web/tests/e2e.spec.ts` verifies the browser-visible prevention panel and disabled blocked action. |
| REQ-056: System calculates progress consistently across student portal, mentor dashboard, and reporting APIs. | `apps/web/src/data/mockPlatform.ts` defines the shared competency-unit progress calculator and REQ-056 trace evidence; `apps/web/src/App.tsx` uses the shared progress summary for student dashboard, degree-plan, mentor dashboard, course contribution, and admin evidence; `services/api/api/views.py` exposes the same progress summary through student context, mentor workbench, and progress reporting APIs; `packages/schemas/openapi/night-owl-api.yaml` traces `/reports/progress` to REQ-056. |
| REQ-056 validation | `apps/web/src/App.test.tsx` verifies the shared progress calculator and matching student/mentor/admin UI values; `apps/web/tests/e2e.spec.ts` verifies the browser-visible shared progress evidence; `services/api/api/tests.py` verifies student context, mentor workbench, and progress report API payloads match. |
| REQ-058: System stores programs, courses, competencies, learning units, assessments, and evidence as distinct domain objects. | `services/api/api/models.py` defines separate Django domain models for `Program`, `Course`, `Competency`, `LearningUnit`, `Assessment`, and `Evidence`; `services/api/api/migrations/0002_program_learningunit.py` persists first-class program and learning-unit tables and links programs to students, courses, and degree plans; `services/api/api/serializers.py` exposes program and learning-unit context through course APIs. |
| REQ-058 validation | `services/api/api/tests.py` verifies the six required domain objects persist as separate model/table-backed records, preserve relationships, and expose program plus learning-unit context through the course detail API. |
| REQ-059: System can map one course to many competencies. | `services/api/api/models.py` defines `Competency.courses` as a Django `ManyToManyField` with the reverse `Course.competencies` relation; `services/api/api/serializers.py` exposes the course competency collection through course APIs. |
| REQ-059 validation | `services/api/api/tests.py` verifies a single course can be linked to multiple competencies and that the course detail API returns all mapped competencies. |
| REQ-060: System can map one competency to many learning units and assessments. | `services/api/api/models.py` defines `LearningUnit.competencies` and `Assessment.competencies` as Django `ManyToManyField` relationships with reverse `Competency.learning_units` and `Competency.assessments` collections; `services/api/api/serializers.py` exposes those mapped collections from competency records. |
| REQ-060 validation | `services/api/api/tests.py` verifies one competency can be linked to multiple learning units and multiple assessments and that serialized competency data returns both mapped collections. |
