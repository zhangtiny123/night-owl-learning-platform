# Milestone 5 Student Learning Vertical Slice

Status: complete
Started: 2026-07-17
Completed: 2026-07-17
Compatibility boundary: assessment mutations remain Milestone 6; generalized provider resilience,
callbacks, outbox delivery, and replay remain Milestone 7.

## Goal, user stories, and target users

Milestone 5 turns the Milestone 4 dashboard into one usable learning journey. A verified student can
see the courses that belong to their current learning context, open an owned course, review its
school-LMS outline and resources, and inspect persisted competency progress without loading the
generated runtime.

The slice completes the read journeys for the approved Release 1 stories:

- **R1-STU-01:** a returning student reads their own persisted degree and competency progress.
- **R1-STU-02:** a student sees only courses in their verified learning context and opens one owned
  course workspace.

Primary target user: a returning student deciding what learning work to continue. Secondary target
user: a local operator proving that Night Owl, the school-system boundary, and deterministic mocks
degrade and recover as one production-shaped system.

## Student journey and route ownership

1. The student signs in through OIDC and lands on `/student`.
2. The dashboard's next action opens the rescued course workspace directly; it never sends the
   student through `/legacy`.
3. `/student/courses` reads the verified student's persisted active plan and current SIS standing
   and enrollments. Healthy SIS data can narrow the list but can never add a course outside the
   local owned plan.
4. The student opens `/student/courses/{courseId}`. The API proves local ownership before calling the
   LMS, then combines persisted course structure with a normalized outline and safe resources.
5. The student opens a working school-mock learning resource or reviews the persisted outline when
   resources are not available.
6. `/student/progress` reads active-plan-only mastery state and immutable proof summaries.
7. If SIS or LMS is unavailable or malformed, Night Owl keeps the verified persisted course data,
   labels provider verification or resources as degraded, and offers a retry. It never exposes raw
   provider errors or another student's data.

| Route | Story | Primary action | Owner | Data boundary |
|---|---|---|---|---|
| `/student` | R1-STU-01 | Continue the next owned course | `student-dashboard` | `GET /api/v1/me/dashboard` |
| `/student/courses` | R1-STU-02 | Open a current course | `student-learning` | `GET /api/v1/me/learning-context` |
| `/student/courses/{courseId}` | R1-STU-02 | Open the next available resource | `student-learning` | `GET /api/v1/courses/{courseId}/workspace` plus owned mastery |
| `/student/progress` | R1-STU-01 | Review current courses | `student-progress` | `GET /api/v1/me/mastery` |
| `/student/learning` | R1-STU-02 | Continue to courses | `app-router` | Owned redirect to `/student/courses` |
| `/student/degree-plan` | R1-STU-02 | Continue to plan courses | `app-router` | Owned redirect to `/student/courses` |
| `/legacy/student/*` | Compatibility only | Return to a rescued route | `legacy-adapter` | Generated runtime remains isolated and lazy |

Dynamic rescued course routes must match before the general student compatibility fallback. Course
IDs remain server-owned integers. A missing or unowned ID returns the same focused not-found state
without revealing whether another student's course exists.

## Experience direction

**Visual thesis:** a calm nocturnal reading desk: ink navigation, a paper-like working surface,
restrained amber orientation, strong type, and divided learning lists instead of dashboard-card
mosaics.

**Content plan:** Courses shows provider verification, academic standing, and the current course
list. Course workspace shows course identity, one next-learning action, provider state, an ordered
outline, resources, and compact competency context. Progress shows a small state summary followed by
scannable competency rows. Every degraded state explains what remains trustworthy and what is
temporarily unavailable.

**Interaction thesis:** every route change focuses its single `h1` and intentionally resets scroll;
native disclosure progressively reveals learning units; provider refresh and stale states update
inline without replacing usable persisted content. Transitions remain fast and restrained and are
removed by the existing reduced-motion preference.

No image or new UI dependency is justified for this utility workspace. Existing semantic colors,
focus treatment, typography, and accessible primitives remain the visual system.

## Backend and integration contract

The existing `/api/v1/courses`, `/api/v1/courses/{courseId}`, and `/api/v1/me/mastery` operations
remain unchanged. Milestone 5 adds two operations and advances the additive OpenAPI artifact from
`1.0.0` to `1.1.0` while keeping the `/api/v1` compatibility path.

### `GET /api/v1/me/learning-context`

- Loads the verified actor's newest active persisted plan before any provider call.
- Reads SIS student standing and enrollments through a narrow typed provider interface.
- When SIS is available, returns only courses present in both the owned local plan and active SIS
  enrollments. SIS-only courses are never exposed.
- When SIS is unavailable, times out, rejects the request, returns malformed/oversized data, or
  returns a mismatched student, returns the locally owned plan with nullable academic facts and
  `provider.status = degraded`.
- Returns `available` with an empty course list when a valid SIS response has no active enrollment;
  this is distinct from provider degradation.

### `GET /api/v1/courses/{courseId}/workspace`

- Proves the course is on the verified student's newest active local plan before any LMS call.
- Reads the LMS course and outline through a narrow typed provider interface, validates the returned
  course code, and merges units by stable unit key.
- When LMS is available, returns normalized resource IDs, titles, types, and validated links.
- When LMS is degraded, returns persisted units and competencies with empty resources and explicit
  degraded provider state; it does not convert usable local data into a 503.
- Resource links must be a configured HTTPS origin or the controlled same-origin
  `/school-content/*` path. The deterministic mock must serve every link it advertises.

Both providers URL-encode identifiers, set explicit timeout and response-size limits, make at most a
small bounded number of idempotent attempts, and never log provider bodies, student references,
tokens, or resource URLs. Raw exception text does not cross the API boundary.

School systems are optional for API readiness: database, cache, identity, and other critical local
dependencies continue to gate readiness, while SIS/LMS outages remain visible as degraded checks in
the administrator platform-health projection.

## Frontend and state boundaries

- New course and progress routes are separate lazy feature chunks and may use only the typed v1
  client, React Query, verified principal, application shell, and trusted primitives.
- They may not import `App`, `mockPlatform`, `platformServerState`, `learningContentGateway`, or any
  generated evidence catalogue.
- Protected query keys include the verified `principal.actor_id`. Sign-in completion, session
  invalidation, and sign-out clear protected query data so cached content cannot cross identities.
- Core query failures map consistently: 401 ends the session, 403 removes protected data and enters
  the forbidden boundary, 404 renders a non-enumerating route state, offline/server errors may retain
  prior validated data, and contract errors never render unvalidated payloads.
- Blocked courses remain visible but never receive a misleading launch action. Provider state uses
  text and iconography in addition to color.
- The legacy preview moves outside primary student navigation. Overview, Courses, and Progress are
  the only primary student destinations for this slice.

## Acceptance criteria and success evidence

Milestone 5 is complete only when:

1. a verified seeded student sees only the intersection of their owned active plan and healthy SIS
   enrollment, while another student's or unowned course returns 404 before an LMS call;
2. SIS standing/enrollment and LMS outline/resources are read through real HTTP adapters against the
   deterministic local mock and validated at the provider boundary;
3. SIS/LMS timeout, network, 4xx/5xx, malformed, oversized, and identity/code-mismatch cases produce
   explicit degraded responses without leaking provider data or disabling the healthy API;
4. dashboard next actions, Courses, Course workspace, Progress, and compatibility redirects have
   correct ownership, destinations, focus, scroll, keyboard, responsive, empty, blocked, missing,
   stale, forbidden, offline, and degraded behavior;
5. every advertised resource target works, external links are safe, and unavailable or blocked
   resources do not render false actions;
6. protected React Query data is subject-keyed and cleared at identity boundaries, with a regression
   proving that one student's cached data cannot appear for another student;
7. strict OpenAPI and Zod contracts cover the two additive operations, provider enums are closed,
   route/method parity is exact at 15 paths and 16 operations, and existing v1 response shapes remain
   compatible;
8. typecheck, strict mypy, ESLint, Ruff, unit tests, school-mock tests, contract validation,
   production build, security scan, focused Playwright/axe, retained legacy suites, Compose
   validation, and complete smoke tests pass;
9. a real Keycloak browser journey opens only D567, reads real SIS/LMS data through the web proxy,
   opens its working resource, sees persisted competency state, survives reload, and logs out; and
10. a read-only Codex review has no unresolved P0-P2 finding. Tenant policy remains authoritative;
    if external disclosure is prohibited, review stays isolated to the workspace and is recorded.

Bundle evidence must show that the initial entry remains at or below 25 kB raw, Courses and Progress
remain below 25 kB each, Course workspace remains below 35 kB, and no generated application, fixture,
state, or content-gateway chunk loads before `/legacy`.

## Implementation and closure evidence

- The rescued runtime owns `/student`, `/student/courses`, `/student/courses/{courseId}`, and
  `/student/progress`. Dashboard next actions enter the owned workspace directly; generated student
  routes remain available only through the explicit, lazy `/legacy` compatibility boundary.
- `GET /api/v1/me/learning-context` and `GET /api/v1/courses/{courseId}/workspace` enforce verified
  identity, local plan ownership, SIS intersection, typed provider responses, and degraded local
  fallbacks. The OpenAPI artifact is version `1.1.0` with exact parity at 15 paths and 16 operations.
- The deterministic school mock serves SIS identity/standing, active enrollment, LMS course/outline,
  and the advertised D567 learning resource. The web proxy exposes the resource through the
  controlled same-origin `/school-content/*` boundary.
- Protected server state is actor-keyed. Identity completion, invalidation, and sign-out clear the
  boundary; global regressions prove that a null token or a late 401/403 arriving after route unmount
  cannot preserve a session or protected actor cache.
- Full gates passed on the final tree: TypeScript typecheck; strict mypy across 101 files; ESLint;
  Ruff; 414 frontend tests; 290 backend tests; 6 school-mock tests; production build; security scan
  across 695 source files; OpenAPI validation; Compose validation; CI YAML validation; and diff
  checks.
- Browser evidence passed on the final tree: 10 rescued foundation journeys, 54 retained legacy
  journeys, 75 WCAG A/AA axe journeys, and 1 live Compose journey covering real Keycloak login,
  D567 discovery, LMS outline, same-origin resource, persisted competency progress, token refresh,
  reload, and logout.
- `docker compose up --build -d --wait` produced a healthy stack and all 24 Compose smoke checks
  passed. With `school-mock` stopped, API readiness remained HTTP 200/`ready` while reporting
  `school_systems: down`; after restoration, the complete stack returned to healthy.
- Final raw route sizes are 24,926 bytes for the initial entry, 4,786 bytes for Courses, 4,666 bytes
  for Progress, and 9,214 bytes for Course workspace. The generated application, fixtures, state,
  and content gateway do not preload from `index.html`.
- Tenant policy continued to prohibit private-code disclosure to an external process. The final
  workspace-isolated, read-only Codex review reported no unresolved P0-P2 finding.

Two non-blocking P3 hardening items remain explicit for Milestone 7: narrow the OpenAPI resource-link
pattern to match the stricter runtime validators, and address the OS limitation that an in-progress
DNS lookup cannot be cancelled even though caller deadlines and an eight-slot provider-worker cap
bound its application impact.

## Deferred follow-up

- Assessment upload, submission, evaluator decision, mastery mutation, and notification: Milestone 6.
- Authoritative enrollment synchronization, cached provider snapshots, generalized retries and
  circuit breaking, remaining provider adapters, signed callbacks, outbox/DLQ, and replay:
  Milestone 7.
- Mentor and administrator workflow routes: Milestone 8.
