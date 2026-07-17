import { RefreshCw } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import type { Principal } from "@/api/contracts"
import { useApiClient } from "@/api/ApiProvider"
import { shouldRetryApiRequest } from "@/api/queryPolicy"
import { AppShell } from "@/app/AppShell"
import { RouteHeading } from "@/app/FoundationState"
import { Link, Redirect } from "@/app/navigation"
import { Badge, Button, StatusState } from "@/components/ui"
import { protectedQueryKey } from "@/queryClient"
import {
  Eyebrow,
  StudentRouteError,
  StudentRouteLoading
} from "@/features/student-shared/StudentRouteState"
import { humanize, statusTone } from "@/features/student-shared/presentation"
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard"
import { formatAssessmentDate } from "./presentation"

export default function AssessmentResultRoute({
  attemptId,
  principal
}: {
  attemptId: number
  principal: Principal
}) {
  const api = useApiClient()
  const attempt = useQuery({
    queryFn: () => api.readAssessmentAttempt(attemptId),
    queryKey: protectedQueryKey(principal.actor_id, "assessment-attempt", attemptId),
    refetchInterval: (query) => (query.state.data?.result_status ? false : 2_000),
    retry: shouldRetryApiRequest
  })
  const guard = useProtectedQueryGuard(principal.actor_id, attempt.error)
  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />
  return (
    <AppShell principal={principal}>
      {attempt.isPending ? (
        <StudentRouteLoading eyebrow="Assessment result" title="Loading result" />
      ) : null}
      {attempt.error ? (
        <StudentRouteError
          error={attempt.error}
          eyebrow="Assessment result"
          notFoundMessage="This result is not available in your owned plan."
          notFoundTitle="Assessment result not found"
          retry={() => void attempt.refetch()}
        />
      ) : null}
      {attempt.data ? (
        <div>
          <header className="border-b border-slate-200 pb-8">
            <Eyebrow>{attempt.data.course_code} · Assessment result</Eyebrow>
            <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              {attempt.data.assessment_title}
            </RouteHeading>
          </header>
          {attempt.data.result_status ? (
            <section className="py-8">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-semibold">Recorded decision</h2>
                <Badge tone={statusTone(attempt.data.result_status)}>
                  {humanize(attempt.data.result_status)}
                </Badge>
              </div>
              <dl className="mt-6 grid gap-5 border-y border-slate-200 py-6 sm:grid-cols-2 lg:grid-cols-4">
                <ResultFact
                  label="Score"
                  value={
                    attempt.data.normalized_score
                      ? `${attempt.data.normalized_score}%`
                      : "Not scored"
                  }
                />
                <ResultFact
                  label="Recorded"
                  value={
                    attempt.data.result_recorded_at
                      ? formatAssessmentDate(attempt.data.result_recorded_at)
                      : "Pending"
                  }
                />
                <ResultFact
                  label="Competency evidence"
                  value={
                    attempt.data.competency_state
                      ? humanize(attempt.data.competency_state)
                      : "Pending"
                  }
                />
                <ResultFact
                  label="Notification"
                  value={
                    attempt.data.notification_state
                      ? humanize(attempt.data.notification_state)
                      : "Pending"
                  }
                />
              </dl>
              <div className="mt-7 max-w-3xl border-l-2 border-amber-400 pl-5">
                <h3 className="font-semibold">Evaluator feedback</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {attempt.data.feedback_summary || "Feedback is not available."}
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                {attempt.data.state === "revision_needed" ? (
                  <Link
                    className="inline-flex min-h-11 items-center rounded-md bg-slate-950 px-5 text-sm font-semibold text-white"
                    href={`/student/assessments/${attempt.data.id}`}
                  >
                    Revise evidence
                  </Link>
                ) : null}
                <Link
                  className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-5 text-sm font-semibold text-slate-900"
                  href="/student/progress"
                >
                  View competency progress
                </Link>
                <Link
                  className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-5 text-sm font-semibold text-slate-900"
                  href="/student/assessments"
                >
                  Return to assessments
                </Link>
              </div>
            </section>
          ) : (
            <StatusState
              action={
                <Button onClick={() => void attempt.refetch()} variant="secondary">
                  <RefreshCw aria-hidden="true" size={16} /> Check again
                </Button>
              }
              className="mt-8"
              state="loading"
              title="Evaluation is still in progress"
            >
              Your accepted evidence is persisted. This page will update when an assigned evaluator
              records a decision.
            </StatusState>
          )}
        </div>
      ) : null}
    </AppShell>
  )
}

function ResultFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</dt>
      <dd className="mt-2 text-sm font-semibold">{value}</dd>
    </div>
  )
}
