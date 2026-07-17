import { ArrowRight, ClipboardCheck, RefreshCw } from "lucide-react"
import { useMutation, useQuery } from "@tanstack/react-query"
import type { Principal } from "@/api/contracts"
import { useApiClient } from "@/api/ApiProvider"
import { shouldRetryApiRequest } from "@/api/queryPolicy"
import { AppShell } from "@/app/AppShell"
import { RouteHeading } from "@/app/FoundationState"
import { Link, Redirect, useNavigation } from "@/app/navigation"
import { Alert, Badge, Button, StatusState } from "@/components/ui"
import { protectedQueryKey } from "@/queryClient"
import {
  Eyebrow,
  StudentRouteError,
  StudentRouteLoading
} from "@/features/student-shared/StudentRouteState"
import { humanize, statusTone } from "@/features/student-shared/presentation"
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard"
import { assessmentDestination, canStartNewAttempt } from "./presentation"

export default function AssessmentListRoute({ principal }: { principal: Principal }) {
  const api = useApiClient()
  const { navigate } = useNavigation()
  const assessments = useQuery({
    queryFn: () => api.readAssessments(),
    queryKey: protectedQueryKey(principal.actor_id, "assessments"),
    retry: shouldRetryApiRequest
  })
  const start = useMutation({
    mutationFn: (assessmentId: number) => api.createOrContinueAttempt(assessmentId),
    onSuccess: (attempt) => navigate(assessmentDestination(attempt.id, attempt.state))
  })
  const guard = useProtectedQueryGuard(principal.actor_id, assessments.error)
  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />

  return (
    <AppShell principal={principal}>
      {assessments.isPending ? (
        <StudentRouteLoading eyebrow="Assessment desk" title="Assessments" />
      ) : null}
      {assessments.error && !assessments.data ? (
        <StudentRouteError
          error={assessments.error}
          eyebrow="Assessment desk"
          notFoundMessage="No active assessment context was found."
          notFoundTitle="Assessments are not ready"
          retry={() => void assessments.refetch()}
        />
      ) : null}
      {assessments.data ? (
        <div>
          <header className="flex flex-col gap-5 border-b border-slate-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Assessment desk</Eyebrow>
              <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Assessments
              </RouteHeading>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Submit private evidence and follow each persisted review to its result.
              </p>
            </div>
            <Button onClick={() => void assessments.refetch()} variant="secondary">
              <RefreshCw aria-hidden="true" size={16} /> Refresh
            </Button>
          </header>
          {start.error ? (
            <Alert className="mt-6" tone="danger">
              The assessment could not be opened. Try again.
            </Alert>
          ) : null}
          <section aria-labelledby="assessment-list-heading" className="pt-8">
            <h2 className="text-xl font-semibold" id="assessment-list-heading">
              Available work
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Only assessments on your active plan appear here.
            </p>
            {assessments.data.items.length ? (
              <ol className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                {assessments.data.items.map((assessment) => (
                  <li
                    className="grid gap-4 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
                    key={assessment.id}
                  >
                    <div className="flex gap-3">
                      <ClipboardCheck
                        aria-hidden="true"
                        className="mt-1 shrink-0 text-amber-700"
                        size={19}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">
                            {assessment.course_code} · {assessment.title}
                          </h3>
                          {assessment.latest_attempt ? (
                            <Badge tone={statusTone(assessment.latest_attempt.state)}>
                              {humanize(assessment.latest_attempt.state)}
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-2 text-sm text-slate-600">
                          {assessment.assessment_type} · {assessment.competency_keys.length} mapped{" "}
                          {assessment.competency_keys.length === 1 ? "competency" : "competencies"}
                        </p>
                      </div>
                    </div>
                    {assessment.latest_attempt ? (
                      <div className="flex flex-wrap gap-2 md:justify-end">
                        <Link
                          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-900"
                          href={assessmentDestination(
                            assessment.latest_attempt.id,
                            assessment.latest_attempt.state
                          )}
                        >
                          {canStartNewAttempt(assessment.latest_attempt.state)
                            ? "View result"
                            : "Open assessment"}
                          <ArrowRight aria-hidden="true" size={16} />
                        </Link>
                        {canStartNewAttempt(assessment.latest_attempt.state) ? (
                          <Button
                            disabled={start.isPending}
                            onClick={() => start.mutate(assessment.id)}
                          >
                            Start new attempt <ArrowRight aria-hidden="true" size={16} />
                          </Button>
                        ) : null}
                      </div>
                    ) : (
                      <Button
                        disabled={start.isPending}
                        onClick={() => start.mutate(assessment.id)}
                      >
                        Start assessment <ArrowRight aria-hidden="true" size={16} />
                      </Button>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <StatusState className="mt-6" state="empty" title="No assessments are available">
                Assessments will appear when they are mapped to a course on your active plan.
              </StatusState>
            )}
          </section>
        </div>
      ) : null}
    </AppShell>
  )
}
