import { RefreshCw, RotateCcw, ServerCog } from "lucide-react"
import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { Principal } from "@/api/contracts"
import { useApiClient } from "@/api/ApiProvider"
import { shouldRetryApiRequest } from "@/api/queryPolicy"
import { AppShell } from "@/app/AppShell"
import { RouteHeading } from "@/app/FoundationState"
import { Redirect } from "@/app/navigation"
import { Alert, Badge, Button, Field, Input, StatusState } from "@/components/ui"
import { protectedQueryKey } from "@/queryClient"
import { newIdempotencyKey } from "@/features/student-assessment/presentation"
import {
  Eyebrow,
  StudentRouteError,
  StudentRouteLoading
} from "@/features/student-shared/StudentRouteState"
import { humanize } from "@/features/student-shared/presentation"
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard"

export default function AdminOperationsRoute({ principal }: { principal: Principal }) {
  const api = useApiClient()
  const queryClient = useQueryClient()
  const healthKey = protectedQueryKey(principal.actor_id, "platform-health")
  const health = useQuery({
    queryFn: () => api.readPlatformHealth(),
    queryKey: healthKey,
    retry: shouldRetryApiRequest
  })
  const [reason, setReason] = useState("")
  const [idempotencyKeys] = useState(() => new Map<number, string>())
  const retry = useMutation({
    mutationFn: (outboxId: number) => {
      const key =
        idempotencyKeys.get(outboxId) ?? newIdempotencyKey(`outbox-retry-${outboxId}`)
      idempotencyKeys.set(outboxId, key)
      return api.retryOutbox(outboxId, reason.trim(), key)
    },
    onSuccess: (result) => {
      idempotencyKeys.delete(result.outbox.outbox_id)
      void queryClient.invalidateQueries({ queryKey: healthKey })
    }
  })
  const replay = useMutation({
    mutationFn: () => api.replayDeadLetters(reason.trim()),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: healthKey })
  })
  const guard = useProtectedQueryGuard(principal.actor_id, health.error)
  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />
  const reasonReady = reason.trim().length >= 10

  return (
    <AppShell principal={principal}>
      {health.isPending ? (
        <StudentRouteLoading eyebrow="Administration" title="Loading integration operations" />
      ) : null}
      {health.error && !health.data ? (
        <StudentRouteError
          error={health.error}
          eyebrow="Administration"
          notFoundMessage="Platform health is not available."
          notFoundTitle="Health record not found"
          retry={() => void health.refetch()}
        />
      ) : null}
      {health.data ? (
        <div className="route-enter">
          <header className="flex flex-col gap-5 border-b border-slate-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Administration</Eyebrow>
              <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Integration operations
              </RouteHeading>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Inspect safe dependency signals and recover persisted integration events with an
                immutable operational reason.
              </p>
            </div>
            <Button onClick={() => void health.refetch()} variant="secondary">
              <RefreshCw aria-hidden="true" size={16} /> Refresh health
            </Button>
          </header>

          {retry.isSuccess ? (
            <Alert
              className="mt-6"
              tone={retry.data.outbox.state === "published" ? "success" : "warning"}
            >
              {retry.data.outbox.state === "published"
                ? "Event published"
                : `Event remains ${humanize(retry.data.outbox.state).toLowerCase()}`}
            </Alert>
          ) : null}
          {replay.isSuccess ? (
            <Alert className="mt-6" tone="success">
              {replay.data.requeued} dead-lettered events requeued
            </Alert>
          ) : null}
          {retry.error || replay.error ? (
            <Alert className="mt-6" tone="danger">
              The recovery action failed. Review the event state and retry with the same reason.
            </Alert>
          ) : null}

          <section aria-labelledby="health-summary-heading" className="pt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold" id="health-summary-heading">
                Delivery health
              </h2>
              <Badge tone={health.data.status === "ready" ? "success" : "warning"}>
                {humanize(health.data.status)}
              </Badge>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-5">
              {Object.entries(health.data.event_delivery.counts).map(([state, count]) => (
                <div className="bg-white px-4 py-5" key={state}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {humanize(state)}
                  </dt>
                  <dd className="mt-2 text-2xl font-semibold text-slate-950">
                    {count} {state}
                  </dd>
                </div>
              ))}
            </dl>
            <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
              {health.data.checks.map((check) => (
                <li className="flex items-center justify-between gap-4 py-4" key={check.name}>
                  <span className="flex items-center gap-3 text-sm font-semibold">
                    <ServerCog aria-hidden="true" className="text-slate-500" size={18} />
                    {humanize(check.name)}
                  </span>
                  <Badge tone={check.status === "up" ? "success" : "danger"}>{check.status}</Badge>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="recovery-heading" className="pt-10">
            <h2 className="text-xl font-semibold" id="recovery-heading">
              Recovery queue
            </h2>
            <Field
              className="mt-5 max-w-2xl"
              help="Required for the immutable audit record. Do not include credentials or personal data."
              label="Operational reason"
              labelProps={{ htmlFor: "operational-reason" }}
            >
              <Input
                id="operational-reason"
                maxLength={500}
                minLength={10}
                onChange={(event) => {
                  setReason(event.target.value)
                  retry.reset()
                  replay.reset()
                }}
                value={reason}
              />
            </Field>
            {health.data.event_delivery.actionable.length ? (
              <ol className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                {health.data.event_delivery.actionable.map((item) => (
                  <li
                    className="route-row grid gap-5 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
                    key={item.outbox_id}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{item.event_type}</p>
                        <Badge tone={item.state === "failed" ? "warning" : "danger"}>
                          {humanize(item.state)}
                        </Badge>
                      </div>
                      <p className="mt-2 break-all text-sm text-slate-600">
                        Event {item.event_id} · {item.attempt_count} attempts · Error code {" "}
                        {item.last_error_code || "unavailable"}
                      </p>
                    </div>
                    {item.state === "failed" ? (
                      <Button
                        disabled={!reasonReady || retry.isPending}
                        onClick={() => retry.mutate(item.outbox_id)}
                      >
                        <RotateCcw aria-hidden="true" size={16} /> Retry failed event
                      </Button>
                    ) : (
                      <Button
                        disabled={!reasonReady || replay.isPending}
                        onClick={() => replay.mutate()}
                      >
                        <RotateCcw aria-hidden="true" size={16} /> Replay dead letters
                      </Button>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <StatusState className="mt-6" state="empty" title="No recovery work">
                Failed and dead-lettered integration events will appear here without their payloads.
              </StatusState>
            )}
          </section>
        </div>
      ) : null}
    </AppShell>
  )
}
