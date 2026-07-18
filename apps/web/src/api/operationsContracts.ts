import { z } from "zod"
import { envelope } from "./contracts"

const outboxStateSchema = z.enum([
  "pending",
  "publishing",
  "failed",
  "dead_lettered",
  "published"
])

const operationalOutboxItemSchema = z
  .object({
    attempt_count: z.number().int().nonnegative(),
    event_id: z.string().uuid(),
    event_type: z.string().min(1),
    last_error_code: z.string(),
    next_attempt_at: z.string().datetime({ offset: true }),
    outbox_id: z.number().int().positive(),
    replay_count: z.number().int().nonnegative(),
    state: outboxStateSchema
  })
  .strict()

const platformHealthSchema = z
  .object({
    checked_at: z.string().datetime({ offset: true }),
    checks: z.array(
      z
        .object({
          name: z.string().min(1),
          status: z.enum(["up", "down"]),
          status_code: z.number().int().nullable()
        })
        .strict()
    ),
    event_delivery: z
      .object({
        actionable: z.array(operationalOutboxItemSchema),
        counts: z
          .object({
            dead_lettered: z.number().int().nonnegative(),
            failed: z.number().int().nonnegative(),
            pending: z.number().int().nonnegative(),
            published: z.number().int().nonnegative(),
            publishing: z.number().int().nonnegative()
          })
          .strict(),
        status: z.enum(["healthy", "degraded"])
      })
      .strict(),
    status: z.enum(["ready", "degraded"])
  })
  .strict()

const auditRecordSchema = z
  .object({
    action: z.string().min(1),
    actor_id: z.string().min(1),
    correlation_id: z.string().min(1),
    id: z.number().int().positive(),
    new_state: z.record(z.string(), z.unknown()),
    previous_state: z.record(z.string(), z.unknown()),
    reason: z.string(),
    source_system: z.string().min(1),
    subject_id: z.string().min(1),
    timestamp: z.string().datetime({ offset: true })
  })
  .strict()

export const platformHealthEnvelopeSchema = envelope(platformHealthSchema)
export const outboxRetryEnvelopeSchema = envelope(
  z
    .object({
      audit_id: z.number().int().positive(),
      outbox: operationalOutboxItemSchema,
      replayed: z.boolean()
    })
    .strict()
)
export const deadLetterReplayEnvelopeSchema = envelope(
  z
    .object({
      audit_ids: z.array(z.number().int().positive()),
      discarded: z.number().int().nonnegative(),
      invalid: z.number().int().nonnegative(),
      received: z.number().int().nonnegative(),
      requeued: z.number().int().nonnegative()
    })
    .strict()
)
export const auditListEnvelopeSchema = envelope(
  z
    .object({ count: z.number().int().nonnegative(), items: z.array(auditRecordSchema) })
    .strict()
    .superRefine((value, context) => {
      if (value.count !== value.items.length) {
        context.addIssue({ code: z.ZodIssueCode.custom, message: "Count must match items." })
      }
    })
)

export type PlatformHealth = z.infer<typeof platformHealthSchema>
export type OutboxRetry = z.infer<typeof outboxRetryEnvelopeSchema>["data"]
export type DeadLetterReplay = z.infer<typeof deadLetterReplayEnvelopeSchema>["data"]
export type AuditList = z.infer<typeof auditListEnvelopeSchema>["data"]
export type AuditFilters = { action?: string; q?: string; sourceSystem?: string }
