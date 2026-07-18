import { ArrowLeft, HeartHandshake } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import type { Principal } from "@/api/contracts"
import { useApiClient } from "@/api/ApiProvider"
import { shouldRetryApiRequest } from "@/api/queryPolicy"
import { AppShell } from "@/app/AppShell"
import { RouteHeading } from "@/app/FoundationState"
import { Link, Redirect } from "@/app/navigation"
import { Badge, StatusState } from "@/components/ui"
import { protectedQueryKey } from "@/queryClient"
import {
  Eyebrow,
  StudentRouteError,
  StudentRouteLoading
} from "@/features/student-shared/StudentRouteState"
import { humanize } from "@/features/student-shared/presentation"
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard"

export default function StudentSupportRoute({ principal }: { principal: Principal }) {
  const api = useApiClient()
  const support = useQuery({
    queryFn: () => api.readStudentSupport(),
    queryKey: protectedQueryKey(principal.actor_id, "student-support"),
    retry: shouldRetryApiRequest
  })
  const guard = useProtectedQueryGuard(principal.actor_id, support.error)
  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />

  return (
    <AppShell principal={principal}>
      {support.isPending ? (
        <StudentRouteLoading eyebrow="Student support" title="Loading mentor support" />
      ) : null}
      {support.error && !support.data ? (
        <StudentRouteError
          error={support.error}
          eyebrow="Student support"
          notFoundMessage="No support history is available."
          notFoundTitle="Support history not found"
          retry={() => void support.refetch()}
        />
      ) : null}
      {support.data ? (
        <div className="route-enter">
          <header className="border-b border-slate-200 pb-8">
            <Eyebrow>Student support</Eyebrow>
            <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Mentor support
            </RouteHeading>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              This timeline includes only summaries your mentor explicitly shared with you. Private
              mentor records never appear here.
            </p>
            <Link
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white"
              href="/student/courses"
            >
              <ArrowLeft aria-hidden="true" size={16} /> Return to courses
            </Link>
          </header>

          <section aria-labelledby="shared-history-heading" className="pt-8">
            <h2 className="text-xl font-semibold" id="shared-history-heading">
              Shared history
            </h2>
            {support.data.items.length ? (
              <ol className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                {support.data.items.map((interaction) => (
                  <li className="route-row flex gap-4 py-6" key={interaction.id}>
                    <HeartHandshake
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-teal-700"
                      size={20}
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{interaction.mentor_name}</p>
                        <Badge tone="info">{humanize(interaction.interaction_type)}</Badge>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-700">
                        {interaction.summary}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <StatusState className="mt-6" state="empty" title="No shared updates">
                Shared mentor plans and follow-ups will appear here.
              </StatusState>
            )}
          </section>
        </div>
      ) : null}
    </AppShell>
  )
}
