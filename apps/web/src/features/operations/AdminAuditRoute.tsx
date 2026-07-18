import { Search } from "lucide-react"
import { FormEvent, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import type { AuditFilters, Principal } from "@/api/contracts"
import { useApiClient } from "@/api/ApiProvider"
import { shouldRetryApiRequest } from "@/api/queryPolicy"
import { AppShell } from "@/app/AppShell"
import { RouteHeading } from "@/app/FoundationState"
import { Redirect } from "@/app/navigation"
import { Badge, Button, Field, Input, StatusState } from "@/components/ui"
import { protectedQueryKey } from "@/queryClient"
import {
  Eyebrow,
  StudentRouteError,
  StudentRouteLoading
} from "@/features/student-shared/StudentRouteState"
import { humanize } from "@/features/student-shared/presentation"
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard"

export default function AdminAuditRoute({ principal }: { principal: Principal }) {
  const api = useApiClient()
  const [query, setQuery] = useState("")
  const [filters, setFilters] = useState<AuditFilters>({})
  const audit = useQuery({
    queryFn: () => api.readAuditEvents(filters),
    queryKey: protectedQueryKey(principal.actor_id, "audit-events", filters),
    retry: shouldRetryApiRequest
  })
  const guard = useProtectedQueryGuard(principal.actor_id, audit.error)
  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalized = query.trim()
    setFilters(normalized ? { q: normalized } : {})
  }

  return (
    <AppShell principal={principal}>
      {audit.isPending ? (
        <StudentRouteLoading eyebrow="Administration" title="Loading audit trail" />
      ) : null}
      {audit.error && !audit.data ? (
        <StudentRouteError
          error={audit.error}
          eyebrow="Administration"
          notFoundMessage="The audit trail is not available."
          notFoundTitle="Audit trail not found"
          retry={() => void audit.refetch()}
        />
      ) : null}
      {audit.data ? (
        <div className="route-enter">
          <header className="border-b border-slate-200 pb-8">
            <Eyebrow>Administration</Eyebrow>
            <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Audit trail
            </RouteHeading>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Search bounded operational identifiers and inspect immutable state transitions.
              Encrypted sensitive content is not searched or displayed.
            </p>
          </header>

          <form
            className="flex max-w-3xl flex-col gap-3 pt-8 sm:flex-row sm:items-end"
            onSubmit={search}
          >
            <Field
              className="flex-1"
              help="Search actor, subject, action, source, or correlation identifiers."
              label="Search identifiers"
              labelProps={{ htmlFor: "audit-query" }}
            >
              <Input
                id="audit-query"
                maxLength={120}
                minLength={2}
                onChange={(event) => setQuery(event.target.value)}
                value={query}
              />
            </Field>
            <Button type="submit">
              <Search aria-hidden="true" size={16} /> Search audit trail
            </Button>
          </form>

          <section aria-labelledby="audit-results-heading" className="pt-10">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xl font-semibold" id="audit-results-heading">
                Results
              </h2>
              <p className="text-sm text-slate-600">{audit.data.count} records</p>
            </div>
            {audit.data.items.length ? (
              <ol className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                {audit.data.items.map((record) => (
                  <li className="route-row grid gap-4 py-6 lg:grid-cols-[12rem_minmax(0,1fr)]" key={record.id}>
                    <div>
                      <Badge tone="info">{humanize(record.action)}</Badge>
                      <p className="mt-2 text-xs text-slate-500">Audit #{record.id}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-950">{record.subject_id}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-700">
                        {record.reason || "No operational reason was recorded."}
                      </p>
                      <p className="mt-3 break-all text-xs text-slate-500">
                        {record.actor_id} · {record.source_system} · {record.correlation_id}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <StatusState className="mt-6" state="empty" title="No audit records match">
                Adjust the bounded identifier search and try again.
              </StatusState>
            )}
          </section>
        </div>
      ) : null}
    </AppShell>
  )
}
