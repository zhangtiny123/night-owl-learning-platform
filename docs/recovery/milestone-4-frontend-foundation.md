# Milestone 4 Frontend Runtime Foundation

Status: complete
Started: 2026-07-17
Completed: 2026-07-17
Compatibility boundary: generated workflows remain available only below `/legacy`; rescued routes
may depend only on the typed `/api/v1` client and verified OIDC session.

## Goal, user story, and target users

Milestone 4 gives Release 1 a small browser runtime that can authenticate with the local identity
provider, preserve a session across reloads, and render persisted data without loading the generated
application or its in-memory platform state.

The implementation is the frontend foundation of approved story **R1-STU-01**: an authenticated
student signs in and sees their own persisted academic context. It also serves operators and future
role workspaces by deriving identity and authorization only from `GET /api/v1/me`; it does not add
unapproved role-switching or infer authority in the browser.

Primary target user: a student returning to continue their current academic work. Secondary target
user: a local operator verifying that OIDC, the API, and the frontend container work as one system.

## User journey and route ownership

1. An anonymous visitor opens `/` or `/student` and is sent to `/login`.
2. The visitor starts sign-in. The browser creates a PKCE verifier/challenge and redirects to the
   configured OIDC authorization endpoint.
3. The identity provider returns to `/auth/callback`. The runtime verifies callback state, exchanges
   the code, stores only the renewable session in session storage, and removes callback parameters.
4. The runtime reads `/api/v1/me`. A verified student proceeds to `/student`; an unsupported or
   forbidden principal sees a focused state rather than a guessed workspace.
5. `/student` reads `/api/v1/me/dashboard` through React Query and renders persisted identity,
   degree-plan progress, the active course list, and the next action.
6. Reloading repeats API reads from persisted server data without reconstructing data in the
   browser. Expired access tokens use the refresh flow once; an invalid session returns to sign-in.
7. Incomplete generated workflows remain reachable only through `/legacy/*`, after verified
   authentication and a same-role check. They are lazy-loaded and cannot be imported by rescued
   feature modules.

| Route | Story | Primary action | Owner | Data/auth boundary |
|---|---|---|---|---|
| `/` | R1-STU-01 | Resume the owned workspace | `app-router` | Verified `/api/v1/me` role decides the landing route |
| `/login` | R1-STU-01 | Sign in | `identity` | OIDC Authorization Code with PKCE; no role picker |
| `/auth/callback` | R1-STU-01 | Complete sign-in | `identity` | State verification and same-origin session handoff |
| `/student` | R1-STU-01 | Continue the next academic action | `student-dashboard` | `GET /api/v1/me/dashboard` |
| `/forbidden` | R1-STU-01 | Return to an allowed destination | `app-router` | Explicit authorization failure |
| `/offline` | R1-STU-01 | Retry connection | `app-router` | Explicit network failure |
| `/legacy/*` | Compatibility only | Return to the rescued workspace | `legacy-adapter` | Lazy generated runtime; never an authority source |

## Experience direction

**Visual thesis:** a calm nocturnal academic workspace: ink-blue orientation, a warm paper-like
content surface, crisp type, and one restrained amber accent for progress and the next action. The
shell should feel dependable and task-focused, not like a mosaic of dashboard cards.

**Content plan:** persistent orientation and account context in the shell; then student identity and
program, one progress summary, one next-action region, and a compact active-plan list. Authentication
and failure screens contain only the explanation and action needed to proceed.

**Interaction thesis:** navigation changes move focus to the route heading and intentionally reset
scroll; session and API transitions use stable inline states; progress and route content use only
subtle transform/opacity transitions and fully respect reduced-motion preferences.

The foundation reuses the existing accessible button, progress, badge, skeleton, and status
primitives. It adds no image asset because this is a utility workspace and the content hierarchy,
not a decorative image, must carry the experience.

## Architecture and dependency rules

- `src/app` owns the route table, route matching, shell, navigation, focus, and scroll behavior.
- `src/auth` owns OIDC configuration, PKCE, callback validation, renewable session storage, and the
  React session boundary. Tokens are never logged and are not used as a browser authorization model.
- `src/api` owns one typed HTTP client, runtime response validation, stable error categories, and
  bearer attachment through the auth boundary.
- `src/features/<feature>` owns route UI and feature queries. React Query is used only for remote
  server state; route and presentation state stays local.
- `src/legacy` is the only new module allowed to import the generated `App`. Rescued modules may not
  import `App`, `data/mockPlatform`, or `data/platformServerState`.
- New foundation modules are limited by ESLint size and restricted-import rules. Existing generated
  files retain their frozen compatibility allowance until their routes are rescued.
- `/api` remains same-origin in the browser and is proxied by the frontend container.

## Acceptance criteria and success evidence

Milestone 4 is complete only when:

1. OIDC Authorization Code with S256 PKCE handles start, callback, state mismatch, token exchange,
   refresh, logout, and safe internal return paths without placing tokens in URLs or local storage;
2. one typed API client validates `/api/v1/me` and `/api/v1/me/dashboard`, maps unauthenticated,
   forbidden, missing, server, contract, and offline failures, and never accepts browser identity
   headers;
3. `/student` has accessible loading, empty, error, forbidden, and offline states plus a real
   persisted success response;
4. route changes have explicit ownership, correct destinations, intentional scroll/focus behavior,
   responsive navigation, keyboard operation, and no serious axe findings;
5. the production entry bundle does not load the generated application, mock fixtures, or in-memory
   platform state until a `/legacy/*` route is requested;
6. frontend typecheck, ESLint, unit tests, production build, focused Playwright/axe journeys, the
   retained legacy regression suite, security/contract checks, and the complete Compose smoke pass;
7. a real local Keycloak browser login reaches `/student`, the page reads a real v1 response through
   the web proxy, reload preserves the authenticated journey, and no new feature imports legacy
   state; and
8. an explicitly authorized read-only Codex review has no unresolved blocking quality finding. If
   tenant policy prevents an external process from receiving private repository content, the review
   must remain isolated to the workspace and the substitution must be recorded rather than weakening
   the policy.

## Completion evidence

- The default entry now mounts the route-owned runtime. `src/app`, `src/auth`, `src/api`, and
  `src/features` own their narrow responsibilities; generated behavior is reachable only through the
  lazy `src/legacy` adapter. ESLint rejects new feature imports of the generated application or
  in-memory platform state and caps new foundation modules at 300 lines.
- The OIDC client implements Authorization Code with S256 PKCE, state and safe-return validation,
  immediate callback-parameter removal, session-storage-only renewable credentials, bounded refresh,
  and provider logout without putting an ID token in browser storage or a logout URL. Known terminal
  OAuth errors end the session; request timeout, rate limiting, network, and server failures preserve
  it for recovery.
- The strict v1 client validates the principal and dashboard envelopes at runtime and maps transport,
  authorization, missing-data, server, and contract failures. The student route renders the persisted
  degree plan and progress, retains cached data only for transient refresh failures, and removes it
  immediately when authorization is revoked.
- The production build keeps the generated application and its fixtures out of the initial route.
  The entry is 22.05 kB and the rescued dashboard route is 9.56 kB before gzip. The lazy compatibility
  chunks still produce the visible 667.33 kB fixture and 835.44 kB application warnings; this is
  contained legacy debt, not part of the rescued runtime.
- Repository gates pass: frontend TypeScript, strict mypy over 91 backend files, ESLint, Ruff,
  387 frontend tests, 258 backend tests, and the production build. Contract validation covers all
  13 v1 paths and the canonical event schema; the security scan covers 666 source files.
- Browser gates pass: 4 focused foundation journeys, 54 retained legacy E2E journeys, and 75 retained
  accessibility journeys. They cover route focus/scroll behavior, responsive navigation, callback
  scrubbing, the explicit legacy boundary, keyboard operation, and serious/critical axe findings.
- `docker compose up --build -d --wait` reaches a healthy complete stack. The 18-part smoke suite
  passes, and the Compose browser journey completes a real Keycloak PKCE login, reads the persisted
  v1 dashboard through the same-origin proxy, forces a real token refresh, survives reload, confirms
  empty local storage, logs out through Keycloak, and removes the renewable session.
- The requested external Codex process was attempted with the user's scoped authorization, but the
  tenant rejected private-repository disclosure. The policy was preserved. A separate read-only Codex
  reviewer isolated to this workspace inspected the implementation, identified five initial and two
  follow-up P2 findings, and confirmed after regression fixes that no P0-P2 finding remains.

## Deferred follow-up

- SIS/LMS-backed enrollment, standing, course resources, and degraded-provider states: Milestone 5.
- Rescued degree-plan and course-workspace routes: Milestone 5; until then their generated versions
  remain under `/legacy`.
- Assessment submission and evaluation mutations: Milestone 6.
- Additional role workspaces: later vertical-slice milestones after their journeys are accepted.
