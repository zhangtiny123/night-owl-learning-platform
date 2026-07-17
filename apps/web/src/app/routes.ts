export type RouteId =
  | "root"
  | "login"
  | "auth-callback"
  | "student-dashboard"
  | "forbidden"
  | "offline"
  | "legacy"
  | "legacy-redirect"
  | "not-found";

export type MatchedRoute = {
  id: RouteId;
  owner: string;
  story: string;
};

export const ownedRoutes = [
  { id: "root", owner: "app-router", path: "/", story: "R1-STU-01" },
  { id: "login", owner: "identity", path: "/login", story: "R1-STU-01" },
  { id: "auth-callback", owner: "identity", path: "/auth/callback", story: "R1-STU-01" },
  { id: "student-dashboard", owner: "student-dashboard", path: "/student", story: "R1-STU-01" },
  { id: "forbidden", owner: "app-router", path: "/forbidden", story: "R1-STU-01" },
  { id: "offline", owner: "app-router", path: "/offline", story: "R1-STU-01" },
  { id: "legacy", owner: "legacy-adapter", path: "/legacy/*", story: "compatibility" }
] as const;

const legacyRouteRoots = new Set([
  "admin",
  "author",
  "demo",
  "evaluator",
  "instructor",
  "mentor",
  "student",
  "support"
]);

export function matchRoute(pathname: string): MatchedRoute {
  const exact = ownedRoutes.find((route) => route.path === pathname);
  if (exact) {
    return exact;
  }
  if (pathname === "/legacy" || pathname.startsWith("/legacy/")) {
    return { id: "legacy", owner: "legacy-adapter", story: "compatibility" };
  }
  const root = pathname.split("/").filter(Boolean)[0];
  if (root && legacyRouteRoots.has(root)) {
    return { id: "legacy-redirect", owner: "legacy-adapter", story: "compatibility" };
  }
  return { id: "not-found", owner: "app-router", story: "R1-STU-01" };
}

export function legacyPath(path: string) {
  return path.startsWith("/legacy") ? path : `/legacy${path.startsWith("/") ? path : `/${path}`}`;
}
