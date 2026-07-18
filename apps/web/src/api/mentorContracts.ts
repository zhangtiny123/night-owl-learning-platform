import { z } from "zod"
import { envelope } from "./contracts"

const riskLevelSchema = z.enum(["critical", "high", "watch", "stable"])

const mentorRosterStudentSchema = z
  .object({
    active_course_code: z.string().nullable(),
    active_course_title: z.string().nullable(),
    assessment_state: z.string().nullable(),
    display_name: z.string().min(1),
    last_activity_at: z.string().datetime({ offset: true }).nullable(),
    last_contact_at: z.string().datetime({ offset: true }).nullable(),
    program_name: z.string(),
    risk_level: riskLevelSchema,
    risk_reasons: z.array(z.string()),
    student_id: z.number().int().positive(),
    student_ref: z.string().min(1)
  })
  .strict()

const mentorCourseContextSchema = z
  .object({
    code: z.string().min(1),
    id: z.number().int().positive(),
    status: z.string().min(1),
    term_label: z.string(),
    title: z.string().min(1)
  })
  .strict()

const mentorInteractionSchema = z
  .object({
    channel: z.string().min(1),
    delivery_status: z.string().min(1),
    id: z.number().int().positive(),
    interaction_type: z.string().min(1),
    mentor_name: z.string().min(1),
    note: z.string(),
    occurred_at: z.string().datetime({ offset: true }),
    student_id: z.number().int().positive(),
    student_summary: z.string(),
    visibility: z.enum(["mentor_private", "student_shared"])
  })
  .strict()

const sharedInteractionSchema = z
  .object({
    channel: z.string().min(1),
    delivery_status: z.string().min(1),
    id: z.number().int().positive(),
    interaction_type: z.string().min(1),
    mentor_name: z.string().min(1),
    occurred_at: z.string().datetime({ offset: true }),
    summary: z.string()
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

export const mentorRosterEnvelopeSchema = envelope(
  z
    .object({
      count: z.number().int().nonnegative(),
      items: z.array(mentorRosterStudentSchema),
      queue_count: z.number().int().nonnegative()
    })
    .strict()
    .superRefine((value, context) => {
      if (value.count !== value.items.length) {
        context.addIssue({ code: z.ZodIssueCode.custom, message: "Count must match items." })
      }
    })
)
export const mentorStudentEnvelopeSchema = envelope(
  z
    .object({ courses: z.array(mentorCourseContextSchema), student: mentorRosterStudentSchema })
    .strict()
)
export const mentorInteractionListEnvelopeSchema = envelope(counted(mentorInteractionSchema))
export const mentorInteractionMutationEnvelopeSchema = envelope(
  z.object({ interaction: mentorInteractionSchema, replayed: z.boolean() }).strict()
)
export const sharedSupportEnvelopeSchema = envelope(counted(sharedInteractionSchema))

export type MentorRoster = z.infer<typeof mentorRosterEnvelopeSchema>["data"]
export type MentorStudent = z.infer<typeof mentorStudentEnvelopeSchema>["data"]
export type MentorInteractions = z.infer<typeof mentorInteractionListEnvelopeSchema>["data"]
export type MentorInteractionMutation = z.infer<
  typeof mentorInteractionMutationEnvelopeSchema
>["data"]
export type SharedSupport = z.infer<typeof sharedSupportEnvelopeSchema>["data"]
export type MentorInteractionInput = {
  channel: "internal" | "student_portal"
  interaction_type: "check_in" | "study_plan" | "outreach" | "escalation"
  note: string
  student_summary: string
  visibility: "mentor_private" | "student_shared"
}
