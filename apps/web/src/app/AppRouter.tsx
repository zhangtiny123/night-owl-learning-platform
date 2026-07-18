import { lazy, Suspense } from "react"
import { useAuth } from "@/auth/AuthProvider"
import { safeReturnPath } from "@/auth/session"
import { FoundationState, primaryLinkClasses, secondaryDarkLinkClasses } from "./FoundationState"
import { Link, Redirect, useNavigation } from "./navigation"
import { legacyPath, matchRoute } from "./routes"
import { SessionGate } from "./SessionGate"

const LoginRoute = lazy(() => import("@/features/identity/LoginRoute"))
const AuthCallbackRoute = lazy(() => import("@/features/identity/AuthCallbackRoute"))
const StudentDashboardRoute = lazy(
  () => import("@/features/student-dashboard/StudentDashboardRoute")
)
const CourseListRoute = lazy(() => import("@/features/student-learning/CourseListRoute"))
const CourseWorkspaceRoute = lazy(() => import("@/features/student-learning/CourseWorkspaceRoute"))
const CompetencyProgressRoute = lazy(
  () => import("@/features/student-progress/CompetencyProgressRoute")
)
const AssessmentListRoute = lazy(() => import("@/features/student-assessment/AssessmentListRoute"))
const AssessmentSubmissionRoute = lazy(
  () => import("@/features/student-assessment/AssessmentSubmissionRoute")
)
const AssessmentResultRoute = lazy(
  () => import("@/features/student-assessment/AssessmentResultRoute")
)
const EvaluationQueueRoute = lazy(() => import("@/features/evaluation/EvaluationQueueRoute"))
const EvaluationReviewRoute = lazy(() => import("@/features/evaluation/EvaluationReviewRoute"))
const MentorRosterRoute = lazy(() => import("@/features/mentor/MentorRosterRoute"))
const MentorStudentRoute = lazy(() => import("@/features/mentor/MentorStudentRoute"))
const StudentSupportRoute = lazy(() => import("@/features/student-support/StudentSupportRoute"))
const AdminOperationsRoute = lazy(() => import("@/features/operations/AdminOperationsRoute"))
const AdminAuditRoute = lazy(() => import("@/features/operations/AdminAuditRoute"))
const LegacyRoute = lazy(() => import("@/legacy/LegacyRoute"))

export function AppRouter() {
  const location = useNavigation()
  const route = matchRoute(location.pathname)
  let content

  switch (route.id) {
    case "root":
      content = <LandingRoute />
      break
    case "login":
      content = <LoginRoute />
      break
    case "auth-callback":
      content = <AuthCallbackRoute />
      break
    case "student-dashboard":
      content = (
        <SessionGate requiredRole="student">
          {(principal) => <StudentDashboardRoute principal={principal} />}
        </SessionGate>
      )
      break
    case "student-courses":
      content = (
        <SessionGate requiredRole="student">
          {(principal) => <CourseListRoute principal={principal} />}
        </SessionGate>
      )
      break
    case "student-course-workspace":
      content = route.courseId ? (
        <SessionGate requiredRole="student">
          {(principal) => (
            <CourseWorkspaceRoute
              courseId={route.courseId as number}
              key={route.courseId}
              principal={principal}
            />
          )}
        </SessionGate>
      ) : (
        <NotFoundRoute />
      )
      break
    case "student-progress":
      content = (
        <SessionGate requiredRole="student">
          {(principal) => <CompetencyProgressRoute principal={principal} />}
        </SessionGate>
      )
      break
    case "student-assessments":
      content = (
        <SessionGate requiredRole="student">
          {(principal) => <AssessmentListRoute principal={principal} />}
        </SessionGate>
      )
      break
    case "student-assessment-attempt":
      content = route.attemptId ? (
        <SessionGate requiredRole="student">
          {(principal) => (
            <AssessmentSubmissionRoute
              attemptId={route.attemptId as number}
              principal={principal}
            />
          )}
        </SessionGate>
      ) : (
        <NotFoundRoute />
      )
      break
    case "student-assessment-result":
      content = route.attemptId ? (
        <SessionGate requiredRole="student">
          {(principal) => (
            <AssessmentResultRoute attemptId={route.attemptId as number} principal={principal} />
          )}
        </SessionGate>
      ) : (
        <NotFoundRoute />
      )
      break
    case "evaluator-queue":
      content = (
        <SessionGate requiredRole="evaluator">
          {(principal) => <EvaluationQueueRoute principal={principal} />}
        </SessionGate>
      )
      break
    case "evaluator-submission":
      content = route.submissionId ? (
        <SessionGate requiredRole="evaluator">
          {(principal) => (
            <EvaluationReviewRoute
              principal={principal}
              submissionId={route.submissionId as number}
            />
          )}
        </SessionGate>
      ) : (
        <NotFoundRoute />
      )
      break
    case "mentor-roster":
      content = (
        <SessionGate requiredRole="mentor">
          {(principal) => <MentorRosterRoute principal={principal} />}
        </SessionGate>
      )
      break
    case "mentor-student":
      content = route.studentId ? (
        <SessionGate requiredRole="mentor">
          {(principal) => (
            <MentorStudentRoute principal={principal} studentId={route.studentId as number} />
          )}
        </SessionGate>
      ) : (
        <NotFoundRoute />
      )
      break
    case "student-support":
      content = (
        <SessionGate requiredRole="student">
          {(principal) => <StudentSupportRoute principal={principal} />}
        </SessionGate>
      )
      break
    case "admin-operations":
      content = (
        <SessionGate requiredRole="admin">
          {(principal) => <AdminOperationsRoute principal={principal} />}
        </SessionGate>
      )
      break
    case "admin-audit":
      content = (
        <SessionGate requiredRole="admin">
          {(principal) => <AdminAuditRoute principal={principal} />}
        </SessionGate>
      )
      break
    case "student-learning-redirect":
    case "student-degree-plan-redirect":
      content = <Redirect to="/student/courses" />
      break
    case "forbidden":
      content = <ForbiddenRoute />
      break
    case "offline":
      content = <OfflineRoute />
      break
    case "legacy":
      content = (
        <SessionGate>
          {(principal) => (
            <AuthorizedLegacyRoute pathname={location.pathname} role={principal.role} />
          )}
        </SessionGate>
      )
      break
    case "legacy-redirect":
      content = (
        <Redirect to={`${legacyPath(location.pathname)}${location.search}${location.hash}`} />
      )
      break
    default:
      content = <NotFoundRoute />
  }

  return (
    <Suspense
      fallback={
        <FoundationState message="Loading the route-owned workspace." title="Opening Night Owl…" />
      }
    >
      {content}
    </Suspense>
  )
}

function AuthorizedLegacyRoute({ pathname, role }: { pathname: string; role: string }) {
  const legacyRoot = pathname.slice("/legacy".length).split("/").filter(Boolean)[0]
  if (!legacyRoot) {
    return <Redirect to={`/legacy/${encodeURIComponent(role)}`} />
  }
  if (legacyRoot !== role) {
    return <Redirect to="/forbidden" />
  }
  return <LegacyRoute />
}

function LandingRoute() {
  return (
    <SessionGate>
      {(principal) =>
        principal.role === "student" ? (
          <Redirect to="/student" />
        ) : principal.role === "evaluator" ? (
          <Redirect to="/evaluator" />
        ) : principal.role === "mentor" ? (
          <Redirect to="/mentor" />
        ) : principal.role === "admin" ? (
          <Redirect to="/admin/operations" />
        ) : (
          <Redirect to={`/legacy/${encodeURIComponent(principal.role)}`} />
        )
      }
    </SessionGate>
  )
}

function ForbiddenRoute() {
  const { signOut } = useAuth()
  return (
    <FoundationState
      action={
        <button className={primaryLinkClasses} onClick={() => void signOut()} type="button">
          Sign in with another account
        </button>
      }
      eyebrow="Access boundary"
      message="Your verified account does not own this route. Night Owl will not guess or elevate your role in the browser."
      title="This workspace is not available"
    />
  )
}

function OfflineRoute() {
  const { search } = useNavigation()
  const requested = new URLSearchParams(search).get("returnTo")
  const returnTo = safeReturnPath(requested ?? "/")
  return (
    <FoundationState
      action={
        <Link className={primaryLinkClasses} href={returnTo}>
          Try the connection again
        </Link>
      }
      eyebrow="Connection state"
      message="Night Owl could not reach the identity or learning service. Your persisted academic data has not been replaced or reset."
      title="You appear to be offline"
    />
  )
}

function NotFoundRoute() {
  return (
    <FoundationState
      action={
        <Link className={secondaryDarkLinkClasses} href="/">
          Return to Night Owl
        </Link>
      }
      eyebrow="Route not found"
      message="This address is not owned by a rescued or retained Night Owl workflow."
      title="We could not find that page"
    />
  )
}
