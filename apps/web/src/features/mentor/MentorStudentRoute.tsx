import { ArrowLeft, BookOpen, MessageSquareText } from "lucide-react"
import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { MentorInteractionInput, Principal } from "@/api/contracts"
import { useApiClient } from "@/api/ApiProvider"
import { shouldRetryApiRequest } from "@/api/queryPolicy"
import { AppShell } from "@/app/AppShell"
import { RouteHeading } from "@/app/FoundationState"
import { Link, Redirect } from "@/app/navigation"
import { Alert, Badge, Button, Field, Select, Textarea } from "@/components/ui"
import { protectedQueryKey } from "@/queryClient"
import { newIdempotencyKey } from "@/features/student-assessment/presentation"
import {
  Eyebrow,
  StudentRouteError,
  StudentRouteLoading
} from "@/features/student-shared/StudentRouteState"
import { humanize, statusTone } from "@/features/student-shared/presentation"
import { useProtectedQueryGuard } from "@/features/student-shared/useProtectedQueryGuard"

export default function MentorStudentRoute({
  principal,
  studentId
}: {
  principal: Principal
  studentId: number
}) {
  const api = useApiClient()
  const queryClient = useQueryClient()
  const studentKey = protectedQueryKey(principal.actor_id, "mentor-student", studentId)
  const interactionsKey = protectedQueryKey(
    principal.actor_id,
    "mentor-student-interactions",
    studentId
  )
  const student = useQuery({
    queryFn: () => api.readMentorStudent(studentId),
    queryKey: studentKey,
    retry: shouldRetryApiRequest
  })
  const interactions = useQuery({
    queryFn: () => api.readMentorInteractions(studentId),
    queryKey: interactionsKey,
    retry: shouldRetryApiRequest
  })
  const [interactionType, setInteractionType] =
    useState<MentorInteractionInput["interaction_type"]>("check_in")
  const [visibility, setVisibility] =
    useState<MentorInteractionInput["visibility"]>("mentor_private")
  const [note, setNote] = useState("")
  const [studentSummary, setStudentSummary] = useState("")
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    newIdempotencyKey("mentor-interaction")
  )
  const record = useMutation({
    mutationFn: (input: MentorInteractionInput) =>
      api.recordMentorInteraction(studentId, input, idempotencyKey),
    onSuccess: () => {
      setIdempotencyKey(newIdempotencyKey("mentor-interaction"))
      setNote("")
      setStudentSummary("")
      void queryClient.invalidateQueries({ queryKey: interactionsKey })
      void queryClient.invalidateQueries({
        queryKey: protectedQueryKey(principal.actor_id, "mentor-roster")
      })
    }
  })
  const error = student.error ?? interactions.error
  const guard = useProtectedQueryGuard(principal.actor_id, error)
  if (guard.redirectTo) return <Redirect to={guard.redirectTo} />

  const submit = () => {
    const normalizedNote = note.trim()
    const normalizedSummary = studentSummary.trim()
    if (normalizedNote.length < 10 || (visibility === "student_shared" && !normalizedSummary)) return
    record.mutate({
      channel: visibility === "student_shared" ? "student_portal" : "internal",
      interaction_type: interactionType,
      note: normalizedNote,
      student_summary: visibility === "student_shared" ? normalizedSummary : "",
      visibility
    })
  }

  return (
    <AppShell principal={principal}>
      {student.isPending || interactions.isPending ? (
        <StudentRouteLoading eyebrow="Mentor workspace" title="Student context" />
      ) : null}
      {error && (!student.data || !interactions.data) ? (
        <StudentRouteError
          error={error}
          eyebrow="Mentor workspace"
          notFoundMessage="This student is not assigned to your mentor identity."
          notFoundTitle="Student not found"
          retry={() => {
            void student.refetch()
            void interactions.refetch()
          }}
        />
      ) : null}
      {student.data && interactions.data ? (
        <div className="route-enter">
          <header className="border-b border-slate-200 pb-8">
            <Link
              className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-950"
              href="/mentor"
            >
              <ArrowLeft aria-hidden="true" size={16} /> Back to roster
            </Link>
            <Eyebrow>Assigned student</Eyebrow>
            <RouteHeading className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              {student.data.student.display_name}
            </RouteHeading>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              {student.data.student.program_name || "Program not provided"}. Record only the
              minimum support context needed for this student.
            </p>
          </header>

          <div className="grid gap-10 pt-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(19rem,0.65fr)]">
            <div className="space-y-10">
              <section aria-labelledby="interaction-heading">
                <div className="flex items-center gap-3">
                  <MessageSquareText aria-hidden="true" className="text-amber-700" size={20} />
                  <h2 className="text-xl font-semibold" id="interaction-heading">
                    Record an interaction
                  </h2>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Privacy defaults to mentor-only. A shared summary is visible to the student.
                </p>
                {record.isSuccess ? (
                  <Alert className="mt-5" tone="success">
                    Interaction recorded
                  </Alert>
                ) : null}
                {record.error ? (
                  <Alert className="mt-5" tone="danger">
                    The interaction could not be recorded. Retry keeps the same request identity.
                  </Alert>
                ) : null}
                <form
                  className="mt-6 space-y-5 border-y border-slate-200 py-6"
                  onSubmit={(event) => {
                    event.preventDefault()
                    submit()
                  }}
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Interaction type" labelProps={{ htmlFor: "interaction-type" }}>
                      <Select
                        id="interaction-type"
                        onChange={(event) =>
                          setInteractionType(
                            event.target.value as MentorInteractionInput["interaction_type"]
                          )
                        }
                        value={interactionType}
                      >
                        <option value="check_in">Check in</option>
                        <option value="study_plan">Study plan</option>
                        <option value="outreach">Outreach</option>
                        <option value="escalation">Escalation</option>
                      </Select>
                    </Field>
                    <Field label="Visibility" labelProps={{ htmlFor: "interaction-visibility" }}>
                      <Select
                        id="interaction-visibility"
                        onChange={(event) => {
                          setVisibility(event.target.value as MentorInteractionInput["visibility"])
                          record.reset()
                        }}
                        value={visibility}
                      >
                        <option value="mentor_private">Mentor private</option>
                        <option value="student_shared">Student shared</option>
                      </Select>
                    </Field>
                  </div>
                  <Field
                    help="This note is never included in the student's support history."
                    label="Private mentor note"
                    labelProps={{ htmlFor: "mentor-note" }}
                  >
                    <Textarea
                      id="mentor-note"
                      maxLength={4000}
                      minLength={10}
                      onChange={(event) => {
                        setNote(event.target.value)
                        record.reset()
                      }}
                      required
                      value={note}
                    />
                  </Field>
                  {visibility === "student_shared" ? (
                    <Field
                      help="Write a concise action or agreement without private case notes."
                      label="Student-visible summary"
                      labelProps={{ htmlFor: "student-summary" }}
                    >
                      <Textarea
                        id="student-summary"
                        maxLength={1000}
                        minLength={10}
                        onChange={(event) => {
                          setStudentSummary(event.target.value)
                          record.reset()
                        }}
                        required
                        value={studentSummary}
                      />
                    </Field>
                  ) : null}
                  <Button disabled={record.isPending} type="submit">
                    {record.isPending ? "Recording…" : "Record interaction"}
                  </Button>
                </form>
              </section>

              <section aria-labelledby="history-heading">
                <h2 className="text-xl font-semibold" id="history-heading">
                  Interaction history
                </h2>
                <ol className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
                  {interactions.data.items.map((interaction) => (
                    <li className="py-5" key={interaction.id}>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{humanize(interaction.interaction_type)}</p>
                        <Badge tone={interaction.visibility === "student_shared" ? "info" : "neutral"}>
                          {humanize(interaction.visibility)}
                        </Badge>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-700">{interaction.note}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <aside aria-labelledby="course-context-heading">
              <div className="flex items-center gap-3">
                <BookOpen aria-hidden="true" className="text-amber-700" size={20} />
                <h2 className="text-xl font-semibold" id="course-context-heading">
                  Course context
                </h2>
              </div>
              <ul className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
                {student.data.courses.map((course) => (
                  <li className="py-5" key={course.id}>
                    <p className="font-semibold">
                      {course.code} · {course.title}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge tone={statusTone(course.status)}>{humanize(course.status)}</Badge>
                      <span className="text-sm text-slate-600">{course.term_label}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      ) : null}
    </AppShell>
  )
}
