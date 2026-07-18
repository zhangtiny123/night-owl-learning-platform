import { FileUp, RefreshCw } from "lucide-react"
import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { Principal } from "@/api/contracts"
import { useApiClient } from "@/api/ApiProvider"
import { shouldRetryApiRequest } from "@/api/queryPolicy"
import { AppShell } from "@/app/AppShell"
import { RouteHeading } from "@/app/FoundationState"
import { Link, Redirect } from "@/app/navigation"
import { Alert, Badge, Button, Field, Input } from "@/components/ui"
import { protectedQueryKey } from "@/queryClient"
import {
  Eyebrow,
  StudentRouteError,
  StudentRouteLoading
} from "@/features/student-shared/StudentRouteState"
import { humanize, statusTone } from "@/features/student-shared/presentation"
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard"
import { formatAssessmentDate, formatBytes } from "@/lib/format"
import { newIdempotencyKey } from "@/lib/idempotency"
import {
  canSubmit,
  validateEvidenceFiles
} from "./presentation"

export default function AssessmentSubmissionRoute({
  attemptId,
  principal
}: {
  attemptId: number
  principal: Principal
}) {
  const api = useApiClient()
  const queryClient = useQueryClient()
  const key = protectedQueryKey(principal.actor_id, "assessment-attempt", attemptId)
  const attempt = useQuery({
    queryFn: () => api.readAssessmentAttempt(attemptId),
    queryKey: key,
    refetchInterval: (query) =>
      ["pending", "processing"].includes(
        query.state.data?.latest_submission?.processing_state ?? ""
      )
        ? 2_000
        : false,
    retry: shouldRetryApiRequest
  })
  const [files, setFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState<string | null>(null)
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    newIdempotencyKey("student-submit")
  )
  const submit = useMutation({
    mutationFn: ({ evidence, idempotencyKey }: { evidence: File[]; idempotencyKey: string }) =>
      api.submitAssessmentEvidence(attemptId, evidence, idempotencyKey),
    onSuccess: () => {
      setFiles([])
      setIdempotencyKey(newIdempotencyKey("student-submit"))
      void queryClient.invalidateQueries({ queryKey: key })
    }
  })
  const guard = useProtectedQueryGuard(principal.actor_id, attempt.error)
  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />

  const chooseFiles = (selected: File[]) => {
    setFiles(selected)
    setFileError(validateEvidenceFiles(selected))
  }
  const handleSubmit = () => {
    const error = validateEvidenceFiles(files)
    setFileError(error)
    if (!error) submit.mutate({ evidence: files, idempotencyKey })
  }

  return (
    <AppShell principal={principal}>
      {attempt.isPending ? (
        <StudentRouteLoading eyebrow="Assessment submission" title="Opening assessment" />
      ) : null}
      {attempt.error ? (
        <StudentRouteError
          error={attempt.error}
          eyebrow="Assessment submission"
          notFoundMessage="This assessment attempt is not available in your owned plan."
          notFoundTitle="Assessment attempt not found"
          retry={() => void attempt.refetch()}
        />
      ) : null}
      {attempt.data ? (
        <div>
          <header className="border-b border-slate-200 pb-8">
            <Eyebrow>
              {attempt.data.course_code} · Attempt {attempt.data.attempt_number}
            </Eyebrow>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <RouteHeading className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {attempt.data.assessment_title}
              </RouteHeading>
              <Badge tone={statusTone(attempt.data.state)}>{humanize(attempt.data.state)}</Badge>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Evidence remains private to you and the evaluator currently assigned to this
              submission.
            </p>
          </header>
          {attempt.data.latest_submission ? (
            <section aria-labelledby="submission-status" className="border-b border-slate-200 py-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold" id="submission-status">
                    Submission status
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Accepted {formatAssessmentDate(attempt.data.latest_submission.submitted_at)}
                  </p>
                </div>
                <Badge tone={statusTone(attempt.data.latest_submission.processing_state)}>
                  {humanize(attempt.data.latest_submission.processing_state)}
                </Badge>
              </div>
              <ul className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
                {attempt.data.latest_submission.artifacts.map((artifact) => (
                  <li
                    className="flex flex-wrap justify-between gap-2 py-3 text-sm"
                    key={artifact.id}
                  >
                    <span className="font-medium">{artifact.display_name}</span>
                    <span className="text-slate-500">
                      {formatBytes(artifact.byte_size)} · {humanize(artifact.state)}
                    </span>
                  </li>
                ))}
              </ul>
              {["passed", "not_passed", "revision_needed"].includes(attempt.data.state) ? (
                <Link
                  className="mt-5 inline-flex min-h-11 items-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white"
                  href={`/student/assessments/${attemptId}/result`}
                >
                  View assessment result
                </Link>
              ) : (
                <Button className="mt-5" onClick={() => void attempt.refetch()} variant="secondary">
                  <RefreshCw aria-hidden="true" size={16} /> Refresh status
                </Button>
              )}
            </section>
          ) : null}
          {canSubmit(attempt.data.state) ? (
            <section aria-labelledby="evidence-upload" className="pt-8">
              <h2 className="text-xl font-semibold" id="evidence-upload">
                Submit evidence
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                Choose 1–3 PDF, text, PNG, or JPEG files. Each file may be up to 5 MiB.
              </p>
              <div className="mt-6 max-w-2xl">
                <Field
                  error={fileError}
                  help="File names are shown to your assigned evaluator; remove personal details before uploading."
                  label="Evidence files"
                  labelProps={{ htmlFor: "evidence-files" }}
                >
                  <Input
                    accept=".pdf,.txt,.png,.jpg,.jpeg"
                    aria-invalid={Boolean(fileError)}
                    id="evidence-files"
                    multiple
                    onChange={(event) => chooseFiles([...(event.target.files ?? [])])}
                    type="file"
                  />
                </Field>
                {submit.error ? (
                  <Alert className="mt-4" tone="danger">
                    The evidence was not accepted. Check the files and try again.
                  </Alert>
                ) : null}
                <Button
                  className="mt-5"
                  disabled={submit.isPending || !files.length || Boolean(fileError)}
                  onClick={handleSubmit}
                >
                  <FileUp aria-hidden="true" size={17} />{" "}
                  {submit.isPending ? "Submitting…" : "Submit evidence"}
                </Button>
              </div>
            </section>
          ) : null}
        </div>
      ) : null}
    </AppShell>
  )
}
