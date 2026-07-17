import { ArrowRight, BookOpen, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useApiClient } from "@/api/ApiProvider";
import type { CourseSummary, Principal, StudentDashboard } from "@/api/contracts";
import { isApiError } from "@/api/errors";
import { shouldRetryApiRequest } from "@/api/queryPolicy";
import { legacyPath } from "@/app/routes";
import { Button, Badge, ProgressBar, Skeleton, StatusState } from "@/components/ui";
import { AppShell } from "@/app/AppShell";
import { Link, Redirect } from "@/app/navigation";
import { useAuth } from "@/auth/AuthProvider";
import { RouteHeading } from "@/app/FoundationState";

const actionLinkClasses =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none";

export default function StudentDashboardRoute({ principal }: { principal: Principal }) {
  const api = useApiClient();
  const auth = useAuth();
  const dashboard = useQuery({
    queryFn: () => api.readStudentDashboard(),
    queryKey: ["v1", "student-dashboard"],
    retry: shouldRetryApiRequest
  });
  const sessionRejected = isApiError(dashboard.error) && dashboard.error.kind === "unauthenticated";
  const permissionRejected = isApiError(dashboard.error) && dashboard.error.kind === "forbidden";
  const canRetainStaleData = isApiError(dashboard.error) && ["offline", "server"].includes(dashboard.error.kind);

  useEffect(() => {
    if (sessionRejected) {
      auth.invalidateSession();
    }
  }, [auth, sessionRejected]);

  if (sessionRejected) {
    return <Redirect to="/login?reason=session-ended" />;
  }
  if (permissionRejected) {
    return <Redirect to="/forbidden" />;
  }

  return (
    <AppShell principal={principal}>
      {dashboard.isPending ? <DashboardLoading /> : null}
      {dashboard.error && (!dashboard.data || !canRetainStaleData) ? (
        <DashboardError error={dashboard.error} retry={() => void dashboard.refetch()} />
      ) : null}
      {dashboard.data && (!dashboard.error || canRetainStaleData) ? (
        <DashboardContent
          dashboard={dashboard.data}
          refresh={() => void dashboard.refetch()}
          refreshError={dashboard.error}
        />
      ) : null}
    </AppShell>
  );
}

function DashboardLoading() {
  return (
    <section aria-busy="true" aria-label="Loading academic overview">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">Academic overview</p>
      <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight">Academic overview</RouteHeading>
      <Skeleton className="mt-3 h-5 max-w-xl" />
      <div className="mt-10 border-y border-slate-200 py-8"><Skeleton className="h-20 w-full" /></div>
      <div className="mt-8 space-y-3"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
    </section>
  );
}

function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  const kind = isApiError(error) ? error.kind : "server";
  const content = {
    forbidden: ["This workspace is not available", "Your verified account cannot read the student dashboard."],
    "not-found": ["Academic context is not ready", "No active student learning context was found for this account."],
    offline: ["You appear to be offline", "Reconnect to load your persisted academic context."],
    contract: ["The learning response changed", "Night Owl stopped before showing data that did not match the v1 contract."],
    server: ["The learning service is unavailable", "Your data remains stored. Try the request again in a moment."],
    unauthenticated: ["Your session ended", "Sign in again to reopen your workspace."]
  }[kind];
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">Academic overview</p>
      <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight">{content[0]}</RouteHeading>
      <StatusState
        action={<Button onClick={retry} variant="secondary"><RefreshCw aria-hidden="true" size={16} /> Try again</Button>}
        className="mt-8 max-w-2xl"
        state="error"
        title={content[0]}
      >
        {content[1]}
      </StatusState>
    </div>
  );
}

function DashboardContent({
  dashboard,
  refresh,
  refreshError
}: {
  dashboard: StudentDashboard;
  refresh: () => void;
  refreshError: unknown | null;
}) {
  const { degree_plan: plan, next_action: nextAction, progress, student } = dashboard;
  return (
    <div>
      <header className="flex flex-col gap-6 border-b border-slate-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">Academic overview</p>
          <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back, {firstName(student.display_name)}</RouteHeading>
          <p className="mt-3 text-sm leading-6 text-slate-600">{student.program_title || "Your active degree program"}</p>
        </div>
        <Button onClick={refresh} variant="secondary"><RefreshCw aria-hidden="true" size={16} /> Refresh</Button>
      </header>

      {refreshError ? (
        <StatusState className="mt-6" role="status" state="error" title="Showing the last loaded academic context">
          The latest refresh failed. Your persisted data was not replaced; use Refresh to try again.
        </StatusState>
      ) : null}

      <section aria-labelledby="progress-heading" className="grid gap-8 border-b border-slate-200 py-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <h2 className="text-lg font-semibold" id="progress-heading">Degree progress</h2>
          <p className="mt-2 text-sm text-slate-600">{progress.completed_courses} of {progress.total_courses} courses completed</p>
          <div className="mt-5"><ProgressBar label="Program completion" value={progress.completion_percent} /></div>
        </div>
        <div className="border-l-2 border-amber-400 pl-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Next action</p>
          {nextAction ? (
            <>
              <p className="mt-2 font-semibold">{nextAction.label}</p>
              <Link className={`${actionLinkClasses} mt-4`} href={legacyPath(nextAction.href)}>
                Continue in legacy preview <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </>
          ) : <p className="mt-2 text-sm text-slate-600">No next action is assigned.</p>}
        </div>
      </section>

      <section aria-labelledby="plan-heading" className="pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold" id="plan-heading">Active degree plan</h2>
            <p className="mt-1 text-sm text-slate-600">Persisted courses currently attached to your plan.</p>
          </div>
          <Badge tone={plan.active ? "success" : "warning"}>{plan.active ? "Active" : "Inactive"}</Badge>
        </div>
        {plan.items.length ? <CourseList courses={plan.items} /> : (
          <StatusState className="mt-6" state="empty" title="No courses are assigned">
            Your degree plan is active, but it does not contain course requirements yet.
          </StatusState>
        )}
      </section>
    </div>
  );
}

function CourseList({ courses }: { courses: CourseSummary[] }) {
  return (
    <ol className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
      {courses.map((course) => (
        <li className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between" key={course.id}>
          <div className="flex min-w-0 items-start gap-3">
            <BookOpen aria-hidden="true" className="mt-0.5 shrink-0 text-amber-700" size={18} />
            <div className="min-w-0">
              <p className="font-semibold">{course.code} · {course.title}</p>
              <p className="mt-1 text-sm text-slate-600">{course.term_label || "Term not assigned"}</p>
            </div>
          </div>
          <Badge tone={courseTone(course.status)}>{humanize(course.status)}</Badge>
        </li>
      ))}
    </ol>
  );
}

function firstName(displayName: string) {
  return displayName.trim().split(/\s+/)[0] || "student";
}

function humanize(value: string) {
  return value.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase());
}

function courseTone(status: string): "success" | "warning" | "info" | "neutral" {
  if (["completed", "waived"].includes(status)) return "success";
  if (["blocked", "withdrawn"].includes(status)) return "warning";
  if (["active", "in_progress", "enrolled"].includes(status)) return "info";
  return "neutral";
}
