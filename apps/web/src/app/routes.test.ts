import { describe, expect, it } from "vitest"
import { matchRoute, ownedRoutes } from "./routes"

describe("route ownership", () => {
  it("assigns every rescued route to one named owner and story", () => {
    expect(ownedRoutes.every((route) => route.owner && route.story)).toBe(true)
    expect(new Set(ownedRoutes.map((route) => route.path)).size).toBe(ownedRoutes.length)
  })

  it.each([
    ["/", "root"],
    ["/login", "login"],
    ["/auth/callback", "auth-callback"],
    ["/student", "student-dashboard"],
    ["/student/courses", "student-courses"],
    ["/student/courses/12", "student-course-workspace"],
    ["/student/progress", "student-progress"],
    ["/student/assessments", "student-assessments"],
    ["/student/assessments/42", "student-assessment-attempt"],
    ["/student/assessments/42/result", "student-assessment-result"],
    ["/evaluator", "evaluator-queue"],
    ["/evaluator/submissions/8", "evaluator-submission"],
    ["/mentor", "mentor-roster"],
    ["/mentor/students/1", "mentor-student"],
    ["/student/support", "student-support"],
    ["/admin/operations", "admin-operations"],
    ["/admin/audit", "admin-audit"],
    ["/student/learning", "student-learning-redirect"],
    ["/student/degree-plan", "student-degree-plan-redirect"],
    ["/legacy/student/courses/12", "not-found"],
    ["/student/courses/not-an-id", "not-found"],
    ["/unknown", "not-found"]
  ] as const)("matches %s as %s", (pathname, routeId) => {
    expect(matchRoute(pathname).id).toBe(routeId)
  })

  it("parses only a positive safe server-owned course id", () => {
    expect(matchRoute("/student/courses/12").courseId).toBe(12)
    expect(matchRoute("/student/courses/0").id).toBe("not-found")
    expect(matchRoute(`/student/courses/${Number.MAX_SAFE_INTEGER}0`).id).toBe("not-found")
  })

  it("keeps invalid mentor detail addresses inside the mentor story boundary", () => {
    expect(matchRoute("/mentor/students/not-an-id")).toMatchObject({
      id: "not-found",
      story: "R1-MEN-01"
    })
  })

  it("does not route unowned role roots into a compatibility runtime", () => {
    expect(matchRoute("/admin").id).toBe("not-found")
    expect(matchRoute("/author").id).toBe("not-found")
    expect(matchRoute("/support").id).toBe("not-found")
  })
})
