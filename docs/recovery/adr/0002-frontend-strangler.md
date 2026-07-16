# ADR-0002: Frontend Strangler and Route Ownership

Status: accepted
Date: 2026-07-16

## Context

The generated frontend concentrates routing, authentication preview, server-like state, feature
workflows, and thousands of evidence fragments in `App.tsx`, `mockPlatform.ts`, and
`platformServerState.ts`. A file-wide refactor would create an unreviewable change and preserve the
wrong runtime state model.

## Decision

Replace the frontend through a route-by-route strangler inside the existing Vite application.

- Each rescued route has one story, one owner, one primary action, and bounded content.
- The new shell owns routing, OIDC session, layout, error boundaries, and typed API configuration.
- Feature modules own route UI and client-side interaction state.
- React Query owns server state; no recovered feature reads the legacy in-memory platform state.
- Old routes remain behind an explicit legacy boundary until replacement evidence passes.
- Shared primitives and tokens can be reused, but evidence panels and trace constants cannot.
- Route-level lazy loading is required so a rescued route does not load the legacy application
  bundle.

## Consequences

- Behavior can move in reviewable vertical slices without a big-bang rewrite.
- Temporary duplication is acceptable only at the boundary; new modules cannot depend back on
  legacy state.
- The current role preview disappears when OIDC is introduced.
- Bundle and dependency-boundary checks become release gates.
