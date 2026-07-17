import { ArrowRight, ListChecks, RefreshCw } from "lucide-react"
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
import { formatAssessmentDate } from "@/features/student-assessment/presentation"

export default function EvaluationQueueRoute({ principal }: { principal: Principal }) {
  const api = useApiClient()
  const queue = useQuery({
    queryFn: () => api.readEvaluationQueue(),
    queryKey: protectedQueryKey(principal.actor_id, "evaluation-queue"),
    retry: shouldRetryApiRequest
  })
  const guard = useProtectedQueryGuard(principal.actor_id, queue.error)
  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />
  return (
    <AppShell principal={principal}>
      {queue.isPending ? (
        <StudentRouteLoading eyebrow="Evaluator workspace" title="Evaluation queue" />
      ) : null}
      {queue.error ? (
        <StudentRouteError
          error={queue.error}
          eyebrow="Evaluator workspace"
          notFoundMessage="The evaluation queue is not available."
          notFoundTitle="Queue not found"
          retry={() => void queue.refetch()}
        />
      ) : null}
      {queue.data ? (
        <div>
          <header className="flex flex-col gap-5 border-b border-slate-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Evaluator workspace</Eyebrow>
              <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Evaluation queue
              </RouteHeading>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Only evidence currently assigned to your verified evaluator identity appears here.
              </p>
            </div>
            <Button onClick={() => void queue.refetch()} variant="secondary">
              <RefreshCw aria-hidden="true" size={16} /> Refresh
            </Button>
          </header>
          <section className="pt-8" aria-labelledby="assigned-work">
            <h2 className="text-xl font-semibold" id="assigned-work">
              Assigned work
            </h2>
            {queue.data.items.length ? (
              <ol className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                {queue.data.items.map((item) => (
                  <li
                    className="grid gap-4 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
                    key={item.evidence_id}
                  >
                    <div className="flex gap-3">
                      <ListChecks
                        aria-hidden="true"
                        className="mt-1 shrink-0 text-amber-700"
                        size={19}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">
                            {item.course_code} · {item.assessment_title}
                          </h3>
                          <Badge tone={statusTone(item.decision_outcome ?? item.state)}>
                            {humanize(item.decision_outcome ?? item.state)}
                          </Badge>
                        </div>
                        <p className="mt-2 text-sm text-slate-600">
                          {item.artifact_count}{" "}
                          {item.artifact_count === 1 ? "artifact" : "artifacts"} · Updated{" "}
                          {formatAssessmentDate(item.updated_at)}
                        </p>
                      </div>
                    </div>
                    {item.submission_id ? (
                      <Link
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white"
                        href={`/evaluator/submissions/${item.submission_id}`}
                      >
                        Review evidence <ArrowRight aria-hidden="true" size={16} />
                      </Link>
                    ) : (
                      <Badge tone="warning">Legacy record unavailable</Badge>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <StatusState className="mt-6" state="empty" title="No assigned evidence">
                New work will appear after evidence processing assigns it to you.
              </StatusState>
            )}
          </section>
        </div>
      ) : null}
    </AppShell>
  )
}
