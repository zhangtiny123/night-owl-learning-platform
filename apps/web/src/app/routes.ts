export type RouteId =
  | "root"
  | "login"
  | "auth-callback"
  | "student-dashboard"
  | "student-courses"
  | "student-course-workspace"
  | "student-progress"
  | "student-assessments"
  | "student-assessment-attempt"
  | "student-assessment-result"
  | "evaluator-queue"
  | "evaluator-submission"
  | "mentor-roster"
  | "mentor-student"
  | "student-support"
  | "admin-operations"
  | "admin-audit"
  | "student-learning-redirect"
  | "student-degree-plan-redirect"
  | "forbidden"
  | "offline"
  | "legacy"
  | "legacy-redirect"
  | "not-found"

export type MatchedRoute = {
  id: RouteId
  owner: string
  story: string
  courseId?: number
  attemptId?: number
  submissionId?: number
  studentId?: number
}

export const ownedRoutes = [
  { id: "root", owner: "app-router", path: "/", story: "R1-STU-01" },
  { id: "login", owner: "identity", path: "/login", story: "R1-STU-01" },
  { id: "auth-callback", owner: "identity", path: "/auth/callback", story: "R1-STU-01" },
  { id: "student-dashboard", owner: "student-dashboard", path: "/student", story: "R1-STU-01" },
  {
    id: "student-courses",
    owner: "student-learning",
    path: "/student/courses",
    story: "R1-STU-02"
  },
  {
    id: "student-course-workspace",
    owner: "student-learning",
    path: "/student/courses/:courseId",
    story: "R1-STU-02"
  },
  {
    id: "student-progress",
    owner: "student-progress",
    path: "/student/progress",
    story: "R1-STU-01"
  },
  {
    id: "student-assessments",
    owner: "student-assessment",
    path: "/student/assessments",
    story: "R1-STU-03"
  },
  {
    id: "student-assessment-attempt",
    owner: "student-assessment",
    path: "/student/assessments/:attemptId",
    story: "R1-STU-03"
  },
  {
    id: "student-assessment-result",
    owner: "student-assessment",
    path: "/student/assessments/:attemptId/result",
    story: "R1-STU-04"
  },
  { id: "evaluator-queue", owner: "evaluation", path: "/evaluator", story: "R1-EVA-01" },
  {
    id: "evaluator-submission",
    owner: "evaluation",
    path: "/evaluator/submissions/:submissionId",
    story: "R1-EVA-01"
  },
  { id: "mentor-roster", owner: "mentor-support", path: "/mentor", story: "R1-MEN-01" },
  {
    id: "mentor-student",
    owner: "mentor-support",
    path: "/mentor/students/:studentId",
    story: "R1-MEN-01"
  },
  {
    id: "student-support",
    owner: "student-support",
    path: "/student/support",
    story: "R1-STU-05"
  },
  {
    id: "admin-operations",
    owner: "operations",
    path: "/admin/operations",
    story: "R1-OPS-02"
  },
  { id: "admin-audit", owner: "operations", path: "/admin/audit", story: "R1-OPS-03" },
  {
    id: "student-learning-redirect",
    owner: "app-router",
    path: "/student/learning",
    story: "R1-STU-02"
  },
  {
    id: "student-degree-plan-redirect",
    owner: "app-router",
    path: "/student/degree-plan",
    story: "R1-STU-02"
  },
  { id: "forbidden", owner: "app-router", path: "/forbidden", story: "R1-STU-01" },
  { id: "offline", owner: "app-router", path: "/offline", story: "R1-STU-01" },
  { id: "legacy", owner: "legacy-adapter", path: "/legacy/*", story: "compatibility" }
] as const

const legacyRouteRoots = new Set([
  "admin",
  "author",
  "demo",
  "evaluator",
  "instructor",
  "mentor",
  "student",
  "support"
])

export function matchRoute(pathname: string): MatchedRoute {
  const exact = ownedRoutes.find((route) => !route.path.includes(":") && route.path === pathname)
  if (exact) {
    return exact
  }
  const courseMatch = /^\/student\/courses\/([1-9]\d*)$/.exec(pathname)
  if (courseMatch) {
    const courseId = Number(courseMatch[1])
    if (Number.isSafeInteger(courseId)) {
      return {
        courseId,
        id: "student-course-workspace",
        owner: "student-learning",
        story: "R1-STU-02"
      }
    }
  }
  const resultMatch = /^\/student\/assessments\/([1-9]\d*)\/result$/.exec(pathname)
  if (resultMatch) {
    const attemptId = Number(resultMatch[1])
    if (Number.isSafeInteger(attemptId)) {
      return {
        attemptId,
        id: "student-assessment-result",
        owner: "student-assessment",
        story: "R1-STU-04"
      }
    }
  }
  const attemptMatch = /^\/student\/assessments\/([1-9]\d*)$/.exec(pathname)
  if (attemptMatch) {
    const attemptId = Number(attemptMatch[1])
    if (Number.isSafeInteger(attemptId)) {
      return {
        attemptId,
        id: "student-assessment-attempt",
        owner: "student-assessment",
        story: "R1-STU-03"
      }
    }
  }
  const evaluatorMatch = /^\/evaluator\/submissions\/([1-9]\d*)$/.exec(pathname)
  if (evaluatorMatch) {
    const submissionId = Number(evaluatorMatch[1])
    if (Number.isSafeInteger(submissionId)) {
      return { id: "evaluator-submission", owner: "evaluation", story: "R1-EVA-01", submissionId }
    }
  }
  const mentorStudentMatch = /^\/mentor\/students\/([1-9]\d*)$/.exec(pathname)
  if (mentorStudentMatch) {
    const studentId = Number(mentorStudentMatch[1])
    if (Number.isSafeInteger(studentId)) {
      return { id: "mentor-student", owner: "mentor-support", story: "R1-MEN-01", studentId }
    }
  }
  if (pathname.startsWith("/student/courses/")) {
    return { id: "not-found", owner: "app-router", story: "R1-STU-02" }
  }
  if (pathname.startsWith("/mentor/")) {
    return { id: "not-found", owner: "app-router", story: "R1-MEN-01" }
  }
  if (
    pathname.startsWith("/student/assessments/") ||
    pathname.startsWith("/evaluator/")
  ) {
    return { id: "not-found", owner: "app-router", story: "R1-STU-03" }
  }
  if (pathname === "/legacy" || pathname.startsWith("/legacy/")) {
    return { id: "legacy", owner: "legacy-adapter", story: "compatibility" }
  }
  const root = pathname.split("/").filter(Boolean)[0]
  if (root && legacyRouteRoots.has(root)) {
    return { id: "legacy-redirect", owner: "legacy-adapter", story: "compatibility" }
  }
  return { id: "not-found", owner: "app-router", story: "R1-STU-01" }
}

export function legacyPath(path: string) {
  return path.startsWith("/legacy") ? path : `/legacy${path.startsWith("/") ? path : `/${path}`}`
}
