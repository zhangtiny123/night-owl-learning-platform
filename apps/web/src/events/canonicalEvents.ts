import {
  REDACTED_LOG_VALUE,
  isDirectPiiField,
  redactLogRecord,
  redactSensitiveLogValue
} from "./logRedaction";

export const canonicalEventTypes = [
  "student.logged_in",
  "student.dashboard_viewed",
  "degree_plan.viewed",
  "degree_plan.course_added",
  "degree_plan.course_completed",
  "degree_plan.acceleration_requested",
  "degree_plan.acceleration_approved",
  "degree_plan.acceleration_denied",
  "degree_plan.acceleration_modified",
  "degree_plan.term_plan_modified",
  "course.opened",
  "learning_unit.started",
  "learning_unit.completed",
  "resource.viewed",
  "practice_activity.attempted",
  "assessment.eligibility_checked",
  "assessment.scheduled",
  "assessment.started",
  "assessment.submitted",
  "assessment.revision_requested",
  "assessment.revision_resubmitted",
  "assessment.integrity_concern_flagged",
  "assessment.result_received",
  "assessment.coaching_report_available",
  "assessment.retake_requested",
  "assessment.retake_approved",
  "assessment.appeal_requested",
  "assessment.appeal_decided",
  "competency.state_changed",
  "mentor.student_contacted",
  "mentor.approval_recorded",
  "mentor.follow_up_task_created",
  "instructor.study_plan_recommended",
  "support.case_created",
  "support.case_resolved",
  "notification.sent",
  "compliance.data_export_requested",
  "integration.data_resync_requested",
  "integration.async_workflow_queued",
  "integration.async_workflow_status_changed",
  "integration.health_reported",
  "integration.request_failed",
  "role.changed",
  "admin.action_recorded"
] as const;

export type CanonicalEventType = (typeof canonicalEventTypes)[number];

export const requiredCanonicalWorkflowEventTypes = [
  "student.logged_in",
  "course.opened",
  "learning_unit.started",
  "learning_unit.completed",
  "resource.viewed",
  "assessment.scheduled",
  "assessment.submitted",
  "assessment.result_received",
  "competency.state_changed",
  "mentor.student_contacted",
  "support.case_created"
] as const satisfies readonly CanonicalEventType[];

export const canonicalEventDomains = [
  "learning_activity",
  "assessment_result",
  "mentor_interaction",
  "progress_state",
  "support",
  "notification",
  "compliance",
  "integration",
  "identity_access",
  "administration"
] as const;

export type CanonicalEventDomain = (typeof canonicalEventDomains)[number];

export const canonicalObservableDomains = [
  "learning_activity",
  "assessment_result",
  "mentor_interaction",
  "progress_state"
] as const satisfies readonly CanonicalEventDomain[];

export const canonicalEventTypeDomains: Record<CanonicalEventType, CanonicalEventDomain> = {
  "student.logged_in": "learning_activity",
  "student.dashboard_viewed": "learning_activity",
  "degree_plan.viewed": "progress_state",
  "degree_plan.course_added": "progress_state",
  "degree_plan.course_completed": "progress_state",
  "degree_plan.acceleration_requested": "progress_state",
  "degree_plan.acceleration_approved": "progress_state",
  "degree_plan.acceleration_denied": "progress_state",
  "degree_plan.acceleration_modified": "progress_state",
  "degree_plan.term_plan_modified": "progress_state",
  "course.opened": "learning_activity",
  "learning_unit.started": "learning_activity",
  "learning_unit.completed": "learning_activity",
  "resource.viewed": "learning_activity",
  "practice_activity.attempted": "learning_activity",
  "assessment.eligibility_checked": "assessment_result",
  "assessment.scheduled": "assessment_result",
  "assessment.started": "assessment_result",
  "assessment.submitted": "assessment_result",
  "assessment.revision_requested": "assessment_result",
  "assessment.revision_resubmitted": "assessment_result",
  "assessment.integrity_concern_flagged": "assessment_result",
  "assessment.result_received": "assessment_result",
  "assessment.coaching_report_available": "assessment_result",
  "assessment.retake_requested": "assessment_result",
  "assessment.retake_approved": "assessment_result",
  "assessment.appeal_requested": "assessment_result",
  "assessment.appeal_decided": "assessment_result",
  "competency.state_changed": "progress_state",
  "mentor.student_contacted": "mentor_interaction",
  "mentor.approval_recorded": "mentor_interaction",
  "mentor.follow_up_task_created": "mentor_interaction",
  "instructor.study_plan_recommended": "mentor_interaction",
  "support.case_created": "support",
  "support.case_resolved": "support",
  "notification.sent": "notification",
  "compliance.data_export_requested": "compliance",
  "integration.data_resync_requested": "integration",
  "integration.async_workflow_queued": "integration",
  "integration.async_workflow_status_changed": "integration",
  "integration.health_reported": "integration",
  "integration.request_failed": "integration",
  "role.changed": "identity_access",
  "admin.action_recorded": "administration"
};

export type CanonicalEventState = Readonly<Record<string, string | number | boolean | null>>;
export type CanonicalEventPayload = Readonly<Record<string, string | number | boolean>>;

export const canonicalEventSchemaVersion = "1.0.0" as const;

export const canonicalEventSchemaContract = Object.freeze({
  schemaId: "https://night-owl.example/schemas/canonical-event.schema.json",
  version: canonicalEventSchemaVersion,
  versionPattern: "major.minor.patch",
  compatibility: "Additive changes require a minor version; breaking field or semantic changes require a major version.",
  definitionRoot: "packages/schemas/events/canonical-event.schema.json#/$defs",
  trace: "REQ-347:event-schema-versioning"
});

export const canonicalEventSchemaDefinitions = Object.freeze([
  {
    name: "EventIdentity",
    schemaPath: "packages/schemas/events/canonical-event.schema.json#/$defs/EventIdentity",
    fields: [
      "event_id",
      "event_type",
      "event_domain",
      "actor_id",
      "subject_id",
      "timestamp",
      "source_service",
      "correlation_id",
      "schema_version"
    ],
    trace: "REQ-385:event-identity-schema-definition"
  },
  {
    name: "EventState",
    schemaPath: "packages/schemas/events/canonical-event.schema.json#/$defs/EventState",
    fields: ["previous_state", "new_state"],
    trace: "REQ-385:event-state-schema-definition"
  },
  {
    name: "EventPayload",
    schemaPath: "packages/schemas/events/canonical-event.schema.json#/$defs/EventPayload",
    fields: ["payload", "reason"],
    trace: "REQ-385:event-payload-schema-definition"
  }
] as const);

export const canonicalEventSchemaFoundation = Object.freeze({
  trace: "REQ-612:event-schema-foundation",
  schemaId: canonicalEventSchemaContract.schemaId,
  schemaName: "CanonicalEvent",
  schemaVersion: canonicalEventSchemaVersion,
  definitionRoot: canonicalEventSchemaContract.definitionRoot,
  versionPattern: canonicalEventSchemaContract.versionPattern,
  compatibility: canonicalEventSchemaContract.compatibility,
  protectedFieldPolicy: "secret-and-pii-field-denylist",
  owner: "academic-platform",
  fields: [
    "schema_id",
    "schema_name",
    "schema_version",
    "version_pattern",
    "definition_root",
    "event_type_catalog",
    "event_domain_catalog",
    "required_fields",
    "protected_field_policy",
    "compatibility_policy",
    "owner",
    "active"
  ] as const
});

export type CanonicalEvent = Readonly<{
  event_id: string;
  event_type: CanonicalEventType;
  event_domain: CanonicalEventDomain;
  actor_id: string;
  subject_id: string;
  timestamp: string;
  source_service: string;
  correlation_id: string;
  previous_state: CanonicalEventState;
  new_state: CanonicalEventState;
  reason?: string;
  schema_version: typeof canonicalEventSchemaVersion;
  payload?: CanonicalEventPayload;
}>;

export const canonicalEventModelFoundation = Object.freeze({
  trace: "REQ-504:event-model-foundation",
  fields: [
    "event_id",
    "event_type",
    "event_domain",
    "actor_id",
    "subject_id",
    "timestamp",
    "source_service",
    "correlation_id",
    "schema_version",
    "previous_state",
    "new_state",
    "payload"
  ] as const satisfies readonly (keyof CanonicalEvent)[]
});

export const canonicalEventRequiredFields = [
  "event_id",
  "event_type",
  "actor_id",
  "subject_id",
  "timestamp",
  "source_service",
  "correlation_id",
  "schema_version"
] as const satisfies readonly (keyof CanonicalEvent)[];

export type AuditLogEvent = {
  event: CanonicalEventType;
  action: CanonicalEventType;
  domain: CanonicalEventDomain;
  actor: string;
  subject: string;
  time: string;
  sourceSystem: string;
  correlationId: string;
  previousState: CanonicalEvent["previous_state"];
  newState: CanonicalEvent["new_state"];
  reason?: string;
};

export type CanonicalEventReplayPlan = Readonly<{
  events: readonly CanonicalEvent[];
  accepted_event_ids: readonly string[];
  skipped_event_ids: readonly string[];
  duplicate_event_ids: readonly string[];
  processed_event_ids: readonly string[];
  trace: "REQ-348:consumer-safe-event-replay";
}>;

export function redactSensitiveLogRecord(record: CanonicalEventState) {
  return redactLogRecord(record) as CanonicalEventState;
}

export const canonicalEventSecretControls = Object.freeze({
  redactedValue: REDACTED_LOG_VALUE,
  protectedFields: [
    "authorization",
    "password",
    "passcode",
    "secret",
    "token",
    "api_key",
    "access_key",
    "session_id",
    "ssn"
  ],
  protectedTextPatterns: [
    "bearer token",
    "credential assignment",
    "email address",
    "social security number"
  ],
  trace: "REQ-345:secret-free-events"
});

export const canonicalEventPiiMinimizationControls = Object.freeze({
  redactedValue: REDACTED_LOG_VALUE,
  minimizedFields: [
    "email",
    "phone",
    "address",
    "birth_date",
    "ssn",
    "first_name",
    "last_name",
    "full_name",
    "legal_name",
    "student_name",
    "mentor_name",
    "username",
    "ip_address",
    "user_agent"
  ],
  minimizedTextPatterns: [
    "email address",
    "phone number",
    "social security number"
  ],
  trace: "REQ-371:events-minimize-pii"
});

export const canonicalEventReplayControls = Object.freeze({
  idempotencyKey: "event_id",
  ordering: "oldest-to-newest",
  duplicatePolicy: "Skip event IDs that were already processed or repeated in the replay batch.",
  trace: "REQ-348:consumer-safe-event-replay"
});

export function redactSensitiveEventRecord(record: CanonicalEventState): CanonicalEventState {
  return redactSensitiveLogRecord(record);
}

function minimizeEventReference(reference: string) {
  const minimizedReference = redactSensitiveLogValue("event_reference", reference);
  if (minimizedReference === reference) {
    return reference;
  }

  const [namespace] = reference.split(":", 1);
  return namespace && namespace !== reference ? `${namespace}:${REDACTED_LOG_VALUE}` : REDACTED_LOG_VALUE;
}

export function redactSensitiveEventPayload(payload: CanonicalEventPayload): CanonicalEventPayload {
  return Object.fromEntries(
    Object.entries(payload).filter(([key]) => !isDirectPiiField(key)).map(([key, value]) => {
      const redactedValue = redactSensitiveLogValue(key, value);
      return [key, redactedValue === null ? REDACTED_LOG_VALUE : redactedValue];
    })
  );
}

function redactSensitiveLogText(value: string) {
  return redactSensitiveLogValue("text", value) as string;
}

function freezeCanonicalEventState(record: CanonicalEventState | undefined): CanonicalEventState {
  return Object.freeze(redactSensitiveEventRecord(record ?? {}));
}

function freezeCanonicalEventPayload(payload: CanonicalEventPayload | undefined): CanonicalEventPayload | undefined {
  return payload ? Object.freeze(redactSensitiveEventPayload(payload)) : undefined;
}

export function freezeCanonicalEvent(event: CanonicalEvent): CanonicalEvent {
  return Object.freeze({
    ...event,
    previous_state: freezeCanonicalEventState(event.previous_state),
    new_state: freezeCanonicalEventState(event.new_state),
    ...(event.reason ? { reason: redactSensitiveLogText(event.reason) } : {}),
    ...(event.payload ? { payload: freezeCanonicalEventPayload(event.payload) } : {})
  });
}

export function appendCanonicalEvents(
  existingEvents: readonly CanonicalEvent[],
  eventsToAppend: readonly CanonicalEvent[]
): CanonicalEvent[] {
  return [...eventsToAppend.map(freezeCanonicalEvent), ...existingEvents];
}

function compareCanonicalEventsForReplay(left: CanonicalEvent, right: CanonicalEvent) {
  const timestampDifference = Date.parse(left.timestamp) - Date.parse(right.timestamp);

  if (timestampDifference !== 0) {
    return timestampDifference;
  }

  return left.event_id.localeCompare(right.event_id);
}

export function planCanonicalEventReplay(
  events: readonly CanonicalEvent[],
  processedEventIds: Iterable<string> = []
): CanonicalEventReplayPlan {
  const processedEventIdSet = new Set(processedEventIds);
  const acceptedEvents: CanonicalEvent[] = [];
  const acceptedEventIds: string[] = [];
  const skippedEventIds: string[] = [];
  const duplicateEventIds: string[] = [];

  for (const event of [...events].sort(compareCanonicalEventsForReplay)) {
    if (processedEventIdSet.has(event.event_id)) {
      skippedEventIds.push(event.event_id);
      duplicateEventIds.push(event.event_id);
      continue;
    }

    processedEventIdSet.add(event.event_id);
    acceptedEventIds.push(event.event_id);
    acceptedEvents.push(freezeCanonicalEvent(event));
  }

  return Object.freeze({
    events: Object.freeze(acceptedEvents),
    accepted_event_ids: Object.freeze(acceptedEventIds),
    skipped_event_ids: Object.freeze(skippedEventIds),
    duplicate_event_ids: Object.freeze(duplicateEventIds),
    processed_event_ids: Object.freeze([...processedEventIdSet]),
    trace: canonicalEventReplayControls.trace
  });
}

export function createCanonicalEvent(input: {
  eventType: CanonicalEventType;
  actorId: string;
  subjectId: string;
  timestamp: string;
  sourceService: string;
  correlationId: string;
  previousState?: CanonicalEvent["previous_state"];
  newState?: CanonicalEvent["new_state"];
  reason?: string;
  eventId?: string;
  payload?: CanonicalEvent["payload"];
}): CanonicalEvent {
  return freezeCanonicalEvent({
    event_id: input.eventId ?? globalThis.crypto?.randomUUID?.() ?? `00000000-0000-4000-8000-${Math.random().toString(16).slice(2, 14).padEnd(12, "0")}`,
    event_type: input.eventType,
    event_domain: canonicalEventTypeDomains[input.eventType],
    actor_id: minimizeEventReference(input.actorId),
    subject_id: minimizeEventReference(input.subjectId),
    timestamp: input.timestamp,
    source_service: input.sourceService,
    correlation_id: input.correlationId,
    previous_state: freezeCanonicalEventState(input.previousState),
    new_state: freezeCanonicalEventState(input.newState),
    ...(input.reason ? { reason: input.reason } : {}),
    schema_version: canonicalEventSchemaVersion,
    ...(input.payload ? { payload: freezeCanonicalEventPayload(input.payload) } : {})
  });
}

export function canonicalEventToAuditLog(event: CanonicalEvent): AuditLogEvent {
  return {
    event: event.event_type,
    action: event.event_type,
    domain: event.event_domain,
    actor: event.actor_id,
    subject: event.subject_id,
    time: event.timestamp,
    sourceSystem: event.source_service,
    correlationId: event.correlation_id,
    previousState: redactSensitiveLogRecord(event.previous_state),
    newState: redactSensitiveLogRecord(event.new_state),
    ...(event.reason ? { reason: redactSensitiveLogText(event.reason) } : {})
  };
}

export function isCanonicalEventType(eventType: string): eventType is CanonicalEventType {
  return canonicalEventTypes.includes(eventType as CanonicalEventType);
}

export function isObservableCanonicalDomain(domain: CanonicalEventDomain) {
  return canonicalObservableDomains.includes(domain as (typeof canonicalObservableDomains)[number]);
}
