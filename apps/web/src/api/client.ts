import type { ZodType } from "zod"
import {
  principalEnvelopeSchema,
  type AuditFilters,
  type AuditList,
  type AssessmentAttempt,
  type AssessmentList,
  type AttemptMutation,
  type CourseWorkspace,
  type DeadLetterReplay,
  type EvaluationDecision,
  type EvaluationDecisionInput,
  type EvaluationQueue,
  type EvaluationSubmission,
  type MentorInteractionInput,
  type MentorInteractionMutation,
  type MentorInteractions,
  type MentorRoster,
  type MentorStudent,
  type OutboxRetry,
  type PlatformHealth,
  type Principal,
  type SharedSupport,
  type StudentDashboard,
  type StudentLearningContext,
  type StudentMastery,
  type SubmissionMutation
} from "./contracts"
import {
  loadAssessmentContracts,
  loadLearningContracts,
  loadMentorContracts,
  loadOperationsContracts
} from "./contractLoaders"
import { ApiError, type ApiErrorKind } from "./errors"
import { readErrorMessage, readJson } from "./response"

type AccessTokenProvider = () => Promise<string | null>
export type AccessFailureKind = "unauthenticated" | "forbidden"
type AccessFailureHandler = (kind: AccessFailureKind) => void

const errorKindByStatus: Partial<Record<number, ApiErrorKind>> = {
  401: "unauthenticated",
  403: "forbidden",
  404: "not-found"
}

export class NightOwlApiClient {
  private readonly getAccessToken: AccessTokenProvider
  private readonly fetchImpl: typeof fetch
  private readonly onAccessFailure: AccessFailureHandler

  constructor(
    getAccessToken: AccessTokenProvider,
    fetchImpl: typeof fetch = (...arguments_) => fetch(...arguments_),
    onAccessFailure: AccessFailureHandler = () => undefined
  ) {
    this.getAccessToken = getAccessToken
    this.fetchImpl = fetchImpl
    this.onAccessFailure = onAccessFailure
  }

  async readPrincipal(): Promise<Principal> {
    return this.request("/api/v1/me", principalEnvelopeSchema)
  }

  async readStudentDashboard(): Promise<StudentDashboard> {
    const { dashboardEnvelopeSchema } = await loadLearningContracts()
    return this.request("/api/v1/me/dashboard", dashboardEnvelopeSchema)
  }

  async readStudentLearningContext(): Promise<StudentLearningContext> {
    const { learningContextEnvelopeSchema } = await loadLearningContracts()
    return this.request("/api/v1/me/learning-context", learningContextEnvelopeSchema)
  }

  async readCourseWorkspace(courseId: number): Promise<CourseWorkspace> {
    if (!Number.isSafeInteger(courseId) || courseId < 1) {
      throw new ApiError("not-found", "The requested course workspace was not found.", 404)
    }
    const { courseWorkspaceEnvelopeSchema } = await loadLearningContracts()
    return this.request(`/api/v1/courses/${courseId}/workspace`, courseWorkspaceEnvelopeSchema)
  }

  async readStudentMastery(): Promise<StudentMastery> {
    const { masteryListEnvelopeSchema } = await loadLearningContracts()
    return this.request("/api/v1/me/mastery", masteryListEnvelopeSchema)
  }

  async readAssessments(): Promise<AssessmentList> {
    const { assessmentListEnvelopeSchema } = await loadAssessmentContracts()
    return this.request("/api/v1/assessments", assessmentListEnvelopeSchema)
  }

  async createOrContinueAttempt(assessmentId: number): Promise<AttemptMutation> {
    requirePositiveId(assessmentId, "assessment")
    const { attemptMutationEnvelopeSchema } = await loadAssessmentContracts()
    return this.request(
      `/api/v1/assessments/${assessmentId}/attempts`,
      attemptMutationEnvelopeSchema,
      { method: "POST" }
    )
  }

  async readAssessmentAttempt(attemptId: number): Promise<AssessmentAttempt> {
    requirePositiveId(attemptId, "assessment attempt")
    const { assessmentAttemptEnvelopeSchema } = await loadAssessmentContracts()
    return this.request(
      `/api/v1/me/assessment-attempts/${attemptId}`,
      assessmentAttemptEnvelopeSchema
    )
  }

  async submitAssessmentEvidence(
    attemptId: number,
    files: File[],
    idempotencyKey: string
  ): Promise<SubmissionMutation> {
    requirePositiveId(attemptId, "assessment attempt")
    const body = new FormData()
    files.forEach((file) => body.append("files", file))
    const { submissionMutationEnvelopeSchema } = await loadAssessmentContracts()
    return this.request(
      `/api/v1/me/assessment-attempts/${attemptId}/submissions`,
      submissionMutationEnvelopeSchema,
      { body, headers: { "Idempotency-Key": idempotencyKey }, method: "POST" }
    )
  }

  async readEvaluationQueue(): Promise<EvaluationQueue> {
    const { evaluationQueueEnvelopeSchema } = await loadAssessmentContracts()
    return this.request("/api/v1/evaluation/queue", evaluationQueueEnvelopeSchema)
  }

  async readEvaluationSubmission(submissionId: number): Promise<EvaluationSubmission> {
    requirePositiveId(submissionId, "evaluation submission")
    const { evaluationSubmissionEnvelopeSchema } = await loadAssessmentContracts()
    return this.request(
      `/api/v1/evaluation/submissions/${submissionId}`,
      evaluationSubmissionEnvelopeSchema
    )
  }

  async recordEvaluationDecision(
    submissionId: number,
    input: EvaluationDecisionInput,
    idempotencyKey: string
  ): Promise<EvaluationDecision> {
    requirePositiveId(submissionId, "evaluation submission")
    const { evaluationDecisionEnvelopeSchema } = await loadAssessmentContracts()
    return this.request(
      `/api/v1/evaluation/submissions/${submissionId}/decision`,
      evaluationDecisionEnvelopeSchema,
      {
        body: JSON.stringify(input),
        headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
        method: "POST"
      }
    )
  }

  async readMentorRoster(): Promise<MentorRoster> {
    const { mentorRosterEnvelopeSchema } = await loadMentorContracts()
    return this.request("/api/v1/mentor/roster", mentorRosterEnvelopeSchema)
  }

  async readMentorStudent(studentId: number): Promise<MentorStudent> {
    requirePositiveId(studentId, "student")
    const { mentorStudentEnvelopeSchema } = await loadMentorContracts()
    return this.request(`/api/v1/mentor/students/${studentId}`, mentorStudentEnvelopeSchema)
  }

  async readMentorInteractions(studentId: number): Promise<MentorInteractions> {
    requirePositiveId(studentId, "student")
    const { mentorInteractionListEnvelopeSchema } = await loadMentorContracts()
    return this.request(
      `/api/v1/mentor/students/${studentId}/interactions`,
      mentorInteractionListEnvelopeSchema
    )
  }

  async recordMentorInteraction(
    studentId: number,
    input: MentorInteractionInput,
    idempotencyKey: string
  ): Promise<MentorInteractionMutation> {
    requirePositiveId(studentId, "student")
    const { mentorInteractionMutationEnvelopeSchema } = await loadMentorContracts()
    return this.request(
      `/api/v1/mentor/students/${studentId}/interactions`,
      mentorInteractionMutationEnvelopeSchema,
      {
        body: JSON.stringify(input),
        headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
        method: "POST"
      }
    )
  }

  async readStudentSupport(): Promise<SharedSupport> {
    const { sharedSupportEnvelopeSchema } = await loadMentorContracts()
    return this.request("/api/v1/me/mentor-interactions", sharedSupportEnvelopeSchema)
  }

  async readPlatformHealth(): Promise<PlatformHealth> {
    const { platformHealthEnvelopeSchema } = await loadOperationsContracts()
    return this.request("/api/v1/admin/platform-health", platformHealthEnvelopeSchema)
  }

  async retryOutbox(
    outboxId: number,
    reason: string,
    idempotencyKey: string
  ): Promise<OutboxRetry> {
    requirePositiveId(outboxId, "integration event")
    const { outboxRetryEnvelopeSchema } = await loadOperationsContracts()
    return this.request(
      `/api/v1/admin/integration-outbox/${outboxId}/retry`,
      outboxRetryEnvelopeSchema,
      {
        body: JSON.stringify({ reason }),
        headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
        method: "POST"
      }
    )
  }

  async replayDeadLetters(reason: string, limit = 10): Promise<DeadLetterReplay> {
    const { deadLetterReplayEnvelopeSchema } = await loadOperationsContracts()
    return this.request("/api/v1/admin/integration-dlq/replay", deadLetterReplayEnvelopeSchema, {
      body: JSON.stringify({ limit, reason }),
      headers: { "Content-Type": "application/json" },
      method: "POST"
    })
  }

  async readAuditEvents(filters: AuditFilters = {}): Promise<AuditList> {
    const { auditListEnvelopeSchema } = await loadOperationsContracts()
    const parameters = new URLSearchParams({ limit: "50" })
    if (filters.q) parameters.set("q", filters.q)
    if (filters.action) parameters.set("action", filters.action)
    if (filters.sourceSystem) parameters.set("source_system", filters.sourceSystem)
    return this.request(`/api/v1/admin/audit-events?${parameters}`, auditListEnvelopeSchema)
  }

  async downloadAssessmentArtifact(artifactId: string): Promise<Blob> {
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(artifactId)) {
      throw new ApiError("not-found", "The requested assessment artifact was not found.", 404)
    }
    const response = await this.authorizedFetch(`/api/v1/assessment-artifacts/${artifactId}`, {
      headers: { Accept: "application/octet-stream" },
      method: "GET"
    })
    return response.blob()
  }

  private async request<T>(
    path: string,
    schema: ZodType<{ api_version: "v1"; data: T }>,
    init: RequestInit = { method: "GET" }
  ): Promise<T> {
    const response = await this.authorizedFetch(path, init)
    const body = await readJson(response)
    const result = schema.safeParse(body)
    if (!result.success) {
      throw new ApiError("contract", "The learning service returned an invalid response.")
    }
    return result.data.data
  }

  private async authorizedFetch(path: string, init: RequestInit): Promise<Response> {
    let accessToken: string | null
    try {
      accessToken = await this.getAccessToken()
    } catch {
      throw new ApiError("offline", "Night Owl could not renew the identity session.")
    }
    if (!accessToken) {
      this.onAccessFailure("unauthenticated")
      throw new ApiError("unauthenticated", "Your session has ended. Sign in again.", 401)
    }

    let response: Response
    try {
      response = await this.fetchImpl(path, {
        ...init,
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
          ...Object.fromEntries(new Headers(init.headers).entries())
        }
      })
    } catch {
      throw new ApiError("offline", "Night Owl could not reach the learning service.")
    }

    if (!response.ok) {
      const kind = errorKindByStatus[response.status] ?? "server"
      const message = await readErrorMessage(response, kind)
      if (kind === "unauthenticated" || kind === "forbidden") {
        this.onAccessFailure(kind)
      }
      throw new ApiError(kind, message, response.status)
    }

    const version = response.headers.get("X-API-Version")
    if (version !== "v1") {
      throw new ApiError("contract", "The learning service returned an unsupported API version.")
    }

    return response
  }
}

function requirePositiveId(value: number, resource: string) {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new ApiError("not-found", `The requested ${resource} was not found.`, 404)
  }
}
