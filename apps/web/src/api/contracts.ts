import { z } from "zod";

const principalSchema = z.object({
  subject: z.string().min(1),
  actor_id: z.string().min(1),
  role: z.string().min(1),
  permissions: z.array(z.string())
}).strict();

const studentSchema = z.object({
  external_ref: z.string().min(1),
  display_name: z.string().min(1),
  program_code: z.string().nullable(),
  program_title: z.string()
}).strict();

const courseSummarySchema = z.object({
  id: z.number().int(),
  code: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  status: z.string().min(1),
  term_label: z.string(),
  blocker_reason: z.string()
}).strict();

const degreePlanSchema = z.object({
  id: z.number().int(),
  program_code: z.string().nullable(),
  program_title: z.string(),
  active: z.boolean(),
  items: z.array(courseSummarySchema)
}).strict();

const progressSchema = z.object({
  completed_courses: z.number().int().nonnegative(),
  total_courses: z.number().int().nonnegative(),
  completion_percent: z.number().int().min(0).max(100)
}).strict();

const nextActionSchema = z.object({
  kind: z.string().min(1),
  label: z.string().min(1),
  href: z.string().min(1)
}).strict();

const dashboardSchema = z.object({
  student: studentSchema,
  degree_plan: degreePlanSchema,
  progress: progressSchema,
  next_action: nextActionSchema.nullable()
}).strict();

function envelope<T extends z.ZodTypeAny>(data: T) {
  return z.object({
    api_version: z.literal("v1"),
    data
  }).strict();
}

export const principalEnvelopeSchema = envelope(principalSchema);
export const dashboardEnvelopeSchema = envelope(dashboardSchema);

export type Principal = z.infer<typeof principalSchema>;
export type StudentDashboard = z.infer<typeof dashboardSchema>;
export type CourseSummary = z.infer<typeof courseSummarySchema>;
