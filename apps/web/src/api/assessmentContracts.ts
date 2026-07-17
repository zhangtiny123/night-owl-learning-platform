import { z } from "zod"
import { envelope } from "./contracts"

const attemptSummarySchema = z
  .object({
    attempt_number: z.number().int().positive(),
    id: z.number().int().positive(),
    state: z.string().min(1)
  })
  .strict()

const assessmentSchema = z
  .object({
    assessment_type: z.string().min(1),
    competency_keys: z.array(z.string().min(1)),
    course_code: z.string().min(1),
    course_id: z.number().int().positive(),
    id: z.number().int().positive(),
    latest_attempt: attemptSummarySchema.nullable(),
    title: z.string().min(1)
  })
  .strict()

const artifactSchema = z
  .object({
    byte_size: z.number().int().positive(),
    content_type: z.string().min(1),
    display_name: z.string().min(1),
    id: z.string().uuid(),
    state: z.string().min(1)
  })
  .strict()

const submissionSummarySchema = z
  .object({
    artifacts: z.array(artifactSchema).min(1).max(3),
    id: z.number().int().positive(),
    processing_state: z.string().min(1),
    state: z.string().min(1),
    submitted_at: z.string().datetime({ offset: true }),
    version_number: z.number().int().positive()
  })
  .strict()

const scoreSchema = z.string().regex(/^\d{1,3}\.\d{2}$/)

const assessmentAttemptSchema = z
  .object({
    assessment_id: z.number().int().positive(),
    assessment_title: z.string().min(1),
    attempt_number: z.number().int().positive(),
    competency_state: z.string().nullable(),
    course_code: z.string().min(1),
    course_id: z.number().int().positive(),
    feedback_summary: z.string().nullable(),
    id: z.number().int().positive(),
    latest_submission: submissionSummarySchema.nullable(),
    normalized_score: scoreSchema.nullable(),
    notification_state: z.string().nullable(),
    result_recorded_at: z.string().datetime({ offset: true }).nullable(),
    result_status: z.string(),
    state: z.string().min(1)
  })
  .strict()

const attemptMutationSchema = z
  .object({
    assessment_id: z.number().int().positive(),
    attempt_number: z.number().int().positive(),
    id: z.number().int().positive(),
    state: z.string().min(1)
  })
  .strict()

const submissionMutationSchema = z
  .object({
    artifact_ids: z.array(z.string().uuid()).min(1).max(3),
    attempt_id: z.number().int().positive(),
    id: z.number().int().positive(),
    processing_state: z.string().min(1),
    state: z.string().min(1),
    submitted_at: z.string().datetime({ offset: true })
  })
  .strict()

const evaluationQueueItemSchema = z
  .object({
    artifact_count: z.number().int().nonnegative(),
    assessment_title: z.string().min(1),
    course_code: z.string().min(1),
    decision_outcome: z.string().nullable(),
    evidence_id: z.number().int().positive(),
    source_ref: z.string().min(1),
    state: z.string().min(1),
    student_ref: z.string().min(1),
    submission_id: z.number().int().nonnegative(),
    updated_at: z.string().datetime({ offset: true })
  })
  .strict()

const evaluationArtifactSchema = artifactSchema
  .omit({ state: true })
  .extend({
    download_url: z.string().regex(/^\/api\/v1\/assessment-artifacts\/[0-9a-f-]+$/i)
  })
  .strict()

const rubricDimensionSchema = z
  .object({
    description: z.string(),
    key: z.string().min(1),
    label: z.string().min(1)
  })
  .strict()

const evaluationSubmissionSchema = z
  .object({
    artifacts: z.array(evaluationArtifactSchema).min(1).max(3),
    assessment_title: z.string().min(1),
    course_code: z.string().min(1),
    decision_outcome: z.string().nullable(),
    decision_score: scoreSchema.nullable(),
    evidence_id: z.number().int().positive(),
    feedback: z.string().nullable(),
    rubric: z.array(rubricDimensionSchema).min(1),
    state: z.string().min(1),
    student_ref: z.string().min(1),
    submission_id: z.number().int().positive()
  })
  .strict()

const evaluationDecisionSchema = z
  .object({
    decided_at: z.string().datetime({ offset: true }),
    evidence_id: z.number().int().positive(),
    feedback: z.string().min(1),
    id: z.number().int().positive(),
    normalized_score: scoreSchema,
    notification_state: z.string().min(1),
    outcome: z.string().min(1)
  })
  .strict()

function counted<T extends z.ZodTypeAny>(item: T) {
  return z
    .object({ count: z.number().int().nonnegative(), items: z.array(item) })
    .strict()
    .superRefine((value, context) => {
      if (value.count !== value.items.length) {
        context.addIssue({ code: z.ZodIssueCode.custom, message: "Count must match items." })
      }
    })
}

export const assessmentListEnvelopeSchema = envelope(counted(assessmentSchema))
export const assessmentAttemptEnvelopeSchema = envelope(assessmentAttemptSchema)
export const attemptMutationEnvelopeSchema = envelope(attemptMutationSchema)
export const submissionMutationEnvelopeSchema = envelope(submissionMutationSchema)
export const evaluationQueueEnvelopeSchema = envelope(counted(evaluationQueueItemSchema))
export const evaluationSubmissionEnvelopeSchema = envelope(evaluationSubmissionSchema)
export const evaluationDecisionEnvelopeSchema = envelope(evaluationDecisionSchema)

export type AssessmentList = z.infer<typeof assessmentListEnvelopeSchema>["data"]
export type AssessmentAttempt = z.infer<typeof assessmentAttemptSchema>
export type AttemptMutation = z.infer<typeof attemptMutationSchema>
export type SubmissionMutation = z.infer<typeof submissionMutationSchema>
export type EvaluationQueue = z.infer<typeof evaluationQueueEnvelopeSchema>["data"]
export type EvaluationSubmission = z.infer<typeof evaluationSubmissionSchema>
export type EvaluationDecision = z.infer<typeof evaluationDecisionSchema>
export type EvaluationDecisionInput = {
  feedback: string
  normalized_score: string
  outcome: "passed" | "not_passed" | "revision_needed"
  rubric: Array<{ key: string; status: "met" | "not_met" }>
}
