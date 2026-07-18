import { z } from "zod";

const principalSchema = z.object({
  subject: z.string().min(1),
  actor_id: z.string().min(1),
  role: z.string().min(1),
  permissions: z.array(z.string())
}).strict();

export function envelope<T extends z.ZodTypeAny>(data: T) {
  return z.object({
    api_version: z.literal("v1"),
    data
  }).strict();
}

export const principalEnvelopeSchema = envelope(principalSchema);

export type Principal = z.infer<typeof principalSchema>;
export type {
  CompetencyMastery,
  CourseSummary,
  CourseWorkspace,
  StudentDashboard,
  StudentLearningContext,
  StudentMastery
} from "./learningContracts";
export type {
  AssessmentAttempt,
  AssessmentList,
  AttemptMutation,
  EvaluationDecision,
  EvaluationDecisionInput,
  EvaluationQueue,
  EvaluationSubmission,
  SubmissionMutation
} from "./assessmentContracts";
export type {
  MentorInteractionInput,
  MentorInteractionMutation,
  MentorInteractions,
  MentorRoster,
  MentorStudent,
  SharedSupport
} from "./mentorContracts";
export type {
  AuditFilters,
  AuditList,
  DeadLetterReplay,
  OutboxRetry,
  PlatformHealth
} from "./operationsContracts";
