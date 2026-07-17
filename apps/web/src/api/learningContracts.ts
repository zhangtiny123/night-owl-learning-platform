import { z } from "zod";
import { envelope } from "./contracts";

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
  href: z.string()
    .regex(/^\/student\/courses\/[1-9]\d*$/, "Next actions must target an owned course route.")
    .refine((href) => Number.isSafeInteger(Number(href.slice("/student/courses/".length))), "Course ID must be safe.")
}).strict();

const dashboardSchema = z.object({
  student: studentSchema,
  degree_plan: degreePlanSchema,
  progress: progressSchema,
  next_action: nextActionSchema.nullable()
}).strict();

const competencySummarySchema = z.object({
  key: z.string().min(1),
  title: z.string().min(1),
  plain_language: z.string()
}).strict();

const learningUnitSchema = z.object({
  key: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  competencies: z.array(competencySummarySchema)
}).strict();

const assessmentLinkSchema = z.object({
  id: z.number().int(),
  title: z.string().min(1),
  assessment_type: z.string().min(1)
}).strict();

const courseDetailSchema = z.object({
  id: z.number().int(),
  code: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  status: z.string().min(1),
  term_label: z.string(),
  competencies: z.array(competencySummarySchema),
  learning_units: z.array(learningUnitSchema),
  assessments: z.array(assessmentLinkSchema)
}).strict();

const providerStatusSchema = z.enum(["available", "degraded"]);

function providerSchema<T extends "school-sis" | "school-lms">(id: T) {
  return z.object({
    id: z.literal(id),
    status: providerStatusSchema,
    stale: z.literal(false),
    message: z.string().nullable()
  }).strict();
}

const learningContextSchema = z.object({
  academic_context: z.object({
    enrollment_status: z.string().nullable(),
    academic_standing: z.string().nullable(),
    effective_term_id: z.string().nullable()
  }).strict(),
  courses: z.array(courseSummarySchema),
  provider: providerSchema("school-sis")
}).strict();

function isSafeResourceHref(href: string) {
  if (/\s/.test(href)) return false;
  if (href.startsWith("/school-content/")) {
    try {
      const parsed = new URL(href, "https://night-owl.invalid");
      let decodedPath = parsed.pathname;
      let stable = false;
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const expandedPath = decodeURIComponent(decodedPath);
        if (expandedPath === decodedPath) {
          stable = true;
          break;
        }
        decodedPath = expandedPath;
      }
      return parsed.origin === "https://night-owl.invalid"
        && parsed.pathname.startsWith("/school-content/")
        && !parsed.search
        && !parsed.hash
        && stable
        && !decodedPath.includes("\\")
        && !decodedPath.split("/").includes("..");
    } catch {
      return false;
    }
  }
  try {
    const parsed = new URL(href);
    return parsed.protocol === "https:"
      && Boolean(parsed.hostname)
      && !parsed.username
      && !parsed.password;
  } catch {
    return false;
  }
}

const safeResourceHrefSchema = z.string().refine(isSafeResourceHref, "Resource links must use a controlled destination.");

const workspaceUnitSchema = learningUnitSchema.extend({
  resources: z.array(z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    resource_type: z.enum(["reading", "video", "lab", "practice", "other"]),
    href: safeResourceHrefSchema
  }).strict())
}).strict();

const courseWorkspaceSchema = z.object({
  course: courseDetailSchema,
  learning_units: z.array(workspaceUnitSchema),
  provider: providerSchema("school-lms")
}).strict();

const masteryProofSchema = z.object({
  evidence_id: z.number().int(),
  source_ref: z.string().min(1),
  demonstrated_at: z.string().datetime({ offset: true }),
  source_system: z.string().min(1),
  correlation_id: z.string().min(1),
  evidence_hash: z.string().length(64)
}).strict();

const masteryListSchema = z.object({
  items: z.array(z.object({
    key: z.string().min(1),
    title: z.string().min(1),
    state: z.string().min(1),
    proof: masteryProofSchema.nullable()
  }).strict()),
  count: z.number().int().nonnegative()
}).strict().superRefine((value, context) => {
  if (value.count !== value.items.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: "Mastery count must match the item list." });
  }
});

export const dashboardEnvelopeSchema = envelope(dashboardSchema);
export const learningContextEnvelopeSchema = envelope(learningContextSchema);
export const courseWorkspaceEnvelopeSchema = envelope(courseWorkspaceSchema);
export const masteryListEnvelopeSchema = envelope(masteryListSchema);

export type StudentDashboard = z.infer<typeof dashboardSchema>;
export type CourseSummary = z.infer<typeof courseSummarySchema>;
export type StudentLearningContext = z.infer<typeof learningContextSchema>;
export type CourseWorkspace = z.infer<typeof courseWorkspaceSchema>;
export type CompetencyMastery = z.infer<typeof masteryListSchema>["items"][number];
export type StudentMastery = z.infer<typeof masteryListSchema>;
