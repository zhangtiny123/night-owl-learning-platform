import { Download, Save } from "lucide-react"
import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { EvaluationDecisionInput, Principal } from "@/api/contracts"
import { useApiClient } from "@/api/ApiProvider"
import { shouldRetryApiRequest } from "@/api/queryPolicy"
import { AppShell } from "@/app/AppShell"
import { RouteHeading } from "@/app/FoundationState"
import { Redirect } from "@/app/navigation"
import { Alert, Badge, Button, Field, Select, Textarea } from "@/components/ui"
import { protectedQueryKey } from "@/queryClient"
import {
  Eyebrow,
  StudentRouteError,
  StudentRouteLoading
} from "@/features/student-shared/StudentRouteState"
import { humanize, statusTone } from "@/features/student-shared/presentation"
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard"
import { formatBytes } from "@/lib/format"
import { newIdempotencyKey } from "@/lib/idempotency"

export default function EvaluationReviewRoute({
  principal,
  submissionId
}: {
  principal: Principal
  submissionId: number
}) {
  const api = useApiClient()
  const queryClient = useQueryClient()
  const queryKey = protectedQueryKey(principal.actor_id, "evaluation-submission", submissionId)
  const submission = useQuery({
    queryFn: () => api.readEvaluationSubmission(submissionId),
    queryKey,
    retry: shouldRetryApiRequest
  })
  const [feedback, setFeedback] = useState("")
  const [outcome, setOutcome] = useState<EvaluationDecisionInput["outcome"]>("passed")
  const [score, setScore] = useState("90.00")
  const [ratings, setRatings] = useState<Record<string, "met" | "not_met" | "">>({})
  const [idempotencyKey] = useState(() => newIdempotencyKey("evaluator-decision"))
  const decision = useMutation({
    mutationFn: ({
      idempotencyKey,
      input
    }: {
      idempotencyKey: string
      input: EvaluationDecisionInput
    }) => api.recordEvaluationDecision(submissionId, input, idempotencyKey),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey })
  })
  const download = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const blob = await api.downloadAssessmentArtifact(id)
      const href = URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      anchor.href = href
      anchor.download = name
      document.body.append(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(href)
    }
  })
  const guard = useProtectedQueryGuard(principal.actor_id, submission.error)
  const rubricComplete = useMemo(
    () => submission.data?.rubric.every((item) => ratings[item.key]) ?? false,
    [ratings, submission.data]
  )
  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />
  const save = () => {
    if (!submission.data || feedback.trim().length < 10 || !rubricComplete) return
    decision.mutate({
      idempotencyKey,
      input: {
        feedback: feedback.trim(),
        normalized_score: score,
        outcome,
        rubric: submission.data.rubric.map((item) => ({
          key: item.key,
          status: ratings[item.key] as "met" | "not_met"
        }))
      }
    })
  }
  return (
    <AppShell principal={principal}>
      {submission.isPending ? (
        <StudentRouteLoading eyebrow="Evaluation review" title="Opening evidence" />
      ) : null}
      {submission.error ? (
        <StudentRouteError
          error={submission.error}
          eyebrow="Evaluation review"
          notFoundMessage="This evidence is not currently assigned to you."
          notFoundTitle="Evaluation submission not found"
          retry={() => void submission.refetch()}
        />
      ) : null}
      {submission.data ? (
        <div>
          <header className="border-b border-slate-200 pb-8">
            <Eyebrow>{submission.data.course_code} · Assigned evidence</Eyebrow>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <RouteHeading className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {submission.data.assessment_title}
              </RouteHeading>
              <Badge tone={statusTone(submission.data.decision_outcome ?? submission.data.state)}>
                {humanize(submission.data.decision_outcome ?? submission.data.state)}
              </Badge>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Student record {submission.data.student_ref}
            </p>
          </header>
          <section aria-labelledby="evidence-files" className="border-b border-slate-200 py-7">
            <h2 className="text-xl font-semibold" id="evidence-files">
              Evidence files
            </h2>
            <ul className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
              {submission.data.artifacts.map((artifact) => (
                <li
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                  key={artifact.id}
                >
                  <div>
                    <p className="font-medium">{artifact.display_name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {artifact.content_type} · {formatBytes(artifact.byte_size)}
                    </p>
                  </div>
                  <Button
                    disabled={download.isPending}
                    onClick={() =>
                      download.mutate({ id: artifact.id, name: artifact.display_name })
                    }
                    variant="secondary"
                  >
                    <Download aria-hidden="true" size={16} /> Download
                  </Button>
                </li>
              ))}
            </ul>
            {download.error ? (
              <Alert className="mt-4" tone="danger">
                The private artifact could not be downloaded.
              </Alert>
            ) : null}
          </section>
          {submission.data.decision_outcome ? (
            <section className="pt-8">
              <h2 className="text-xl font-semibold">Decision recorded</h2>
              <p className="mt-3 text-sm text-slate-600">
                {humanize(submission.data.decision_outcome)} · {submission.data.decision_score}%
              </p>
              <p className="mt-5 max-w-3xl whitespace-pre-wrap border-l-2 border-amber-400 pl-5 text-sm leading-6">
                {submission.data.feedback}
              </p>
            </section>
          ) : (
            <section aria-labelledby="rubric-review" className="pt-8">
              <h2 className="text-xl font-semibold" id="rubric-review">
                Rubric decision
              </h2>
              <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
                {" "}
                <div className="space-y-5">
                  {submission.data.rubric.map((item) => (
                    <Field
                      help={item.description}
                      key={item.key}
                      label={item.label}
                      labelProps={{ htmlFor: `rubric-${item.key}` }}
                    >
                      <Select
                        id={`rubric-${item.key}`}
                        onChange={(event) =>
                          setRatings((current) => ({
                            ...current,
                            [item.key]: event.target.value as "met" | "not_met"
                          }))
                        }
                        value={ratings[item.key] ?? ""}
                      >
                        <option value="">Choose rating</option>
                        <option value="met">Met</option>
                        <option value="not_met">Not met</option>
                      </Select>
                    </Field>
                  ))}
                  <Field
                    help="Feedback is stored in the student record."
                    label="Evaluator feedback"
                    labelProps={{ htmlFor: "evaluation-feedback" }}
                  >
                    <Textarea
                      id="evaluation-feedback"
                      onChange={(event) => setFeedback(event.target.value)}
                      value={feedback}
                    />
                  </Field>
                </div>
                <div className="space-y-5">
                  <Field label="Outcome" labelProps={{ htmlFor: "evaluation-outcome" }}>
                    <Select
                      id="evaluation-outcome"
                      onChange={(event) =>
                        setOutcome(event.target.value as EvaluationDecisionInput["outcome"])
                      }
                      value={outcome}
                    >
                      <option value="passed">Passed</option>
                      <option value="not_passed">Not passed</option>
                      <option value="revision_needed">Revision needed</option>
                    </Select>
                  </Field>
                  <Field label="Normalized score" labelProps={{ htmlFor: "evaluation-score" }}>
                    <input
                      className="min-h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      id="evaluation-score"
                      max="100"
                      min="0"
                      onChange={(event) => setScore(event.target.value)}
                      step="0.01"
                      type="number"
                      value={score}
                    />
                  </Field>
                  <Button
                    disabled={decision.isPending || !rubricComplete || feedback.trim().length < 10}
                    onClick={save}
                  >
                    <Save aria-hidden="true" size={16} />{" "}
                    {decision.isPending ? "Recording…" : "Record decision"}
                  </Button>
                  {decision.error ? (
                    <Alert tone="danger">
                      The decision was not recorded. Review the rubric and try again.
                    </Alert>
                  ) : null}
                </div>
              </div>
            </section>
          )}
        </div>
      ) : null}
    </AppShell>
  )
}
