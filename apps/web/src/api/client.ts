import type { ZodType } from "zod"
import {
  principalEnvelopeSchema,
  type CourseWorkspace,
  type AssessmentAttempt,
  type AssessmentList,
  type AttemptMutation,
  type EvaluationDecision,
  type EvaluationDecisionInput,
  type EvaluationQueue,
  type EvaluationSubmission,
  type Principal,
  type StudentLearningContext,
  type StudentMastery,
  type StudentDashboard,
  type SubmissionMutation
} from "./contracts"
import { ApiError, type ApiErrorKind } from "./errors"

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

async function loadLearningContracts(): Promise<typeof import("./learningContracts")> {
  try {
    return await import("./learningContracts")
  } catch {
    throw new ApiError("offline", "Night Owl could not load the learning workspace.")
  }
}

async function loadAssessmentContracts(): Promise<typeof import("./assessmentContracts")> {
  try {
    return await import("./assessmentContracts")
  } catch {
    throw new ApiError("offline", "Night Owl could not load the assessment workspace.")
  }
}

function requirePositiveId(value: number, resource: string) {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new ApiError("not-found", `The requested ${resource} was not found.`, 404)
  }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    throw new ApiError("contract", "The learning service returned unreadable data.")
  }
}

async function readErrorMessage(response: Response, kind: ApiErrorKind): Promise<string> {
  const fallback = {
    unauthenticated: "Your session has ended. Sign in again.",
    forbidden: "You do not have permission to open this workspace.",
    "not-found": "The requested academic record was not found.",
    offline: "Night Owl could not reach the learning service.",
    server: "The learning service is temporarily unavailable.",
    contract: "The learning service returned an invalid response."
  }[kind]

  try {
    const body = (await response.json()) as { error?: { message?: unknown } }
    return typeof body.error?.message === "string" && body.error.message.trim()
      ? body.error.message
      : fallback
  } catch {
    return fallback
  }
}
