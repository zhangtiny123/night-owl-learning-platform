import { ArrowRight, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Principal, StudentMastery } from "@/api/contracts";
import { useApiClient } from "@/api/ApiProvider";
import { shouldRetryApiRequest } from "@/api/queryPolicy";
import { AppShell } from "@/app/AppShell";
import { RouteHeading } from "@/app/FoundationState";
import { Link, Redirect } from "@/app/navigation";
import { Badge, Button, ProgressBar, StatusState } from "@/components/ui";
import { protectedQueryKey } from "@/queryClient";
import { StaleDataNotice } from "@/features/student-shared/ProviderNotice";
import { Eyebrow, StudentRouteError, StudentRouteLoading } from "@/features/student-shared/StudentRouteState";
import { humanize, statusTone } from "@/features/student-shared/presentation";
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard";

const coursesLinkClasses =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none";
const completedStates = new Set(["demonstrated", "waived"]);
const activeStates = new Set([
  "learning",
  "ready",
  "scheduled",
  "attempted",
  "under_review",
  "revision_needed",
  "escalated",
  "appealed"
]);

export default function CompetencyProgressRoute({ principal }: { principal: Principal }) {
  const api = useApiClient();
  const mastery = useQuery({
    queryFn: () => api.readStudentMastery(),
    queryKey: protectedQueryKey(principal.actor_id, "mastery"),
    retry: shouldRetryApiRequest
  });
  const guard = useProtectedQueryGuard(principal.actor_id, mastery.error);

  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />;

  return (
    <AppShell principal={principal}>
      {mastery.isPending ? <StudentRouteLoading eyebrow="Degree progress" title="Competency progress" /> : null}
      {mastery.error && (!mastery.data || !guard.canRetainStaleData) ? (
        <StudentRouteError
          error={mastery.error}
          eyebrow="Degree progress"
          notFoundMessage="No active competency context was found for this account."
          notFoundTitle="Competency progress is not ready"
          retry={() => void mastery.refetch()}
        />
      ) : null}
      {mastery.data && (!mastery.error || guard.canRetainStaleData) ? (
        <ProgressContent
          mastery={mastery.data}
          refresh={() => void mastery.refetch()}
          refreshFailed={Boolean(mastery.error)}
        />
      ) : null}
    </AppShell>
  );
}

function ProgressContent({ mastery, refresh, refreshFailed }: {
  mastery: StudentMastery;
  refresh: () => void;
  refreshFailed: boolean;
}) {
  const completed = mastery.items.filter((item) => completedStates.has(item.state.toLowerCase())).length;
  const active = mastery.items.filter((item) => activeStates.has(item.state.toLowerCase())).length;
  const completion = mastery.count ? Math.round(completed / mastery.count * 100) : 0;
  return (
    <div>
      <header className="flex flex-col gap-6 border-b border-slate-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Eyebrow>Degree progress</Eyebrow>
          <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Competency progress</RouteHeading>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
            Persisted mastery state for competencies on your active degree plan.
          </p>
        </div>
        <Link className={coursesLinkClasses} href="/student/courses">Review courses <ArrowRight aria-hidden="true" size={16} /></Link>
      </header>

      {refreshFailed ? <StaleDataNotice retry={refresh} /> : null}

      <section aria-labelledby="mastery-summary-heading" className="grid gap-7 border-b border-slate-200 py-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <h2 className="text-lg font-semibold" id="mastery-summary-heading">Mastery summary</h2>
          <div className="mt-5"><ProgressBar label="Competencies completed" value={completion} /></div>
        </div>
        <dl className="grid grid-cols-2 gap-5 border-l-2 border-amber-400 pl-5">
          <SummaryFact label="Completed" value={completed} />
          <SummaryFact label="Active" value={active} />
        </dl>
      </section>

      <section aria-labelledby="competency-list-heading" className="pt-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold" id="competency-list-heading">Active-plan competencies</h2>
            <p className="mt-1 text-sm text-slate-600">Proof details stay summarized; sensitive evidence references are not displayed.</p>
          </div>
          <Button onClick={refresh} variant="secondary"><RefreshCw aria-hidden="true" size={16} /> Refresh</Button>
        </div>
        {mastery.items.length ? <CompetencyRows mastery={mastery} /> : (
          <StatusState className="mt-6" state="empty" title="No competencies are available yet">
            Competencies will appear after they are mapped to a course on your active plan.
          </StatusState>
        )}
      </section>
    </div>
  );
}

function SummaryFact({ label, value }: { label: string; value: number }) {
  return <div><dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</dt><dd className="mt-2 text-2xl font-semibold">{value}</dd></div>;
}

function CompetencyRows({ mastery }: { mastery: StudentMastery }) {
  return (
    <ol className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
      {mastery.items.map((competency) => (
        <li className="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start" key={competency.key}>
          <div>
            <h3 className="font-semibold">{competency.title}</h3>
            {competency.proof ? (
              <p className="mt-2 text-sm text-emerald-800">Evidence recorded {formatDate(competency.proof.demonstrated_at)}</p>
            ) : (
              <p className="mt-2 text-sm text-slate-600">Continue course learning and assessment work to move this competency forward.</p>
            )}
          </div>
          <Badge tone={statusTone(competency.state)}>{humanize(competency.state)}</Badge>
        </li>
      ))}
    </ol>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}
