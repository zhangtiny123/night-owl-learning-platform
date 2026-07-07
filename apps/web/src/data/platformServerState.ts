import {
  ADMIN_ACTION_ELEVATED_PERMISSION,
  ADMIN_SENSITIVE_ACTION_REASON_CODES,
  assessmentArtifactValidationPolicy,
  assessmentSubmissions,
  auditEvents,
  blockedSelfEnrollmentRequest,
  canonicalEvents,
  complianceExportPackages,
  dataCategoryRetentionPolicies,
  dataResyncTargets,
  degreePlan,
  instructorRecommendationOptions,
  mentorGuidance,
  seededInstructorRecommendations,
  mentorActionAuditLog,
  mentorInteractionNotePolicy,
  mentorInteractionNotes,
  mentorFollowUpTaskPolicy,
  mentorFollowUpTasks,
  selfPacedAcceleration,
  type AssessmentSubmission,
  type ArtifactSecurityRecord,
  type ComplianceExportPackage,
  type DataResyncTarget,
  type DataResyncTargetType,
  type AdminSensitiveActionReasonCode,
  type EvaluatorFeedback,
  type RubricEvaluatorResult,
  type RubricAnalyticsResult,
  type SubmissionIntegrityConcern,
  type InstructorRecommendation,
  type MentorFollowUpTask,
  type MentorFollowUpTaskPriority,
  type MentorActionAuditLogEntry,
  type MentorInteractionNote,
  type MentorInteractionNoteVisibility,
  type RubricCriterionStatus,
  type SelfEnrollmentPolicyViolation
} from "./mockPlatform";
import {
  appendCanonicalEvents,
  canonicalEventToAuditLog,
  createCanonicalEvent,
  freezeCanonicalEvent,
  type AuditLogEvent,
  type CanonicalEvent,
  type CanonicalEventType
} from "../events/canonicalEvents";
import {
  correlationTrace,
  createCorrelationHeaders,
  getOrCreateCorrelationId
} from "../events/correlation";
import { z } from "zod";

const COACHING_REPORT_PRIVACY_TRACE = "REQ-375:assessment-item-details-redacted" as const;

function sanitizeCoachingReportText(value: string): string {
  return value
    .replace(/\bsecure test item\b[^.!\n]*/gi, "restricted assessment detail")
    .replace(/\banswer key\b[^.!\n]*/gi, "restricted assessment detail")
    .replace(/\brestricted prompt\b[^.!\n]*/gi, "restricted assessment detail")
    .replace(/\bitem bank\b[^.!\n]*/gi, "restricted assessment detail")
    .replace(/\bassessment rubric\b/gi, "competency evidence guide")
    .replace(/\brubric (?:resource|evidence|requirement|notes?)\b/gi, "competency evidence guidance");
}

function sanitizeCoachingReport<T extends NonNullable<AssessmentSubmission["coachingReport"]>>(report: T): T {
  return {
    ...report,
    summary: sanitizeCoachingReportText(report.summary),
    nextSteps: report.nextSteps.map(sanitizeCoachingReportText),
    strengths: report.strengths.map(sanitizeCoachingReportText),
    improvementAreas: report.improvementAreas.map(sanitizeCoachingReportText),
    recommendations: report.recommendations.map((recommendation) => ({
      ...recommendation,
      title: sanitizeCoachingReportText(recommendation.title),
      detail: sanitizeCoachingReportText(recommendation.detail)
    }))
  };
}

export type AccelerationDecision = "approve" | "deny" | "modify";
export type AccelerationRequestStatus = "Pending" | "Approved" | "Denied" | "Modified";
export type AccelerationRequest = {
  id: string;
  requestedCourseId: string;
  requestedCourse: string;
  requestedTerm: string;
  status: AccelerationRequestStatus;
  student: string;
  submittedAt: string;
  mentorDecision?: string;
  mentorNote?: string;
  updatedAt?: string;
};

export type DegreePlanStateSnapshot = {
  courseId: string;
  course: string;
  status: string;
  term: string;
  requestStatus?: string;
};

export type DegreePlanChangeRecord = {
  id: string;
  action: CanonicalEventType;
  actor: string;
  timestamp: string;
  reason: string;
  subject: string;
  previousState: DegreePlanStateSnapshot;
  newState: DegreePlanStateSnapshot;
};

export type MentorTermPlanItem = (typeof mentorGuidance.termPlan)[number];

export type MentorTermPlanModificationInput = {
  activeRole: "mentor" | "admin" | string;
  course: string;
  mentorAction: string;
  reason: string;
  status: MentorTermPlanItem["status"];
  targetDate: string;
};

export type MentorTermPlanModificationValidationResult =
  | { allowed: true; courseId: string; currentPlan: MentorTermPlanItem; trace: "REQ-250:mentor-authorized-term-plan-modification" }
  | { allowed: false; errors: string[]; trace: "REQ-250:mentor-authorized-term-plan-modification" };

export type AdminChangeStateSnapshot = Record<string, string>;

export type AdminChangeLogRecord = {
  id: string;
  action: CanonicalEventType;
  actor: string;
  timestamp: string;
  reason: string;
  subject: string;
  previousState: AdminChangeStateSnapshot;
  newState: AdminChangeStateSnapshot;
  trace: "REQ-211:admin-change-audit-log";
};

export type PlatformServerState = {
  accelerationRequests: AccelerationRequest[];
  adminChangeLog: AdminChangeLogRecord[];
  auditEvents: AuditLogEvent[];
  canonicalEvents: CanonicalEvent[];
  complianceExportRequests: ComplianceExportRequestRecord[];
  dataResyncRequests: DataResyncRequestRecord[];
  degreePlanChanges: DegreePlanChangeRecord[];
  instructorRecommendations: InstructorRecommendation[];
  mentorActionAuditLog: MentorActionAuditLogEntry[];
  mentorFollowUpTasks: MentorFollowUpTask[];
  mentorInteractionNotes: MentorInteractionNote[];
  mentorTermPlan: MentorTermPlanItem[];
  submissions: AssessmentSubmission[];
};

export type DataResyncRequestInput = {
  elevatedPermission: string;
  idempotencyKey: string;
  reasonCode: string;
  targetId: string;
  targetType: DataResyncTargetType;
};

export type ComplianceExportRequestInput = {
  actorRole: string;
  packageId: string;
  purpose: ComplianceExportPackage["purpose"];
  requestedBy: string;
};

export type ComplianceExportRequestRecord = ComplianceExportPackage & {
  actorRole: string;
  auditEvent: "compliance.data_export_requested";
  exportId: string;
  packageId: string;
  requestedAt: string;
  requestedBy: string;
  status: "Queued";
  validationTrace: "REQ-374:target-validation";
};

export type ComplianceExportValidationResult =
  | { allowed: true; exportPackage: ComplianceExportPackage; trace: "REQ-374:target-validation" }
  | { allowed: false; errors: string[]; trace: "REQ-374:target-validation" };

export type AsyncWorkflowStatus = "Queued" | "Running" | "Completed" | "Failed";

export type AsyncWorkflowHistoryEntry = {
  event: Extract<CanonicalEventType, "integration.data_resync_requested" | "integration.async_workflow_queued" | "integration.async_workflow_status_changed">;
  occurredAt: string;
  status: AsyncWorkflowStatus;
  trace: "REQ-337:long-running-operation-lifecycle";
};

export type DataResyncRequestRecord = DataResyncTarget & {
  actor: "admin:Jordan Smith";
  correlationId: string;
  correlationTrace: CorrelationTraceContext;
  elevatedPermission: typeof ADMIN_ACTION_ELEVATED_PERMISSION;
  elevationTrace: "REQ-361:admin-action-elevated-permission";
  expectedDuration: string;
  idempotencyKey: string;
  idempotencyTrace: "REQ-339:workflow-idempotency-key";
  nextEvent: string;
  operationType: "data_resync";
  queueName: "integration-long-running-operations";
  reasonCode: AdminSensitiveActionReasonCode;
  reasonCodeTrace: "REQ-362:sensitive-action-reason-code";
  requestedAt: string;
  status: "Queued";
  trace: "REQ-209:safe-resync-audit";
  workflowId: string;
  workflowStatus: AsyncWorkflowStatus;
  workflowTrace: "REQ-337:event-driven-async-workflow";
  statusHistory: AsyncWorkflowHistoryEntry[];
};

export type CorrelationTraceContext = {
  correlationId: string;
  requestHeaders: Record<"X-Correlation-ID", string>;
  trace: "REQ-340:distributed-correlation-id" | typeof correlationTrace;
  propagation: "frontend-to-backend-to-integration-to-event-pipeline";
  sourceService: string;
  downstreamServices: string[];
};

export type DataResyncTargetValidationResult =
  | { allowed: true; target: DataResyncTarget; trace: "REQ-209:target-validation" }
  | { allowed: false; errors: string[]; trace: "REQ-209:target-validation" };

export type AssessmentArtifactUploadRequest = {
  artifactFiles?: AssessmentArtifactUploadFile[];
  artifactNames: string[];
  submissionId: string;
};

export type AssessmentArtifactUploadFile = {
  name: string;
  size: number;
  type: string;
};

export type StructuredRubricScoreInput = {
  criterionId: string;
  score: number;
  submissionId: string;
};

export type CompleteRequiredReviewInput = {
  decision: "Concur" | "Return for revision" | "Escalate";
  submissionId: string;
};

export type EvaluatorFeedbackInput = {
  field: EvaluatorFeedback["structured"][number]["id"] | "narrative";
  submissionId: string;
  value: string;
};

export type SubmissionIntegrityConcernInput = {
  category: SubmissionIntegrityConcern["category"];
  reason: string;
  requiredAction: string;
  severity: SubmissionIntegrityConcern["severity"];
  submissionId: string;
};

export type AssessmentArtifactValidationResult =
  | { allowed: true; artifactNames: string[]; trace: typeof assessmentArtifactValidationPolicy.trace }
  | { allowed: false; errors: string[]; trace: typeof assessmentArtifactValidationPolicy.trace };

export type SelfEnrollmentValidationResult =
  | { allowed: true; courseId: string; trace: "REQ-247:target-validation" }
  | { allowed: false; courseId: string; violations: SelfEnrollmentPolicyViolation[] };

export type MentorInteractionNoteInput = {
  interactionType: MentorInteractionNote["interactionType"];
  note: string;
  retentionPolicy: string;
  studentName: string;
  studentVisibleNote?: string;
  visibility: MentorInteractionNoteVisibility;
};

export type MentorInteractionNoteValidationResult =
  | { allowed: true; note: string; studentVisibleNote?: string; trace: typeof mentorInteractionNotePolicy.trace }
  | { allowed: false; errors: string[]; trace: typeof mentorInteractionNotePolicy.trace };

export type MentorFollowUpTaskInput = {
  detail: string;
  dueDate: string;
  priority: MentorFollowUpTaskPriority;
  studentName: string;
  title: string;
};

export type MentorFollowUpTaskValidationResult =
  | { allowed: true; detail: string; title: string; trace: typeof mentorFollowUpTaskPolicy.trace }
  | { allowed: false; errors: string[]; trace: typeof mentorFollowUpTaskPolicy.trace };

export type InstructorRecommendationInput = {
  recommendationId: string;
};

export const platformServerStateQueryKey = ["platform-server-state"] as const;

export function createDataResyncIdempotencyKey(input: Pick<DataResyncRequestInput, "targetId" | "targetType">) {
  const timestamp = Date.now().toString(36);
  const randomSuffix =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);

  return `data-resync:${input.targetType}:${input.targetId}:${timestamp}:${randomSuffix}`;
}

function createCorrelationTraceContext(input: {
  correlationId: string;
  downstreamServices: string[];
  sourceService: string;
}): CorrelationTraceContext {
  const correlationId = getOrCreateCorrelationId(input.correlationId);

  return {
    correlationId,
    requestHeaders: createCorrelationHeaders(correlationId),
    trace: correlationTrace,
    propagation: "frontend-to-backend-to-integration-to-event-pipeline",
    sourceService: input.sourceService,
    downstreamServices: [...input.downstreamServices]
  };
}

export function hasDistributedCorrelationTrace(input: {
  auditEvents: Pick<AuditLogEvent, "correlationId">[];
  canonicalEvents: Pick<CanonicalEvent, "correlation_id">[];
  correlationTrace: CorrelationTraceContext;
  workflow: Pick<DataResyncRequestRecord, "correlationId">;
}) {
  const { correlationId } = input.correlationTrace;

  return (
    input.workflow.correlationId === correlationId &&
    input.canonicalEvents.length > 0 &&
    input.auditEvents.length > 0 &&
    input.canonicalEvents.every((event) => event.correlation_id === correlationId) &&
    input.auditEvents.every((event) => event.correlationId === correlationId)
  );
}

function getDegreePlanSnapshot(courseId: string): DegreePlanStateSnapshot {
  const requirement = degreePlan.find((item) => item.id === courseId);

  return {
    courseId,
    course: requirement?.course ?? courseId,
    status: requirement?.status ?? "Unknown",
    term: requirement?.term ?? "Unknown"
  };
}

const seedDegreePlanChanges: DegreePlanChangeRecord[] = [
  {
    id: "degree-plan-change-seed-linux",
    action: "degree_plan.course_added",
    actor: "mentor:Morgan",
    timestamp: "2026-06-01T14:00:00Z",
    reason: "Initial current-term course sequencing approved by mentor.",
    subject: "course:linux-foundations",
    previousState: { courseId: "linux-foundations", course: "Linux Foundations", status: "Planned", term: "Next term" },
    newState: { courseId: "linux-foundations", course: "Linux Foundations", status: "Active", term: "Current term" }
  },
  {
    id: "degree-plan-change-seed-network",
    action: "degree_plan.course_completed",
    actor: "system",
    timestamp: "2026-05-28T20:30:00Z",
    reason: "Assessment result demonstrated required competencies.",
    subject: "course:network-security",
    previousState: { courseId: "network-security", course: "Network and Security Foundations", status: "Active", term: "Completed" },
    newState: { courseId: "network-security", course: "Network and Security Foundations", status: "Completed", term: "Completed" }
  },
  {
    id: "degree-plan-change-seed-acceleration",
    action: "degree_plan.acceleration_requested",
    actor: "student:Avery",
    timestamp: "2026-07-02T15:00:00Z",
    reason: "Student requested acceleration after readiness evidence was available.",
    subject: "course:cloud-operations",
    previousState: getDegreePlanSnapshot("cloud-operations"),
    newState: { ...getDegreePlanSnapshot("cloud-operations"), term: "Current term acceleration", requestStatus: "Pending" }
  }
];

const initialPlatformServerState: PlatformServerState = {
  accelerationRequests: [],
  adminChangeLog: [],
  auditEvents,
  canonicalEvents,
  complianceExportRequests: [],
  dataResyncRequests: [],
  degreePlanChanges: seedDegreePlanChanges,
  instructorRecommendations: seededInstructorRecommendations,
  mentorActionAuditLog,
  mentorFollowUpTasks,
  mentorInteractionNotes,
  mentorTermPlan: mentorGuidance.termPlan.map((item) => ({ ...item })),
  submissions: assessmentSubmissions
};

let serverState = clonePlatformServerState(initialPlatformServerState);

function clonePlatformServerState(state: PlatformServerState): PlatformServerState {
  return {
    accelerationRequests: state.accelerationRequests.map((request) => ({ ...request })),
    adminChangeLog: state.adminChangeLog.map((change) => ({
      ...change,
      previousState: { ...change.previousState },
      newState: { ...change.newState }
    })),
    auditEvents: state.auditEvents.map((event) => ({ ...event })),
    canonicalEvents: state.canonicalEvents.map(freezeCanonicalEvent),
    complianceExportRequests: state.complianceExportRequests.map((request) => ({
      ...request,
      authorizedRoles: [...request.authorizedRoles],
      dataCategories: [...request.dataCategories],
      includedRecords: [...request.includedRecords]
    })),
    dataResyncRequests: state.dataResyncRequests.map((request) => ({
      ...request,
      correlationTrace: {
        ...request.correlationTrace,
        requestHeaders: { ...request.correlationTrace.requestHeaders },
        downstreamServices: [...request.correlationTrace.downstreamServices]
      },
      statusHistory: request.statusHistory.map((entry) => ({ ...entry }))
    })),
    degreePlanChanges: state.degreePlanChanges.map((change) => ({
      ...change,
      previousState: { ...change.previousState },
      newState: { ...change.newState }
    })),
    instructorRecommendations: state.instructorRecommendations.map((recommendation) => ({ ...recommendation })),
    mentorActionAuditLog: state.mentorActionAuditLog.map((entry) => ({ ...entry })),
    mentorFollowUpTasks: state.mentorFollowUpTasks.map((task) => ({ ...task })),
    mentorInteractionNotes: state.mentorInteractionNotes.map((note) => ({
      ...note,
      privacy: { ...note.privacy },
      retention: { ...note.retention }
    })),
    mentorTermPlan: state.mentorTermPlan.map((item) => ({ ...item })),
    submissions: state.submissions.map((submission) => ({
      ...submission,
      artifacts: [...submission.artifacts],
      artifactSecurity: submission.artifactSecurity.map((artifact) => ({
        ...artifact,
        evaluatorAccess: { ...artifact.evaluatorAccess },
        encryption: { ...artifact.encryption },
        signedAccess: { ...artifact.signedAccess },
        retention: { ...artifact.retention },
        malwareScan: { ...artifact.malwareScan }
      })),
      evaluatorQueueAssignment: submission.evaluatorQueueAssignment ? { ...submission.evaluatorQueueAssignment } : undefined,
      evaluatorReviewTracking: { ...submission.evaluatorReviewTracking },
      auditTrail: [...submission.auditTrail],
      competencyEvidence: submission.competencyEvidence.map((evidence) => ({ ...evidence })),
      requiredReview: submission.requiredReview
        ? {
            ...submission.requiredReview,
            evidence: [...submission.requiredReview.evidence],
            auditEvents: [...submission.requiredReview.auditEvents]
          }
        : undefined,
      coachingReport: submission.coachingReport
        ? sanitizeCoachingReport(submission.coachingReport)
        : undefined,
      evaluatorFeedback: submission.evaluatorFeedback
        ? {
            ...submission.evaluatorFeedback,
            structured: submission.evaluatorFeedback.structured.map((item) => ({ ...item }))
          }
        : undefined,
      integrityConcerns: submission.integrityConcerns.map((concern) => ({ ...concern })),
      studentResultDelivery: submission.studentResultDelivery ? { ...submission.studentResultDelivery } : undefined,
      revisionResubmission: submission.revisionResubmission
        ? {
            ...submission.revisionResubmission,
            requiredActions: [...submission.revisionResubmission.requiredActions]
          }
        : undefined,
      rubricCriteria: submission.rubricCriteria.map((criterion) => ({ ...criterion })),
      rubricAnalyticsResults: submission.rubricAnalyticsResults.map((result) => ({ ...result }))
    }))
  };
}

function createArtifactSecurityRecord(submissionId: string, artifactName: string): ArtifactSecurityRecord {
  const safeName = artifactName.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");

  return {
    artifactName,
    storageKey: `assessment-artifacts/${submissionId}/${safeName}`,
    evaluatorAccess: {
      authorizedRole: "evaluator",
      action: "Open artifact",
      auditEvent: "assessment.artifact_opened"
    },
    encryption: {
      status: "Encrypted",
      algorithm: "AES-256-GCM envelope encryption",
      keyScope: "per-artifact data key"
    },
    objectStorage: {
      bucket: "night-owl-encrypted-artifacts",
      encryptionMode: "server-side",
      keyRef: "alias/night-owl-artifact-storage",
      trace: "REQ-365:encrypted-object-storage"
    },
    signedAccess: {
      url: `/api/artifacts/${submissionId}/${safeName}?access=signed`,
      expiresAt: "2026-07-02T16:04:00Z",
      expiresInSeconds: 900,
      trace: "REQ-366:signed-artifact-url"
    },
    retention: {
      policy: "assessment-artifact-retention-v1",
      retainUntil: "2033-07-02",
      disposition: "retain-then-review"
    },
    malwareScan: {
      status: "Clean",
      scanner: "night-owl-malware-scan",
      scannedAt: "2026-07-02T15:04:00Z"
    },
    trace: "REQ-110:secure-artifact-storage"
  };
}

function createDefaultEvaluatorFeedback(record: AssessmentSubmission): EvaluatorFeedback {
  return {
    structured: [
      {
        id: "strengths",
        label: "Strengths",
        value: "Identify the strongest competency evidence in this submission.",
        trace: "REQ-152:structured-feedback"
      },
      {
        id: "improvement_areas",
        label: "Improvement areas",
        value: "Identify the evidence gaps the student should address.",
        trace: "REQ-152:structured-feedback"
      },
      {
        id: "competency_impact",
        label: "Competency impact",
        value: `${record.course} competency evidence remains under evaluator review.`,
        trace: "REQ-152:structured-feedback"
      },
      {
        id: "next_steps",
        label: "Next steps",
        value: "Provide the next student action before finalizing the result.",
        trace: "REQ-152:structured-feedback"
      }
    ],
    narrative: "Provide narrative feedback that explains the evaluation decision in student-facing language.",
    updatedBy: record.assignedEvaluator,
    updatedAt: "2026-07-03 11:45 AM ET",
    trace: "REQ-152:evaluator-feedback"
  };
}

function getRubricCriterionStatus(score: number, maxScore: number): RubricCriterionStatus {
  const ratio = maxScore > 0 ? score / maxScore : 0;

  if (ratio >= 1) return "Exceeds";
  if (ratio >= 0.75) return "Meets";
  if (ratio >= 0.5) return "Approaching";
  return "Not Evident";
}

export function evaluateSubmissionRubric(record: AssessmentSubmission): RubricEvaluatorResult {
  const totalScore = record.rubricCriteria.reduce((total, criterion) => total + criterion.score, 0);
  const maxScore = record.rubricCriteria.reduce((total, criterion) => total + criterion.maxScore, 0);
  const completionPercent = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  const blockers = [
    ...record.rubricCriteria
      .filter((criterion) => !criterion.competency.trim())
      .map((criterion) => `${criterion.label} is missing competency mapping.`),
    ...record.rubricCriteria
      .filter((criterion) => !criterion.feedback.trim())
      .map((criterion) => `${criterion.label} is missing evaluator feedback.`)
  ];
  const qualityReviewOpen = Boolean(record.requiredReview?.required && record.requiredReview.status !== "Completed");

  if (qualityReviewOpen) {
    blockers.push(`${record.requiredReview?.reviewType ?? "Required review"} must be completed before final result delivery.`);
  }

  const hasHighIntegrityConcern = record.integrityConcerns.some(
    (concern) => concern.severity === "High" && concern.status !== "Resolved"
  );
  const decision: RubricEvaluatorResult["decision"] =
    hasHighIntegrityConcern
      ? "Escalated"
      : blockers.length > 0
        ? "Revision Needed"
        : completionPercent >= 75
          ? "Passed"
          : "Not Passed";

  return {
    submissionId: record.id,
    evaluator: record.assignedEvaluator,
    rubric: record.rubric,
    totalScore,
    maxScore,
    completionPercent,
    criteriaEvaluated: record.rubricCriteria.filter((criterion) => criterion.feedback.trim()).length,
    criteriaTotal: record.rubricCriteria.length,
    decision,
    targetValidation: blockers.length === 0 ? "Passed" : "Blocked",
    blockers,
    evidence: [
      `${record.rubricCriteria.length} rubric criteria evaluated for ${record.course}.`,
      `${totalScore}/${maxScore} rubric points produce ${completionPercent}% completion.`,
      `${record.competencyEvidence.length} competency evidence records remain linked to the evaluator decision.`
    ],
    trace: "REQ-459:rubric-evaluator",
    validationTrace: "REQ-459:target-validation"
  };
}

function createRubricAnalyticsResults(
  record: AssessmentSubmission,
  input: {
    resultState?: AssessmentSubmission["status"];
    scoredAt: string;
    sourceEvent: RubricAnalyticsResult["sourceEvent"];
  }
): RubricAnalyticsResult[] {
  return record.rubricCriteria.map((criterion, index) => ({
    submissionId: record.id,
    assessmentId: record.assessmentId,
    courseId: record.courseId,
    studentName: record.studentName,
    rubric: "Assessment rubric",
    criterionId: `criterion-${index + 1}`,
    criterionLabel: "Assessment criterion",
    competency: criterion.competency,
    score: criterion.score,
    maxScore: criterion.maxScore,
    status: criterion.status,
    resultState: input.resultState ?? record.status,
    scoredAt: input.scoredAt,
    sourceEvent: input.sourceEvent,
    trace: "REQ-158:rubric-results-analytics",
    privacyTrace: COACHING_REPORT_PRIVACY_TRACE
  }));
}

function assignSubmissionToEvaluatorQueue(record: AssessmentSubmission): AssessmentSubmission["evaluatorQueueAssignment"] {
  return {
    queueId: "performance-evaluator-queue",
    queueName: "Performance evaluator queue",
    assignedAt: "2026-07-02 11:04 AM ET",
    assignedEvaluator: record.assignedEvaluator,
    assignmentReason: "Complete performance artifact package passed validation and is ready for rubric review.",
    status: "Queued for evaluator review",
    trace: "REQ-112:evaluator-queue-assignment"
  };
}

function nextSubmissionVersion(
  record: AssessmentSubmission,
  artifactRefs: string[],
  submittedAt: string,
  changeReason: string
): AssessmentSubmission["submissionVersions"][number] {
  const versionNumber = record.submissionVersions.length + 1;

  return {
    versionNumber,
    submittedAt,
    submittedBy: "student:Avery",
    status: "Ready for Evaluation",
    artifactRefs,
    sourceRef: record.id,
    correlationId: `${record.id.toLowerCase()}-v${versionNumber}`,
    changeReason,
    trace: "REQ-117:submission-version-history"
  };
}

function recordAuditEvents(
  state: PlatformServerState,
  events: { event: CanonicalEventType; actor: string; subject: string }[]
): PlatformServerState {
  const now = new Date().toISOString();
  const newCanonicalEvents = events.map((event, index) =>
    createCanonicalEvent({
      eventType: event.event,
      actorId: event.actor,
      subjectId: event.subject,
      timestamp: new Date(Date.parse(now) + index).toISOString(),
      sourceService: "night-owl-web",
      correlationId: `ui-${Date.parse(now)}-${index}`
    })
  );

  return {
    ...state,
    auditEvents: [...newCanonicalEvents.map(canonicalEventToAuditLog), ...state.auditEvents],
    canonicalEvents: appendCanonicalEvents(state.canonicalEvents, newCanonicalEvents),
    mentorActionAuditLog: [
      ...newCanonicalEvents.flatMap(createMentorActionAuditLogEntry),
      ...state.mentorActionAuditLog
    ]
  };
}

function createMentorActionAuditLogEntry(event: CanonicalEvent): MentorActionAuditLogEntry[] {
  if (event.actor_id !== "mentor:Morgan") return [];

  if (event.event_type !== "mentor.student_contacted" && event.event_type !== "mentor.follow_up_task_created") {
    return [];
  }

  return [
    {
      id: `mentor-action-audit-${event.correlation_id}`,
      action: event.event_type,
      actionCategory: event.event_type === "mentor.student_contacted" ? "interaction_note" : "follow_up_task",
      actor: event.actor_id,
      student: event.subject_id,
      occurredAt: event.timestamp,
      source: "night-owl-web",
      correlationId: event.correlation_id,
      outcome: "recorded",
      trace: "REQ-138:mentor-action-audit-log"
    }
  ];
}

function createDegreePlanChange(input: {
  action: CanonicalEventType;
  actor: string;
  courseId: string;
  newState: DegreePlanStateSnapshot;
  previousState: DegreePlanStateSnapshot;
  reason: string;
  timestamp: string;
}): DegreePlanChangeRecord {
  return {
    id: `${input.action}-${input.courseId}-${Date.parse(input.timestamp)}`,
    action: input.action,
    actor: input.actor,
    timestamp: input.timestamp,
    reason: input.reason,
    subject: `course:${input.courseId}`,
    previousState: input.previousState,
    newState: input.newState
  };
}

export async function fetchPlatformServerState() {
  return clonePlatformServerState(serverState);
}

export function getInitialPlatformServerState() {
  return clonePlatformServerState(initialPlatformServerState);
}

export function validateSelfEnrollmentRequest(courseId: string): SelfEnrollmentValidationResult {
  const requirement = degreePlan.find((item) => item.id === courseId);

  if (courseId === selfPacedAcceleration.readyCourseId && requirement?.status === "Planned") {
    return { allowed: true, courseId, trace: "REQ-247:target-validation" };
  }

  if (courseId === blockedSelfEnrollmentRequest.courseId) {
    return { allowed: false, courseId, violations: blockedSelfEnrollmentRequest.violations };
  }

  const violations: SelfEnrollmentPolicyViolation[] = [];

  if (!requirement) {
    violations.push({
      category: "Program rule",
      label: "Course is not in the active program plan",
      detail: "Students can self-enroll only in courses that belong to their approved degree plan."
    });
  } else {
    if (requirement.status !== "Planned") {
      violations.push({
        category: "Program rule",
        label: "Course is not an eligible planned add",
        detail: `${requirement.course} is ${requirement.status.toLowerCase()} and cannot be self-enrolled through acceleration.`
      });
    }

    if (requirement.status === "Blocked" || requirement.blocker) {
      violations.push({
        category: "Prerequisite",
        label: "Prerequisite or blocker remains open",
        detail: requirement.blocker ?? "A prerequisite blocker must be cleared before enrollment changes."
      });
    }
  }

  if (courseId !== selfPacedAcceleration.readyCourseId) {
    violations.push({
      category: "Academic policy",
      label: "Mentor review required",
      detail: "Only the policy-approved next course can be student-requested; other enrollment changes require staff review."
    });
  }

  return { allowed: false, courseId, violations };
}

export function validateMentorTermPlanModification(input: MentorTermPlanModificationInput): MentorTermPlanModificationValidationResult {
  const errors: string[] = [];
  const currentPlan = serverState.mentorTermPlan.find((item) => item.course === input.course);
  const matchingRequirement = degreePlan.find((item) => item.course === input.course);

  if (!["mentor", "admin"].includes(input.activeRole)) {
    errors.push("Active role is not authorized to modify a mentor term plan.");
  }

  if (!currentPlan || !matchingRequirement) {
    errors.push("Choose an existing assigned learner term-plan course.");
  }

  if (!input.mentorAction.trim()) {
    errors.push("Mentor guidance is required.");
  }

  if (!input.targetDate.trim()) {
    errors.push("Target date is required.");
  }

  if (!input.reason.trim()) {
    errors.push("Modification reason is required.");
  }

  if (errors.length > 0 || !currentPlan || !matchingRequirement) {
    return { allowed: false, errors: Array.from(new Set(errors)), trace: "REQ-250:mentor-authorized-term-plan-modification" };
  }

  return {
    allowed: true,
    courseId: matchingRequirement.id,
    currentPlan,
    trace: "REQ-250:mentor-authorized-term-plan-modification"
  };
}

export function validateDataResyncTarget(input: Pick<DataResyncRequestInput, "targetId" | "targetType">): DataResyncTargetValidationResult {
  const errors: string[] = [];

  if (!["student", "course", "assessment"].includes(input.targetType)) {
    errors.push("Choose a supported re-sync target type.");
  }

  const target = dataResyncTargets.find((candidate) => candidate.targetType === input.targetType && candidate.id === input.targetId);
  if (!target) {
    errors.push("Choose an existing student, course, or assessment record before re-sync.");
  }

  if (errors.length > 0 || !target) {
    return { allowed: false, errors, trace: "REQ-209:target-validation" };
  }

  return { allowed: true, target, trace: "REQ-209:target-validation" };
}

export function validateComplianceExportRequest(input: ComplianceExportRequestInput): ComplianceExportValidationResult {
  const errors: string[] = [];
  const exportPackage = complianceExportPackages.find((candidate) => candidate.id === input.packageId);

  if (!exportPackage) {
    errors.push("Choose an existing compliance export package.");
  }

  if (exportPackage && !exportPackage.authorizedRoles.includes(input.actorRole as "admin" | "support")) {
    errors.push("Current role is not authorized to request this compliance export.");
  }

  if (exportPackage && exportPackage.purpose !== input.purpose) {
    errors.push("Compliance export purpose must match the approved package purpose.");
  }

  if (!input.requestedBy.trim()) {
    errors.push("Compliance export requester is required.");
  }

  if (exportPackage) {
    const retentionCategories = new Set(dataCategoryRetentionPolicies.map((policy) => policy.dataCategory));
    const hasGovernedCategories = exportPackage.dataCategories.every((category) =>
      retentionCategories.has(category)
    );

    if (!hasGovernedCategories) {
      errors.push("Compliance export data categories must map to governed retention policies.");
    }
  }

  if (errors.length > 0 || !exportPackage) {
    return { allowed: false, errors, trace: "REQ-374:target-validation" };
  }

  return { allowed: true, exportPackage, trace: "REQ-374:target-validation" };
}

function validateSensitiveActionReasonCode(reasonCode: string): AdminSensitiveActionReasonCode {
  const normalizedReasonCode = reasonCode.trim().toLowerCase();
  const supportedReasonCode = ADMIN_SENSITIVE_ACTION_REASON_CODES.find(
    (candidate) => candidate.code === normalizedReasonCode
  );

  if (!supportedReasonCode) {
    throw new Error("Sensitive admin actions require a supported reason code.");
  }

  return supportedReasonCode.code;
}

export async function requestDataResync(input: DataResyncRequestInput) {
  if (input.elevatedPermission.trim() !== ADMIN_ACTION_ELEVATED_PERMISSION) {
    throw new Error("Admin data re-sync requires elevated admin action permission.");
  }

  const reasonCode = validateSensitiveActionReasonCode(input.reasonCode);

  const idempotencyKey = input.idempotencyKey.trim();
  if (!idempotencyKey) {
    throw new Error("Data re-sync workflow requests require an idempotency key.");
  }

  const validation = validateDataResyncTarget(input);

  if (!validation.allowed) {
    throw new Error(`Data re-sync target validation failed: ${validation.errors.join(" ")}`);
  }

  const existingRequest = serverState.dataResyncRequests.find((request) => request.idempotencyKey === idempotencyKey);
  if (existingRequest) {
    return clonePlatformServerState(serverState);
  }

  const requestedAt = new Date().toISOString();
  const subject = `${validation.target.targetType}:${validation.target.id}`;
  const correlationId = `admin-resync-${validation.target.targetType}-${validation.target.id}-${Date.parse(requestedAt)}`;
  const correlationTrace = createCorrelationTraceContext({
    correlationId,
    sourceService: "night-owl-web",
    downstreamServices: ["integration-long-running-operations", validation.target.sourceSystem]
  });
  const workflowId = `workflow-${validation.target.targetType}-${validation.target.id}-${Date.parse(requestedAt)}`;
  const reason = `Administrator requested scoped re-sync for ${validation.target.label} after target validation with reason code ${reasonCode}.`;
  const request: DataResyncRequestRecord = {
    ...validation.target,
    actor: "admin:Jordan Smith",
    correlationId,
    correlationTrace,
    elevatedPermission: ADMIN_ACTION_ELEVATED_PERMISSION,
    elevationTrace: "REQ-361:admin-action-elevated-permission",
    expectedDuration: "Long-running async operation; worker progress is reported by lifecycle events.",
    idempotencyKey,
    idempotencyTrace: "REQ-339:workflow-idempotency-key",
    nextEvent: "integration.async_workflow_status_changed",
    operationType: "data_resync",
    queueName: "integration-long-running-operations",
    reasonCode,
    reasonCodeTrace: "REQ-362:sensitive-action-reason-code",
    requestedAt,
    status: "Queued",
    trace: "REQ-209:safe-resync-audit",
    workflowId,
    workflowStatus: "Queued",
    workflowTrace: "REQ-337:event-driven-async-workflow",
    statusHistory: [
      {
        event: "integration.data_resync_requested",
        occurredAt: requestedAt,
        status: "Queued",
        trace: "REQ-337:long-running-operation-lifecycle"
      },
      {
        event: "integration.async_workflow_queued",
        occurredAt: requestedAt,
        status: "Queued",
        trace: "REQ-337:long-running-operation-lifecycle"
      }
    ]
  };

  const events = [
    createCanonicalEvent({
      eventType: "integration.data_resync_requested",
      actorId: request.actor,
      subjectId: subject,
      timestamp: requestedAt,
      sourceService: "night-owl-web",
      correlationId,
      payload: {
        reason_code: request.reasonCode,
        source_system: request.sourceSystem,
        target_type: request.targetType
      }
    }),
    createCanonicalEvent({
      eventType: "integration.async_workflow_queued",
      actorId: request.actor,
      subjectId: request.workflowId,
      timestamp: requestedAt,
      sourceService: "night-owl-web",
      correlationId,
      previousState: {
        workflowStatus: "Not queued"
      },
      newState: {
        operationType: request.operationType,
        queueName: request.queueName,
        reasonCode: request.reasonCode,
        targetType: request.targetType,
        workflowStatus: request.workflowStatus
      },
      payload: {
        operation_type: request.operationType,
        queue_name: request.queueName,
        reason_code: request.reasonCode,
        target_subject: subject
      }
    })
  ];
  const adminChange: AdminChangeLogRecord = {
    id: `admin-change-${request.targetType}-${request.id}-${Date.parse(requestedAt)}`,
    action: "integration.data_resync_requested",
    actor: request.actor,
    timestamp: requestedAt,
    reason,
    subject,
    previousState: {
      elevatedPermission: "Missing",
      reasonCode: "Missing",
      sourceSystem: request.sourceSystem,
      syncStatus: "No queued admin re-sync",
      targetType: request.targetType
    },
    newState: {
      elevatedPermission: request.elevatedPermission,
      reasonCode: request.reasonCode,
      sourceSystem: request.sourceSystem,
      syncStatus: request.status,
      targetType: request.targetType,
      workflowStatus: request.workflowStatus
    },
    trace: "REQ-211:admin-change-audit-log"
  };

  serverState = {
    ...serverState,
    adminChangeLog: [adminChange, ...serverState.adminChangeLog],
    auditEvents: [...events.map(canonicalEventToAuditLog).reverse(), ...serverState.auditEvents],
    canonicalEvents: appendCanonicalEvents(serverState.canonicalEvents, [...events].reverse()),
    dataResyncRequests: [request, ...serverState.dataResyncRequests]
  };

  return clonePlatformServerState(serverState);
}

export async function requestComplianceDataExport(input: ComplianceExportRequestInput) {
  const validation = validateComplianceExportRequest(input);

  if (!validation.allowed) {
    throw new Error(`Compliance export target validation failed: ${validation.errors.join(" ")}`);
  }

  const requestedAt = new Date().toISOString();
  const exportId = `compliance-export-${validation.exportPackage.id}-${Date.parse(requestedAt)}`;
  const requester = input.requestedBy.trim();
  const request: ComplianceExportRequestRecord = {
    ...validation.exportPackage,
    actorRole: input.actorRole,
    auditEvent: "compliance.data_export_requested",
    exportId,
    packageId: validation.exportPackage.id,
    requestedAt,
    requestedBy: requester,
    status: "Queued",
    validationTrace: "REQ-374:target-validation"
  };
  const subject = `compliance-export:${validation.exportPackage.id}`;
  const event = createCanonicalEvent({
    eventType: "compliance.data_export_requested",
    actorId: requester,
    subjectId: subject,
    timestamp: requestedAt,
    sourceService: "night-owl-web",
    correlationId: exportId,
    payload: {
      delivery: validation.exportPackage.delivery,
      package_id: validation.exportPackage.id,
      purpose: validation.exportPackage.purpose,
      redaction_profile: validation.exportPackage.redactionProfile,
      requested_role: input.actorRole
    }
  });

  serverState = {
    ...serverState,
    auditEvents: [canonicalEventToAuditLog(event), ...serverState.auditEvents],
    canonicalEvents: appendCanonicalEvents(serverState.canonicalEvents, [event]),
    complianceExportRequests: [request, ...serverState.complianceExportRequests]
  };

  return clonePlatformServerState(serverState);
}

export async function recommendInstructorStudyPlanOrResource(input: InstructorRecommendationInput) {
  const selectedRecommendation = instructorRecommendationOptions.find(
    (recommendation) => recommendation.id === input.recommendationId
  );

  if (!selectedRecommendation) {
    throw new Error("Instructor recommendation option was not found.");
  }

  const now = new Date().toISOString();
  const sentRecommendation: InstructorRecommendation = {
    ...selectedRecommendation,
    id: `${selectedRecommendation.id}-sent-${Date.parse(now)}`,
    recommendedAt: "2026-07-03 09:30 AM ET",
    status: "Sent"
  };
  const recommendationEvent = createCanonicalEvent({
    eventType: "instructor.study_plan_recommended",
    actorId: `instructor:${selectedRecommendation.instructor}`,
    subjectId: `student:${selectedRecommendation.student}`,
    timestamp: now,
    sourceService: "night-owl-web",
    correlationId: `instructor-recommendation-${Date.parse(now)}`,
    payload: {
      competency: selectedRecommendation.competency,
      course: selectedRecommendation.course,
      recommendation_kind: selectedRecommendation.kind,
      recommendation_title: selectedRecommendation.title
    }
  });

  serverState = {
    ...serverState,
    auditEvents: [canonicalEventToAuditLog(recommendationEvent), ...serverState.auditEvents],
    canonicalEvents: appendCanonicalEvents(serverState.canonicalEvents, [recommendationEvent]),
    instructorRecommendations: [sentRecommendation, ...serverState.instructorRecommendations]
  };

  return clonePlatformServerState(serverState);
}

export function validateMentorInteractionNote(input: MentorInteractionNoteInput): MentorInteractionNoteValidationResult {
  const errors: string[] = [];
  const normalizedNote = input.note.trim().replace(/\s+/g, " ");
  const normalizedStudentVisibleNote = input.studentVisibleNote?.trim().replace(/\s+/g, " ") ?? "";
  const lowerNote = normalizedNote.toLowerCase();
  const lowerStudentVisibleNote = normalizedStudentVisibleNote.toLowerCase();

  if (!input.studentName.trim()) {
    errors.push("Student is required.");
  }

  if (!normalizedNote) {
    errors.push("Interaction note is required.");
  }

  if (normalizedNote.length > 500) {
    errors.push("Interaction note must be 500 characters or fewer.");
  }

  if (!mentorInteractionNotePolicy.allowedVisibility.includes(input.visibility)) {
    errors.push("Interaction note visibility is not allowed.");
  }

  if (input.visibility === "student_shared" && !normalizedStudentVisibleNote) {
    errors.push("Student-visible note is required for student shared visibility.");
  }

  if (input.retentionPolicy !== mentorInteractionNotePolicy.retentionPolicy) {
    errors.push("Interaction note retention policy is required.");
  }

  const restrictedTerm = mentorInteractionNotePolicy.restrictedTerms.find(
    (term) => lowerNote.includes(term) || lowerStudentVisibleNote.includes(term)
  );
  if (restrictedTerm) {
    errors.push(`Interaction note includes restricted content: ${restrictedTerm}.`);
  }

  if (errors.length > 0) {
    return { allowed: false, errors: Array.from(new Set(errors)), trace: mentorInteractionNotePolicy.trace };
  }

  return {
    allowed: true,
    note: normalizedNote,
    studentVisibleNote: normalizedStudentVisibleNote || undefined,
    trace: mentorInteractionNotePolicy.trace
  };
}

export function getStudentVisibleMentorInteractionNotes(notes: MentorInteractionNote[]): MentorInteractionNote[] {
  return notes
    .filter((note) => note.visibility === "student_shared" && Boolean(note.studentVisibleNote))
    .map((note) => ({
      ...note,
      note: note.studentVisibleNote ?? note.note,
      privacy: {
        ...note.privacy,
        accessScope: "student_and_assigned_mentor"
      }
    }));
}

export function validateMentorFollowUpTask(input: MentorFollowUpTaskInput): MentorFollowUpTaskValidationResult {
  const errors: string[] = [];
  const normalizedTitle = input.title.trim().replace(/\s+/g, " ");
  const normalizedDetail = input.detail.trim().replace(/\s+/g, " ");

  if (!input.studentName.trim()) {
    errors.push("Student is required.");
  }

  if (!normalizedTitle) {
    errors.push("Task title is required.");
  }

  if (normalizedTitle.length > mentorFollowUpTaskPolicy.maxTitleLength) {
    errors.push(`Task title must be ${mentorFollowUpTaskPolicy.maxTitleLength} characters or fewer.`);
  }

  if (!input.dueDate.trim()) {
    errors.push("Due date is required.");
  }

  if (!mentorFollowUpTaskPolicy.allowedPriorities.includes(input.priority)) {
    errors.push("Task priority is not allowed.");
  }

  if (!normalizedDetail) {
    errors.push("Task detail is required.");
  }

  if (normalizedDetail.length > mentorFollowUpTaskPolicy.maxDetailLength) {
    errors.push(`Task detail must be ${mentorFollowUpTaskPolicy.maxDetailLength} characters or fewer.`);
  }

  if (errors.length > 0) {
    return { allowed: false, errors: Array.from(new Set(errors)), trace: mentorFollowUpTaskPolicy.trace };
  }

  return { allowed: true, detail: normalizedDetail, title: normalizedTitle, trace: mentorFollowUpTaskPolicy.trace };
}

function getArtifactExtension(artifactName: string) {
  const extensionStart = artifactName.lastIndexOf(".");
  return extensionStart >= 0 ? artifactName.slice(extensionStart).toLowerCase() : "";
}

export function validateAssessmentArtifactUpload(request: AssessmentArtifactUploadRequest): AssessmentArtifactValidationResult {
  const errors: string[] = [];
  const uploadedArtifactNames = Array.from(new Set(request.artifactNames.map((name) => name.trim()).filter(Boolean)));
  const artifactFiles = request.artifactFiles ?? uploadedArtifactNames.map((name) => ({ name, size: 1, type: "" }));

  if (!request.submissionId.trim()) {
    errors.push("Submission ID is required.");
  }

  if (uploadedArtifactNames.length === 0) {
    errors.push("At least one assessment artifact is required.");
  }

  if (uploadedArtifactNames.length < assessmentArtifactValidationPolicy.minimumArtifactCount) {
    errors.push(`Submission package is incomplete: upload at least ${assessmentArtifactValidationPolicy.minimumArtifactCount} artifacts.`);
  }

  artifactFiles.forEach((artifact) => {
    const artifactName = artifact.name.trim();
    const extension = getArtifactExtension(artifactName);
    const mimeTypeAllowed = artifact.type ? assessmentArtifactValidationPolicy.allowedMimeTypes.includes(artifact.type) : true;

    if (!artifactName) {
      errors.push("Artifact file name is required.");
    }

    if (!assessmentArtifactValidationPolicy.allowedExtensions.includes(extension) || !mimeTypeAllowed) {
      errors.push(`${artifactName || "Selected artifact"} must be a supported file type: ${assessmentArtifactValidationPolicy.allowedExtensions.join(", ")}.`);
    }

    if (artifact.size > assessmentArtifactValidationPolicy.maxFileSizeBytes) {
      errors.push(`${artifactName} exceeds the ${assessmentArtifactValidationPolicy.maxFileSizeLabel} file size limit.`);
    }
  });

  if (errors.length > 0) {
    return { allowed: false, errors: Array.from(new Set(errors)), trace: assessmentArtifactValidationPolicy.trace };
  }

  return { allowed: true, artifactNames: uploadedArtifactNames, trace: assessmentArtifactValidationPolicy.trace };
}

export async function submitAssessmentArtifacts(request: AssessmentArtifactUploadRequest) {
  const { submissionId } = request;
  const validation = validateAssessmentArtifactUpload(request);

  if (!validation.allowed) {
    throw new Error(`Assessment artifact validation failed: ${validation.errors.join(" ")}`);
  }

  const uploadedArtifactNames = validation.artifactNames;

  serverState = recordAuditEvents(
    {
      ...serverState,
      submissions: serverState.submissions.map((record) =>
        record.id === submissionId
          ? {
              ...record,
              status: "Ready for Evaluation",
              courseState: "Assessment in Progress",
              submittedAt: "2026-07-02 11:04 AM ET",
              artifacts: Array.from(new Set([...record.artifacts, ...uploadedArtifactNames])),
              evaluatorQueueAssignment: assignSubmissionToEvaluatorQueue(record),
              evaluatorReviewTracking: {
                assignedAt: "2026-07-02 11:04 AM ET",
                status: "Queued",
                outcome: "Pending",
                trace: "REQ-156:evaluator-timing-status-outcome"
              },
              artifactSecurity: [
                ...record.artifactSecurity.filter(
                  (artifact) => !uploadedArtifactNames.includes(artifact.artifactName)
                ),
                ...uploadedArtifactNames.map((artifactName) =>
                  createArtifactSecurityRecord(submissionId, artifactName)
                )
              ],
              submissionVersions: [
                ...record.submissionVersions,
                nextSubmissionVersion(
                  record,
                  uploadedArtifactNames,
                  "2026-07-02 11:04 AM ET",
                  "Student submitted a complete performance assessment artifact package."
                )
              ],
              competencyEvidence: record.competencyEvidence.map((evidence) => ({ ...evidence, state: "Under Review" })),
              auditTrail: Array.from(new Set([...record.auditTrail, "assessment.submission_version_recorded", "assessment.submitted", "assessment.evaluator_queue_assigned", "competency.state_changed"]))
            }
          : record
      )
    },
    [
      { event: "assessment.submitted", actor: "student:Avery", subject: submissionId },
      { event: "competency.state_changed", actor: "system", subject: "course:cloud-architecture" }
    ]
  );

  return clonePlatformServerState(serverState);
}

export async function requestCourseAcceleration(courseId: string) {
  const validation = validateSelfEnrollmentRequest(courseId);
  if (!validation.allowed) {
    throw new Error(`Self-enrollment blocked: ${validation.violations.map((violation) => violation.label).join("; ")}`);
  }

  const timestamp = "2026-07-02T15:18:00Z";
  const previousState = getDegreePlanSnapshot(courseId);
  const request: AccelerationRequest = {
    id: `acceleration-${courseId}`,
    requestedCourseId: courseId,
    requestedCourse: courseId === "cloud-operations" ? "Cloud Deployment and Operations" : courseId,
    requestedTerm: "Current term acceleration",
    status: "Pending",
    student: "Avery Johnson",
    submittedAt: "2026-07-02 11:18 AM ET"
  };
  const degreePlanChange = createDegreePlanChange({
    action: "degree_plan.acceleration_requested",
    actor: "student:Avery",
    courseId,
    timestamp,
    reason: "Student requested an eligible course add after planned term work and readiness gates were complete.",
    previousState,
    newState: {
      ...previousState,
      term: request.requestedTerm,
      requestStatus: request.status
    }
  });

  serverState = recordAuditEvents(
    {
      ...serverState,
      accelerationRequests: [
        request,
        ...serverState.accelerationRequests.filter((existingRequest) => existingRequest.requestedCourseId !== courseId)
      ],
      degreePlanChanges: [
        degreePlanChange,
        ...serverState.degreePlanChanges.filter((change) => change.id !== degreePlanChange.id)
      ]
    },
    [{ event: "degree_plan.acceleration_requested", actor: "student:Avery", subject: `course:${courseId}` }]
  );

  return clonePlatformServerState(serverState);
}

export async function decideAccelerationRequest(input: { decision: AccelerationDecision; requestId: string }) {
  const eventByDecision: Record<AccelerationDecision, CanonicalEventType> = {
    approve: "degree_plan.acceleration_approved",
    deny: "degree_plan.acceleration_denied",
    modify: "degree_plan.acceleration_modified"
  };
  const statusByDecision: Record<AccelerationDecision, AccelerationRequestStatus> = {
    approve: "Approved",
    deny: "Denied",
    modify: "Modified"
  };
  const noteByDecision: Record<AccelerationDecision, string> = {
    approve: "Approved for current-term course add after readiness evidence review.",
    deny: "Denied until current-term blockers and assessment evidence are resolved.",
    modify: "Modified to next-term preview with mentor check-in before current-term add."
  };

  const targetRequest = serverState.accelerationRequests.find((request) => request.id === input.requestId);
  const courseId = targetRequest?.requestedCourseId ?? input.requestId;
  const previousPlanState = getDegreePlanSnapshot(courseId);
  const previousState: DegreePlanStateSnapshot = targetRequest
    ? {
        ...previousPlanState,
        term: targetRequest.requestedTerm,
        requestStatus: targetRequest.status
      }
    : previousPlanState;
  const nextRequestTerm = input.decision === "modify" ? "Next term acceleration preview" : targetRequest?.requestedTerm ?? previousPlanState.term;
  const newStateByDecision: Record<AccelerationDecision, DegreePlanStateSnapshot> = {
    approve: {
      ...previousPlanState,
      status: "Active",
      term: "Current term",
      requestStatus: "Approved"
    },
    deny: {
      ...previousPlanState,
      requestStatus: "Denied"
    },
    modify: {
      ...previousPlanState,
      term: nextRequestTerm,
      requestStatus: "Modified"
    }
  };
  const timestamp = "2026-07-02T15:27:00Z";
  const degreePlanChange = createDegreePlanChange({
    action: eventByDecision[input.decision],
    actor: "mentor:Morgan",
    courseId,
    timestamp,
    reason: noteByDecision[input.decision],
    previousState,
    newState: newStateByDecision[input.decision]
  });

  serverState = recordAuditEvents(
    {
      ...serverState,
      accelerationRequests: serverState.accelerationRequests.map((request) =>
        request.id === input.requestId
          ? {
              ...request,
              mentorDecision: statusByDecision[input.decision],
              mentorNote: noteByDecision[input.decision],
              requestedTerm: input.decision === "modify" ? "Next term acceleration preview" : request.requestedTerm,
              status: statusByDecision[input.decision],
              updatedAt: "2026-07-02 11:27 AM ET"
            }
          : request
      ),
      degreePlanChanges: [degreePlanChange, ...serverState.degreePlanChanges]
    },
    [
      {
        event: eventByDecision[input.decision],
        actor: "mentor:Morgan",
        subject: targetRequest ? `course:${targetRequest.requestedCourseId}` : input.requestId
      }
    ]
  );

  return clonePlatformServerState(serverState);
}

export async function modifyMentorTermPlan(input: MentorTermPlanModificationInput) {
  const validation = validateMentorTermPlanModification(input);

  if (!validation.allowed) {
    throw new Error(`Mentor term-plan modification blocked: ${validation.errors.join(" ")}`);
  }

  const timestamp = "2026-07-03T16:05:00Z";
  const previousPlan = validation.currentPlan;
  const nextPlan: MentorTermPlanItem = {
    ...previousPlan,
    mentorAction: input.mentorAction.trim().replace(/\s+/g, " "),
    status: input.status,
    targetDate: input.targetDate.trim().replace(/\s+/g, " ")
  };
  const reason = input.reason.trim().replace(/\s+/g, " ");
  const degreePlanChange = createDegreePlanChange({
    action: "degree_plan.term_plan_modified",
    actor: "mentor:Morgan",
    courseId: validation.courseId,
    timestamp,
    reason,
    previousState: {
      courseId: validation.courseId,
      course: previousPlan.course,
      status: previousPlan.status,
      term: previousPlan.term
    },
    newState: {
      courseId: validation.courseId,
      course: nextPlan.course,
      status: nextPlan.status,
      term: nextPlan.term
    }
  });
  const termPlanEvent = createCanonicalEvent({
    eventType: "degree_plan.term_plan_modified",
    actorId: "mentor:Morgan",
    subjectId: `course:${validation.courseId}`,
    timestamp,
    sourceService: "mentor-workbench",
    correlationId: `mentor-term-plan-${validation.courseId}-${Date.parse(timestamp)}`,
    previousState: {
      mentor_action: previousPlan.mentorAction,
      status: previousPlan.status,
      target_date: previousPlan.targetDate,
      term: previousPlan.term
    },
    newState: {
      mentor_action: nextPlan.mentorAction,
      status: nextPlan.status,
      target_date: nextPlan.targetDate,
      term: nextPlan.term
    },
    reason
  });

  serverState = {
    ...serverState,
    auditEvents: [canonicalEventToAuditLog(termPlanEvent), ...serverState.auditEvents],
    canonicalEvents: appendCanonicalEvents(serverState.canonicalEvents, [termPlanEvent]),
    degreePlanChanges: [degreePlanChange, ...serverState.degreePlanChanges],
    mentorTermPlan: serverState.mentorTermPlan.map((item) => item.course === input.course ? nextPlan : item)
  };

  return clonePlatformServerState(serverState);
}

export async function addMentorInteractionNote(input: MentorInteractionNoteInput) {
  const validation = validateMentorInteractionNote(input);

  if (!validation.allowed) {
    throw new Error(`Mentor interaction note validation failed: ${validation.errors.join(" ")}`);
  }

  const timestamp = "2026-07-03T15:30:00Z";
  const newNote: MentorInteractionNote = {
    id: `mentor-note-${Date.parse(timestamp)}`,
    studentName: input.studentName,
    mentorName: "Morgan Lee",
    interactionType: input.interactionType,
    note: validation.note,
    studentVisibleNote: validation.studentVisibleNote,
    visibility: input.visibility,
    privacy: {
      classification: "student_support_record",
      pii: "minimal",
      restrictedContentExcluded: true,
      accessScope: input.visibility === "student_shared" ? "student_and_assigned_mentor" : "assigned_mentor_and_authorized_support"
    },
    retention: {
      policy: mentorInteractionNotePolicy.retentionPolicy,
      retainUntil: mentorInteractionNotePolicy.retainUntil,
      disposition: mentorInteractionNotePolicy.disposition
    },
    createdAt: "2026-07-03 11:30 AM ET",
    trace: "REQ-134:mentor-interaction-notes"
  };

  serverState = recordAuditEvents(
    {
      ...serverState,
      mentorInteractionNotes: [newNote, ...serverState.mentorInteractionNotes]
    },
    [
      {
        event: "mentor.student_contacted",
        actor: "mentor:Morgan",
        subject: `student:${input.studentName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
      }
    ]
  );

  return clonePlatformServerState(serverState);
}

export async function addMentorFollowUpTask(input: MentorFollowUpTaskInput) {
  const validation = validateMentorFollowUpTask(input);

  if (!validation.allowed) {
    throw new Error(`Mentor follow-up task validation failed: ${validation.errors.join(" ")}`);
  }

  const timestamp = "2026-07-03T15:35:00Z";
  const newTask: MentorFollowUpTask = {
    id: `mentor-follow-up-${Date.parse(timestamp)}`,
    studentName: input.studentName,
    mentorName: "Morgan Lee",
    title: validation.title,
    detail: validation.detail,
    dueDate: input.dueDate,
    priority: input.priority,
    status: mentorFollowUpTaskPolicy.defaultStatus,
    source: "Mentor created",
    createdAt: "2026-07-03 11:35 AM ET",
    trace: "REQ-135:mentor-follow-up-tasks"
  };

  serverState = recordAuditEvents(
    {
      ...serverState,
      mentorFollowUpTasks: [newTask, ...serverState.mentorFollowUpTasks]
    },
    [
      {
        event: "mentor.follow_up_task_created",
        actor: "mentor:Morgan",
        subject: `student:${input.studentName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
      }
    ]
  );

  return clonePlatformServerState(serverState);
}

export async function scoreSubmissionRubric(input: StructuredRubricScoreInput) {
  serverState = {
    ...serverState,
    submissions: serverState.submissions.map((record) => {
      if (record.id !== input.submissionId) return record;

      const updatedRecord: AssessmentSubmission = {
        ...record,
        status: record.status === "Ready for Evaluation" ? "In Review" : record.status,
        evaluatorReviewTracking: {
          ...record.evaluatorReviewTracking,
          startedAt: record.evaluatorReviewTracking.startedAt ?? "2026-07-02 11:18 AM ET",
          status: "In Review"
        },
        rubricCriteria: record.rubricCriteria.map((criterion) => {
          if (criterion.id !== input.criterionId) return criterion;

          const score = Math.min(Math.max(input.score, 0), criterion.maxScore);
          const status = getRubricCriterionStatus(score, criterion.maxScore);

          return {
            ...criterion,
            score,
            status,
            feedback: `${criterion.label} scored ${score}/${criterion.maxScore} (${status}) through structured rubric review.`
          };
        }),
        auditTrail: Array.from(new Set([...record.auditTrail, "assessment.rubric_scored"]))
      };

      return {
        ...updatedRecord,
        rubricAnalyticsResults: createRubricAnalyticsResults(updatedRecord, {
          resultState: updatedRecord.status,
          scoredAt: "2026-07-02T15:18:00Z",
          sourceEvent: "assessment.rubric_scored"
        })
      };
    })
  };

  return clonePlatformServerState(serverState);
}

export async function updateEvaluatorFeedback(input: EvaluatorFeedbackInput) {
  serverState = {
    ...serverState,
    submissions: serverState.submissions.map((record) => {
      if (record.id !== input.submissionId) return record;

      const currentFeedback = record.evaluatorFeedback ?? createDefaultEvaluatorFeedback(record);
      const evaluatorFeedback =
        input.field === "narrative"
          ? {
              ...currentFeedback,
              narrative: input.value,
              updatedAt: "2026-07-03 11:45 AM ET"
            }
          : {
              ...currentFeedback,
              structured: currentFeedback.structured.map((item) =>
                item.id === input.field ? { ...item, value: input.value } : item
              ),
              updatedAt: "2026-07-03 11:45 AM ET"
            };

      return {
        ...record,
        status: record.status === "Ready for Evaluation" ? "In Review" : record.status,
        evaluatorFeedback,
        evaluatorReviewTracking: {
          ...record.evaluatorReviewTracking,
          startedAt: record.evaluatorReviewTracking.startedAt ?? "2026-07-03 11:45 AM ET",
          status: "In Review"
        },
        auditTrail: Array.from(new Set([...record.auditTrail, "assessment.feedback_updated"]))
      };
    })
  };

  return clonePlatformServerState(serverState);
}

export async function flagSubmissionIntegrityConcern(input: SubmissionIntegrityConcernInput) {
  const submission = serverState.submissions.find((record) => record.id === input.submissionId);

  if (!submission) {
    throw new Error("Submission was not found.");
  }

  const normalizedReason = input.reason.trim().replace(/\s+/g, " ");
  const normalizedRequiredAction = input.requiredAction.trim().replace(/\s+/g, " ");

  if (!normalizedReason || !normalizedRequiredAction) {
    throw new Error("Submission integrity concern requires a reason and required action.");
  }

  const concern: SubmissionIntegrityConcern = {
    id: `integrity-${input.submissionId.toLowerCase()}-${submission.integrityConcerns.length + 1}`,
    category: input.category,
    severity: input.severity,
    status: "Flagged",
    flaggedBy: submission.assignedEvaluator,
    flaggedAt: "2026-07-03 11:50 AM ET",
    reason: normalizedReason,
    requiredAction: normalizedRequiredAction,
    trace: "REQ-153:submission-integrity-concern"
  };

  serverState = recordAuditEvents(
    {
      ...serverState,
      submissions: serverState.submissions.map((record) =>
        record.id === input.submissionId
          ? {
              ...record,
              status: "In Review",
              evaluatorReviewTracking: {
                ...record.evaluatorReviewTracking,
                startedAt: record.evaluatorReviewTracking.startedAt ?? "2026-07-03 11:50 AM ET",
                status: "In Review"
              },
              integrityConcerns: [concern, ...record.integrityConcerns],
              auditTrail: Array.from(new Set([...record.auditTrail, "assessment.integrity_concern_flagged"]))
            }
          : record
      )
    },
    [
      {
        event: "assessment.integrity_concern_flagged",
        actor: `evaluator:${submission.assignedEvaluator}`,
        subject: input.submissionId
      }
    ]
  );

  return clonePlatformServerState(serverState);
}

export async function completeRequiredAssessmentReview(input: CompleteRequiredReviewInput) {
  const submission = serverState.submissions.find((record) => record.id === input.submissionId);

  if (!submission) {
    throw new Error("Submission was not found.");
  }

  if (!submission.requiredReview?.required) {
    throw new Error("Submission does not require double-review or quality review.");
  }

  serverState = recordAuditEvents(
    {
      ...serverState,
      submissions: serverState.submissions.map((record) =>
        record.id === input.submissionId && record.requiredReview
          ? {
              ...record,
              status: "In Review",
              evaluatorReviewTracking: {
                ...record.evaluatorReviewTracking,
                status: "In Review"
              },
              requiredReview: {
                ...record.requiredReview,
                status: "Completed",
                decision: input.decision,
                completedAt: "2026-07-03 12:05 PM ET",
                evidence: [
                  ...record.requiredReview.evidence,
                  `${record.requiredReview.assignedReviewer} recorded ${input.decision.toLowerCase()} for ${record.requiredReview.reviewType.toLowerCase()}.`
                ],
                auditEvents: Array.from(new Set([...record.requiredReview.auditEvents, "assessment.quality_review_completed"]))
              },
              auditTrail: Array.from(new Set([...record.auditTrail, "assessment.quality_review_completed"]))
            }
          : record
      )
    },
    [
      {
        event: "assessment.result_received",
        actor: `reviewer:${submission.requiredReview.assignedReviewer}`,
        subject: input.submissionId
      }
    ]
  );

  return clonePlatformServerState(serverState);
}

export async function finalizeAssessmentResult(submissionId: string) {
  const submission = serverState.submissions.find((record) => record.id === submissionId);

  if (!submission) {
    throw new Error("Submission was not found.");
  }

  if (submission.requiredReview?.required && submission.requiredReview.status !== "Completed") {
    throw new Error("Required double-review or quality review must be completed before final result delivery.");
  }

  serverState = recordAuditEvents(
    {
      ...serverState,
      submissions: serverState.submissions.map((record) =>
        record.id === submissionId
          ? {
              ...record,
              status: "Passed",
              courseState: "Completed",
              evaluatorReviewTracking: {
                ...record.evaluatorReviewTracking,
                completedAt: "2026-07-02 11:36 AM ET",
                elapsedMinutes: 91,
                status: "Finalized",
                outcome: "Passed"
              },
              competencyEvidence: record.competencyEvidence.map((evidence) => ({ ...evidence, state: "Demonstrated" })),
              coachingReport: {
                summary: "Assessment result finalized. Competency evidence and course completion are now updated.",
                strengths: ["Architecture requirements are satisfied", "Operational tradeoffs are linked to business constraints"],
                improvementAreas: [],
                nextSteps: ["Review the coaching report with your mentor", "Archive final artifacts for portfolio evidence"],
                recommendations: [
                  {
                    type: "study_action",
                    title: "Archive portfolio evidence",
                    detail: "Save final artifacts and rubric evidence for future portfolio review."
                  },
                  {
                    type: "instructor_support",
                    title: "Instructor completion review",
                    detail: "Review completed competencies with an instructor before starting the next course."
                  }
                ]
              },
              studentResultDelivery: {
                channel: "Student portal",
                deliveredAt: "2026-07-02 11:36 AM ET",
                resultState: "Passed",
                summary: "Your Cloud Architecture evaluation result is available.",
                competencyImpact: "All mapped competencies are demonstrated and the course state is completed.",
                nextAction: "Review the coaching report with your mentor and archive final artifacts for portfolio evidence.",
                trace: "REQ-115:evaluation-result-returned",
                availabilityTrace: "REQ-277:available-result-visibility"
              },
              rubricAnalyticsResults: createRubricAnalyticsResults({ ...record, status: "Passed" }, {
                resultState: "Passed",
                scoredAt: "2026-07-02T15:36:00Z",
                sourceEvent: "assessment.result_received"
              }),
              auditTrail: Array.from(
                new Set([
                  ...record.auditTrail,
                  "assessment.result_received",
                  "assessment.coaching_report_available",
                  "assessment.result_returned_to_student",
                  "assessment.evaluator_review_tracked",
                  "competency.state_changed"
                ])
              )
            }
          : record
      )
    },
    [
      { event: "assessment.result_received", actor: "evaluator:Priya", subject: submissionId },
      { event: "assessment.coaching_report_available", actor: "system", subject: submissionId },
      { event: "competency.state_changed", actor: "system", subject: "cloud-architecture" }
    ]
  );

  return clonePlatformServerState(serverState);
}

export async function requestAssessmentRevision(submissionId: string) {
  serverState = recordAuditEvents(
    {
      ...serverState,
      submissions: serverState.submissions.map((record) =>
        record.id === submissionId
          ? {
              ...record,
              status: "Revision Needed",
              courseState: "Assessment in Progress",
              evaluatorReviewTracking: {
                ...record.evaluatorReviewTracking,
                completedAt: "2026-07-02 11:42 AM ET",
                elapsedMinutes: 97,
                status: "Revision Requested",
                outcome: "Revision Needed"
              },
              competencyEvidence: record.competencyEvidence.map((evidence) => ({ ...evidence, state: "Revision Needed" })),
              coachingReport: {
                summary: "Evaluator feedback requires a revised Cloud Architecture artifact package.",
                strengths: ["Resilient architecture pattern is clearly justified", "Managed service selection is appropriate"],
                improvementAreas: ["Document tradeoffs"],
                nextSteps: ["Clarify data-tier failure modes", "Upload revised diagram and tradeoff analysis", "Resubmit after each rubric gap is addressed"],
                recommendations: [
                  {
                    type: "learning_unit",
                    title: "Cost, reliability, and operations tradeoffs",
                    detail: "Revisit the Cloud Architecture unit before revising the data-tier failure-mode evidence."
                  },
                  {
                    type: "resource",
                    title: "Competency evidence review guide",
                    detail: "Use the evidence guide to link each tradeoff to the required competency evidence."
                  },
                  {
                    type: "instructor_support",
                    title: "Cloud architecture instructor review",
                    detail: "Ask an instructor to review the revised evidence plan before resubmission."
                  }
                ]
              },
              studentResultDelivery: {
                channel: "Student portal",
                deliveredAt: "2026-07-02 11:42 AM ET",
                resultState: "Revision Needed",
                summary: "Your Cloud Architecture evaluation needs revision before it can be completed.",
                competencyImpact: "Mapped competencies remain open until the revised artifacts are accepted by an evaluator.",
                nextAction: "Revise the artifact package using evaluator feedback, then resubmit through the student portal.",
                trace: "REQ-115:evaluation-result-returned",
                availabilityTrace: "REQ-277:available-result-visibility"
              },
              rubricAnalyticsResults: createRubricAnalyticsResults({ ...record, status: "Revision Needed" }, {
                resultState: "Revision Needed",
                scoredAt: "2026-07-02T15:42:00Z",
                sourceEvent: "assessment.result_received"
              }),
              revisionResubmission: {
                allowed: true,
                attemptNumber: 1,
                nextAttemptNumber: 2,
                dueAt: "2026-07-08 11:59 PM ET",
                requiredActions: ["Clarify data-tier failure modes", "Attach revised architecture diagram", "Attach revised tradeoff analysis"],
                reason: "Evaluator marked the performance assessment as Revision Needed and opened a revision window.",
                trace: "REQ-116:revision-resubmission-allowed"
              },
              auditTrail: Array.from(
                new Set([
                  ...record.auditTrail,
                  "assessment.result_received",
                  "assessment.coaching_report_available",
                  "assessment.result_returned_to_student",
                  "assessment.revision_requested",
                  "assessment.evaluator_review_tracked",
                  "competency.state_changed"
                ])
              )
            }
          : record
      )
    },
    [
      { event: "assessment.result_received", actor: "evaluator:Priya", subject: submissionId },
      { event: "assessment.coaching_report_available", actor: "system", subject: submissionId },
      { event: "assessment.revision_requested", actor: "evaluator:Priya", subject: submissionId },
      { event: "competency.state_changed", actor: "system", subject: "cloud-architecture" }
    ]
  );

  return clonePlatformServerState(serverState);
}

export async function reviseAndResubmitAssessment(request: AssessmentArtifactUploadRequest) {
  const { submissionId } = request;
  const validation = validateAssessmentArtifactUpload(request);
  const targetSubmission = serverState.submissions.find((record) => record.id === submissionId);

  if (!targetSubmission?.revisionResubmission?.allowed || targetSubmission.status !== "Revision Needed") {
    throw new Error("Revision resubmission is not allowed for this assessment submission.");
  }

  if (!validation.allowed) {
    throw new Error(`Assessment artifact validation failed: ${validation.errors.join(" ")}`);
  }

  const uploadedArtifactNames = validation.artifactNames;

  serverState = recordAuditEvents(
    {
      ...serverState,
      submissions: serverState.submissions.map((record) =>
        record.id === submissionId
          ? {
              ...record,
              status: "Ready for Evaluation",
              courseState: "Assessment in Progress",
              submittedAt: "2026-07-02 11:53 AM ET",
              artifacts: Array.from(new Set([...record.artifacts, ...uploadedArtifactNames])),
              evaluatorQueueAssignment: assignSubmissionToEvaluatorQueue(record),
              evaluatorReviewTracking: {
                assignedAt: "2026-07-02 11:53 AM ET",
                status: "Queued",
                outcome: "Pending",
                trace: "REQ-156:evaluator-timing-status-outcome"
              },
              artifactSecurity: [
                ...record.artifactSecurity.filter(
                  (artifact) => !uploadedArtifactNames.includes(artifact.artifactName)
                ),
                ...uploadedArtifactNames.map((artifactName) =>
                  createArtifactSecurityRecord(submissionId, artifactName)
                )
              ],
              submissionVersions: [
                ...record.submissionVersions,
                nextSubmissionVersion(
                  record,
                  uploadedArtifactNames,
                  "2026-07-02 11:53 AM ET",
                  "Student resubmitted revised artifacts after evaluator feedback."
                )
              ],
              competencyEvidence: record.competencyEvidence.map((evidence) => ({ ...evidence, state: "Under Review" })),
              revisionResubmission: record.revisionResubmission
                ? {
                    ...record.revisionResubmission,
                    allowed: false,
                    attemptNumber: record.revisionResubmission.nextAttemptNumber,
                    nextAttemptNumber: record.revisionResubmission.nextAttemptNumber + 1,
                    reason: "Revision artifact package was resubmitted and routed back to the evaluator queue."
                  }
                : undefined,
              auditTrail: Array.from(
                new Set([
                  ...record.auditTrail,
                  "assessment.submission_version_recorded",
                  "assessment.revision_resubmitted",
                  "assessment.submitted",
                  "assessment.evaluator_queue_assigned",
                  "competency.state_changed"
                ])
              )
            }
          : record
      )
    },
    [
      { event: "assessment.revision_resubmitted", actor: "student:Avery", subject: submissionId },
      { event: "assessment.submitted", actor: "student:Avery", subject: submissionId },
      { event: "competency.state_changed", actor: "system", subject: "course:cloud-architecture" }
    ]
  );

  return clonePlatformServerState(serverState);
}

export function optimisticallyRequestCourseAcceleration(state: PlatformServerState | undefined, courseId: string) {
  const currentState = state ?? clonePlatformServerState(initialPlatformServerState);
  const previousState = getDegreePlanSnapshot(courseId);
  const request: AccelerationRequest = {
    id: `acceleration-${courseId}`,
    requestedCourseId: courseId,
    requestedCourse: courseId === "cloud-operations" ? "Cloud Deployment and Operations" : courseId,
    requestedTerm: "Current term acceleration",
    status: "Pending",
    student: "Avery Johnson",
    submittedAt: "Pending sync"
  };

  return {
    ...currentState,
    accelerationRequests: [
      request,
      ...currentState.accelerationRequests.filter((existingRequest) => existingRequest.requestedCourseId !== courseId)
    ],
    degreePlanChanges: [
      createDegreePlanChange({
        action: "degree_plan.acceleration_requested",
        actor: "student:Avery",
        courseId,
        timestamp: "2026-07-02T15:18:00Z",
        reason: "Pending sync: student requested an eligible course add after readiness gates were complete.",
        previousState,
        newState: {
          ...previousState,
          term: request.requestedTerm,
          requestStatus: request.status
        }
      }),
      ...currentState.degreePlanChanges
    ]
  };
}

export function resetPlatformServerState() {
  serverState = clonePlatformServerState(initialPlatformServerState);
}

export const platformServerStateTraceEvidence = [
  {
    capability: "Server-state fetching and caching",
    evidence: "Platform workspace data is read with useQuery through the platform server-state query key.",
    trace: "REQ-028:query-cache"
  },
  {
    capability: "Retry policy",
    evidence: "The shared QueryClient retries transient query and mutation failures with a bounded retry policy.",
    trace: "REQ-028:retries"
  },
  {
    capability: "Optimistic updates",
    evidence: "Acceleration requests update the TanStack Query cache in onMutate and roll back on mutation failure.",
    trace: "REQ-028:optimistic-updates"
  }
];

export const tanStackQueryTraceEvidence = [
  {
    layer: "Server-state dependency",
    technology: "@tanstack/react-query",
    evidence: "apps/web/package.json declares @tanstack/react-query and the app imports QueryClientProvider, useQuery, useMutation, and useQueryClient from the TanStack Query package.",
    validation: "Unit tests verify the package declaration and browser-visible evidence before target validation can pass.",
    trace: "REQ-398:tanstack-query-dependency"
  },
  {
    layer: "Shared QueryClient provider",
    technology: "QueryClientProvider",
    evidence: "apps/web/src/queryClient.ts centralizes cache, stale-time, query retry, and mutation retry defaults, and App wraps the role-scoped workspace with QueryClientProvider.",
    validation: "Unit tests verify QueryClient defaults and provider wiring while typecheck validates TanStack Query API usage.",
    trace: "REQ-398:query-client-provider"
  },
  {
    layer: "Target validation",
    technology: "TanStack Query validation",
    evidence: "REQ-398 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-398 is considered complete.",
    trace: "REQ-398:target-validation"
  }
];

export const tanStackTableTraceEvidence = [
  {
    layer: "Table dependency",
    technology: "@tanstack/react-table",
    evidence: "apps/web/package.json declares @tanstack/react-table and App imports useReactTable, getCoreRowModel, flexRender, and ColumnDef from the TanStack Table package.",
    validation: "Unit tests verify the package declaration, source imports, and browser-visible evidence before target validation can pass.",
    trace: "REQ-399:tanstack-table-dependency"
  },
  {
    layer: "Workflow table model",
    technology: "useReactTable",
    evidence: "The admin queued data re-sync requests workflow renders operational rows through a typed TanStack Table column model and core row model.",
    validation: "Unit and e2e tests verify TanStack Table evidence plus rendered workflow rows in the admin platform workspace.",
    trace: "REQ-399:workflow-table-model"
  },
  {
    layer: "Target validation",
    technology: "TanStack Table validation",
    evidence: "REQ-399 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-399 is considered complete.",
    trace: "REQ-399:target-validation"
  }
];

export const dataTableTraceEvidence = [
  {
    capability: "Structured data table",
    evidence: "The admin audit-log workspace renders audit records in a semantic table with typed column definitions for event, domain, actor, subject, and timestamp.",
    trace: "REQ-446:data-table-structure"
  },
  {
    capability: "Filterable and sortable rows",
    evidence: "Authorized administrators can filter audit rows through the audit search field and sort table columns using keyboard-accessible header buttons.",
    trace: "REQ-446:data-table-filter-sort"
  },
  {
    capability: "Data table target validation",
    evidence: "REQ-446 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-446:target-validation"
  }
];

export const auditLogViewerTraceEvidence = [
  {
    capability: "Audit log viewer",
    evidence: "The administrator audit-log route renders immutable audit events from the platform audit log with event, domain, actor, subject, timestamp, source, correlation, reason, previous state, and new state review details.",
    trace: "REQ-461:audit-log-viewer"
  },
  {
    capability: "Role-scoped audit access",
    evidence: "The audit-log viewer is owned by the administrator route and keeps audit record review behind admin-scoped navigation and route rendering.",
    trace: "REQ-461:admin-scoped-viewer"
  },
  {
    capability: "Audit log viewer target validation",
    evidence: "REQ-461 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-461:target-validation"
  }
];

export const progressStateComparisonTraceEvidence = [
  {
    capability: "Progress state comparison",
    evidence: "The administrator audit-log route compares progress-state audit records side by side, showing the old progress state, new progress state, and changed fields for each reviewed transition.",
    trace: "REQ-623:progress-state-comparison"
  },
  {
    capability: "Old and new state fields",
    evidence: "Progress comparisons are derived from immutable audit event previousState and newState values so administrators can verify the exact before-and-after state without editing the source record.",
    trace: "REQ-623:old-new-state-fields"
  },
  {
    capability: "Progress comparison target validation",
    evidence: "REQ-623 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-623:target-validation"
  }
];

export const notStartedWorkflowTraceEvidence = [
  {
    capability: "Not Started workflow state",
    evidence: "Admin workflow review distinguishes records that have not started from loading, error, empty, and completed states without implying work has begun.",
    trace: "REQ-462:not-started-workflow-state"
  },
  {
    capability: "Not Started status semantics",
    evidence: "The Not Started state is rendered as neutral status evidence and remains scoped to the route-owned workflow where administrators review audit readiness.",
    trace: "REQ-462:not-started-status-semantics"
  },
  {
    capability: "Not Started target validation",
    evidence: "REQ-462 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-462:target-validation"
  }
];

export const activeWorkflowTraceEvidence = [
  {
    capability: "Active workflow state",
    evidence: "Admin workflow review distinguishes active records from not-started, loading, blocked, completed, and failed states so work-in-progress audit items remain visible.",
    trace: "REQ-465:active-workflow-state"
  },
  {
    capability: "Active status semantics",
    evidence: "The Active state is rendered as in-progress status evidence and remains scoped to the administrator-owned audit workflow where operational review happens.",
    trace: "REQ-465:active-status-semantics"
  },
  {
    capability: "Active target validation",
    evidence: "REQ-465 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-465:target-validation"
  }
];

export const completedWorkflowTraceEvidence = [
  {
    capability: "Completed workflow state",
    evidence: "Admin workflow review distinguishes completed records from not-started, active, loading, blocked, and failed states so finished audit items remain reviewable.",
    trace: "REQ-468:completed-workflow-state"
  },
  {
    capability: "Completed status semantics",
    evidence: "The Completed state is rendered as successful status evidence and remains scoped to the administrator-owned audit workflow where completion review happens.",
    trace: "REQ-468:completed-status-semantics"
  },
  {
    capability: "Completed target validation",
    evidence: "REQ-468 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-468:target-validation"
  }
];

export const waivedWorkflowTraceEvidence = [
  {
    capability: "Waived workflow state",
    evidence: "Admin workflow review distinguishes waived records from not-started, active, completed, loading, blocked, and failed states so policy-exempt audit items remain reviewable.",
    trace: "REQ-469:waived-workflow-state"
  },
  {
    capability: "Waived status semantics",
    evidence: "The Waived state is rendered as neutral status evidence and remains scoped to the administrator-owned audit workflow where waiver review happens.",
    trace: "REQ-469:waived-status-semantics"
  },
  {
    capability: "Waived target validation",
    evidence: "REQ-469 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-469:target-validation"
  }
];

export const waivedPolicyTraceEvidence = [
  {
    capability: "Waived policy state",
    evidence: "Administrator policy review records waived requirements as explicit policy-exempt evidence without changing role-scoped production navigation.",
    trace: "REQ-478:waived-policy-state"
  },
  {
    capability: "Waived status semantics",
    evidence: "The Waived policy state is rendered as neutral status evidence inside the administrator-owned audit workflow where waiver traceability is reviewed.",
    trace: "REQ-478:waived-status-semantics"
  },
  {
    capability: "Waived policy target validation",
    evidence: "REQ-478 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-478:target-validation"
  }
];

export const notEligiblePolicyTraceEvidence = [
  {
    capability: "Not Eligible policy state",
    evidence: "Administrator policy review records not-eligible requirements as explicit ineligible evidence without changing role-scoped production navigation.",
    trace: "REQ-479:not-eligible-policy-state"
  },
  {
    capability: "Not Eligible status semantics",
    evidence: "The Not Eligible policy state is rendered as restrictive status evidence inside the administrator-owned audit workflow where eligibility traceability is reviewed.",
    trace: "REQ-479:not-eligible-status-semantics"
  },
  {
    capability: "Not Eligible policy target validation",
    evidence: "REQ-479 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-479:target-validation"
  }
];

export const eligiblePolicyTraceEvidence = [
  {
    capability: "Eligible policy state",
    evidence: "Administrator policy review records eligible requirements as explicit allowed evidence without changing role-scoped production navigation.",
    trace: "REQ-480:eligible-policy-state"
  },
  {
    capability: "Eligible status semantics",
    evidence: "The Eligible policy state is rendered as successful status evidence inside the administrator-owned audit workflow where eligibility traceability is reviewed.",
    trace: "REQ-480:eligible-status-semantics"
  },
  {
    capability: "Eligible policy target validation",
    evidence: "REQ-480 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-480:target-validation"
  }
];

export const scheduledPolicyTraceEvidence = [
  {
    capability: "Scheduled policy state",
    evidence: "Administrator policy review records scheduled requirements as explicit time-bound evidence without changing role-scoped production navigation.",
    trace: "REQ-481:scheduled-policy-state"
  },
  {
    capability: "Scheduled status semantics",
    evidence: "The Scheduled policy state is rendered as planned status evidence inside the administrator-owned audit workflow where scheduling traceability is reviewed.",
    trace: "REQ-481:scheduled-status-semantics"
  },
  {
    capability: "Scheduled policy target validation",
    evidence: "REQ-481 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-481:target-validation"
  }
];

export const inProgressWorkflowTraceEvidence = [
  {
    capability: "In Progress workflow state",
    evidence: "Admin workflow review distinguishes in-progress records from not-started, attempted, under-review, completed, waived, loading, blocked, and failed states while work is actively underway.",
    trace: "REQ-482:in-progress-workflow-state"
  },
  {
    capability: "In Progress status semantics",
    evidence: "The In Progress state is rendered as active status evidence and remains scoped to the administrator-owned audit workflow where active work is monitored.",
    trace: "REQ-482:in-progress-status-semantics"
  },
  {
    capability: "In Progress target validation",
    evidence: "REQ-482 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-482:target-validation"
  }
];

export const submittedWorkflowTraceEvidence = [
  {
    capability: "Submitted workflow state",
    evidence: "Admin workflow review distinguishes submitted records from draft, in-progress, attempted, under-review, completed, waived, loading, blocked, and failed states after intake is complete.",
    trace: "REQ-483:submitted-workflow-state"
  },
  {
    capability: "Submitted status semantics",
    evidence: "The Submitted state is rendered as received status evidence and remains scoped to the administrator-owned audit workflow where submitted work is monitored.",
    trace: "REQ-483:submitted-status-semantics"
  },
  {
    capability: "Submitted target validation",
    evidence: "REQ-483 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-483:target-validation"
  }
];

export const inReviewWorkflowTraceEvidence = [
  {
    capability: "In Review workflow state",
    evidence: "Admin workflow review distinguishes in-review records from submitted, in-progress, attempted, under-review, completed, waived, loading, blocked, and failed states while review work is underway.",
    trace: "REQ-484:in-review-workflow-state"
  },
  {
    capability: "In Review status semantics",
    evidence: "The In Review state is rendered as warning status evidence and remains scoped to the administrator-owned audit workflow where active review is monitored.",
    trace: "REQ-484:in-review-status-semantics"
  },
  {
    capability: "In Review target validation",
    evidence: "REQ-484 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-484:target-validation"
  }
];

export const passedWorkflowTraceEvidence = [
  {
    capability: "Passed workflow state",
    evidence: "Admin workflow review distinguishes passed records from in-review, submitted, in-progress, attempted, not-passed, revision-needed, loading, blocked, and failed states after a successful outcome is recorded.",
    trace: "REQ-485:passed-workflow-state"
  },
  {
    capability: "Passed status semantics",
    evidence: "The Passed state is rendered as successful status evidence and remains scoped to the administrator-owned audit workflow where successful outcomes are monitored.",
    trace: "REQ-485:passed-status-semantics"
  },
  {
    capability: "Passed target validation",
    evidence: "REQ-485 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-485:target-validation"
  }
];

export const notPassedWorkflowTraceEvidence = [
  {
    capability: "Not Passed workflow state",
    evidence: "Admin workflow review distinguishes not-passed records from passed, in-review, submitted, in-progress, attempted, revision-needed, loading, blocked, and failed states after an unsuccessful outcome is recorded.",
    trace: "REQ-486:not-passed-workflow-state"
  },
  {
    capability: "Not Passed status semantics",
    evidence: "The Not Passed state is rendered as unsuccessful status evidence and remains scoped to the administrator-owned audit workflow where outcome follow-up is monitored.",
    trace: "REQ-486:not-passed-status-semantics"
  },
  {
    capability: "Not Passed target validation",
    evidence: "REQ-486 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-486:target-validation"
  }
];

export const revisionNeededWorkflowTraceEvidence = [
  {
    capability: "Revision Needed workflow state",
    evidence: "Admin workflow review distinguishes revision-needed records from passed, not-passed, in-review, submitted, in-progress, attempted, loading, blocked, and failed states when evaluator feedback requires student revision.",
    trace: "REQ-487:revision-needed-workflow-state"
  },
  {
    capability: "Revision Needed status semantics",
    evidence: "The Revision Needed state is rendered as action-required status evidence and remains scoped to the administrator-owned audit workflow where evaluator feedback follow-up is monitored.",
    trace: "REQ-487:revision-needed-status-semantics"
  },
  {
    capability: "Revision Needed target validation",
    evidence: "REQ-487 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-487:target-validation"
  }
];

export const attemptedWorkflowTraceEvidence = [
  {
    capability: "Attempted workflow state",
    evidence: "Admin workflow review distinguishes attempted records from not-started, active, completed, waived, loading, blocked, and failed states so started-but-not-final audit items remain reviewable.",
    trace: "REQ-473:attempted-workflow-state"
  },
  {
    capability: "Attempted status semantics",
    evidence: "The Attempted state is rendered as warning status evidence and remains scoped to the administrator-owned audit workflow where attempt review happens.",
    trace: "REQ-473:attempted-status-semantics"
  },
  {
    capability: "Attempted target validation",
    evidence: "REQ-473 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-473:target-validation"
  }
];

export const underReviewWorkflowTraceEvidence = [
  {
    capability: "Under Review workflow state",
    evidence: "Admin workflow review distinguishes under-review records from not-started, active, attempted, completed, waived, loading, blocked, and failed states while a decision is pending.",
    trace: "REQ-476:under-review-workflow-state"
  },
  {
    capability: "Under Review status semantics",
    evidence: "The Under Review state is rendered as warning status evidence and remains scoped to the administrator-owned audit workflow where pending review is monitored.",
    trace: "REQ-476:under-review-status-semantics"
  },
  {
    capability: "Under Review target validation",
    evidence: "REQ-476 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-476:target-validation"
  }
];

export const appealedWorkflowTraceEvidence = [
  {
    capability: "Appealed workflow state",
    evidence: "Admin workflow review distinguishes appealed records from not-started, active, attempted, under-review, completed, waived, loading, blocked, and failed states while appeal handling is pending.",
    trace: "REQ-477:appealed-workflow-state"
  },
  {
    capability: "Appealed status semantics",
    evidence: "The Appealed state is rendered as warning status evidence and remains scoped to the administrator-owned audit workflow where appeal activity is monitored.",
    trace: "REQ-477:appealed-status-semantics"
  },
  {
    capability: "Appealed target validation",
    evidence: "REQ-477 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-477:target-validation"
  }
];

export const appealedRequirementWorkflowTraceEvidence = [
  {
    capability: "Appealed workflow state",
    evidence: "Admin workflow review distinguishes appealed requirement records from not-started, active, attempted, under-review, completed, waived, loading, blocked, and failed states while appeal handling is pending.",
    trace: "REQ-489:appealed-workflow-state"
  },
  {
    capability: "Appealed status semantics",
    evidence: "The Appealed requirement state is rendered as warning status evidence and remains scoped to the administrator-owned audit workflow where appeal activity is monitored.",
    trace: "REQ-489:appealed-status-semantics"
  },
  {
    capability: "Appealed target validation",
    evidence: "REQ-489 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-489:target-validation"
  }
];

export const requirementNotStartedTraceEvidence = [
  {
    capability: "Requirement Not Started workflow state",
    evidence: "Admin requirement review distinguishes not-started requirements from active, completed, waived, blocked, loading, empty, and failed states before implementation begins.",
    trace: "REQ-470:not-started-requirement-state"
  },
  {
    capability: "Requirement Not Started status semantics",
    evidence: "The Not Started requirement state is rendered as neutral status evidence and remains scoped to the administrator-owned audit workflow for requirement readiness review.",
    trace: "REQ-470:not-started-status-semantics"
  },
  {
    capability: "Requirement Not Started target validation",
    evidence: "REQ-470 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-470:target-validation"
  }
];

export const readyRequirementTraceEvidence = [
  {
    capability: "Ready requirement workflow state",
    evidence: "Admin requirement review distinguishes ready requirements from not-started, active, completed, waived, blocked, loading, empty, and failed states once implementation can begin.",
    trace: "REQ-472:ready-requirement-state"
  },
  {
    capability: "Ready status semantics",
    evidence: "The Ready requirement state is rendered as positive status evidence and remains scoped to the administrator-owned audit workflow for requirement readiness review.",
    trace: "REQ-472:ready-status-semantics"
  },
  {
    capability: "Ready target validation",
    evidence: "REQ-472 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-472:target-validation"
  }
];

export const demonstratedRequirementTraceEvidence = [
  {
    capability: "Demonstrated requirement workflow state",
    evidence: "Admin requirement review distinguishes demonstrated requirements from ready, not-started, active, completed, waived, blocked, loading, empty, and failed states once acceptance evidence is visible.",
    trace: "REQ-474:demonstrated-requirement-state"
  },
  {
    capability: "Demonstrated status semantics",
    evidence: "The Demonstrated requirement state is rendered as successful status evidence and remains scoped to the administrator-owned audit workflow for requirement evidence review.",
    trace: "REQ-474:demonstrated-status-semantics"
  },
  {
    capability: "Demonstrated target validation",
    evidence: "REQ-474 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-474:target-validation"
  }
];

export const needsWorkRequirementTraceEvidence = [
  {
    capability: "Needs Work requirement workflow state",
    evidence: "Admin requirement review distinguishes needs-work requirements from demonstrated, ready, not-started, active, completed, waived, blocked, loading, empty, and failed states when acceptance evidence requires follow-up.",
    trace: "REQ-475:needs-work-requirement-state"
  },
  {
    capability: "Needs Work status semantics",
    evidence: "The Needs Work requirement state is rendered as warning status evidence and remains scoped to the administrator-owned audit workflow for requirement follow-up review.",
    trace: "REQ-475:needs-work-status-semantics"
  },
  {
    capability: "Needs Work target validation",
    evidence: "REQ-475 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-475:target-validation"
  }
];

export const filterBarTraceEvidence = [
  {
    capability: "Filter bar",
    evidence: "The admin audit-log workspace provides a single filter bar with search, domain, source-system, reason-code, and clear-filter controls before the audit data table.",
    trace: "REQ-447:filter-bar"
  },
  {
    capability: "Filtered table workflow",
    evidence: "Audit filter-bar state is applied before rows are passed into the sortable TanStack audit data table, preserving the existing admin-only route ownership.",
    trace: "REQ-447:filtered-table-workflow"
  },
  {
    capability: "Filter bar target validation",
    evidence: "REQ-447 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-447:target-validation"
  }
];

export const searchInputTraceEvidence = [
  {
    capability: "Search input",
    evidence: "The audit-log workflow exposes a native search input with a visible label, search role semantics, placeholder guidance, and controlled value updates.",
    trace: "REQ-448:search-input"
  },
  {
    capability: "Search result filtering",
    evidence: "Search input changes immediately filter the audit table by event, domain, actor, subject, timestamp, source, correlation, reason, previous state, or new state.",
    trace: "REQ-448:search-input-filtering"
  },
  {
    capability: "Search input target validation",
    evidence: "REQ-448 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-448:target-validation"
  }
];

export const emptyStateTraceEvidence = [
  {
    capability: "Empty state",
    evidence: "The admin audit-log data table renders a shared StatusState state=\"empty\" when active filters return no rows, with visible empty-state text and polite status semantics.",
    trace: "REQ-449:empty-state"
  },
  {
    capability: "Recoverable no-results workflow",
    evidence: "The no-results empty state keeps the audit filter bar and clear action available so administrators can recover without leaving the route-owned audit-log workspace.",
    trace: "REQ-449:recoverable-empty-workflow"
  },
  {
    capability: "Empty state target validation",
    evidence: "REQ-449 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-449:target-validation"
  }
];

export const errorStateTraceEvidence = [
  {
    capability: "Error state",
    evidence: "The admin audit-log data table renders a shared StatusState state=\"error\" when audit records cannot be loaded, with alert semantics and visible recovery guidance.",
    trace: "REQ-450:error-state"
  },
  {
    capability: "Recoverable error workflow",
    evidence: "The audit-log error state keeps administrators on the route-owned workspace and provides a retry action that restores the filtered audit table without exposing sensitive details.",
    trace: "REQ-450:recoverable-error-workflow"
  },
  {
    capability: "Error state target validation",
    evidence: "REQ-450 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-450:target-validation"
  }
];

export const loadingSkeletonTraceEvidence = [
  {
    capability: "Loading skeleton",
    evidence: "The admin audit-log data table renders a shared StatusState state=\"loading\" with skeleton placeholders while audit records are loading, preserving the table footprint without exposing stale rows.",
    trace: "REQ-451:loading-skeleton"
  },
  {
    capability: "Accessible loading semantics",
    evidence: "The loading skeleton uses aria-busy status semantics and hidden decorative skeleton blocks so assistive technology receives a concise loading announcement.",
    trace: "REQ-451:accessible-loading-state"
  },
  {
    capability: "Loading skeleton target validation",
    evidence: "REQ-451 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-451:target-validation"
  }
];

export const dialogTraceEvidence = [
  {
    capability: "Dialog",
    evidence: "The admin audit-log data table opens each record in a shared Dialog with a named title, description, modal overlay, close control, and selected record details scoped to the audit-log route.",
    trace: "REQ-452:dialog"
  },
  {
    capability: "Dialog workflow",
    evidence: "The dialog keeps audit record review in the admin workflow without navigating away, and exposes event, actor, subject, source, correlation, reason, previous state, and new state details without logging secrets.",
    trace: "REQ-452:audit-record-dialog-workflow"
  },
  {
    capability: "Dialog target validation",
    evidence: "REQ-452 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-452:target-validation"
  }
];

export const sheetTraceEvidence = [
  {
    capability: "Drawer sheet",
    evidence: "The admin audit-log data table opens a selected record in a shared Sheet drawer with a named title, description, modal overlay, close control, and side-anchored panel scoped to the audit-log route.",
    trace: "REQ-453:drawer-sheet"
  },
  {
    capability: "Sheet workflow",
    evidence: "The drawer sheet keeps related audit workflow context, source, reason, correlation, previous state, and new state available without navigating away from the administrator's audit-log workspace.",
    trace: "REQ-453:audit-record-sheet-workflow"
  },
  {
    capability: "Drawer sheet target validation",
    evidence: "REQ-453 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-453:target-validation"
  }
];

export const accordionTraceEvidence = [
  {
    capability: "Accordion",
    evidence: "The admin audit-log workspace renders selected audit records in a shared Accordion so administrators can expand one record summary at a time without leaving the route-owned workflow.",
    trace: "REQ-455:accordion"
  },
  {
    capability: "Accessible accordion semantics",
    evidence: "Accordion triggers are native buttons with aria-expanded and aria-controls relationships, region panels, and arrow/Home/End keyboard navigation across enabled triggers.",
    trace: "REQ-455:accessible-accordion"
  },
  {
    capability: "Accordion target validation",
    evidence: "REQ-455 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-455:target-validation"
  }
];

export const stepperTraceEvidence = [
  {
    capability: "Stepper",
    evidence: "The admin audit-log workspace renders a shared Stepper that communicates audit review progress as ordered workflow steps with complete, current, upcoming, and attention states.",
    trace: "REQ-445:stepper"
  },
  {
    capability: "Accessible stepper semantics",
    evidence: "Stepper uses ordered-list semantics, visible non-color status labels, stable step markers, and aria-current=\"step\" on the active workflow step.",
    trace: "REQ-445:accessible-stepper-semantics"
  },
  {
    capability: "Stepper target validation",
    evidence: "REQ-445 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-445:target-validation"
  }
];

export const toastTraceEvidence = [
  {
    capability: "Toast",
    evidence: "The admin audit-log workspace renders a shared Toast in a fixed viewport after an administrator action, confirming the workflow result without navigating away.",
    trace: "REQ-456:toast"
  },
  {
    capability: "Accessible toast semantics",
    evidence: "Toast notifications use status or alert live-region semantics, atomic announcements, a visible title and message, tone metadata, and an explicit dismiss control.",
    trace: "REQ-456:accessible-toast"
  },
  {
    capability: "Toast target validation",
    evidence: "REQ-456 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-456:target-validation"
  }
];

export const formControlTraceEvidence = [
  {
    capability: "Form controls",
    evidence: "The shared UI facade exports native Label, Field, Input, Select, Textarea, Checkbox, and Radio controls with consistent focus, disabled, and invalid-state styling.",
    trace: "REQ-457:form-controls"
  },
  {
    capability: "Accessible control semantics",
    evidence: "The audit-log workflow renders labeled text, select, textarea, checkbox, and radio controls with help text, error announcements, and native keyboard behavior.",
    trace: "REQ-457:accessible-form-control-semantics"
  },
  {
    capability: "Form controls target validation",
    evidence: "REQ-457 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-457:target-validation"
  }
];

export const reactHookFormTraceEvidence = [
  {
    layer: "Form dependency",
    technology: "react-hook-form",
    evidence: "apps/web/package.json declares react-hook-form and App imports useForm for production form state and validation.",
    validation: "Unit tests verify the package declaration, source import, and browser-visible evidence before target validation can pass.",
    trace: "REQ-400:react-hook-form-dependency"
  },
  {
    layer: "Support intake workflow",
    technology: "useForm",
    evidence: "The support new-case intake workflow registers required topic, course, assessment context, support team, urgency, and issue summary fields through React Hook Form.",
    validation: "Support workflow tests verify the intake form submits through React Hook Form and preserves REQ-286 target-validation behavior.",
    trace: "REQ-400:support-intake-form-state"
  },
  {
    layer: "Target validation",
    technology: "React Hook Form validation",
    evidence: "REQ-400 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-400 is considered complete.",
    trace: "REQ-400:target-validation"
  }
];

const zodTraceEvidenceSchema = z.array(z.object({
  layer: z.string(),
  technology: z.string(),
  evidence: z.string(),
  validation: z.string(),
  trace: z.enum([
    "REQ-401:zod-dependency",
    "REQ-401:runtime-schema-parse",
    "REQ-401:target-validation"
  ])
}));

export const zodTraceEvidence = zodTraceEvidenceSchema.parse([
  {
    layer: "Schema validation dependency",
    technology: "zod",
    evidence: "apps/web/package.json declares zod and platform server-state trace evidence is validated through a Zod schema at module load.",
    validation: "Unit tests verify the package declaration, schema source usage, and browser-visible evidence before target validation can pass.",
    trace: "REQ-401:zod-dependency"
  },
  {
    layer: "Runtime schema parsing",
    technology: "z.object",
    evidence: "zodTraceEvidenceSchema parses the REQ-401 evidence records so malformed trace IDs or missing fields fail fast during tests and builds.",
    validation: "Typecheck and unit tests cover the typed parsed evidence exported to the admin platform-health workspace.",
    trace: "REQ-401:runtime-schema-parse"
  },
  {
    layer: "Target validation",
    technology: "Zod validation",
    evidence: "REQ-401 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-401 is considered complete.",
    trace: "REQ-401:target-validation"
  }
]);

export const playwrightTraceEvidence = [
  {
    layer: "Browser automation dependency",
    technology: "@playwright/test",
    evidence: "apps/web/package.json declares @playwright/test and wires test:e2e plus test:a11y scripts to Playwright suites under apps/web/tests.",
    validation: "Unit tests verify package and script wiring while npm run test:e2e and npm run test:a11y exercise the Playwright runner.",
    trace: "REQ-402:playwright-dependency"
  },
  {
    layer: "Playwright configuration",
    technology: "playwright.config.ts",
    evidence: "apps/web/playwright.config.ts defines the test directory, Chromium project, base URL, local Vite web server, and first-retry trace capture for browser workflow validation.",
    validation: "Unit tests inspect the config source and e2e validation loads it through the Playwright CLI.",
    trace: "REQ-402:playwright-config"
  },
  {
    layer: "Target validation",
    technology: "Playwright validation",
    evidence: "REQ-402 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-402 is considered complete.",
    trace: "REQ-402:target-validation"
  }
];

export const axeCoreTraceEvidence = [
  {
    layer: "Accessibility engine dependency",
    technology: "@axe-core/playwright",
    evidence: "apps/web/package.json declares @axe-core/playwright and apps/web/tests/a11y.spec.ts imports AxeBuilder from the axe-core Playwright integration.",
    validation: "Unit tests verify the package declaration and source import while npm run test:a11y executes the axe-core browser checks.",
    trace: "REQ-403:axe-core-dependency"
  },
  {
    layer: "WCAG axe rule coverage",
    technology: "AxeBuilder",
    evidence: "The Playwright accessibility suite runs AxeBuilder with WCAG A and AA tags across core student, staff, support, evaluator, and admin routes.",
    validation: "The a11y suite fails target validation when axe-core reports WCAG-tagged violations on covered workflow routes.",
    trace: "REQ-403:wcag-axe-rule-coverage"
  },
  {
    layer: "Target validation",
    technology: "axe-core validation",
    evidence: "REQ-403 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-403 is considered complete.",
    trace: "REQ-403:target-validation"
  }
];

export const vitestTraceEvidence = [
  {
    layer: "Unit test runner dependency",
    technology: "vitest",
    evidence: "apps/web/package.json declares vitest and the root test script delegates to the web workspace unit-test runner.",
    validation: "Unit tests verify dependency and script wiring while npm run test executes Vitest.",
    trace: "REQ-404:vitest-dependency"
  },
  {
    layer: "Vitest configuration",
    technology: "vite.config.ts",
    evidence: "apps/web/vite.config.ts configures Vitest with the jsdom environment, src/**/*.test.{ts,tsx} include pattern, and apps/web/src/test/setup.ts setup file.",
    validation: "Unit tests inspect the Vite config and setup file so browser-like test behavior is traceable.",
    trace: "REQ-404:vitest-config"
  },
  {
    layer: "Target validation",
    technology: "Vitest validation",
    evidence: "REQ-404 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-404 is considered complete.",
    trace: "REQ-404:target-validation"
  }
];

export const testingLibraryTraceEvidence = [
  {
    layer: "Component testing dependency",
    technology: "@testing-library/react",
    evidence: "apps/web/package.json declares @testing-library/react and component tests import render, screen, within, fireEvent, and waitFor from Testing Library.",
    validation: "Unit tests verify package declaration, source imports, and browser-visible evidence before target validation can pass.",
    trace: "REQ-405:testing-library-react-dependency"
  },
  {
    layer: "DOM matcher setup",
    technology: "@testing-library/jest-dom",
    evidence: "apps/web/package.json declares @testing-library/jest-dom and apps/web/src/test/setup.ts imports the Vitest matcher integration.",
    validation: "Unit tests verify Testing Library setup and matcher usage while npm run test executes the component suite.",
    trace: "REQ-405:jest-dom-matchers"
  },
  {
    layer: "Target validation",
    technology: "Testing Library validation",
    evidence: "REQ-405 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-405 is considered complete.",
    trace: "REQ-405:target-validation"
  }
];

export const pythonTraceEvidence = [
  {
    layer: "Backend language runtime",
    technology: "Python 3.12",
    evidence: "services/api/manage.py is a Python entrypoint and services/api/pyproject.toml pins Python 3.12 for Ruff and mypy validation.",
    validation: "Unit tests verify the Python entrypoint and tooling configuration before target validation can pass.",
    trace: "REQ-406:python-runtime"
  },
  {
    layer: "Python dependency boundary",
    technology: "requirements.txt",
    evidence: "services/api/requirements.txt declares the Python backend dependencies for Django, Django REST Framework, PostgreSQL access, Gunicorn, Ruff, mypy, pytest, and pytest-django.",
    validation: "Dependency trace evidence stays within the existing Python backend service without adding another runtime.",
    trace: "REQ-406:python-requirements"
  },
  {
    layer: "Target validation",
    technology: "Python validation",
    evidence: "REQ-406 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-406 is considered complete.",
    trace: "REQ-406:target-validation"
  }
];

export const djangoManagePyTestTraceEvidence = [
  {
    layer: "Root Django test entrypoint",
    technology: "manage.py",
    evidence: "Root manage.py inserts services/api on sys.path, changes into the Django service directory, sets DJANGO_SETTINGS_MODULE, and delegates management commands to Django.",
    validation: "python manage.py test runs from the repository root without requiring callers to cd into services/api.",
    trace: "REQ-560:root-django-test-entrypoint"
  },
  {
    layer: "Django service test entrypoint",
    technology: "services/api/manage.py",
    evidence: "services/api/manage.py remains the service-local Django management entrypoint used by the root wrapper.",
    validation: "The root wrapper preserves the existing service-local Django test command behavior.",
    trace: "REQ-560:service-django-test-entrypoint"
  },
  {
    layer: "Target validation",
    technology: "Django test validation",
    evidence: "REQ-560 target validation requires python manage.py test plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-560 is considered complete.",
    trace: "REQ-560:target-validation"
  }
];

export const ruffCheckTraceEvidence = [
  {
    layer: "Ruff dependency",
    technology: "ruff",
    evidence: "services/api/requirements.txt declares ruff>=0.5,<0.6 for Python lint validation in the existing backend service.",
    validation: "The Python service dependency boundary provides the ruff executable used by the required lint command.",
    trace: "REQ-561:ruff-dependency"
  },
  {
    layer: "Ruff lint configuration",
    technology: "services/api/pyproject.toml",
    evidence: "services/api/pyproject.toml configures Ruff for Python 3.12 with E, F, I, UP, B, and SIM lint rule families.",
    validation: "Ruff check validates Python source style, imports, modernization, bugbear, and simplification rules with the service-local configuration.",
    trace: "REQ-561:ruff-configuration"
  },
  {
    layer: "Target validation",
    technology: "ruff check .",
    evidence: "REQ-561 target validation requires ruff check . plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-561 is considered complete.",
    trace: "REQ-561:target-validation"
  }
];

export const mypyTraceEvidence = [
  {
    layer: "mypy dependency",
    technology: "mypy",
    evidence: "services/api/requirements.txt declares mypy>=1.10,<1.11 for Python static type validation in the existing backend service.",
    validation: "The Python service dependency boundary provides the mypy executable used by the required type-check command.",
    trace: "REQ-562:mypy-dependency"
  },
  {
    layer: "mypy strict configuration",
    technology: "services/api/pyproject.toml",
    evidence: "services/api/pyproject.toml configures mypy for Python 3.12 with strict checking and missing third-party imports ignored.",
    validation: "mypy validates the typed Django service code with the service-local Python 3.12 configuration.",
    trace: "REQ-562:mypy-configuration"
  },
  {
    layer: "Target validation",
    technology: "mypy .",
    evidence: "REQ-562 target validation requires mypy . plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-562 is considered complete.",
    trace: "REQ-562:target-validation"
  }
];

export const pytestTraceEvidence = [
  {
    layer: "pytest dependency",
    technology: "pytest",
    evidence: "services/api/requirements.txt declares pytest>=8.2,<8.3 and pytest-django>=4.8,<4.9 for Python test validation in the existing backend service.",
    validation: "The Python service dependency boundary provides the pytest runner and Django integration used by the required pytest command.",
    trace: "REQ-563:pytest-dependency"
  },
  {
    layer: "pytest Django configuration",
    technology: "services/api/pyproject.toml",
    evidence: "services/api/pyproject.toml configures pytest with DJANGO_SETTINGS_MODULE set to night_owl_api.settings and Django-compatible test file discovery.",
    validation: "pytest can discover the existing Django API tests from the service-local Python configuration.",
    trace: "REQ-563:pytest-configuration"
  },
  {
    layer: "Target validation",
    technology: "pytest",
    evidence: "REQ-563 target validation requires pytest plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-563 is considered complete.",
    trace: "REQ-563:target-validation"
  }
];

export const djangoTraceEvidence = [
  {
    layer: "Django dependency",
    technology: "Django 5",
    evidence: "services/api/requirements.txt declares Django>=5.0,<5.2 for the existing backend service.",
    validation: "Unit tests verify the Django dependency declaration before target validation can pass.",
    trace: "REQ-407:django-dependency"
  },
  {
    layer: "Django project configuration",
    technology: "Django settings and URLs",
    evidence: "services/api/night_owl_api/settings.py defines INSTALLED_APPS, MIDDLEWARE, ROOT_URLCONF, WSGI_APPLICATION, DATABASES, and REST_FRAMEWORK for the Django project.",
    validation: "Django system checks can validate the configured project and URL boundary without adding another backend framework.",
    trace: "REQ-407:django-project-configuration"
  },
  {
    layer: "Django application boundary",
    technology: "Django app",
    evidence: "services/api/api/apps.py registers the API app while services/api/api/models.py, views.py, serializers.py, urls.py, and migrations implement the Django application surface.",
    validation: "Backend API tests exercise Django models, migrations, URL routing, serializers, and views for the application boundary.",
    trace: "REQ-407:django-application-boundary"
  },
  {
    layer: "Target validation",
    technology: "Django validation",
    evidence: "REQ-407 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-407 is considered complete.",
    trace: "REQ-407:target-validation"
  }
];

export const djangoRestFrameworkTraceEvidence = [
  {
    layer: "Django REST Framework dependency",
    technology: "djangorestframework",
    evidence: "services/api/requirements.txt declares djangorestframework>=3.15,<3.16 for the existing Django backend service.",
    validation: "Unit tests verify the DRF dependency declaration before target validation can pass.",
    trace: "REQ-408:django-rest-framework-dependency"
  },
  {
    layer: "DRF project configuration",
    technology: "REST_FRAMEWORK settings",
    evidence: "services/api/night_owl_api/settings.py installs rest_framework and defines REST_FRAMEWORK defaults for permissions, pagination, exception handling, and page size.",
    validation: "Django system checks can validate the installed app and settings while unit tests inspect the DRF configuration contract.",
    trace: "REQ-408:drf-project-configuration"
  },
  {
    layer: "DRF API surface",
    technology: "APIView, generic views, serializers, Response",
    evidence: "services/api/api/views.py uses DRF APIView, generic API views, status, and Response while services/api/api/serializers.py defines ModelSerializer-backed API contracts.",
    validation: "Backend API tests exercise DRF serializers, responses, pagination, exceptions, and REST endpoint routing.",
    trace: "REQ-408:drf-api-surface"
  },
  {
    layer: "Target validation",
    technology: "Django REST Framework validation",
    evidence: "REQ-408 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-408 is considered complete.",
    trace: "REQ-408:target-validation"
  }
];

export const degreePlanChangeLedgerTraceEvidence = [
  {
    capability: "Degree-plan change ledger",
    evidence: "Every degree-plan mutation writes a ledger record with actor, timestamp, reason, previous state, and new state.",
    trace: "REQ-054:degree-plan-change-ledger"
  }
];

export const adminChangeLogTraceEvidence = [
  {
    capability: "Admin change audit log",
    evidence: "Administrator mutations write audit records with actor, timestamp, reason, previous state, and new state.",
    trace: "REQ-211:admin-change-audit-log"
  }
];

export const sensitiveLogRedactionTraceEvidence = [
  {
    capability: "Sensitive log redaction",
    evidence: "Canonical audit events are projected through shared redaction before logs expose state or reason fields, replacing passwords, tokens, API keys, authorization values, contact fields, email addresses, and SSNs.",
    trace: "REQ-227:sensitive-log-redaction"
  },
  {
    capability: "Structured log redaction",
    evidence: "Shared log redaction removes sensitive fields and inline credentials from structured log records, including nested request metadata, before log output.",
    trace: "REQ-367:sensitive-field-log-redaction"
  },
  {
    capability: "Secret-free logs",
    evidence: "Frontend audit-log projection and backend Django console logging both redact secret-bearing fields, bearer tokens, credential assignments, API keys, private keys, and nested token metadata before records reach log output.",
    trace: "REQ-387:secret-free-logs"
  },
  {
    capability: "Structured API logs",
    evidence: "Backend console logging emits one JSON object per log record with timestamp, level, logger, message, event, correlation, status, and trace metadata fields.",
    trace: "REQ-601:structured-logs"
  },
  {
    capability: "Structured log target validation",
    evidence: "Target validation parses backend log output as JSON and verifies operational metadata is preserved while secret-bearing structured fields are redacted.",
    trace: "REQ-601:target-validation"
  },
  {
    capability: "Sensitive log redaction target validation",
    evidence: "Target validation verifies passwords, credentials, tokens, API keys, private keys, authorization values, contact fields, emails, phone numbers, SSNs, and nested request fields are redacted while safe operational metadata remains visible.",
    trace: "REQ-387:target-validation"
  }
];

export const distributedTracingCorrelationTraceEvidence = [
  {
    capability: "Cross-platform correlation ID propagation",
    evidence: "Workflow requests reuse one X-Correlation-ID across frontend headers, queued work, canonical events, integrations, event pipeline metadata, and audit logs.",
    trace: "REQ-600:correlation-id-propagation"
  },
  {
    capability: "Correlation propagation target validation",
    evidence: "Target validation confirms data re-sync headers, queue events, canonical events, and audit records carry the same correlation ID.",
    trace: "REQ-600:target-validation"
  },
  {
    capability: "Requirement trace evidence",
    evidence: "REQ-600 evidence is exposed in the admin traceability view and covered by tests that verify workflow-to-event correlation propagation.",
    trace: "REQ-600:trace-evidence"
  }
];
