import { ArrowRight, RefreshCw, ShieldAlert } from "lucide-react"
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
import { humanize } from "@/features/student-shared/presentation"
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard"

const riskTone = {
  critical: "danger",
  high: "warning",
  stable: "success",
  watch: "info"
} as const

export default function MentorRosterRoute({ principal }: { principal: Principal }) {
  const api = useApiClient()
  const roster = useQuery({
    queryFn: () => api.readMentorRoster(),
    queryKey: protectedQueryKey(principal.actor_id, "mentor-roster"),
    retry: shouldRetryApiRequest
  })
  const guard = useProtectedQueryGuard(principal.actor_id, roster.error)
  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />

  return (
    <AppShell principal={principal}>
      {roster.isPending ? (
        <StudentRouteLoading eyebrow="Mentor workspace" title="Loading student risk queue" />
      ) : null}
      {roster.error && !roster.data ? (
        <StudentRouteError
          error={roster.error}
          eyebrow="Mentor workspace"
          notFoundMessage="No assigned roster is available."
          notFoundTitle="Roster not found"
          retry={() => void roster.refetch()}
        />
      ) : null}
      {roster.data ? (
        <div className="route-enter">
          <header className="flex flex-col gap-5 border-b border-slate-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Mentor workspace</Eyebrow>
              <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Student risk queue
              </RouteHeading>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Review explainable signals for students explicitly assigned to your mentor identity.
              </p>
            </div>
            <Button onClick={() => void roster.refetch()} variant="secondary">
              <RefreshCw aria-hidden="true" size={16} /> Refresh roster
            </Button>
          </header>

          <section aria-labelledby="mentor-roster-heading" className="pt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-xl font-semibold" id="mentor-roster-heading">
                Assigned students
              </h2>
              <p className="text-sm text-slate-600">{roster.data.queue_count} need attention</p>
            </div>
            {roster.data.items.length ? (
              <ol className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                {roster.data.items.map((student) => (
                  <li
                    className="route-row grid gap-5 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
                    key={student.student_id}
                  >
                    <div className="flex gap-3">
                      <ShieldAlert
                        aria-hidden="true"
                        className="mt-1 shrink-0 text-amber-700"
                        size={19}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">{student.display_name}</h3>
                          <Badge tone={riskTone[student.risk_level]}>
                            {humanize(student.risk_level)} priority
                          </Badge>
                        </div>
                        <p className="mt-2 text-sm text-slate-600">
                          {student.program_name || "Program not provided"}
                          {student.active_course_code
                            ? ` · ${student.active_course_code} ${student.active_course_title ?? ""}`
                            : " · No active course"}
                        </p>
                        {student.risk_reasons[0] ? (
                          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-700">
                            {student.risk_reasons[0]}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <Link
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white"
                      href={`/mentor/students/${student.student_id}`}
                    >
                      Review {student.display_name} <ArrowRight aria-hidden="true" size={16} />
                    </Link>
                  </li>
                ))}
              </ol>
            ) : (
              <StatusState className="mt-6" state="empty" title="No assigned students">
                Assignment changes from the school system will appear here after synchronization.
              </StatusState>
            )}
          </section>
        </div>
      ) : null}
    </AppShell>
  )
}
