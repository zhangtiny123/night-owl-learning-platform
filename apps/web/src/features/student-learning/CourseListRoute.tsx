import { ArrowRight, BookOpen, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Principal, StudentLearningContext } from "@/api/contracts";
import { useApiClient } from "@/api/ApiProvider";
import { shouldRetryApiRequest } from "@/api/queryPolicy";
import { AppShell } from "@/app/AppShell";
import { RouteHeading } from "@/app/FoundationState";
import { Link, Redirect } from "@/app/navigation";
import { Badge, Button, StatusState } from "@/components/ui";
import { protectedQueryKey } from "@/queryClient";
import { ProviderNotice, StaleDataNotice } from "@/features/student-shared/ProviderNotice";
import { Eyebrow, StudentRouteError, StudentRouteLoading } from "@/features/student-shared/StudentRouteState";
import { humanize, isBlocked, statusTone } from "@/features/student-shared/presentation";
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard";

const courseActionClasses =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none";

export default function CourseListRoute({ principal }: { principal: Principal }) {
  const api = useApiClient();
  const context = useQuery({
    queryFn: () => api.readStudentLearningContext(),
    queryKey: protectedQueryKey(principal.actor_id, "learning-context"),
    retry: shouldRetryApiRequest
  });
  const guard = useProtectedQueryGuard(principal.actor_id, context.error);

  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />;

  return (
    <AppShell principal={principal}>
      {context.isPending ? <StudentRouteLoading eyebrow="Student learning" title="Courses" /> : null}
      {context.error && (!context.data || !guard.canRetainStaleData) ? (
        <StudentRouteError
          error={context.error}
          eyebrow="Student learning"
          notFoundMessage="No active learning context was found for this account."
          notFoundTitle="Courses are not ready"
          retry={() => void context.refetch()}
        />
      ) : null}
      {context.data && (!context.error || guard.canRetainStaleData) ? (
        <CourseListContent
          context={context.data}
          refresh={() => void context.refetch()}
          refreshFailed={Boolean(context.error)}
        />
      ) : null}
    </AppShell>
  );
}

function CourseListContent({
  context,
  refresh,
  refreshFailed
}: {
  context: StudentLearningContext;
  refresh: () => void;
  refreshFailed: boolean;
}) {
  const { academic_context: academic, courses, provider } = context;
  return (
    <div>
      <header className="flex flex-col gap-5 border-b border-slate-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Eyebrow>Student learning</Eyebrow>
          <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Courses</RouteHeading>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
            {provider.status === "available"
              ? "Courses verified against your active plan and current school enrollment."
              : "Courses from your persisted active plan while school enrollment verification recovers."}
          </p>
        </div>
        <Button onClick={refresh} variant="secondary"><RefreshCw aria-hidden="true" size={16} /> Refresh</Button>
      </header>

      {refreshFailed ? <StaleDataNotice retry={refresh} /> : null}
      {provider.status === "degraded" ? <ProviderNotice message={provider.message} retry={refresh} service="SIS" /> : null}

      <dl className="grid gap-5 border-b border-slate-200 py-7 sm:grid-cols-3">
        <AcademicFact label="Enrollment" value={academic.enrollment_status} />
        <AcademicFact label="Academic standing" value={academic.academic_standing} />
        <AcademicFact label="Effective term" value={academic.effective_term_id} />
      </dl>

      <section aria-labelledby="current-courses-heading" className="pt-8">
        <div>
          <h2 className="text-xl font-semibold" id="current-courses-heading">Current courses</h2>
          <p className="mt-1 text-sm text-slate-600">
            {provider.status === "available"
              ? "Only courses shared by your owned plan and available SIS enrollment appear here."
              : "These persisted-plan courses are awaiting current SIS enrollment verification."}
          </p>
        </div>
        {courses.length ? <CourseRows courses={courses} /> : (
          <StatusState className="mt-6" state="empty" title="No current courses">
            {provider.status === "available"
              ? "The school record is available, but it does not include an active enrollment on your owned plan."
              : "No persisted courses are currently assigned, and school enrollment verification is temporarily unavailable."}
          </StatusState>
        )}
      </section>
    </div>
  );
}

function AcademicFact({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</dt>
      <dd className="mt-2 text-sm font-semibold text-slate-900">{value ? humanize(value) : "Temporarily unverified"}</dd>
    </div>
  );
}

function CourseRows({ courses }: { courses: StudentLearningContext["courses"] }) {
  return (
    <ol className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
      {courses.map((course) => {
        const blocked = isBlocked(course.status);
        return (
          <li className="grid gap-4 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center" key={course.id}>
            <div className="flex min-w-0 gap-3">
              <BookOpen aria-hidden="true" className="mt-1 shrink-0 text-amber-700" size={19} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{course.code} · {course.title}</h3>
                  <Badge tone={statusTone(course.status)}>{humanize(course.status)}</Badge>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{course.description || "Course description is not available."}</p>
                <p className="mt-2 text-xs font-medium text-slate-500">{course.term_label || "Term not assigned"}</p>
                {course.blocker_reason ? <p className="mt-2 text-sm font-medium text-amber-800">{course.blocker_reason}</p> : null}
              </div>
            </div>
            <Link className={courseActionClasses} href={`/student/courses/${course.id}`}>
              {blocked ? "Review blocker" : "Open course"}<ArrowRight aria-hidden="true" size={16} />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
