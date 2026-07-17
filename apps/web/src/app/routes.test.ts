import { describe, expect, it } from "vitest";
import { legacyPath, matchRoute, ownedRoutes } from "./routes";

describe("route ownership", () => {
  it("assigns every rescued route to one named owner and story", () => {
    expect(ownedRoutes.every((route) => route.owner && route.story)).toBe(true);
    expect(new Set(ownedRoutes.map((route) => route.path)).size).toBe(ownedRoutes.length);
  });

  it.each([
    ["/", "root"],
    ["/login", "login"],
    ["/auth/callback", "auth-callback"],
    ["/student", "student-dashboard"],
    ["/legacy/student/courses/12", "legacy"],
    ["/student/courses/12", "legacy-redirect"],
    ["/unknown", "not-found"]
  ] as const)("matches %s as %s", (pathname, routeId) => {
    expect(matchRoute(pathname).id).toBe(routeId);
  });

  it("places incomplete destinations below the legacy boundary", () => {
    expect(legacyPath("/student/courses/12")).toBe("/legacy/student/courses/12");
    expect(legacyPath("/legacy/admin")).toBe("/legacy/admin");
  });
});
