import { ArrowLeft, ExternalLink, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { CourseWorkspace, Principal, StudentMastery } from "@/api/contracts";
import { useApiClient } from "@/api/ApiProvider";
import { shouldRetryApiRequest } from "@/api/queryPolicy";
import { AppShell } from "@/app/AppShell";
import { RouteHeading } from "@/app/FoundationState";
import { Link, Redirect } from "@/app/navigation";
import { Badge, Button } from "@/components/ui";
import { protectedQueryKey } from "@/queryClient";
import { ProviderNotice, StaleDataNotice } from "@/features/student-shared/ProviderNotice";
import { Eyebrow, StudentRouteError, StudentRouteLoading } from "@/features/student-shared/StudentRouteState";
import { humanize, isBlocked, statusTone } from "@/features/student-shared/presentation";
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard";
import { CourseCompetencyPanel } from "./CourseCompetencyPanel";
import { CourseOutline } from "./CourseOutline";

const primaryResourceClasses =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none";

export default function CourseWorkspaceRoute({ courseId, principal }: { courseId: number; principal: Principal }) {
  const api = useApiClient();
  const workspace = useQuery({
    queryFn: () => api.readCourseWorkspace(courseId),
    queryKey: protectedQueryKey(principal.actor_id, "course-workspace", courseId),
    retry: shouldRetryApiRequest
  });
  const mastery = useQuery({
    queryFn: () => api.readStudentMastery(),
    queryKey: protectedQueryKey(principal.actor_id, "mastery"),
    retry: shouldRetryApiRequest
  });
  const workspaceGuard = useProtectedQueryGuard(principal.actor_id, workspace.error);
  const masteryGuard = useProtectedQueryGuard(principal.actor_id, mastery.error);
  const redirectTo = workspaceGuard.redirectTo ?? masteryGuard.redirectTo;

  if (redirectTo) return <Redirect to={redirectTo} />;

  return (
    <AppShell principal={principal}>
      {workspace.isPending ? <StudentRouteLoading eyebrow="Course workspace" title="Opening course" /> : null}
      {workspace.error && (!workspace.data || !workspaceGuard.canRetainStaleData) ? (
        <StudentRouteError
          error={workspace.error}
          eyebrow="Course workspace"
          notFoundMessage="This course is not available in your current owned learning context."
          notFoundTitle="Course workspace not found"
          retry={() => void workspace.refetch()}
        />
      ) : null}
      {workspace.data && (!workspace.error || workspaceGuard.canRetainStaleData) ? (
        <WorkspaceContent
          masteryError={mastery.error}
          masteryPending={mastery.isPending}
          masteryRefreshFailed={Boolean(mastery.error && mastery.data && masteryGuard.canRetainStaleData)}
          mastery={!mastery.error || masteryGuard.canRetainStaleData ? mastery.data : undefined}
          refresh={() => void Promise.all([workspace.refetch(), mastery.refetch()])}
          refreshFailed={Boolean(workspace.error)}
          workspace={workspace.data}
        />
      ) : null}
    </AppShell>
  );
}

function WorkspaceContent({
  mastery,
  masteryError,
  masteryPending,
  masteryRefreshFailed,
  refresh,
  refreshFailed,
  workspace
}: {
  mastery: StudentMastery | undefined;
  masteryError: unknown;
  masteryPending: boolean;
  masteryRefreshFailed: boolean;
  refresh: () => void;
  refreshFailed: boolean;
  workspace: CourseWorkspace;
}) {
  const blocked = isBlocked(workspace.course.status);
  const nextResource = blocked ? undefined : workspace.learning_units.flatMap((unit) => unit.resources)[0];
  return (
    <div>
      <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-950" href="/student/courses">
        <ArrowLeft aria-hidden="true" size={16} /> Back to courses
      </Link>
      <header className="mt-4 border-b border-slate-200 pb-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>{workspace.course.code} · {workspace.course.term_label || "Current plan"}</Eyebrow>
            <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{workspace.course.title}</RouteHeading>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{workspace.course.description}</p>
            <div className="mt-4"><Badge tone={statusTone(workspace.course.status)}>{humanize(workspace.course.status)}</Badge></div>
          </div>
          {nextResource && workspace.provider.status === "available" ? (
            <a className={primaryResourceClasses} href={nextResource.href} rel="noopener noreferrer" target="_blank">
              Open next resource <ExternalLink aria-hidden="true" size={16} />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <Button onClick={refresh} variant="secondary"><RefreshCw aria-hidden="true" size={16} /> Refresh course</Button>
          )}
        </div>
      </header>

      {refreshFailed ? <StaleDataNotice retry={refresh} /> : null}
      {workspace.provider.status === "degraded" ? (
        <ProviderNotice message={workspace.provider.message} retry={refresh} service="LMS" />
      ) : null}
      {blocked ? (
        <div className="mt-6 border-l-2 border-amber-500 bg-amber-50 px-4 py-4 text-sm text-amber-950" role="status">
          <p className="font-semibold">Course access is blocked</p>
          <p className="mt-1">{workspace.course.status.toLowerCase() === "blocked" ? "Review your current course requirements before opening school-LMS resources." : "Resources cannot be launched from this course state."}</p>
        </div>
      ) : null}

      <div className="grid gap-10 pt-9 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <CourseOutline blocked={blocked} workspace={workspace} />
        <CourseCompetencyPanel
          course={workspace.course}
          error={masteryError}
          isPending={masteryPending}
          mastery={mastery}
          refreshFailed={masteryRefreshFailed}
        />
      </div>
    </div>
  );
}
