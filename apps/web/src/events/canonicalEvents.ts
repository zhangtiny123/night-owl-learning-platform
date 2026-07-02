export const canonicalEventTypes = [
  "student.logged_in",
  "student.dashboard_viewed",
  "degree_plan.viewed",
  "degree_plan.course_added",
  "degree_plan.course_completed",
  "degree_plan.acceleration_requested",
  "degree_plan.acceleration_approved",
  "course.opened",
  "learning_unit.started",
  "learning_unit.completed",
  "resource.viewed",
  "assessment.eligibility_checked",
  "assessment.scheduled",
  "assessment.started",
  "assessment.submitted",
  "assessment.result_received",
  "assessment.coaching_report_available",
  "assessment.retake_requested",
  "assessment.appeal_requested",
  "competency.state_changed",
  "mentor.student_contacted",
  "instructor.study_plan_recommended",
  "support.case_created",
  "support.case_resolved",
  "notification.sent",
  "integration.request_failed"
] as const;

export type CanonicalEventType = (typeof canonicalEventTypes)[number];

export type CanonicalEvent = {
  event_id: string;
  event_type: CanonicalEventType;
  actor_id: string;
  subject_id: string;
  timestamp: string;
  source_service: string;
  correlation_id: string;
  schema_version: "1.0.0";
  payload?: Record<string, string | number | boolean>;
};

export type AuditLogEvent = {
  event: CanonicalEventType;
  actor: string;
  subject: string;
  time: string;
};

export function createCanonicalEvent(input: {
  eventType: CanonicalEventType;
  actorId: string;
  subjectId: string;
  timestamp: string;
  sourceService: string;
  correlationId: string;
  payload?: CanonicalEvent["payload"];
}): CanonicalEvent {
  return {
    event_id: globalThis.crypto?.randomUUID?.() ?? `00000000-0000-4000-8000-${Math.random().toString(16).slice(2, 14).padEnd(12, "0")}`,
    event_type: input.eventType,
    actor_id: input.actorId,
    subject_id: input.subjectId,
    timestamp: input.timestamp,
    source_service: input.sourceService,
    correlation_id: input.correlationId,
    schema_version: "1.0.0",
    ...(input.payload ? { payload: input.payload } : {})
  };
}

export function canonicalEventToAuditLog(event: CanonicalEvent): AuditLogEvent {
  return {
    event: event.event_type,
    actor: event.actor_id,
    subject: event.subject_id,
    time: event.timestamp
  };
}

export function isCanonicalEventType(eventType: string): eventType is CanonicalEventType {
  return canonicalEventTypes.includes(eventType as CanonicalEventType);
}
