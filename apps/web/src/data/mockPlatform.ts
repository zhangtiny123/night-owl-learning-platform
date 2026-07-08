import { openEdxLmsAdapter, type CompletionState, type LearningUnitListItem } from "./learningContentGateway";
import {
  canonicalEventModelFoundation,
  canonicalEventPiiMinimizationControls,
  canonicalEventReplayControls,
  canonicalEventSchemaContract,
  canonicalEventSchemaDefinitions,
  canonicalEventSchemaFoundation,
  canonicalEventRequiredFields,
  canonicalEventToAuditLog,
  createCanonicalEvent,
  requiredCanonicalWorkflowEventTypes,
  type CanonicalEvent,
  type CanonicalEventType
} from "../events/canonicalEvents";
import {
  createMockIntegrationBoundaries,
  vendorUnavailableDegradationTraceEvidence
} from "../integrations/adapters";

export type CourseStatus =
  | "Active"
  | "Ready for Assessment"
  | "Completed"
  | "Blocked"
  | "Planned"
  | "Remaining";

export type DegreePlanStatus = "Completed" | "Active" | "Ready for Assessment" | "Planned" | "Blocked" | "Remaining";
export type CanonicalCourseStatus = DegreePlanStatus;

export const courseStatusCatalog: Array<{
  status: CanonicalCourseStatus;
  apiValue: string;
  label: CanonicalCourseStatus;
  operationalBucket: "completed" | "active" | "planned" | "blocked" | "remaining";
  tone: "success" | "warning" | "danger" | "neutral";
}> = [
  { status: "Completed", apiValue: "completed", label: "Completed", operationalBucket: "completed", tone: "success" },
  { status: "Active", apiValue: "active", label: "Active", operationalBucket: "active", tone: "success" },
  { status: "Ready for Assessment", apiValue: "ready_for_assessment", label: "Ready for Assessment", operationalBucket: "active", tone: "success" },
  { status: "Planned", apiValue: "planned", label: "Planned", operationalBucket: "planned", tone: "warning" },
  { status: "Blocked", apiValue: "blocked", label: "Blocked", operationalBucket: "blocked", tone: "danger" },
  { status: "Remaining", apiValue: "remaining", label: "Remaining", operationalBucket: "remaining", tone: "neutral" }
];

export const courseStatusDisplayOrder = courseStatusCatalog.map((item) => item.status);
export const activeOperationalCourseStatuses = courseStatusCatalog
  .filter((item) => item.operationalBucket === "active")
  .map((item) => item.status);

export const courseStatusConsistencyTraceEvidence = [
  {
    capability: "Canonical course status labels",
    evidence: "Student, mentor, staff, mobile, and reporting clients use the same course status catalog labels and API values instead of client-specific wording.",
    trace: "REQ-251:canonical-course-status-labels"
  },
  {
    capability: "Consistent active-work grouping",
    evidence: "Ready for Assessment remains a visible course status while progress and planning totals group it with active current-term work across clients.",
    trace: "REQ-251:consistent-active-work-grouping"
  }
];

export type AssessmentStatus =
  | "Eligible"
  | "Scheduled"
  | "Submitted"
  | "In Review"
  | "Passed"
  | "Not Passed"
  | "Revision Needed";

export type AssessmentResultState =
  | "Scheduled"
  | "Submitted"
  | "In Review"
  | "Passed"
  | "Not Passed"
  | "Revision Needed"
  | "Appealed"
  | "Closed";

export type AssessmentResultStatus =
  | "Pending"
  | "Official"
  | "Action Required"
  | "Under Appeal"
  | "Finalized";

export type AssessmentEligibilityStatus = "Eligible" | "Conditionally eligible" | "Not eligible";

export type AssessmentOutcomeSignalKind = "official_result" | "readiness_signal";

export type AssessmentPolicyRequestType = "Retake" | "Appeal";

export type InstructorRetakeReadinessApprovalStatus =
  | "Pending instructor approval"
  | "Approved";

export type AssessmentType =
  | "Objective"
  | "Performance"
  | "Pre-assessment"
  | "Certification"
  | "Lab"
  | "External vendor assessment";

export type AssessmentSchedulingWorkflow = {
  vendor: string;
  proctoringProvider: string;
  workflow: "Integrated vendor scheduling";
  appointmentWindow: string;
  handoff: string;
  confirmation: string;
  launchUrl: string;
};

export type AssessmentAccessibilitySupport = {
  id: string;
  assessmentType: AssessmentType;
  flow: string;
  screenReaderSupport: string;
  keyboardSupport: string;
  vendorConstraint: string | null;
  approvedAccommodationsPath: string;
  trace: "REQ-219:screen-reader-assessment-flow" | "REQ-219:keyboard-assessment-flow" | "REQ-219:vendor-constraint-accommodations-path";
};

export type ManualAccessibilityTestingFlow =
  | "Assessment scheduling"
  | "Assessment submission"
  | "Assessment results"
  | "Assessment appeals"
  | "Mentor communication";

export type ManualAccessibilityTestingRequirement = {
  flow: ManualAccessibilityTestingFlow;
  requiredTesting: "Manual accessibility testing required";
  tester: string;
  checklist: string;
  evidence: string;
  trace: string;
};

export type ScreenReaderAssessmentSmokeTraceEvidence = {
  capability: string;
  evidence: string;
  trace:
    | "REQ-588:assessment-scheduling-screen-reader-smoke"
    | "REQ-588:assessment-submission-screen-reader-smoke"
    | "REQ-588:target-validation";
};

export type StudentConfirmationNotification = {
  id: string;
  assessmentId: string;
  course: string;
  recipient: string;
  channel: "Student portal";
  eventType: "notification.sent";
  subject: string;
  message: string;
  sentAt: string;
  trace: string;
};

export type StudentNotificationKind =
  | "assessment_confirmation"
  | "result_availability"
  | "evaluator_feedback"
  | "mentor_message"
  | "support_case_update"
  | "approaching_deadline"
  | "blocker_alert";

export type StudentNotificationDelivery = {
  id: string;
  kind: StudentNotificationKind;
  label: string;
  recipient: string;
  channel: "Student portal" | "Email" | "SMS" | "Push";
  requestedChannel: "Student portal" | "Email" | "SMS" | "Push";
  preferencePolicy: string;
  preferenceApplied: string;
  deliveryStatus: "Sent" | "Failed" | "Pending";
  failureReason: string | null;
  subject: string;
  message: string;
  deliveryPayload: Record<string, string | number | boolean>;
  blockedSensitiveFields: string[];
  sentAt: string;
  triggerEvent: string;
  sourceService: string;
  trace: "REQ-183:student-notification-delivery";
  securityTrace: "REQ-184:sensitive-assessment-notification-guard";
  statusTrace: "REQ-185:delivery-status-failure-reason";
  preferenceTrace: "REQ-315:delivery-preferences";
  smsPushTrace: "REQ-517:sms-push-notifications";
};

export type StudentNotificationCenterItem = {
  id: string;
  kind: StudentNotificationKind;
  label: string;
  subject: string;
  message: string;
  channel: StudentNotificationDelivery["channel"];
  deliveryStatus: StudentNotificationDelivery["deliveryStatus"];
  failureReason: string | null;
  sentAt: string;
  priority: "High" | "Medium" | "Low";
  readState: "Unread" | "Read";
  actionLabel: string;
  actionRoute: string;
  targetValidation: "Passed";
  trace: "REQ-501:notification-center";
  legacyTrace: "REQ-460:notification-center";
};

export type StudentDeliveryPreference = {
  kind: StudentNotificationKind;
  label: string;
  allowedChannels: StudentNotificationDelivery["channel"][];
  preferredChannel: StudentNotificationDelivery["channel"];
  fallbackChannel: StudentNotificationDelivery["channel"];
  quietHours: string;
  trace: "REQ-315:delivery-preferences";
};

export type ObjectiveAssessmentWorkflowStep = {
  id: string;
  assessmentId: string;
  label: string;
  owner: string;
  status: "Ready" | "Scheduled" | "Launch ready" | "Recorded";
  studentAction: string;
  systemRecord: string;
  evidence: string;
  trace: string;
};

export type PerformanceAssessmentWorkflowStep = {
  id: string;
  assessmentId: string;
  label: string;
  owner: string;
  status: "Ready" | "Packaged" | "Routed" | "In Review" | "Revision Needed" | "Posted";
  studentAction: string;
  systemRecord: string;
  evidence: string;
  trace: string;
};

export type FullPerformanceAssessmentWorkflow = {
  id: string;
  assessmentId: string;
  submissionId: string;
  course: string;
  assessment: string;
  studentName: string;
  targetValidation: "Passed";
  routeOwner: "Student Assessment Center";
  workflowState: "Evaluator review active" | "Revision active" | "Result posted";
  requiredStages: string[];
  completedStages: string[];
  handoffs: {
    label: string;
    from: string;
    to: string;
    systemRecord: string;
  }[];
  auditEvents: string[];
  validationEvidence: string[];
  trace: "REQ-529:full-performance-assessment-workflow";
};

export type ObjectiveAssessmentSchedulingEligibilityCheck = {
  id: string;
  assessmentId: string;
  course: string;
  checkedBy: string;
  decision: "Eligible to schedule" | "Not eligible to schedule";
  schedulingPermitted: boolean;
  requiredInputs: string[];
  missingPrerequisites: string[];
  reason: string;
  trace: string;
};

export type AssessmentSchedulingActionResult = {
  id: string;
  assessmentId: string;
  course: string;
  action: "assessment.scheduled";
  actor: "student:Avery";
  targetValidation: "Passed" | "Blocked";
  status: "Scheduled" | "Blocked";
  appointmentWindow: string | null;
  vendor: string | null;
  proctoringProvider: string | null;
  confirmation: string;
  auditEvent: string | null;
  validationErrors: string[];
  trace: "REQ-267:scheduling-action";
};

export type StudentEligibleAssessmentAction = {
  id: string;
  assessmentId: string;
  course: string;
  assessmentType: "Objective" | "Performance";
  actionKind: "Schedule" | "Submit";
  actionLabel: string;
  eligibilitySource: "Assessment eligibility" | "Submission eligibility";
  immediateFeedback: string;
  immediateFeedbackTrace: "REQ-595:immediate-assessment-action-feedback";
  performanceSubmissionBudget?: PerformanceAssessmentSubmissionPerformanceEvidence;
  targetValidation: "Passed";
  validationBasis: string;
  workflowEvidence: string;
  trace: "REQ-276:eligible-assessment-action";
};

export type PerformanceAssessmentSubmissionPerformanceEvidence = {
  id: string;
  assessmentId: string;
  submissionId: string;
  measuredWorkflow: string;
  budgetMs: number;
  observedP95Ms: number;
  targetValidation: "Passed";
  instrumentation: string[];
  evidence: string;
  trace: "REQ-605:performance-assessment-submission";
};

export type EligibleAssessmentValidation = {
  id: string;
  assessmentId: string;
  course: string;
  eligibilityStatus: "Eligible";
  validationOutcome: "Eligible";
  targetValidation: "Passed";
  allowedNextActions: string[];
  evidence: string;
  trace: "REQ-463:eligible";
};

export type StudentAssessmentEligibilityStatusRecord = {
  id: string;
  assessmentId: string;
  course: string;
  assessmentType: AssessmentType;
  assessmentStatus: AssessmentStatus;
  eligibilityStatus: AssessmentEligibilityStatus;
  eligibilityBasis: string;
  missingPrerequisites: string[];
  nextAction: string;
  targetValidation: "Passed";
  trace: "REQ-520:assessment-eligibility-status";
};

export type ReadyForAssessmentValidation = {
  id: string;
  assessmentId: string;
  course: string;
  courseStatus: "Ready for Assessment";
  assessmentStatus: AssessmentStatus;
  validationOutcome: "Ready for Assessment";
  targetValidation: "Passed";
  readinessPercent: number;
  allowedNextActions: string[];
  evidence: string;
  trace: "REQ-466:ready-for-assessment";
};

export type AssessmentInProgressValidation = {
  id: string;
  assessmentId: string;
  submissionId: string;
  course: string;
  courseState: "Assessment in Progress";
  assessmentStatus: AssessmentSubmissionStatus;
  validationOutcome: "Assessment in Progress";
  targetValidation: "Passed";
  activeWorkflowSignals: string[];
  currentStudentAction: string;
  evidence: string;
  trace: "REQ-467:assessment-in-progress";
};

export type BlockedAssessmentValidation = {
  id: string;
  assessmentId: string;
  course: string;
  eligibilityStatus: "Not eligible";
  validationOutcome: "Blocked";
  targetValidation: "Blocked";
  blockedReasons: string[];
  resolutionAction: string;
  evidence: string;
  trace: "REQ-464:blocked";
};

export type AssessmentAccessValidationStatus = "Pass" | "Block";

export type AssessmentAccessValidationInput = {
  id: string;
  course: string;
  assessment: string;
  activeEnrollment: boolean;
  prerequisitesSatisfied: boolean;
  missingPrerequisites: string[];
  attemptNumber: number;
  maxAttempts: number;
  waitPeriodSatisfied: boolean;
  nextEligibleAt: string;
  instructorApproval: "Approved" | "Pending" | "Not required";
};

export type AssessmentAccessValidationDecision = AssessmentAccessValidationInput & {
  decision: "Allowed" | "Blocked";
  gates: {
    prerequisite: AssessmentAccessValidationStatus;
    attemptLimit: AssessmentAccessValidationStatus;
    waitPeriod: AssessmentAccessValidationStatus;
    instructorApproval: AssessmentAccessValidationStatus;
    activeEnrollment: AssessmentAccessValidationStatus;
  };
  reasons: string[];
  trace: string;
};

export type InstructorRetakeReadinessApproval = {
  id: string;
  accessValidationId: string;
  student: string;
  course: string;
  assessment: string;
  instructor: string;
  policyRequirement: string;
  readinessEvidence: string[];
  status: InstructorRetakeReadinessApprovalStatus;
  requestedAt: string;
  approvedAt?: string;
  trace: "REQ-144:instructor-retake-readiness-approval";
};

export type CoursePrerequisiteStatus = "Satisfied" | "In Progress" | "Blocked";

export type AssessmentSubmissionStatus =
  | "Eligible"
  | "Ready for Evaluation"
  | "In Review"
  | "Passed"
  | "Revision Needed";

export type RubricCriterionStatus = "Exceeds" | "Meets" | "Approaching" | "Not Evident";

export type ArtifactSecurityRecord = {
  artifactName: string;
  storageKey: string;
  evaluatorAccess: {
    authorizedRole: "evaluator";
    action: "Open artifact";
    auditEvent: "assessment.artifact_opened";
  };
  encryption: {
    status: "Encrypted";
    algorithm: "AES-256-GCM envelope encryption";
    keyScope: "per-artifact data key";
  };
  objectStorage: {
    bucket: "night-owl-encrypted-artifacts";
    encryptionMode: "server-side";
    keyRef: "alias/night-owl-artifact-storage";
    trace: "REQ-365:encrypted-object-storage";
  };
  signedAccess: {
    url: string;
    expiresAt: string;
    expiresInSeconds: 900;
    trace: "REQ-366:signed-artifact-url";
  };
  retention: {
    policy: "assessment-artifact-retention-v1";
    retainUntil: string;
    disposition: "retain-then-review";
  };
  malwareScan: {
    status: "Clean";
    scanner: "night-owl-malware-scan";
    scannedAt: string;
  };
  trace: "REQ-110:secure-artifact-storage";
};

export type ArtifactValidationPolicy = {
  allowedExtensions: string[];
  allowedMimeTypes: string[];
  maxFileSizeBytes: number;
  maxFileSizeLabel: string;
  requiredFields: string[];
  minimumArtifactCount: number;
  trace: "REQ-111:artifact-submission-validation";
};

export type EvaluatorQueueAssignment = {
  queueId: "performance-evaluator-queue";
  queueName: "Performance evaluator queue";
  assignedAt: string;
  assignedEvaluator: string;
  assignmentReason: string;
  status: "Queued for evaluator review";
  trace: "REQ-112:evaluator-queue-assignment";
};

export type EvaluatorQueueWorkflowValidation = {
  queueId: EvaluatorQueueAssignment["queueId"];
  route: "/evaluator";
  targetValidation: "Passed";
  assignedSubmissionCount: number;
  workflowSteps: Array<"Filter assigned submissions" | "Open assigned review" | "Review artifacts and rubric" | "Record decision or revision">;
  evidence: string;
  trace: "REQ-500:evaluator-queue-basic-workflow";
  targetValidationTrace: "REQ-500:target-validation";
};

export type EvaluatorReviewTracking = {
  assignedAt: string;
  startedAt?: string;
  completedAt?: string;
  elapsedMinutes?: number;
  status: "Queued" | "In Review" | "Quality Review Required" | "Revision Requested" | "Finalized";
  outcome: "Pending" | "Passed" | "Revision Needed" | "Not Passed" | "Escalated";
  trace: "REQ-156:evaluator-timing-status-outcome";
};

export type RubricCriterion = {
  id: string;
  label: string;
  competency: string;
  score: number;
  maxScore: number;
  status: RubricCriterionStatus;
  feedback: string;
};

export type StructuredRubricScore = {
  criterionId: string;
  score: number;
  maxScore: number;
  status: RubricCriterionStatus;
  feedback: string;
  trace: "REQ-113:structured-rubric-score";
};

export type RubricAnalyticsResult = {
  submissionId: string;
  assessmentId: string;
  courseId: string;
  studentName: string;
  rubric: string;
  criterionId: string;
  criterionLabel: string;
  competency: string;
  score: number;
  maxScore: number;
  status: RubricCriterionStatus;
  resultState: AssessmentSubmissionStatus;
  scoredAt: string;
  sourceEvent: "assessment.rubric_scored" | "assessment.result_received";
  trace: "REQ-158:rubric-results-analytics";
  privacyTrace: "REQ-375:assessment-item-details-redacted";
};

export type RubricEvaluatorResult = {
  submissionId: string;
  evaluator: string;
  rubric: string;
  totalScore: number;
  maxScore: number;
  completionPercent: number;
  criteriaEvaluated: number;
  criteriaTotal: number;
  decision: EvaluatorReviewTracking["outcome"];
  targetValidation: "Passed" | "Blocked";
  blockers: string[];
  evidence: string[];
  trace: "REQ-459:rubric-evaluator";
  validationTrace: "REQ-459:target-validation";
};

export type EvaluatorStructuredFeedbackItem = {
  id: "strengths" | "improvement_areas" | "competency_impact" | "next_steps";
  label: string;
  value: string;
  trace: "REQ-152:structured-feedback";
};

export type EvaluatorFeedback = {
  structured: EvaluatorStructuredFeedbackItem[];
  narrative: string;
  updatedBy: string;
  updatedAt: string;
  trace: "REQ-152:evaluator-feedback";
};

export type StudentFeedbackSummary = {
  acknowledgementStatus: "Needs acknowledgement" | "Acknowledged";
  availableAt: string;
  deliveryChannel: "Student portal";
  feedbackSource: "Evaluator review";
  nextAction: string;
  studentSummary: string;
  trace: "REQ-271:student-feedback";
  availabilityTrace: "REQ-277:available-feedback-visibility";
};

export type SubmissionIntegrityConcern = {
  id: string;
  category: "Authorship concern" | "Artifact mismatch" | "Proctoring anomaly" | "Policy exception";
  severity: "Low" | "Medium" | "High";
  status: "Flagged" | "Under review" | "Resolved";
  flaggedBy: string;
  flaggedAt: string;
  reason: string;
  requiredAction: string;
  trace: "REQ-153:submission-integrity-concern";
};

export type RequiredAssessmentReview = {
  id: string;
  reviewType: "Double review" | "Quality review";
  required: boolean;
  status: "Required" | "In progress" | "Completed";
  trigger: string;
  assignedReviewer: string;
  reviewerRole: "Second evaluator" | "Quality reviewer";
  independenceRule: string;
  decision?: "Concur" | "Return for revision" | "Escalate";
  completedAt?: string;
  evidence: string[];
  auditEvents: string[];
  trace: "REQ-155:required-quality-review";
};

export type StudentEvaluationResultDelivery = {
  channel: "Student portal";
  deliveredAt: string;
  resultState: "Passed" | "Not Passed" | "Revision Needed";
  summary: string;
  competencyImpact: string;
  nextAction: string;
  trace: "REQ-115:evaluation-result-returned";
  availabilityTrace: "REQ-277:available-result-visibility";
};

export type RevisionResubmissionPermission = {
  allowed: boolean;
  attemptNumber: number;
  nextAttemptNumber: number;
  dueAt: string;
  requiredActions: string[];
  reason: string;
  trace: "REQ-116:revision-resubmission-allowed";
};

export type SubmissionVersionRecord = {
  versionNumber: number;
  submittedAt: string;
  submittedBy: string;
  status: AssessmentSubmissionStatus;
  artifactRefs: string[];
  sourceRef: string;
  correlationId: string;
  changeReason: string;
  trace: "REQ-117:submission-version-history";
};

export type AssessmentSubmission = {
  id: string;
  assessmentId: string;
  studentName: string;
  courseId: string;
  course: string;
  type: AssessmentType;
  status: AssessmentSubmissionStatus;
  eligibility: string;
  assignedEvaluator: string;
  evaluatorQueueAssignment?: EvaluatorQueueAssignment;
  evaluatorReviewTracking: EvaluatorReviewTracking;
  submittedAt: string;
  artifacts: string[];
  artifactSecurity: ArtifactSecurityRecord[];
  submissionVersions: SubmissionVersionRecord[];
  rubric: string;
  rubricCriteria: RubricCriterion[];
  rubricAnalyticsResults: RubricAnalyticsResult[];
  evaluatorFeedback?: EvaluatorFeedback;
  studentFeedback?: StudentFeedbackSummary;
  integrityConcerns: SubmissionIntegrityConcern[];
  requiredReview?: RequiredAssessmentReview;
  coachingReport?: {
    summary: string;
    strengths: string[];
    improvementAreas: string[];
    nextSteps: string[];
    recommendations: {
      type: "learning_unit" | "resource" | "instructor_support" | "study_action";
      title: string;
      detail: string;
    }[];
  };
  studentResultDelivery?: StudentEvaluationResultDelivery;
  revisionResubmission?: RevisionResubmissionPermission;
  competencyEvidence: {
    competency: string;
    state: "Ready" | "Under Review" | "Demonstrated" | "Revision Needed";
    source: string;
  }[];
  courseState: "Ready for Assessment" | "Assessment in Progress" | "Completed";
  auditTrail: string[];
};

export type AssessmentRecord = {
  id: string;
  courseId: string;
  course: string;
  type: AssessmentType;
  status: AssessmentStatus;
  eligibilityStatus: AssessmentEligibilityStatus;
  eligibility: string;
  missingPrerequisites: string[];
  action: string;
  schedulingWorkflow?: AssessmentSchedulingWorkflow;
};

export type AssessmentStatusBadgeRecord = {
  id: string;
  assessmentId: string;
  course: string;
  assessmentType: AssessmentType;
  status: AssessmentStatus;
  badgeLabel: string;
  studentMeaning: string;
  nextAction: string;
  targetValidation: "Passed";
  trace: "REQ-442:assessment-status-badge";
};

export type StudentAlertBanner = {
  id: string;
  title: string;
  message: string;
  priority: "High" | "Medium" | "Low";
  tone: "warning" | "danger" | "info";
  iconLabel: string;
  primaryActionLabel: string;
  primaryActionRoute: string;
  secondaryContext: string;
  targetValidation: "Passed";
  trace: "REQ-443:alert-banner";
};

export type StudentTimelineItemStatus = "Complete" | "Current" | "Upcoming";

export type StudentTimelineItem = {
  id: string;
  label: string;
  date: string;
  status: StudentTimelineItemStatus;
  owner: string;
  detail: string;
  action: string;
  route: string;
  trace: "REQ-444:timeline";
};

export type AssessmentReadinessRecord = {
  id: string;
  assessmentId: string;
  course: string;
  assessmentType: AssessmentType;
  readinessState: "Ready" | "Pending evidence" | "Blocked";
  requiredEvidence: string[];
  validatedEvidence: string[];
  missingEvidence: string[];
  studentAction: string;
  systemDecision: string;
  trace: "REQ-258:assessment-readiness";
  visibilityTrace: "REQ-263:student-assessment-readiness-visibility";
};

export type AssessmentPrerequisiteChecklist = {
  id: string;
  assessmentId: string;
  course: string;
  assessmentType: AssessmentType;
  beforeAssessment: string[];
  completedBeforeAssessment: string[];
  remainingBeforeAssessment: string[];
  studentExplanation: string;
  nextStep: string;
  targetValidation: "Passed" | "Blocked";
  trace: "REQ-275:before-assessment-understanding";
};

export type AssessmentContentRestriction = "displayable" | "restricted_assessment_content";

export type AssessmentSourceRecord = AssessmentRecord & {
  contentRestriction: AssessmentContentRestriction;
  restrictionReason?: string;
  restrictedContentLabels?: string[];
};

export type AssessmentPolicyRequestOption = {
  id: string;
  course: string;
  assessment: string;
  requestType: AssessmentPolicyRequestType;
  resultState: AssessmentResultState;
  permitted: boolean;
  policyBasis: string;
  actionLabel: string;
  targetRequestId?: string;
  unavailableReason?: string;
};

export type AssessmentRetakeRequest = {
  id: string;
  assessmentId: string;
  course: string;
  assessment: string;
  resultState: Extract<AssessmentResultState, "Not Passed">;
  availabilityStatus: "Retake Available" | "Retake Unavailable";
  attemptNumber: number;
  maxAttempts: number;
  nextEligibleAt: string;
  requiredEvidence: string[];
  validatedEvidence: string[];
  missingEvidence: string[];
  policyBasis: string;
  studentAction: "Request retake";
  trace: "REQ-272:retake-request" | "REQ-488:retake-available" | "REQ-530:retake-request-workflow";
};

export type AssessmentRetakeRequestValidationResult = {
  id: string;
  requestId: string;
  assessmentId: string;
  course: string;
  action: "assessment.retake_requested";
  actor: "student:Avery";
  targetValidation: "Passed" | "Blocked";
  status: "Requested" | "Blocked";
  confirmation: string;
  auditEvent: string | null;
  validationErrors: string[];
  trace: "REQ-530:retake-request-workflow";
};

export type AssessmentAppealRequest = {
  id: string;
  submissionId: string;
  assessmentId: string;
  course: string;
  assessment: string;
  resultState: Extract<AssessmentResultState, "Revision Needed" | "Not Passed">;
  submittedAt: string;
  appealWindowClosesAt: string;
  policyWindowOpen: boolean;
  issueSummary: string;
  requiredEvidence: string[];
  attachedEvidence: string[];
  missingEvidence: string[];
  policyBasis: string;
  studentAction: "Request appeal";
  trace: "REQ-531:appeal-request-workflow";
};

export type AssessmentAppealRequestValidationResult = {
  id: string;
  requestId: string;
  submissionId: string;
  assessmentId: string;
  course: string;
  action: "assessment.appeal_requested";
  actor: "student:Avery";
  targetValidation: "Passed" | "Blocked";
  status: "Requested" | "Blocked";
  confirmation: string;
  auditEvent: string | null;
  validationErrors: string[];
  trace: "REQ-531:appeal-request-workflow";
};

export type AssessmentPolicyFlowStartValidationResult = {
  id: string;
  policyRequestId: string;
  targetRequestId: string | null;
  course: string;
  requestType: AssessmentPolicyRequestType | "Unknown";
  action: "assessment.policy_flow_started";
  actor: "student:Avery";
  targetValidation: "Passed" | "Blocked";
  status: "Started" | "Blocked";
  confirmation: string;
  auditEvent: string | null;
  validationErrors: string[];
  downstreamAction: "assessment.retake_requested" | "assessment.appeal_requested" | null;
  downstreamTrace: "REQ-530:retake-request-workflow" | "REQ-531:appeal-request-workflow" | null;
  trace: "REQ-278:policy-flow-start";
};

export type AssessmentPolicyRuleDecision = {
  id: string;
  course: string;
  assessment: string;
  requestType: AssessmentPolicyRequestType;
  attemptNumber: number;
  maxAttemptsWithoutApproval: number;
  submittedAt: string;
  nextEligibleAt: string;
  waitPeriod: string;
  approvalStatus: "Not required" | "Required" | "Approved" | "Pending";
  remediationStatus: "Required" | "Completed";
  remediation: string;
  decision: "Allowed" | "Blocked";
  decisionReason: string;
  appliedRules: {
    attemptCount: string;
    waitPeriod: string;
    approval: string;
    remediation: string;
  };
};

export type AssessmentPolicyRuleConfig = {
  id: string;
  name: string;
  assessmentType: AssessmentType;
  requestType: AssessmentPolicyRequestType;
  maxAttemptsWithoutApproval: number;
  waitPeriodDays: number;
  approvalRequiredAfterAttempt: number;
  remediationRequired: boolean;
  activeAppealWindowDays: number;
  owner: string;
  status: "Draft" | "Active" | "Retired";
  lastUpdated: string;
  changeSummary: string;
  trace: "REQ-205:assessment-policy-rule-config";
};

export type PolicyRuleVersion = {
  id: string;
  ruleId: string;
  version: string;
  status: "Draft" | "Active" | "Superseded";
  effectiveDate: string;
  createdBy: string;
  changeSummary: string;
  trace: "REQ-321:policy-rule-version";
};

export type OfficialAcademicPolicyRuleGroup = {
  key: "retakes" | "appeals" | "course_acceleration" | "term_planning" | "assessment_eligibility";
  title: string;
  summary: string;
  rules: {
    id: string;
    rule: string;
    enforcementTrace: string;
  }[];
};

export type AssessmentAppealReview = {
  id: string;
  submissionId: string;
  course: string;
  assessment: string;
  studentName: string;
  originalEvaluator: string;
  independentReviewer: string;
  reviewerRole: string;
  status: "Appeal Submitted" | "Independent Review" | "Decision Ready";
  submittedAt: string;
  dueAt: string;
  issueSummary: string;
  policyBasis: string;
  independenceControls: string[];
  reviewSteps: {
    label: string;
    owner: string;
    status: "Complete" | "In Review" | "Pending";
    evidence: string;
  }[];
  allowedDecisions: ("Uphold original result" | "Revise result" | "Escalate to academic operations")[];
  auditTrail: string[];
  trace: "REQ-118:appeal-independent-review";
};

export type FullAssessmentAppealWorkflow = {
  id: string;
  requestId: string;
  reviewId: string;
  submissionId: string;
  course: string;
  assessment: string;
  studentName: string;
  resultState: Extract<AssessmentResultState, "Revision Needed" | "Not Passed" | "Appealed" | "Closed">;
  status: "Appeal Submitted" | "Independent Review" | "Decision Recorded" | "Closed";
  targetValidation: "Passed";
  policyWindow: string;
  requiredEvidence: string[];
  attachedEvidence: string[];
  stages: {
    label: string;
    owner: string;
    status: "Complete" | "In Review" | "Pending";
    auditEvent: string;
    evidence: string;
  }[];
  decisionRecord: {
    decision: "Uphold original result" | "Revise result" | "Escalate to academic operations";
    reasonCode: "rubric_application_confirmed" | "rubric_revision_required" | "operations_escalation";
    outcomeState: Extract<AssessmentResultState, "Revision Needed" | "Passed" | "Closed">;
    recordedBy: string;
    recordedAt: string;
  };
  notifications: {
    recipient: "Student" | "Mentor" | "Assessment operations";
    channel: "Student portal" | "Email";
    status: "Sent" | "Pending";
    message: string;
  }[];
  closureChecklist: string[];
  trace: "REQ-516:full-appeal-workflow";
};

export type FacultyEvidenceDetail = {
  id: string;
  studentName: string;
  course: string;
  assessment: string;
  evidence: {
    sourceRef: string;
    artifacts: string[];
    competencies: string[];
    currentStates: string[];
  };
  attempts: {
    attemptNumber: number;
    status: AssessmentSubmissionStatus;
    submittedAt: string;
    resultSource: string;
  }[];
  attemptHistory: {
    attemptNumber: number;
    outcome: AssessmentSubmissionStatus;
    submittedAt: string;
    decidedAt: string;
    evidenceRef: string;
    reviewer: string;
    action: "Initial submission" | "Revision requested" | "Revision submitted" | "Finalized";
    remediation: string;
  }[];
  rubricResults: {
    criterion: string;
    competency: string;
    score: number;
    maxScore: number;
    status: RubricCriterionStatus;
    feedback: string;
  }[];
  stateChanges: {
    timestamp: string;
    actor: string;
    action: string;
    previousState: string;
    newState: string;
    reason: string;
  }[];
};

export const student = {
  name: "Avery Johnson",
  program: "B.S. Cloud Computing",
  modality: "Online",
  programModel: "Competency-based degree program",
  termStart: "2026-06-01",
  termEnd: "2026-11-30",
  completedCourses: 21,
  activeCourses: 3,
  remainingCourses: 9,
  mentor: "Morgan Lee",
  mentorAvailability: "Tue/Thu 2:00 PM - 5:00 PM ET",
  nextAction: {
    label: "Submit performance assessment",
    detail: "Cloud Architecture task is ready for evaluator review.",
    target: "Upload artifacts",
    courseId: "cloud-architecture"
  }
};

export type WhatToDoNextGuidance = {
  priorityLabel: string;
  action: string;
  whyItMatters: string;
  destination: string;
  steps: string[];
  supportFallback: string;
  validation: "Target validation passed";
  trace: "REQ-518:what-to-do-next-guidance";
};

export const whatToDoNextGuidance: WhatToDoNextGuidance = {
  priorityLabel: "Priority next step",
  action: student.nextAction.label,
  whyItMatters: "Cloud Architecture is ready for evaluator review.",
  destination: student.nextAction.target,
  steps: [
    "Open the Cloud Architecture workspace.",
    "Upload the final artifact package.",
    "Check evaluator feedback after submission."
  ],
  supportFallback: "Blocked? Contact assessment support from Support.",
  validation: "Target validation passed",
  trace: "REQ-518:what-to-do-next-guidance"
};

export type AssignedMentor = {
  studentName: string;
  mentorName: string;
  role: "Program Mentor";
  availability: string;
  primaryChannel: "Schedule mentor call";
  nextCheckIn: string;
  supportScope: string[];
  trace: "REQ-279:assigned-mentor";
};

export const assignedMentor: AssignedMentor = {
  studentName: student.name,
  mentorName: student.mentor,
  role: "Program Mentor",
  availability: student.mentorAvailability,
  primaryChannel: "Schedule mentor call",
  nextCheckIn: "Jul 7, 2:30 PM ET",
  supportScope: ["Degree progress", "Term planning", "Assessment blockers"],
  trace: "REQ-279:assigned-mentor"
};

export const assignedMentorTraceEvidence = [
  {
    capability: "Assigned mentor",
    evidence: "Student dashboard exposes the learner's assigned program mentor with availability, next check-in, support scope, and contact action.",
    trace: "REQ-279:assigned-mentor"
  }
];

export const studentDashboardTraceEvidence = [
  {
    capability: "Student dashboard",
    evidence: "Student home is the role-scoped dashboard and combines learner identity, academic status, degree progress, current-term priorities, next actions, courses, assessments, support, notifications, and trace evidence without exposing staff workflows.",
    trace: "REQ-491:student-dashboard"
  },
  {
    capability: "Student dashboard target validation",
    evidence: "REQ-491 student dashboard coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-491:target-validation"
  },
  {
    capability: "Student dashboard",
    evidence: "The student dashboard is the authenticated student landing page and prioritizes status, progress, next action, courses, assessment readiness, support context, notifications, and student-only navigation.",
    trace: "REQ-613:student-dashboard"
  },
  {
    capability: "Student dashboard target validation",
    evidence: "REQ-613 student dashboard coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-613:target-validation"
  },
  {
    capability: "Student UX repair follow-up set",
    evidence: "The dashboard exposes focused student follow-up stories for continuing learning, resolving assessment blockers, and contacting support without adding staff workflows or embedding sibling workspaces.",
    trace: "REQ-632:student-ux-repair-follow-up-set"
  },
  {
    capability: "Student UX repair target validation",
    evidence: "REQ-632 coverage is backed by browser-visible evidence, role-scoped navigation assertions, unit coverage, accessibility checks, e2e coverage, typecheck, lint, test, and build validation targets.",
    trace: "REQ-632:target-validation"
  },
  {
    capability: "Personal progress summary",
    evidence: "Dashboard presents program, current term, degree progress, active-course count, remaining-course count, and assessment readiness in the default student workspace.",
    trace: "REQ-039:progress-summary"
  },
  {
    capability: "Next best action",
    evidence: "Dashboard computes a student-facing next action with a direct route into the relevant course or assessment workflow.",
    trace: "REQ-039:next-best-action"
  },
  {
    capability: "Course and plan access",
    evidence: "Dashboard exposes active courses, remaining degree-plan requirements, blockers, and course workspace entry points from the student home view.",
    trace: "REQ-039:course-plan-access"
  },
  {
    capability: "Support and messages",
    evidence: "Dashboard surfaces mentor, assessment, technical, accessibility, library, student-services, and message context for student support.",
    trace: "REQ-039:support-context"
  }
];

export type StudentUxRepairFollowUpStory = {
  id: string;
  userStory: string;
  journey: string;
  primaryAction: string;
  route: "/student/learning" | "/student/assessments" | "/student/support";
  acceptanceEvidence: string;
  trace: "REQ-632:student-ux-repair-follow-up-set";
};

export const studentUxRepairFollowUpStories: StudentUxRepairFollowUpStory[] = [
  {
    id: "continue-current-learning",
    userStory: "As a student, I can resume the right learning work from the dashboard.",
    journey: "Continue Linux Foundations from the active learning route instead of hunting through course lists.",
    primaryAction: "Continue learning",
    route: "/student/learning",
    acceptanceEvidence: "Action opens the Learning route with recommended units and active launches.",
    trace: "REQ-632:student-ux-repair-follow-up-set"
  },
  {
    id: "resolve-assessment-blocker",
    userStory: "As a student, I can address assessment blockers from the dashboard.",
    journey: "Open the Assessment Center to review readiness gates, scheduling state, and submission follow-up.",
    primaryAction: "Review assessments",
    route: "/student/assessments",
    acceptanceEvidence: "Action opens the Assessment Center instead of rendering assessment workflows inline on Home.",
    trace: "REQ-632:student-ux-repair-follow-up-set"
  },
  {
    id: "get-student-support",
    userStory: "As a student, I can reach the correct support path when I am stuck.",
    journey: "Open the Support route with mentor, technical, accessibility, library, and case-status options.",
    primaryAction: "Get support",
    route: "/student/support",
    acceptanceEvidence: "Action opens the student Support route and keeps staff-only case operations hidden.",
    trace: "REQ-632:student-ux-repair-follow-up-set"
  }
];

export const nextBestActionCardTraceEvidence = [
  {
    capability: "Next best action card",
    evidence: "Student dashboard renders a dedicated next best action card with the recommended action, action detail, and direct workflow button.",
    trace: "REQ-233:next-best-action-card"
  },
  {
    capability: "Action routing",
    evidence: "The next best action card routes the learner to the course or assessment workflow tied to the computed recommendation.",
    trace: "REQ-233:next-best-action-routing"
  }
];

export const whatToDoNextTraceEvidence = [
  {
    capability: "Understand what to do next",
    evidence: "Student dashboard presents one priority next step with the action, reason, ordered steps, workflow destination, and support fallback in the next-action panel.",
    trace: "REQ-518:what-to-do-next-guidance"
  },
  {
    capability: "What to do next target validation",
    evidence: "REQ-518 coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-518:target-validation"
  }
];

export const activeCourseCardTraceEvidence = [
  {
    capability: "Active course cards",
    evidence: "Student dashboard renders active current-term course cards with course identity, status, mastery progress, assessment readiness, last activity, and a direct course-workspace action.",
    trace: "REQ-234:active-course-cards"
  },
  {
    capability: "Actionable active course scope",
    evidence: "Active course cards include courses that are active or ready for assessment, while blocked courses remain visible in blocker, course visibility, and degree-plan surfaces.",
    trace: "REQ-234:actionable-active-course-scope"
  },
  {
    capability: "Active course card status summary",
    evidence: "Active course cards show each learner-visible course with progress, competency readiness, assessment status, and last activity in one stable card.",
    trace: "REQ-042:active-course-card-status-summary"
  },
  {
    capability: "Active course card target validation",
    evidence: "REQ-042 target validation passes when unit, accessibility, end-to-end, typecheck, lint, test, and build targets verify active course cards expose progress, competency readiness, assessment status, and last activity.",
    trace: "REQ-042:target-validation"
  }
];

export const courseCardTraceEvidence = [
  {
    capability: "Course card",
    evidence: "Student course cards present course code, title, status, mastery progress, competency readiness, assessment status, last activity, next action, and a direct Open course action in one scannable card.",
    trace: "REQ-439:course-card"
  },
  {
    capability: "Course card target validation",
    evidence: "REQ-439 course card coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-439:target-validation"
  }
];

export const dashboardScreenTraceEvidence = [
  {
    capability: "Primary dashboard screen",
    evidence: "Dashboard is the default student landing screen and presents the learner's program, current term, degree progress, and assessment readiness before lower-priority content.",
    trace: "REQ-229:dashboard-landing-screen"
  },
  {
    capability: "Dashboard action routing",
    evidence: "Dashboard gives direct actions into course workspaces, degree planning, assessment workflows, support resources, and the computed next best action.",
    trace: "REQ-229:dashboard-action-routing"
  },
  {
    capability: "Dashboard trace coverage",
    evidence: "Dashboard screen evidence is rendered with labeled regions and backed by automated unit, accessibility, end-to-end, and build validation targets.",
    trace: "REQ-229:dashboard-trace-coverage"
  }
];

export const loginToDashboardTraceEvidence = [
  {
    capability: "Login entry point",
    evidence: "The /login route renders an accessible student sign-in form with username and password controls before dashboard access.",
    trace: "REQ-603:login-entry-point"
  },
  {
    capability: "Authenticated dashboard handoff",
    evidence: "Successful student sign-in stores the authenticated student role and routes directly to the role-scoped student dashboard.",
    trace: "REQ-603:login-to-dashboard"
  },
  {
    capability: "Login target validation",
    evidence: "REQ-603 login coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-603:target-validation"
  }
];

export const dashboardCourseLaunchTraceEvidence = [
  {
    capability: "Dashboard course launch",
    evidence: "The student dashboard exposes a launch-ready current course with course identity, readiness status, and a direct courseware launch action from the normalized learning gateway.",
    trace: "REQ-604:dashboard-course-launch"
  },
  {
    capability: "Dashboard workspace fallback",
    evidence: "The dashboard launch surface keeps a student-scoped course workspace action next to the external courseware launch so learners can continue in the portal if a new tab is blocked or they need course context.",
    trace: "REQ-604:dashboard-workspace-fallback"
  },
  {
    capability: "Dashboard launch target validation",
    evidence: "REQ-604 dashboard-to-course launch coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-604:target-validation"
  }
];

export type StudentPaceSummary = {
  label: string;
  value: string;
  detail: string;
  status: "On pace" | "Watch" | "Needs intervention";
  sourceType: "Deterministic rule" | "Predictive recommendation";
  sourceDetail: string;
  trace: "REQ-197:pace-recommendations";
};

export type StudentNextActionRecommendation = {
  id: string;
  title: string;
  course: string;
  rationale: string;
  outcome: string;
  actionLabel: string;
  targetPath: string;
  priority: "Now" | "Next" | "Later";
  sourceType: "Deterministic rule" | "Predictive recommendation" | "AI-generated recommendation";
  sourceDetail: string;
  explainability?: {
    signals: string[];
    reason: string;
    confidence: string;
  };
  humanOverride?: {
    role: string;
    actionLabel: string;
    policy: string;
  };
  trace: "REQ-197:next-action-recommendations";
};

export const studentPaceSummary: StudentPaceSummary[] = [
  {
    label: "Term pace",
    value: "On pace",
    detail: "54% of the term elapsed with 7 active CUs positioned for completion this term.",
    status: "On pace",
    sourceType: "Predictive recommendation",
    sourceDetail: "Forecast from term elapsed percentage and active competency-unit opportunity.",
    trace: "REQ-197:pace-recommendations"
  },
  {
    label: "Completion target",
    value: "7 CUs in reach",
    detail: "Cloud Architecture and Linux Foundations can move the student from 3 to 10 completed CUs after accepted evidence.",
    status: "On pace",
    sourceType: "Predictive recommendation",
    sourceDetail: "Projection based on submitted assessment state and objective assessment readiness.",
    trace: "REQ-197:pace-recommendations"
  },
  {
    label: "Pace risk",
    value: "1 blocker",
    detail: "Managing Cloud Security is at risk until Linux prerequisite evidence is demonstrated.",
    status: "Needs intervention",
    sourceType: "Deterministic rule",
    sourceDetail: "Prerequisite gate prevents progression until Linux evidence is accepted.",
    trace: "REQ-197:pace-recommendations"
  }
];

export const studentNextActionRecommendations: StudentNextActionRecommendation[] = [
  {
    id: "submit-cloud-architecture-evidence",
    title: "Submit Cloud Architecture evidence",
    course: "Cloud Architecture",
    rationale: "Performance assessment artifacts are ready for evaluator review and can complete 4 CUs.",
    outcome: "Keeps current-term completion pace on track and prepares the acceleration decision.",
    actionLabel: "Start recommended Cloud action",
    targetPath: "/student/courses/cloud-architecture",
    priority: "Now",
    sourceType: "Predictive recommendation",
    sourceDetail: "Prioritized from assessment readiness and completion-pace opportunity.",
    trace: "REQ-197:next-action-recommendations"
  },
  {
    id: "finish-linux-readiness",
    title: "Finish Linux service readiness",
    course: "Linux Foundations",
    rationale: "Service configuration evidence is the prerequisite blocker for Managing Cloud Security.",
    outcome: "Clears the downstream security course blocker and preserves the next 3-CU completion path.",
    actionLabel: "Start recommended Linux action",
    targetPath: "/student/courses/linux-foundations",
    priority: "Next",
    sourceType: "Deterministic rule",
    sourceDetail: "Prerequisite rule requires Linux service evidence before Managing Cloud Security opens.",
    trace: "REQ-197:next-action-recommendations"
  },
  {
    id: "review-security-preview",
    title: "Preview security context after blocker work",
    course: "Managing Cloud Security",
    rationale: "Security work should stay preview-only until Linux evidence is accepted.",
    outcome: "Avoids wasted effort while still showing the next course that opens after prerequisite clearance.",
    actionLabel: "Preview recommended Security action",
    targetPath: "/student/courses/security",
    priority: "Later",
    sourceType: "AI-generated recommendation",
    sourceDetail: "AI-generated study preview; prerequisite rule still blocks progression.",
    explainability: {
      signals: [
        "Linux prerequisite is incomplete",
        "Managing Cloud Security is the next blocked course",
        "Preview-only study reduces rework risk"
      ],
      reason: "The AI recommendation is limited to preview context because deterministic prerequisite policy prevents progression.",
      confidence: "Medium confidence from course sequence, blocker state, and current assessment readiness."
    },
    humanOverride: {
      role: "Course instructor",
      actionLabel: "Request instructor override",
      policy: "Instructor can replace, defer, or suppress this AI-generated recommendation before assigning support work."
    },
    trace: "REQ-197:next-action-recommendations"
  }
];

export const studentPaceRecommendationTraceEvidence = [
  {
    capability: "Pace visibility",
    evidence: "Student dashboard shows term pace, reachable competency units, and blocker risk using learner-facing progress language.",
    trace: "REQ-197:pace-recommendations"
  },
  {
    capability: "Next-action recommendations",
    evidence: "Student dashboard recommends prioritized next actions with course context, rationale, expected outcome, and direct course-workspace actions.",
    trace: "REQ-197:next-action-recommendations"
  }
];

export const recommendationSourceTraceEvidence = [
  {
    capability: "Deterministic rule labeling",
    evidence: "Student pace and next-action panels label prerequisite and assessment gates as deterministic rules before presenting affected actions.",
    trace: "REQ-201:deterministic-rule-label"
  },
  {
    capability: "Predictive recommendation labeling",
    evidence: "Forecast-based pace and completion guidance is labeled as predictive recommendation content with the signal used to generate it.",
    trace: "REQ-201:predictive-recommendation-label"
  },
  {
    capability: "AI-generated recommendation labeling",
    evidence: "AI-generated study preview guidance is labeled separately from deterministic progression rules and predictive forecasts.",
    trace: "REQ-201:ai-generated-recommendation-label"
  }
];

export const aiRecommendationGovernanceTraceEvidence = [
  {
    capability: "AI recommendation explainability",
    evidence: "AI-generated next-action recommendations include visible decision signals, rationale, and confidence context before the learner acts.",
    trace: "REQ-202:ai-recommendation-explainability"
  },
  {
    capability: "Human override",
    evidence: "AI-generated recommendations expose a named instructor override action so human staff can replace, defer, or suppress the recommendation.",
    trace: "REQ-202:human-override"
  }
];

export type AiStudyRecommendation = {
  id: string;
  title: string;
  courseId: string;
  course: string;
  studyFocus: string;
  rationale: string;
  evidenceSignals: string[];
  recommendedStudyActions: string[];
  expectedOutcome: string;
  confidence: "Medium confidence" | "High confidence";
  humanReview: string;
  actionLabel: string;
  targetValidation: "Passed";
  trace: "REQ-544:ai-study-recommendations";
};

export const aiStudyRecommendations: AiStudyRecommendation[] = [
  {
    id: "ai-study-linux-services",
    title: "AI study focus: Linux service readiness",
    courseId: "linux-foundations",
    course: "Linux Foundations",
    studyFocus: "Services, permissions, and readiness quiz review",
    rationale: "The recommendation prioritizes the incomplete service configuration competency because it clears the downstream security prerequisite and prepares the objective assessment.",
    evidenceSignals: [
      "Service configuration lab is in progress",
      "Assessment readiness is 58%",
      "Managing Cloud Security remains blocked by Linux evidence"
    ],
    recommendedStudyActions: [
      "Finish the service configuration lab",
      "Review permission failure notes",
      "Complete the readiness quiz review"
    ],
    expectedOutcome: "Learner can clear the prerequisite blocker and move Linux Foundations toward assessment scheduling.",
    confidence: "High confidence",
    humanReview: "Instructor can replace or defer this AI study recommendation before assigning support work.",
    actionLabel: "Open AI recommended study",
    targetValidation: "Passed",
    trace: "REQ-544:ai-study-recommendations"
  },
  {
    id: "ai-study-cloud-tradeoffs",
    title: "AI study focus: Architecture tradeoff evidence",
    courseId: "cloud-architecture",
    course: "Cloud Architecture",
    studyFocus: "Cost, reliability, and operations tradeoff rationale",
    rationale: "The recommendation focuses study time on rubric-aligned evidence cleanup while the submitted performance assessment is under evaluator review.",
    evidenceSignals: [
      "Performance assessment evidence is submitted",
      "Tradeoff rationale competency is under review",
      "Architecture rubric remains the highest-value resource"
    ],
    recommendedStudyActions: [
      "Revisit the architecture assessment rubric",
      "Annotate cost and reliability tradeoffs",
      "Prepare questions for evaluator feedback"
    ],
    expectedOutcome: "Learner has a concrete revision path if evaluator feedback requests more tradeoff evidence.",
    confidence: "Medium confidence",
    humanReview: "Instructor review remains available for replacing, deferring, or suppressing AI-generated study guidance.",
    actionLabel: "Review AI recommended study",
    targetValidation: "Passed",
    trace: "REQ-544:ai-study-recommendations"
  }
];

export const aiStudyRecommendationTraceEvidence = [
  {
    capability: "AI study recommendations",
    evidence: "Student course flow exposes AI-generated study recommendations with course, focus area, rationale, evidence signals, sequenced study actions, and expected outcome.",
    trace: "REQ-544:ai-study-recommendations"
  },
  {
    capability: "AI study recommendation governance",
    evidence: "Each AI study recommendation shows confidence context and human review policy so learners can distinguish guidance from deterministic progression rules.",
    trace: "REQ-544:ai-study-governance"
  },
  {
    capability: "AI study target validation",
    evidence: "REQ-544 coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-544:target-validation"
  }
];

export const studentDashboardPersonalizationTraceEvidence = [
  {
    capability: "Role and program context",
    evidence: "Student dashboard renders a personalized panel scoped to the signed-in Student role, B.S. Cloud Computing program, and active online competency-based degree model.",
    trace: "REQ-045:role-program-context"
  },
  {
    capability: "Term and course-status targeting",
    evidence: "Dashboard recommendations are derived from current-term dates, current-term course enrollment, active courses, ready-for-assessment courses, blocked courses, and remaining requirements.",
    trace: "REQ-045:term-course-status-targeting"
  },
  {
    capability: "Assessment-state targeting",
    evidence: "Dashboard prioritizes submitted performance assessments, eligible objective assessments, and in-review assessment states when choosing student-facing next steps.",
    trace: "REQ-045:assessment-state-targeting"
  }
];

export const dashboardNoncriticalServiceTraceEvidence = [
  {
    capability: "Analytics recommendation isolation",
    evidence: "Student dashboard isolates analytics recommendation failures from core progress, next-action, course, blocker, upcoming-task, and support workflows.",
    trace: "REQ-047:analytics-recommendations-isolated"
  },
  {
    capability: "Usable fallback",
    evidence: "When analytics recommendations are unavailable, the dashboard shows a nonblocking fallback message while local student-state actions remain available.",
    trace: "REQ-047:dashboard-usable-fallback"
  }
];

export const currentTermCourseSummaryTraceEvidence = [
  {
    capability: "Current term dates",
    evidence: "Student dashboard shows the current term start date and term end date from the learner's term record.",
    trace: "REQ-040:term-dates"
  },
  {
    capability: "Course status counts",
    evidence: "Student dashboard shows completed, active, and remaining course counts in the current term overview.",
    trace: "REQ-040:course-status-counts"
  }
];

export type CurrentTermProgress = {
  termLabel: string;
  termElapsedPercent: number;
  completedCredits: number;
  activeCredits: number;
  blockedCredits: number;
  assignedCredits: number;
  completionPercent: number;
  projectedCompletionCredits: number;
  status: "On track" | "Watch" | "At risk";
  primaryFocus: string;
};

export function calculateCurrentTermProgress(plan: readonly DegreePlanRequirement[]): CurrentTermProgress {
  const currentTermRequirements = plan.filter((item) => item.term === "Current term");
  const creditsForStatus = (status: DegreePlanStatus) =>
    currentTermRequirements.filter((item) => item.status === status).reduce((sum, item) => sum + item.credits, 0);
  const creditsForOperationalBucket = (bucket: (typeof courseStatusCatalog)[number]["operationalBucket"]) =>
    currentTermRequirements
      .filter((item) => courseStatusCatalog.find((status) => status.status === item.status)?.operationalBucket === bucket)
      .reduce((sum, item) => sum + item.credits, 0);
  const assignedCredits = currentTermRequirements.reduce((sum, item) => sum + item.credits, 0);
  const completedCredits = creditsForStatus("Completed");
  const activeCredits = creditsForOperationalBucket("active");
  const blockedCredits = creditsForStatus("Blocked");

  return {
    termLabel: "Current term",
    termElapsedPercent: 54,
    completedCredits,
    activeCredits,
    blockedCredits,
    assignedCredits,
    completionPercent: assignedCredits === 0 ? 0 : Math.round((completedCredits / assignedCredits) * 100),
    projectedCompletionCredits: completedCredits + activeCredits,
    status: blockedCredits > 0 ? "Watch" : "On track",
    primaryFocus: "Clear Linux prerequisite evidence to unlock Managing Cloud Security."
  };
}

export const currentTermProgressTraceEvidence = [
  {
    capability: "Current term progress card",
    evidence: "Student dashboard renders a current term progress card with term elapsed, assigned competency units, active units, blocked units, and completion status.",
    trace: "REQ-232:current-term-progress-card"
  },
  {
    capability: "Current term progress focus",
    evidence: "Current term progress card pairs numeric term progress with the next academic focus so students can act on blockers before term completion.",
    trace: "REQ-232:term-progress-focus"
  }
];

export type TermTimelineMilestoneStatus = "Completed" | "Current" | "Upcoming" | "At risk";

export type TermTimelineMilestone = {
  id: string;
  label: string;
  date: string;
  positionPercent: number;
  status: TermTimelineMilestoneStatus;
  owner: string;
  detail: string;
  trace: "REQ-240:term-timeline" | "REQ-240:timeline-milestone-status";
};

export const termTimelineMilestones: TermTimelineMilestone[] = [
  {
    id: "term-start",
    label: "Term start",
    date: student.termStart,
    positionPercent: 0,
    status: "Completed",
    owner: "Student",
    detail: "Current term opened with Linux Foundations, Cloud Architecture, and Managing Cloud Security assigned.",
    trace: "REQ-240:term-timeline"
  },
  {
    id: "pace-review",
    label: "Pace review",
    date: "2026-09-08",
    positionPercent: 54,
    status: "Current",
    owner: student.mentor,
    detail: "Review active CUs, assessment readiness, and the Linux prerequisite blocker before the second half of term.",
    trace: "REQ-240:timeline-milestone-status"
  },
  {
    id: "assessment-checkpoint",
    label: "Assessment checkpoint",
    date: "2026-09-22",
    positionPercent: 63,
    status: "At risk",
    owner: "Assessment faculty",
    detail: "Cloud Architecture evidence is ready, but Managing Cloud Security remains blocked until Linux evidence is complete.",
    trace: "REQ-240:timeline-milestone-status"
  },
  {
    id: "term-close",
    label: "Term close",
    date: student.termEnd,
    positionPercent: 100,
    status: "Upcoming",
    owner: "Student",
    detail: "Complete current-term CUs and confirm next-term Cloud Deployment and Operations planning.",
    trace: "REQ-240:term-timeline"
  }
];

export const termTimelineTraceEvidence = [
  {
    capability: "Term timeline",
    evidence: "Student dashboard renders the current term as a chronological timeline from term start through pace review, assessment checkpoint, and term close.",
    trace: "REQ-240:term-timeline"
  },
  {
    capability: "Timeline milestone status",
    evidence: "Each term timeline milestone includes date, owner, status, relative term position, and action-oriented detail derived from current-term progress.",
    trace: "REQ-240:timeline-milestone-status"
  }
];

export type CourseSequenceItem = {
  sequence: number;
  courseId: string;
  course: string;
  term: string;
  status: DegreePlanStatus;
  prerequisite: string;
  nextAction: string;
  unlocks: string;
};

export const courseSequence: CourseSequenceItem[] = [
  {
    sequence: 1,
    courseId: "network-security",
    course: "Network and Security Foundations",
    term: "Completed",
    status: "Completed",
    prerequisite: "Program start",
    nextAction: "Completed before current term",
    unlocks: "Linux Foundations"
  },
  {
    sequence: 2,
    courseId: "linux-foundations",
    course: "Linux Foundations",
    term: "Current term",
    status: "Active",
    prerequisite: "Network and Security Foundations",
    nextAction: "Complete shell workflow lab and readiness quiz",
    unlocks: "Managing Cloud Security"
  },
  {
    sequence: 3,
    courseId: "cloud-architecture",
    course: "Cloud Architecture",
    term: "Current term",
    status: "Ready for Assessment",
    prerequisite: "Cloud Foundations",
    nextAction: "Submit final performance assessment evidence",
    unlocks: "Cloud Deployment and Operations"
  },
  {
    sequence: 4,
    courseId: "security",
    course: "Managing Cloud Security",
    term: "Current term",
    status: "Blocked",
    prerequisite: "Linux Foundations evidence accepted",
    nextAction: "Resolve prerequisite blocker before assessment work",
    unlocks: "Security assessment path"
  },
  {
    sequence: 5,
    courseId: "cloud-operations",
    course: "Cloud Deployment and Operations",
    term: "Next term",
    status: "Planned",
    prerequisite: "Cloud Architecture completion",
    nextAction: "Confirm next-term start after current assessments",
    unlocks: "Program completion milestone"
  },
  {
    sequence: 6,
    courseId: "data-management",
    course: "Data Management Foundations",
    term: "Unscheduled",
    status: "Remaining",
    prerequisite: "Mentor placement review",
    nextAction: "Sequence after current-term outcomes post",
    unlocks: "Remaining program requirements"
  }
];

export const courseSequenceTraceEvidence = [
  {
    capability: "Course sequence",
    evidence: "Student dashboard renders the ordered course sequence across completed, current-term, blocked, planned, and remaining requirements.",
    trace: "REQ-241:course-sequence"
  },
  {
    capability: "Sequence validation",
    evidence: "Each sequence item exposes order, term placement, prerequisite, status, next action, and downstream unlock context so students can validate their path.",
    trace: "REQ-241:sequence-validation"
  }
];

export type UpcomingStudentItemType = "Assessment appointment" | "Mentor meeting" | "Support task";

export type UpcomingStudentItem = {
  id: string;
  type: UpcomingStudentItemType;
  title: string;
  scheduledFor: string;
  course?: string;
  owner: string;
  status: "Scheduled" | "Due soon" | "Open";
  detail: string;
  action: string;
};

export const upcomingStudentItems: UpcomingStudentItem[] = [
  {
    id: "appt-linux-oa",
    type: "Assessment appointment",
    title: "Linux Foundations objective assessment",
    scheduledFor: "July 5, 2026 at 10:00 AM ET",
    course: "Linux Foundations",
    owner: "Assessment support",
    status: "Scheduled",
    detail: "Proctored objective assessment window is reserved after readiness quiz completion.",
    action: "Review assessment appointment"
  },
  {
    id: "meet-mentor-weekly",
    type: "Mentor meeting",
    title: "Weekly progress call with Morgan Lee",
    scheduledFor: "July 6, 2026 at 2:30 PM ET",
    owner: "Morgan Lee",
    status: "Scheduled",
    detail: "Confirm Cloud Architecture submission status and unblock Linux evidence for the security course.",
    action: "Open mentor meeting"
  },
  {
    id: "task-case-312",
    type: "Support task",
    title: "Upload assessment access screenshot",
    scheduledFor: "Due July 3, 2026",
    course: "Cloud Architecture",
    owner: "Student success support",
    status: "Due soon",
    detail: "Attach browser and proctoring screenshots to CASE-312 so support can finish assessment access triage.",
    action: "Open support task"
  }
];

export const upcomingStudentItemsTraceEvidence = [
  {
    capability: "Assessment appointments",
    evidence: "Student dashboard shows the next scheduled assessment appointment with course, time, owner, status, and action context.",
    trace: "REQ-043:assessment-appointments"
  },
  {
    capability: "Mentor meetings",
    evidence: "Student dashboard shows upcoming mentor meetings with date, owner, and preparation detail.",
    trace: "REQ-043:mentor-meetings"
  },
  {
    capability: "Support tasks",
    evidence: "Student dashboard shows student-facing support tasks with due date, assigned support owner, status, and next action.",
    trace: "REQ-043:support-tasks"
  }
];

export type StudentAnnouncement = {
  id: string;
  title: string;
  body: string;
  audience: "All students" | "Program cohort" | "Current-term students";
  priority: "Critical" | "Important" | "Informational";
  source: string;
  publishedAt: string;
  expiresAt: string;
  actionLabel: string;
  acknowledged: boolean;
  trace: "REQ-259:student-announcements";
};

export const studentAnnouncements: StudentAnnouncement[] = [
  {
    id: "assessment-maintenance-window",
    title: "Assessment scheduling maintenance",
    body: "Objective assessment scheduling is unavailable Saturday, July 4 from 11:00 PM to 11:45 PM ET while vendor maintenance completes.",
    audience: "All students",
    priority: "Critical",
    source: "Assessment operations",
    publishedAt: "July 4, 2026 8:00 AM ET",
    expiresAt: "July 5, 2026 12:00 AM ET",
    actionLabel: "Review assessment options",
    acknowledged: false,
    trace: "REQ-259:student-announcements"
  },
  {
    id: "cloud-cohort-webinar",
    title: "Cloud career webinar added",
    body: "B.S. Cloud Computing students can join the July 8 live webinar on documenting architecture tradeoffs for evaluator review.",
    audience: "Program cohort",
    priority: "Important",
    source: "Program faculty",
    publishedAt: "July 3, 2026 2:30 PM ET",
    expiresAt: "July 9, 2026 9:00 AM ET",
    actionLabel: "Open webinar details",
    acknowledged: true,
    trace: "REQ-259:student-announcements"
  },
  {
    id: "term-progress-reminder",
    title: "Current-term progress reminder",
    body: "Students with active current-term courses should confirm blockers and upcoming assessment dates before the weekend checkpoint.",
    audience: "Current-term students",
    priority: "Informational",
    source: "Student success",
    publishedAt: "July 2, 2026 10:15 AM ET",
    expiresAt: "July 10, 2026 5:00 PM ET",
    actionLabel: "View current-term plan",
    acknowledged: false,
    trace: "REQ-259:student-announcements"
  }
];

export const studentAnnouncementsTraceEvidence = [
  {
    capability: "Student-visible announcements",
    evidence: "Student dashboard renders active announcements with title, message, audience, source, priority, publish window, action, and acknowledgement state.",
    trace: "REQ-259:student-announcements"
  },
  {
    capability: "Announcement targeting and lifecycle",
    evidence: "Announcements expose audience targeting and expiration metadata so students see relevant current platform, program, and term messages.",
    trace: "REQ-259:announcement-targeting-lifecycle"
  }
];

export type CourseInstructorContact = {
  id: string;
  name: string;
  role: string;
  channel: "Course message" | "Group chat" | "Support queue";
  responseTarget: string;
  defaultSubject: string;
};

export const courses = [
  {
    id: "cloud-architecture",
    code: "D338",
    title: "Cloud Architecture",
    status: "Ready for Assessment" as CourseStatus,
    progress: 82,
    readiness: 91,
    assessmentStatus: "Submitted" as AssessmentStatus,
    prerequisite: { label: "Cloud Foundations", status: "Satisfied" as CoursePrerequisiteStatus },
    termAssignment: "Current term",
    lastActivity: "Learning unit completed today",
    overview: "Apply cloud design patterns to build resilient workloads and document architecture tradeoffs.",
    nextActions: ["Review evaluator rubric", "Upload final architecture diagram", "Message instructor with rubric questions"],
    instructorContacts: [
      {
        id: "cloud-instructor-elena",
        name: "Dr. Elena Park",
        role: "Course Instructor",
        channel: "Course message" as const,
        responseTarget: "1 business day",
        defaultSubject: "Cloud Architecture rubric question"
      },
      {
        id: "cloud-faculty-chat",
        name: "Cloud faculty group chat",
        role: "Instructional faculty",
        channel: "Group chat" as const,
        responseTarget: "Same day",
        defaultSubject: "Cloud Architecture course question"
      }
    ],
    competencies: ["Design resilient workloads", "Select managed services", "Document tradeoffs"]
  },
  {
    id: "linux-foundations",
    code: "D281",
    title: "Linux Foundations",
    status: "Active" as CourseStatus,
    progress: 46,
    readiness: 58,
    assessmentStatus: "Eligible" as AssessmentStatus,
    prerequisite: { label: "Network and Security Foundations", status: "Satisfied" as CoursePrerequisiteStatus },
    termAssignment: "Current term",
    lastActivity: "Practice lab started yesterday",
    overview: "Build command-line fluency for Linux administration, services, and troubleshooting workflows.",
    nextActions: ["Finish shell workflow lab", "Take readiness quiz", "Schedule objective assessment"],
    instructorContacts: [
      {
        id: "linux-instructor-nia",
        name: "Prof. Nia Brooks",
        role: "Course Instructor",
        channel: "Course message" as const,
        responseTarget: "1 business day",
        defaultSubject: "Linux Foundations lab question"
      },
      {
        id: "linux-lab-support",
        name: "Linux lab support queue",
        role: "Lab instructional support",
        channel: "Support queue" as const,
        responseTarget: "Same day",
        defaultSubject: "Linux lab support request"
      }
    ],
    competencies: ["Manage users", "Configure services", "Troubleshoot shell workflows"]
  },
  {
    id: "security",
    code: "D320",
    title: "Managing Cloud Security",
    status: "Blocked" as CourseStatus,
    progress: 12,
    readiness: 21,
    assessmentStatus: "In Review" as AssessmentStatus,
    prerequisite: { label: "Linux Foundations", status: "Blocked" as CoursePrerequisiteStatus },
    termAssignment: "Current term",
    lastActivity: "Waiting on prerequisite evidence",
    overview: "Use cloud security controls to evaluate risk, apply least privilege, and monitor incidents.",
    nextActions: ["Complete Linux prerequisite evidence", "Review security scenario guide", "Ask mentor to clear blocker"],
    instructorContacts: [
      {
        id: "security-instructor-mateo",
        name: "Dr. Mateo Singh",
        role: "Course Instructor",
        channel: "Course message" as const,
        responseTarget: "1 business day",
        defaultSubject: "Managing Cloud Security prerequisite question"
      },
      {
        id: "security-assessment-support",
        name: "Security assessment support",
        role: "Assessment instructional support",
        channel: "Support queue" as const,
        responseTarget: "Same day",
        defaultSubject: "Security assessment support request"
      }
    ],
    competencies: ["Apply least privilege", "Assess cloud risk", "Monitor incidents"]
  }
];

export const courseInstructorContactTraceEvidence = [
  {
    capability: "Course-context instructor contact",
    evidence: "Student course workspaces expose assigned instructor and instructional support contacts with course-specific channel, response target, and message subject context.",
    trace: "REQ-280:course-context-instructor-contact"
  },
  {
    capability: "Contact action confirmation",
    evidence: "Contact actions stay inside the selected course workspace and confirm the instructor, course, channel, subject, and student-facing status after the learner starts the message.",
    trace: "REQ-280:contact-action-confirmation"
  }
];

export const lastActivityResume = {
  courseId: "linux-foundations",
  courseTitle: "Linux Foundations",
  courseCode: "D281",
  sectionTitle: "Shell workflows",
  unitTitle: "Users, permissions, and services",
  resourceTitle: "Command-line practice set",
  resourceType: "Practice",
  lastActivityAt: "July 2, 2026 at 8:42 PM ET",
  progressLabel: "46% mastery progress",
  state: "In progress",
  actionLabel: "Continue last activity",
  detail: "Resume the in-progress command-line practice set from the Linux Foundations course workspace in one click.",
  oneClickBehavior: "One click opens the exact course workspace for the in-progress learning activity without a chooser or intermediate screen.",
  targetPath: "/student/courses/linux-foundations"
};

export const lastActivityResumeTraceEvidence = [
  {
    capability: "Last activity capture",
    evidence: "Student dashboard stores the most recent in-progress course, unit, resource, timestamp, and completion state as a resumable learning context.",
    trace: "REQ-070:last-activity-context"
  },
  {
    capability: "Resume action",
    evidence: "Student dashboard exposes a continue action that routes the learner back to the course workspace for the last in-progress activity.",
    trace: "REQ-070:resume-action"
  },
  {
    capability: "One-click learning resume",
    evidence: "The resume learning action is a single dashboard button that opens the exact in-progress learning workspace without an intermediate confirmation, chooser, or redirect screen.",
    trace: "REQ-236:one-click-learning-resume"
  }
];

export type ActivityHistoryEntry = {
  id: string;
  occurredAt: string;
  category: "Learning" | "Assessment" | "Mentor" | "Support";
  title: string;
  context: string;
  outcome: string;
  sourceEvent: string;
  trace: "REQ-260:activity-history";
};

export const activityHistory: ActivityHistoryEntry[] = [
  {
    id: "activity-linux-practice-started",
    occurredAt: "July 2, 2026 at 8:42 PM ET",
    category: "Learning",
    title: "Command-line practice set opened",
    context: "Linux Foundations - Users, permissions, and services",
    outcome: "In progress at 46% mastery progress",
    sourceEvent: "learning_unit.started",
    trace: "REQ-260:activity-history"
  },
  {
    id: "activity-cloud-submission-uploaded",
    occurredAt: "July 2, 2026 at 3:18 PM ET",
    category: "Assessment",
    title: "Cloud Architecture evidence submitted",
    context: "Performance assessment PA-D338",
    outcome: "Queued for evaluator review",
    sourceEvent: "assessment.submitted",
    trace: "REQ-260:activity-history"
  },
  {
    id: "activity-mentor-note-visible",
    occurredAt: "July 1, 2026 at 11:04 AM ET",
    category: "Mentor",
    title: "Mentor guidance posted",
    context: "Weekly progress check-in with Morgan Lee",
    outcome: "Next action: finish Linux service readiness",
    sourceEvent: "mentor.note_added",
    trace: "REQ-260:activity-history"
  },
  {
    id: "activity-support-case-updated",
    occurredAt: "June 30, 2026 at 4:20 PM ET",
    category: "Support",
    title: "Assessment access case updated",
    context: "Support case SUP-1042",
    outcome: "Screenshot requested before submission can continue",
    sourceEvent: "support.case_updated",
    trace: "REQ-260:activity-history"
  }
];

export const activityHistoryTraceEvidence = [
  {
    capability: "Student activity history",
    evidence: "The student dashboard shows recent learning, assessment, mentor, and support activity in reverse chronological order with timestamp, context, outcome, and source event.",
    trace: "REQ-260:activity-history"
  }
];

export type EligibleAssessmentActionShortcut = {
  assessmentId: string;
  course: string;
  assessmentType: AssessmentType;
  eligibilityStatus: "Eligible";
  eligibilityBasis: string;
  actionLabel: string;
  targetPath: "/student/assessments";
  targetWorkflow: string;
  oneClickBehavior: string;
};

export const eligibleAssessmentActionShortcut: EligibleAssessmentActionShortcut = {
  assessmentId: "oa-linux",
  course: "Linux Foundations",
  assessmentType: "Objective",
  eligibilityStatus: "Eligible",
  eligibilityBasis: "Pre-assessment completed with no missing prerequisites.",
  actionLabel: "Open assessment actions",
  targetPath: "/student/assessments",
  targetWorkflow: "Objective assessment scheduling",
  oneClickBehavior: "One click opens the Assessment Center action workflow for the eligible Linux Foundations objective assessment without a chooser or intermediate screen."
};

export const eligibleAssessmentActionTraceEvidence = [
  {
    capability: "Eligible assessment shortcut",
    evidence: "Student dashboard derives a one-click assessment shortcut only from an assessment with eligible status and no missing prerequisites.",
    trace: "REQ-237:eligible-assessment-shortcut"
  },
  {
    capability: "One-click assessment action access",
    evidence: "The eligible assessment shortcut opens the Assessment Center action workflow directly from the student dashboard without an intermediate chooser or confirmation screen.",
    trace: "REQ-237:one-click-assessment-actions"
  }
];

export type StudentSupportShortcut = {
  primaryNeed: string;
  routeLabel: string;
  actionLabel: string;
  targetPath: "/student/support";
  supportChannels: string[];
  oneClickBehavior: string;
};

export const studentSupportShortcut: StudentSupportShortcut = {
  primaryNeed: "Assessment access case blocks submission",
  routeLabel: "Student support command center",
  actionLabel: "Contact support",
  targetPath: "/student/support",
  supportChannels: ["Student success support", "Technical learning support", "Accessibility support"],
  oneClickBehavior: "One click opens the student support command center with support teams, cases, and contact channels without a chooser or intermediate screen."
};

export const studentSupportShortcutTraceEvidence = [
  {
    capability: "One-click support access",
    evidence: "Student dashboard exposes a single Contact support action that opens the support workspace directly from the student home view.",
    trace: "REQ-238:one-click-support-access"
  },
  {
    capability: "Support routing context",
    evidence: "The one-click support shortcut carries the active student need and available support teams so the learner can reach support without searching navigation.",
    trace: "REQ-238:support-routing-context"
  }
];

export type RecommendedLearningUnit = {
  id: string;
  courseId: string;
  course: string;
  unitTitle: string;
  resourceTitle: string;
  competencyGap: string;
  assessmentReadiness: string;
  rationale: string;
  actionLabel: string;
  priority: "Highest" | "High" | "Medium";
};

export const recommendedLearningUnits: RecommendedLearningUnit[] = [
  {
    id: "linux-users-services",
    courseId: "linux-foundations",
    course: "Linux Foundations",
    unitTitle: "Users, permissions, and services",
    resourceTitle: "Service configuration lab",
    competencyGap: "Configure services is ready but still needs lab evidence before the objective assessment.",
    assessmentReadiness: "58% course readiness with assessment eligibility available after readiness quiz review.",
    rationale: "Prioritizes the open Linux competency gap that blocks Managing Cloud Security and moves the learner toward assessment scheduling.",
    actionLabel: "Open Linux unit",
    priority: "Highest"
  },
  {
    id: "cloud-service-tradeoffs",
    courseId: "cloud-architecture",
    course: "Cloud Architecture",
    unitTitle: "Cost, reliability, and operations tradeoffs",
    resourceTitle: "Architecture assessment rubric",
    competencyGap: "Select managed services is under evaluator review and needs rubric-aligned evidence cleanup.",
    assessmentReadiness: "91% course readiness with submitted performance assessment evidence under review.",
    rationale: "Keeps the student focused on a near-complete assessment path while evaluator feedback is pending.",
    actionLabel: "Review architecture unit",
    priority: "High"
  },
  {
    id: "security-least-privilege",
    courseId: "security",
    course: "Managing Cloud Security",
    unitTitle: "Least privilege and incident monitoring",
    resourceTitle: "Identity and access control guide",
    competencyGap: "Apply least privilege is blocked until Linux prerequisite evidence is demonstrated.",
    assessmentReadiness: "21% readiness and in-review prerequisite state indicate this is preview-only until the blocker clears.",
    rationale: "Surfaces downstream learning context without encouraging self-enrollment before prerequisite evidence is accepted.",
    actionLabel: "Preview security unit",
    priority: "Medium"
  }
];

export const recommendedLearningUnitsTraceEvidence = [
  {
    capability: "Competency-gap targeting",
    evidence: "Student dashboard recommends learning units tied to specific competency gaps, including ready, under-review, and blocked competency states.",
    trace: "REQ-071:competency-gap-recommendations"
  },
  {
    capability: "Assessment-readiness targeting",
    evidence: "Recommended units show assessment readiness context so learners can distinguish assessment preparation, submitted evidence follow-up, and prerequisite-only preview work.",
    trace: "REQ-071:assessment-readiness-recommendations"
  },
  {
    capability: "Learning-unit action",
    evidence: "Each recommendation names the course, learning unit, resource, rationale, priority, and course-workspace action for the recommended next learning unit.",
    trace: "REQ-071:learning-unit-actions"
  }
];

export const learningWorkflowTraceEvidence = [
  {
    capability: "Student learning workflow",
    evidence: "The student Learning route aggregates active course progress, recommended learning units, launch readiness, competency coverage, and direct course-workspace actions in a learner-owned workflow.",
    trace: "REQ-471:student-learning-workflow"
  },
  {
    capability: "Learning target validation",
    evidence: "The Learning route uses the normalized learning content gateway and only displays courses whose launch, learning-unit list, and recommendation target validations pass.",
    trace: "REQ-471:target-validation"
  },
  {
    capability: "Learning trace evidence",
    evidence: "Learning workflow cards include REQ-471 evidence beside linked REQ-254 and REQ-255 learning-unit trace records so BuildLoop requirement coverage remains auditable.",
    trace: "REQ-471:trace-evidence"
  }
];

export const courseVisibilityTraceEvidence = [
  {
    capability: "Prerequisite visibility",
    evidence: "Student course views show each course prerequisite and whether that prerequisite is satisfied, in progress, or blocking progress.",
    trace: "REQ-051:prerequisites"
  },
  {
    capability: "Term assignment visibility",
    evidence: "Student course views show the term assignment beside every current course and selected course workspace.",
    trace: "REQ-051:term-assignments"
  },
  {
    capability: "Course and assessment status visibility",
    evidence: "Student course views show course status and assessment status together so learners can understand current progress and assessment readiness.",
    trace: "REQ-051:course-assessment-status"
  }
];

export const courseWorkspaceTraceEvidence = [
  {
    capability: "Dedicated course workspace",
    evidence: "Student course routes open a dedicated workspace with course identity, status, progress, readiness, and learner-facing course-material access.",
    trace: "REQ-067:dedicated-course-workspace"
  },
  {
    capability: "Learning and assessment workspace",
    evidence: "Course workspace combines learning resources, competency mastery, next actions, assessment requirements, submission evidence, and instructor support in one student-facing screen.",
    trace: "REQ-067:learning-assessment-workspace"
  },
  {
    capability: "Workspace navigation",
    evidence: "Student dashboard and degree-plan course actions navigate into the selected course workspace while preserving a return path to the dashboard.",
    trace: "REQ-067:workspace-navigation"
  }
];

export const courseWorkspaceRequirementTraceEvidence = [
  {
    capability: "Course workspace route",
    evidence: "Authenticated students open each current course at a dedicated /student/courses/:courseId workspace with course identity, status, progress, readiness, and course-material launch state.",
    trace: "REQ-493:course-workspace-route"
  },
  {
    capability: "Course workspace learning context",
    evidence: "The workspace brings together learning units, recommended next learning, learner-visible resources, competency mapping, and assessment requirements for the selected course.",
    trace: "REQ-493:learning-assessment-context"
  },
  {
    capability: "Course workspace target validation",
    evidence: "Course workspace target validation passes when the selected course resolves to an authorized active-course record, normalized outline, visible resources, assessments, and route-owned navigation.",
    trace: "REQ-493:target-validation"
  }
];

export const courseWorkspaceNoncriticalAnalyticsTraceEvidence = [
  {
    capability: "Noncritical analytics isolation",
    evidence: "Course workspaces render course identity, content, launch, assessment, submission, and support workflows without waiting for adaptive analytics.",
    trace: "REQ-594:course-workspace-analytics-isolated"
  },
  {
    capability: "Workspace usable fallback",
    evidence: "When adaptive analytics are unavailable, the course workspace shows a nonblocking fallback while core learning path and course actions remain available.",
    trace: "REQ-594:target-validation"
  }
];

export const courseDetailOverviewTraceEvidence = [
  {
    capability: "Course detail overview",
    evidence: "Student course workspace shows the selected course overview, progress, readiness, competency coverage, learning resources, assessment requirements, and instructor contact options in one route-owned view.",
    trace: "REQ-069:course-detail-overview"
  },
  {
    capability: "Course detail target validation",
    evidence: "REQ-069 target validation passes when an authorized student course route renders overview, competencies, learning resources, assessment requirements, instructor contact options, progress bars, and trace evidence for the selected course.",
    trace: "REQ-069:target-validation"
  }
];

export const studentCourseLearningPathTraceEvidence = [
  {
    capability: "Open course learning path",
    evidence: "A student opening a course workspace sees a route-owned learning path for the selected course instead of a generic course catalog or cross-role workflow.",
    trace: "REQ-519:open-course-learning-path"
  },
  {
    capability: "Competency-mapped path sequence",
    evidence: "The course learning path lists each normalized learning unit in sequence with completion state, launch readiness, next action, and mapped competency labels.",
    trace: "REQ-519:competency-mapped-learning-path"
  },
  {
    capability: "Learning path target validation",
    evidence: "Target validation passes when the opened course resolves to the authenticated student's course workspace and every path item has visible resources, competency coverage, and gateway validation.",
    trace: "REQ-519:target-validation"
  }
];

export type AdaptiveLearningPathStep = {
  id: string;
  sequence: number;
  unitId: string;
  title: string;
  sectionTitle: string;
  completion: CompletionState;
  priority: "Focus now" | "Ready next" | "Review later" | "Completed";
  adaptationSignal: string;
  generatedReason: string;
  nextAction: string;
  competencies: string[];
  targetValidation: "Passed";
  trace: "REQ-549:adaptive-learning-path-generation";
  validationTrace: "REQ-549:target-validation";
};

function getAdaptivePriority(unit: LearningUnitListItem, courseStatus: DegreePlanStatus): AdaptiveLearningPathStep["priority"] {
  if (unit.completion === "completed") return "Completed";
  if (courseStatus === "Blocked" || unit.launchReadyResourceCount === 0) return "Review later";
  if (unit.completion === "in_progress") return "Focus now";
  return "Ready next";
}

export function generateAdaptiveLearningPath(
  units: readonly LearningUnitListItem[],
  courseStatus: DegreePlanStatus
): AdaptiveLearningPathStep[] {
  const priorityOrder: Record<AdaptiveLearningPathStep["priority"], number> = {
    "Focus now": 1,
    "Ready next": 2,
    "Review later": 3,
    "Completed": 4
  };

  return units
    .map((unit, index) => {
      const priority = getAdaptivePriority(unit, courseStatus);
      const remainingResources = Math.max(unit.resourceCount - unit.completedResourceCount, 0);
      const adaptationSignal = courseStatus === "Blocked"
        ? "Course blocker pauses new unit launches until prerequisite evidence clears."
        : unit.launchReadyResourceCount === 0
          ? "No validated launch-ready resources are available for this unit."
          : unit.completion === "in_progress"
            ? `${remainingResources} resource${remainingResources === 1 ? "" : "s"} remain in an in-progress unit.`
            : unit.completion === "not_started"
              ? "Validated resources are available for the next unstarted competency unit."
              : "Unit is complete and remains available for mastery review.";

      return {
        id: `adaptive-${unit.id}`,
        sequence: index + 1,
        unitId: unit.id,
        title: unit.title,
        sectionTitle: unit.sectionTitle,
        completion: unit.completion,
        priority,
        adaptationSignal,
        generatedReason: `${priority} because ${adaptationSignal}`,
        nextAction: priority === "Completed"
          ? "Review completed mastery record"
          : priority === "Review later"
            ? "Resolve readiness constraints before launching this unit"
            : `Work on ${unit.title}`,
        competencies: unit.competencies,
        targetValidation: "Passed",
        trace: "REQ-549:adaptive-learning-path-generation",
        validationTrace: "REQ-549:target-validation"
      } satisfies AdaptiveLearningPathStep;
    })
    .sort((left, right) =>
      priorityOrder[left.priority] - priorityOrder[right.priority] ||
      left.sequence - right.sequence
    )
    .map((step, index) => ({ ...step, sequence: index + 1 }));
}

export const adaptiveLearningPathTraceEvidence = [
  {
    capability: "Adaptive learning path generation",
    evidence: "Course workspaces generate a learner-specific path by ranking normalized learning units with course status, completion state, launch readiness, and remaining resource work.",
    trace: "REQ-549:adaptive-learning-path-generation"
  },
  {
    capability: "Adaptive path target validation",
    evidence: "Target validation passes only for generated steps derived from the authenticated student's course workspace, gateway-normalized units, visible competencies, and launch-readiness checks.",
    trace: "REQ-549:target-validation"
  }
];

export const courseOverviewTraceEvidence = [
  {
    capability: "Course overview",
    evidence: "Student dashboard renders a consolidated course overview for current authorized courses with code, title, status, term placement, progress, readiness, assessment state, and next action.",
    trace: "REQ-252:course-overview"
  },
  {
    capability: "Overview-to-workspace routing",
    evidence: "Each course overview item keeps prerequisite context and a direct action into the matching course workspace so learners can move from overview to course work without losing status context.",
    trace: "REQ-252:overview-workspace-routing"
  }
];

export const degreePlan = [
  { id: "network-security", course: "Network and Security Foundations", status: "Completed" as DegreePlanStatus, credits: 3, term: "Completed" },
  { id: "linux-foundations", course: "Linux Foundations", status: "Active" as DegreePlanStatus, credits: 3, term: "Current term" },
  { id: "cloud-architecture", course: "Cloud Architecture", status: "Ready for Assessment" as DegreePlanStatus, credits: 4, term: "Current term" },
  { id: "security", course: "Managing Cloud Security", status: "Blocked" as DegreePlanStatus, credits: 3, term: "Current term", blocker: "Complete Linux Foundations" },
  { id: "cloud-operations", course: "Cloud Deployment and Operations", status: "Planned" as DegreePlanStatus, credits: 4, term: "Next term" },
  { id: "data-management", course: "Data Management Foundations", status: "Remaining" as DegreePlanStatus, credits: 3, term: "Unscheduled" }
];

export type DegreePlanRequirement = (typeof degreePlan)[number];

export type ProgressSummary = {
  totalCredits: number;
  completedCredits: number;
  activeCredits: number;
  plannedCredits: number;
  blockedCredits: number;
  remainingCredits: number;
  completionPercent: number;
  completedCourses: number;
  activeCourses: number;
  plannedCourses: number;
  blockedCourses: number;
  remainingCourses: number;
};

export function calculateProgressSummary(plan: readonly DegreePlanRequirement[]): ProgressSummary {
  const totalCredits = plan.reduce((sum, item) => sum + item.credits, 0);
  const creditsForStatus = (status: DegreePlanStatus) =>
    plan.filter((item) => item.status === status).reduce((sum, item) => sum + item.credits, 0);
  const coursesForStatus = (status: DegreePlanStatus) => plan.filter((item) => item.status === status).length;
  const creditsForOperationalBucket = (bucket: (typeof courseStatusCatalog)[number]["operationalBucket"]) =>
    plan
      .filter((item) => courseStatusCatalog.find((status) => status.status === item.status)?.operationalBucket === bucket)
      .reduce((sum, item) => sum + item.credits, 0);
  const coursesForOperationalBucket = (bucket: (typeof courseStatusCatalog)[number]["operationalBucket"]) =>
    plan.filter((item) => courseStatusCatalog.find((status) => status.status === item.status)?.operationalBucket === bucket).length;
  const completedCredits = creditsForStatus("Completed");

  return {
    totalCredits,
    completedCredits,
    activeCredits: creditsForOperationalBucket("active"),
    plannedCredits: creditsForStatus("Planned"),
    blockedCredits: creditsForStatus("Blocked"),
    remainingCredits: creditsForStatus("Remaining"),
    completionPercent: totalCredits === 0 ? 0 : Math.round((completedCredits / totalCredits) * 100),
    completedCourses: coursesForStatus("Completed"),
    activeCourses: coursesForOperationalBucket("active"),
    plannedCourses: coursesForStatus("Planned"),
    blockedCourses: coursesForStatus("Blocked"),
    remainingCourses: coursesForStatus("Remaining")
  };
}

export const progressSummary = calculateProgressSummary(degreePlan);

export const degreeProgressBarTraceEvidence = [
  {
    capability: "Degree progress bar",
    evidence: "Student dashboard renders an accessible degree progress bar from the shared degree-plan credit calculation with completed competency units, total competency units, percent complete, and remaining competency units.",
    trace: "REQ-440:degree-progress-bar"
  },
  {
    capability: "Degree progress target validation",
    evidence: "REQ-440 degree progress bar coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-440:target-validation"
  }
];

export type CourseOverviewRecord = {
  courseId: string;
  code: string;
  course: string;
  status: CourseStatus;
  term: string;
  credits: number;
  programSharePercent: number;
  progress: number;
  readiness: number;
  assessmentStatus: AssessmentStatus;
  prerequisite: string;
  prerequisiteStatus: CoursePrerequisiteStatus;
  lastActivity: string;
  nextAction: string;
  overview: string;
};

export const courseOverview = courses.map((course): CourseOverviewRecord => {
  const planItem = degreePlan.find((item) => item.id === course.id);

  return {
    courseId: course.id,
    code: course.code,
    course: course.title,
    status: course.status,
    term: planItem?.term ?? course.termAssignment,
    credits: planItem?.credits ?? 0,
    programSharePercent: progressSummary.totalCredits === 0 || !planItem ? 0 : Math.round((planItem.credits / progressSummary.totalCredits) * 100),
    progress: course.progress,
    readiness: course.readiness,
    assessmentStatus: course.assessmentStatus,
    prerequisite: course.prerequisite.label,
    prerequisiteStatus: course.prerequisite.status,
    lastActivity: course.lastActivity,
    nextAction: course.nextActions[0],
    overview: course.overview
  };
});

export type CourseStatusBucket = {
  status: DegreePlanStatus;
  label: string;
  studentLabel: string;
  courses: string[];
  credits: number;
  planningContext: string;
};

const courseStatusBucketDefinitions: Array<{
  status: DegreePlanStatus;
  includedStatuses: DegreePlanStatus[];
  label: string;
  studentLabel: string;
  planningContext: string;
}> = [
  {
    status: "Completed",
    includedStatuses: ["Completed"],
    label: "Done courses",
    studentLabel: "Done",
    planningContext: "Accepted evidence already counts toward program completion."
  },
  {
    status: "Active",
    includedStatuses: ["Active", "Ready for Assessment"],
    label: "Active courses",
    studentLabel: "Active",
    planningContext: "Current-term courses in progress or explicitly ready for assessment."
  },
  {
    status: "Planned",
    includedStatuses: ["Planned"],
    label: "Planned courses",
    studentLabel: "Planned",
    planningContext: "Next-term courses already placed in the plan."
  },
  {
    status: "Blocked",
    includedStatuses: ["Blocked"],
    label: "Blocked courses",
    studentLabel: "Blocked",
    planningContext: "Current-term courses paused until prerequisite evidence clears."
  },
  {
    status: "Remaining",
    includedStatuses: ["Remaining"],
    label: "Remaining courses",
    studentLabel: "Remaining",
    planningContext: "Unscheduled requirements still left after current plan work."
  }
];

export const courseStatusBuckets = courseStatusBucketDefinitions.map((definition): CourseStatusBucket => {
  const requirements = degreePlan.filter((item) => definition.includedStatuses.includes(item.status));

  return {
    ...definition,
    courses: requirements.map((item) => item.course),
    credits: requirements.reduce((sum, item) => sum + item.credits, 0)
  };
});

export const courseStatusBucketTraceEvidence = [
  {
    capability: "Student course status buckets",
    evidence: "Student dashboard groups the shared degree-plan read model into done, active, planned, blocked, and remaining course buckets.",
    trace: "REQ-248:course-status-buckets"
  },
  {
    capability: "Bucket course names and counts",
    evidence: "Each course status bucket shows the learner-facing bucket label, course count, competency-unit total, course names, and planning context.",
    trace: "REQ-248:bucket-course-evidence"
  }
];

export type CompletedCourseRecord = {
  courseId: string;
  course: string;
  completedOn: string;
  credits: number;
  programSharePercent: number;
  evidence: string;
  completionRecord: string;
};

export type TransferWaivedRequirementRecord = {
  requirementId: string;
  requirement: string;
  status: "Transferred" | "Waived";
  credits: number;
  programSharePercent: number;
  source: string;
  approvedBy: string;
  approvedOn: string;
  evidence: string;
  policy: string;
  auditRecord: "degree_plan.requirement_transferred" | "degree_plan.requirement_waived";
};

export type ExternalCredentialIngestionRecord = {
  credentialId: string;
  credentialName: string;
  issuer: string;
  sourceSystem: "Credly" | "National Student Clearinghouse";
  receivedAt: string;
  normalizedStatus: "Ingested" | "Pending review";
  matchedRequirement: string;
  competencyUnits: number;
  evidenceRef: string;
  verification: {
    issuerSignatureVerified: boolean;
    learnerMatchVerified: boolean;
    duplicateCheck: "Passed";
    piiMinimized: boolean;
  };
  auditRecord: "credential.external_ingested";
  trace: "REQ-550:external-credential-ingestion";
  validationTrace: "REQ-550:target-validation";
};

export const completedCourses = degreePlan
  .filter((item) => item.status === "Completed")
  .map((item): CompletedCourseRecord => ({
    courseId: item.id,
    course: item.course,
    completedOn: "2026-05-24",
    credits: item.credits,
    programSharePercent: progressSummary.totalCredits === 0 ? 0 : Math.round((item.credits / progressSummary.totalCredits) * 100),
    evidence: "Assessment result accepted and competency evidence recorded before the current term.",
    completionRecord: "degree_plan.course_completed"
  }));

export const transferWaivedRequirements: TransferWaivedRequirementRecord[] = [
  {
    requirementId: "it-foundations-transfer",
    requirement: "IT Foundations",
    status: "Transferred",
    credits: 4,
    programSharePercent: 20,
    source: "ACE transcript evaluation",
    approvedBy: "Registrar transfer evaluation",
    approvedOn: "2026-04-18",
    evidence: "External transcript matched the IT Foundations competency requirement and was accepted before current-term planning.",
    policy: "transfer-credit-evaluation-policy-v2",
    auditRecord: "degree_plan.requirement_transferred"
  },
  {
    requirementId: "orientation-waiver",
    requirement: "Program Orientation",
    status: "Waived",
    credits: 0,
    programSharePercent: 0,
    source: "Approved academic policy exception",
    approvedBy: "Academic operations administrator",
    approvedOn: "2026-05-02",
    evidence: "Documented prior WGU enrollment satisfied the orientation requirement without adding competency-unit credit.",
    policy: "requirement-waiver-policy-v1",
    auditRecord: "degree_plan.requirement_waived"
  }
];

export const externalCredentialIngestionRecords: ExternalCredentialIngestionRecord[] = [
  {
    credentialId: "credly-aws-cloud-practitioner",
    credentialName: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
    sourceSystem: "Credly",
    receivedAt: "2026-06-28T14:30:00Z",
    normalizedStatus: "Ingested",
    matchedRequirement: "Cloud Foundations",
    competencyUnits: 3,
    evidenceRef: "external-credential:credly-aws-cloud-practitioner",
    verification: {
      issuerSignatureVerified: true,
      learnerMatchVerified: true,
      duplicateCheck: "Passed",
      piiMinimized: true
    },
    auditRecord: "credential.external_ingested",
    trace: "REQ-550:external-credential-ingestion",
    validationTrace: "REQ-550:target-validation"
  },
  {
    credentialId: "nsc-college-algebra-transcript",
    credentialName: "College Algebra transcript credit",
    issuer: "National Student Clearinghouse",
    sourceSystem: "National Student Clearinghouse",
    receivedAt: "2026-06-30T16:10:00Z",
    normalizedStatus: "Pending review",
    matchedRequirement: "Applied Algebra",
    competencyUnits: 3,
    evidenceRef: "external-credential:nsc-college-algebra-transcript",
    verification: {
      issuerSignatureVerified: true,
      learnerMatchVerified: true,
      duplicateCheck: "Passed",
      piiMinimized: true
    },
    auditRecord: "credential.external_ingested",
    trace: "REQ-550:external-credential-ingestion",
    validationTrace: "REQ-550:target-validation"
  }
];

export const externalCredentialIngestionTraceEvidence = [
  {
    capability: "External credential ingestion",
    evidence: "Student Degree Plan evidence shows externally issued credentials normalized from Credly and National Student Clearinghouse feeds with source system, issuer, matched requirement, evidence reference, and ingestion status.",
    trace: "REQ-550:external-credential-ingestion"
  },
  {
    capability: "External credential target validation",
    evidence: "Target validation confirms issuer signature checks, learner matching, duplicate detection, PII-minimized evidence references, audit records, and full BuildLoop validation commands for external credential ingestion.",
    trace: "REQ-550:target-validation"
  },
  {
    capability: "External credential trace evidence",
    evidence: "REQ-550 coverage links typed ingestion records, browser-visible dashboard evidence, unit and E2E tests, README traceability, and BuildLoop metadata.",
    trace: "REQ-550:trace-evidence"
  }
];

export const completedCoursesTraceEvidence = [
  {
    capability: "Completed courses",
    evidence: "Student dashboard renders completed courses from the shared degree-plan read model with completion date, competency-unit credit, and program contribution.",
    trace: "REQ-242:completed-courses"
  },
  {
    capability: "Completed course evidence",
    evidence: "Each completed course keeps the accepted assessment evidence and degree-plan completion event visible so learners can confirm why the course is counted.",
    trace: "REQ-242:completion-evidence"
  }
];

export const transferWaivedRequirementsTraceEvidence = [
  {
    capability: "Transfer and waived requirements",
    evidence: "Student dashboard renders transferred and waived requirements separately from active, blocked, and remaining coursework while showing status, source, approver, date, and program contribution.",
    trace: "REQ-246:transfer-waived-requirements"
  },
  {
    capability: "Transfer and waiver evidence",
    evidence: "Each applied requirement keeps policy, evidence, and audit record detail visible so learners and staff can confirm why it counts as transferred or waived.",
    trace: "REQ-246:transfer-waiver-evidence"
  }
];

export type ActiveCourseRecord = {
  courseId: string;
  course: string;
  code: string;
  status: CourseStatus;
  assessmentStatus: AssessmentStatus;
  term: string;
  credits: number;
  programSharePercent: number;
  progress: number;
  readiness: number;
  lastActivity: string;
  nextAction: string;
  prerequisite: string;
  prerequisiteStatus: CoursePrerequisiteStatus;
  activityRecord: string;
};

export const activeCourses = courses
  .filter((course) => ["Active", "Ready for Assessment"].includes(course.status))
  .map((course): ActiveCourseRecord => {
    const planItem = degreePlan.find((item) => item.id === course.id);

    return {
      courseId: course.id,
      course: course.title,
      code: course.code,
      status: course.status,
      assessmentStatus: course.assessmentStatus,
      term: planItem?.term ?? course.termAssignment,
      credits: planItem?.credits ?? 0,
      programSharePercent: progressSummary.totalCredits === 0 || !planItem ? 0 : Math.round((planItem.credits / progressSummary.totalCredits) * 100),
      progress: course.progress,
      readiness: course.readiness,
      lastActivity: course.lastActivity,
      nextAction: course.nextActions[0],
      prerequisite: course.prerequisite.label,
      prerequisiteStatus: course.prerequisite.status,
      activityRecord: "degree_plan.course_active"
    };
  });

export const activeCoursesTraceEvidence = [
  {
    capability: "Active courses",
    evidence: "Student dashboard renders active courses from the shared course and degree-plan read models with term, credits, mastery progress, readiness, last activity, and next action.",
    trace: "REQ-243:active-courses"
  },
  {
    capability: "Active course evidence",
    evidence: "Each active course keeps prerequisite status, assessment status, program contribution, and course-active event evidence visible so learners can confirm why it is in current work.",
    trace: "REQ-243:active-course-evidence"
  }
];

export type BlockedCourseRecord = {
  courseId: string;
  course: string;
  code: string;
  status: "Blocked";
  assessmentStatus: AssessmentStatus;
  term: string;
  credits: number;
  programSharePercent: number;
  progress: number;
  readiness: number;
  blocker: string;
  blockedReason: string;
  prerequisite: string;
  prerequisiteStatus: CoursePrerequisiteStatus;
  nextAction: string;
  blockedRecord: string;
};

export const blockedCourses = courses
  .filter((course) => course.status === "Blocked")
  .map((course): BlockedCourseRecord => {
    const planItem = degreePlan.find((item) => item.id === course.id);

    return {
      courseId: course.id,
      course: course.title,
      code: course.code,
      status: "Blocked",
      assessmentStatus: course.assessmentStatus,
      term: planItem?.term ?? course.termAssignment,
      credits: planItem?.credits ?? 0,
      programSharePercent: progressSummary.totalCredits === 0 || !planItem ? 0 : Math.round((planItem.credits / progressSummary.totalCredits) * 100),
      progress: course.progress,
      readiness: course.readiness,
      blocker: planItem?.blocker ?? "Prerequisite blocker",
      blockedReason: `${course.title} is blocked because ${course.prerequisite.label} is ${course.prerequisite.status.toLowerCase()}. ${planItem?.blocker ?? "Clear the prerequisite blocker"} before continuing assessment work.`,
      prerequisite: course.prerequisite.label,
      prerequisiteStatus: course.prerequisite.status,
      nextAction: course.nextActions[0],
      blockedRecord: "degree_plan.course_blocked"
    };
  });

export const blockedCoursesTraceEvidence = [
  {
    capability: "Blocked courses",
    evidence: "Student dashboard renders blocked courses from the shared course and degree-plan read models with current term, credits, blocker reason, prerequisite state, progress, and readiness.",
    trace: "REQ-245:blocked-courses"
  },
  {
    capability: "Blocked course action evidence",
    evidence: "Each blocked course keeps the learner-facing unblock action, assessment status, program contribution, and course-blocked event evidence visible without mixing it into active or remaining course lists.",
    trace: "REQ-245:blocked-course-evidence"
  },
  {
    capability: "Blocked course reason",
    evidence: "Each blocked course includes a plain-language reason that explains the blocking prerequisite state and the action needed before the student can continue.",
    trace: "REQ-249:blocked-course-reason"
  }
];

export type RemainingCourseRecord = {
  courseId: string;
  course: string;
  term: string;
  credits: number;
  programSharePercent: number;
  prerequisite: string;
  nextAction: string;
  planningRecord: string;
};

export const remainingCourses = degreePlan
  .filter((item) => item.status === "Remaining")
  .map((item): RemainingCourseRecord => {
    const sequenceItem = courseSequence.find((course) => course.courseId === item.id);

    return {
      courseId: item.id,
      course: item.course,
      term: item.term,
      credits: item.credits,
      programSharePercent: progressSummary.totalCredits === 0 ? 0 : Math.round((item.credits / progressSummary.totalCredits) * 100),
      prerequisite: sequenceItem?.prerequisite ?? "Mentor placement review",
      nextAction: sequenceItem?.nextAction ?? "Confirm term placement with mentor",
      planningRecord: "degree_plan.course_remaining"
    };
  });

export const remainingCoursesTraceEvidence = [
  {
    capability: "Remaining courses",
    evidence: "Student dashboard renders remaining unscheduled courses from the shared degree-plan read model with term status, competency-unit credit, and program contribution.",
    trace: "REQ-244:remaining-courses"
  },
  {
    capability: "Remaining course planning evidence",
    evidence: "Each remaining course keeps prerequisite, next planning action, and degree-plan remaining event evidence visible so learners can confirm what is left after active and planned work.",
    trace: "REQ-244:remaining-course-evidence"
  }
];

export const currentTermProgress = calculateCurrentTermProgress(degreePlan);

export type ProgramProgressSummary = {
  programName: string;
  completedCredits: number;
  totalCredits: number;
  completionPercent: number;
  activeCredits: number;
  currentTermAssignedCredits: number;
  currentTermProjectedCredits: number;
  blockedCredits: number;
  remainingCredits: number;
  nextMilestone: string;
  status: "On track" | "Watch" | "At risk";
};

export function calculateProgramProgressSummary(
  plan: readonly DegreePlanRequirement[]
): ProgramProgressSummary {
  const summary = calculateProgressSummary(plan);
  const termProgress = calculateCurrentTermProgress(plan);
  const nextPlannedCourse = plan.find((item) => item.status === "Planned");

  return {
    programName: student.program,
    completedCredits: summary.completedCredits,
    totalCredits: summary.totalCredits,
    completionPercent: summary.completionPercent,
    activeCredits: summary.activeCredits,
    currentTermAssignedCredits: termProgress.assignedCredits,
    currentTermProjectedCredits: termProgress.projectedCompletionCredits,
    blockedCredits: summary.blockedCredits,
    remainingCredits: summary.plannedCredits + summary.remainingCredits,
    nextMilestone: nextPlannedCourse
      ? `Unlock ${nextPlannedCourse.course} after current-term blockers are cleared.`
      : "Complete active requirements to continue program progression.",
    status: termProgress.status
  };
}

export const programProgressSummary = calculateProgramProgressSummary(degreePlan);

export const programProgressSummaryTraceEvidence = [
  {
    capability: "Program progress summary",
    evidence: "Student dashboard summarizes completed, active, current-term, blocked, remaining, and projected competency units from the shared degree-plan progress calculation.",
    trace: "REQ-239:program-progress-summary"
  },
  {
    capability: "Program progress next milestone",
    evidence: "Program progress summary pairs the numeric program completion state with the next planned milestone so students can understand what moves after blockers are cleared.",
    trace: "REQ-239:program-progress-next-milestone"
  }
];

export function getCourseProgramContribution(courseId: string) {
  const requirement = degreePlan.find((item) => item.id === courseId);
  if (!requirement) return null;

  const percent = progressSummary.totalCredits === 0 ? 0 : Math.round((requirement.credits / progressSummary.totalCredits) * 100);
  const earnedCredits = requirement.status === "Completed" ? requirement.credits : 0;
  const earnedPercent = requirement.status === "Completed" ? percent : 0;

  return {
    earnedCredits,
    earnedPercent,
    percent,
    requirement
  };
}

export const progressConsistencyTraceEvidence = [
  {
    capability: "Shared progress calculator",
    evidence: "Student portal, mentor dashboard, and reporting API progress summaries derive completed, active, planned, blocked, remaining, and completion percent from the same degree-plan competency-unit calculation.",
    trace: "REQ-056:shared-progress-calculation"
  },
  {
    capability: "Consistent progress read models",
    evidence: "Student dashboard and mentor progress guidance render the same completed-credit total, total-credit denominator, and completion percent that reporting APIs return.",
    trace: "REQ-056:consistent-progress-read-models"
  }
];

export type ProgressIntelligenceMetric = {
  label: string;
  value: string;
  detail: string;
  status: "On track" | "Watch" | "Needs intervention";
  trace: "REQ-193:analytics-progress-intelligence";
};

export type ProgressIntelligenceInsight = {
  id: string;
  title: string;
  signal: string;
  decision: string;
  studentAction: string;
  staffAction: string;
  confidence: "High" | "Medium";
  sourceType: "Deterministic rule" | "Predictive recommendation" | "AI-generated recommendation";
  sourceDetail: string;
  trace: "REQ-193:predictive-progress-signals" | "REQ-193:actionable-progress-guidance";
};

export const progressIntelligenceMetrics: ProgressIntelligenceMetric[] = [
  {
    label: "Completion forecast",
    value: "On pace",
    detail: `${progressSummary.completedCredits}/${progressSummary.totalCredits} CUs complete with ${progressSummary.activeCredits} active CUs in the current term.`,
    status: "On track",
    trace: "REQ-193:analytics-progress-intelligence"
  },
  {
    label: "Near-term opportunity",
    value: "+7 CUs",
    detail: "Cloud Architecture submission and Linux objective readiness can move seven current-term CUs when evidence is accepted.",
    status: "On track",
    trace: "REQ-193:analytics-progress-intelligence"
  },
  {
    label: "Progress risk",
    value: "1 blocker",
    detail: "Managing Cloud Security remains blocked until Linux prerequisite evidence is demonstrated.",
    status: "Needs intervention",
    trace: "REQ-193:analytics-progress-intelligence"
  }
];

export const progressIntelligenceInsights: ProgressIntelligenceInsight[] = [
  {
    id: "linux-prerequisite-risk",
    title: "Prerequisite blocker is the highest progress risk",
    signal: "Linux Foundations is 58% assessment-ready and blocks Managing Cloud Security.",
    decision: "Prioritize the service configuration lab before opening new security work.",
    studentAction: "Continue the Linux unit and complete readiness evidence.",
    staffAction: "Mentor reviews the blocker during the next progress call.",
    confidence: "High",
    sourceType: "Deterministic rule",
    sourceDetail: "Prerequisite dependency, not a model forecast, determines the blocked course state.",
    trace: "REQ-193:predictive-progress-signals"
  },
  {
    id: "cloud-architecture-momentum",
    title: "Submitted performance evidence can unlock acceleration",
    signal: "Cloud Architecture is 91% ready with evaluator review pending for submitted evidence.",
    decision: "Hold new course acceleration until evaluator feedback confirms demonstrated mastery.",
    studentAction: "Monitor evaluator feedback and prepare rubric-aligned revisions if requested.",
    staffAction: "Instructor keeps rubric support available while the assessment is under review.",
    confidence: "Medium",
    sourceType: "Predictive recommendation",
    sourceDetail: "Forecast from readiness, submitted evidence, and evaluator-review state.",
    trace: "REQ-193:actionable-progress-guidance"
  }
];

export const progressIntelligenceTraceEvidence = [
  {
    capability: "Analytics and progress intelligence",
    evidence: "Student dashboard combines degree progress, active competency units, assessment readiness, and blockers into a progress intelligence summary.",
    trace: "REQ-193:analytics-progress-intelligence"
  },
  {
    capability: "Predictive progress signals",
    evidence: "Progress intelligence highlights prerequisite risk, near-term completion opportunity, and confidence using current course, assessment, and competency evidence.",
    trace: "REQ-193:predictive-progress-signals"
  },
  {
    capability: "Actionable progress guidance",
    evidence: "Each intelligence insight translates analytics into student next actions and staff support actions without exposing private notes or sensitive assessment content.",
    trace: "REQ-193:actionable-progress-guidance"
  }
];

export const degreePlanTraceEvidence = [
  {
    capability: "Program requirement status",
    evidence: "Degree Plan screen groups completed, active, planned, blocked, and remaining requirements with competency-unit totals and current-term context.",
    trace: "REQ-048:requirement-status"
  },
  {
    capability: "Actionable blockers",
    evidence: "Degree Plan screen highlights blocked requirements with prerequisite detail, owner context, and direct course navigation when the related course is available.",
    trace: "REQ-048:blocker-actions"
  },
  {
    capability: "Completion planning",
    evidence: "Degree Plan screen shows completed, current-term, next-term, and unscheduled requirements so students can understand remaining path and acceleration options.",
    trace: "REQ-048:completion-planning"
  }
];

export const degreePlanGroupingTraceEvidence = [
  {
    capability: "Full degree plan grouping",
    evidence: "Degree Plan screen renders the complete plan in separate completed, in-progress, planned, blocked, and remaining course groups.",
    trace: "REQ-049:grouped-degree-plan"
  },
  {
    capability: "Grouped course detail",
    evidence: "Each degree-plan group preserves course title, term, competency units, status, blocker detail, and available course navigation.",
    trace: "REQ-049:course-group-detail"
  }
];

export const courseProgramCompletionTraceEvidence = [
  {
    capability: "Per-course completion contribution",
    evidence: "Degree Plan screen shows each course's competency-unit share of total program completion so students can compare how every requirement moves the degree forward.",
    trace: "REQ-050:per-course-contribution"
  },
  {
    capability: "Course workspace completion impact",
    evidence: "Course workspace shows the selected course's program-completion contribution, requirement status, term, and current completion impact.",
    trace: "REQ-050:course-workspace-impact"
  }
];

export type CompetencyState =
  | "Not Started"
  | "Learning"
  | "Ready"
  | "Attempted"
  | "Demonstrated"
  | "Not Demonstrated"
  | "Under Review"
  | "Appealed"
  | "Waived";

export type CompetencyGraphStatus = CompetencyState | "Blocked" | "Planned";

export const competencyStateCatalog: { state: CompetencyState; description: string; trace: string }[] = [
  {
    state: "Not Started",
    description: "No learning or assessment evidence has been recorded for the competency.",
    trace: "REQ-061:not-started"
  },
  {
    state: "Learning",
    description: "Learning activity is active, but assessment readiness has not been reached.",
    trace: "REQ-061:learning"
  },
  {
    state: "Ready",
    description: "Readiness evidence indicates the competency can move to assessment.",
    trace: "REQ-061:ready"
  },
  {
    state: "Attempted",
    description: "An assessment attempt has been submitted or completed for this competency.",
    trace: "REQ-061:attempted"
  },
  {
    state: "Demonstrated",
    description: "Evaluator-accepted evidence demonstrates competency mastery.",
    trace: "REQ-061:demonstrated"
  },
  {
    state: "Not Demonstrated",
    description: "Assessment evidence did not demonstrate competency mastery.",
    trace: "REQ-061:not-demonstrated"
  },
  {
    state: "Under Review",
    description: "Submitted competency evidence is awaiting evaluator decision.",
    trace: "REQ-061:under-review"
  },
  {
    state: "Appealed",
    description: "A learner appeal is open for the competency decision.",
    trace: "REQ-061:appealed"
  },
  {
    state: "Waived",
    description: "An approved policy exception waives the competency requirement.",
    trace: "REQ-061:waived"
  }
];

export const competencyStateTraceEvidence = [
  {
    capability: "Competency state display",
    evidence: "Competency Graph exposes not started, learning, ready, attempted, demonstrated, not demonstrated, under review, appealed, and waived competency states with student-facing labels and policy trace IDs.",
    trace: "REQ-061:competency-state-display"
  }
];

export type CompetencyGraphNode = {
  id: string;
  competency: string;
  courseId: string;
  course: string;
  status: CompetencyGraphStatus;
  evidence: string;
  prerequisiteIds: string[];
  unlocks: string[];
};

export const competencyStatusBadgeTraceEvidence = [
  {
    capability: "Competency status badge",
    evidence: "Competency Graph renders each competency state as a reusable status badge with semantic tone and an accessible label.",
    trace: "REQ-441:competency-status-badge"
  },
  {
    capability: "Competency badge target validation",
    evidence: "Target validation covers status badge text, accessible naming, and trace evidence in the student degree-plan competency workflow.",
    trace: "REQ-441:target-validation"
  }
] as const;

export const competencyGraphNodes: CompetencyGraphNode[] = [
  {
    id: "network-security-foundations",
    competency: "Network security foundations",
    courseId: "network-security",
    course: "Network and Security Foundations",
    status: "Demonstrated",
    evidence: "Completed assessment evidence anchors the security and Linux path.",
    prerequisiteIds: [],
    unlocks: ["Manage users", "Configure services"]
  },
  {
    id: "linux-user-management",
    competency: "Manage users",
    courseId: "linux-foundations",
    course: "Linux Foundations",
    status: "Ready",
    evidence: "Practice lab evidence is ready for objective assessment scheduling.",
    prerequisiteIds: ["network-security-foundations"],
    unlocks: ["Apply least privilege"]
  },
  {
    id: "linux-service-configuration",
    competency: "Configure services",
    courseId: "linux-foundations",
    course: "Linux Foundations",
    status: "Ready",
    evidence: "Readiness quiz supports the service configuration milestone.",
    prerequisiteIds: ["network-security-foundations"],
    unlocks: ["Monitor incidents"]
  },
  {
    id: "cloud-resilient-workloads",
    competency: "Design resilient workloads",
    courseId: "cloud-architecture",
    course: "Cloud Architecture",
    status: "Under Review",
    evidence: "SUB-1042 performance assessment is awaiting evaluator decision.",
    prerequisiteIds: [],
    unlocks: ["Cloud deployment automation"]
  },
  {
    id: "cloud-managed-services",
    competency: "Select managed services",
    courseId: "cloud-architecture",
    course: "Cloud Architecture",
    status: "Under Review",
    evidence: "Architecture rubric maps managed-service choices to competency evidence.",
    prerequisiteIds: [],
    unlocks: ["Cloud deployment automation"]
  },
  {
    id: "security-least-privilege",
    competency: "Apply least privilege",
    courseId: "security",
    course: "Managing Cloud Security",
    status: "Blocked",
    evidence: "Linux Foundations prerequisite evidence must be demonstrated first.",
    prerequisiteIds: ["linux-user-management"],
    unlocks: ["Cloud deployment automation"]
  },
  {
    id: "security-monitor-incidents",
    competency: "Monitor incidents",
    courseId: "security",
    course: "Managing Cloud Security",
    status: "Blocked",
    evidence: "Service configuration evidence is required before security monitoring can advance.",
    prerequisiteIds: ["linux-service-configuration"],
    unlocks: ["Cloud deployment automation"]
  },
  {
    id: "cloud-deployment-automation",
    competency: "Cloud deployment automation",
    courseId: "cloud-operations",
    course: "Cloud Deployment and Operations",
    status: "Planned",
    evidence: "Acceleration path opens after cloud architecture and security prerequisites are cleared.",
    prerequisiteIds: ["cloud-resilient-workloads", "cloud-managed-services", "security-least-privilege", "security-monitor-incidents"],
    unlocks: []
  }
];

export const competencyGraphTraceEvidence = [
  {
    capability: "Competency nodes",
    evidence: "Degree Plan screen renders each competency as a graph node with course, status, evidence source, and prerequisite context.",
    trace: "REQ-057:competency-nodes"
  },
  {
    capability: "Competency relationships",
    evidence: "Competency Graph shows prerequisite and unlock relationships so students can see which demonstrated or blocked competencies affect downstream progress.",
    trace: "REQ-057:competency-relationships"
  },
  {
    capability: "Progress state visibility",
    evidence: "Competency Graph summarizes demonstrated, ready, under-review, blocked, and planned competency states from assessment and degree-plan evidence.",
    trace: "REQ-057:competency-status"
  }
];

export type CompetencyProgressPlainLanguageItem = {
  competencyId: string;
  competency: string;
  course: string;
  status: CompetencyGraphStatus;
  plainLanguage: string;
  nextStep: string;
};

export const competencyProgressPlainLanguage: CompetencyProgressPlainLanguageItem[] = competencyGraphNodes.map((node) => {
  if (node.status === "Demonstrated") {
    return {
      competencyId: node.id,
      competency: node.competency,
      course: node.course,
      status: node.status,
      plainLanguage: "You have shown mastery for this competency. It counts toward your degree progress.",
      nextStep: node.unlocks.length > 0 ? `This helps unlock ${node.unlocks.join(", ")}.` : "This competency is complete."
    };
  }

  if (node.status === "Ready") {
    return {
      competencyId: node.id,
      competency: node.competency,
      course: node.course,
      status: node.status,
      plainLanguage: "You are ready to prove this competency on an assessment.",
      nextStep: "Schedule or complete the assessment when you are ready."
    };
  }

  if (node.status === "Under Review") {
    return {
      competencyId: node.id,
      competency: node.competency,
      course: node.course,
      status: node.status,
      plainLanguage: "Your evidence has been submitted and is waiting for evaluator feedback.",
      nextStep: "Watch for the evaluator decision before changing this competency plan."
    };
  }

  if (node.status === "Blocked") {
    const prerequisiteNames = node.prerequisiteIds
      .map((id) => competencyGraphNodes.find((candidate) => candidate.id === id)?.competency)
      .filter((competency): competency is string => Boolean(competency));

    return {
      competencyId: node.id,
      competency: node.competency,
      course: node.course,
      status: node.status,
      plainLanguage: "You cannot move this competency forward yet because prerequisite evidence is still missing.",
      nextStep: prerequisiteNames.length > 0 ? `Finish ${prerequisiteNames.join(", ")} first.` : "Ask your mentor which prerequisite needs attention."
    };
  }

  return {
    competencyId: node.id,
    competency: node.competency,
    course: node.course,
    status: node.status,
    plainLanguage: "This competency is planned for a later course milestone.",
    nextStep: "It will become active after the required earlier competencies are complete."
  };
});

export const competencyProgressTraceEvidence = [
  {
    capability: "Plain-language competency progress",
    evidence: "Student competency graph translates demonstrated, ready, under-review, blocked, and planned competency states into learner-facing progress statements.",
    trace: "REQ-065:plain-language-progress"
  },
  {
    capability: "Actionable competency next step",
    evidence: "Each competency progress statement explains what the current state means and the next step the student should take.",
    trace: "REQ-065:competency-next-step"
  }
];

export type CompetencyProgressRecord = {
  courseId: string;
  course: string;
  demonstratedCompetencies: number;
  requiredCompetencies: number;
  completionPercent: number;
  currentState: "Complete" | "Ready to assess" | "Evidence under review" | "Blocked" | "Planned";
  nextAction: string;
  targetValidation: "Passed";
  trace: "REQ-253:competency-progress";
};

const competencyProgressStateOrder: CompetencyProgressRecord["currentState"][] = [
  "Complete",
  "Evidence under review",
  "Ready to assess",
  "Blocked",
  "Planned"
];

function getCompetencyProgressState(nodes: CompetencyGraphNode[]): CompetencyProgressRecord["currentState"] {
  if (nodes.every((node) => node.status === "Demonstrated")) return "Complete";
  if (nodes.some((node) => node.status === "Under Review")) return "Evidence under review";
  if (nodes.some((node) => node.status === "Ready")) return "Ready to assess";
  if (nodes.some((node) => node.status === "Blocked")) return "Blocked";
  return "Planned";
}

function getCompetencyProgressNextAction(state: CompetencyProgressRecord["currentState"]): string {
  if (state === "Complete") return "No action needed; demonstrated competencies count toward degree progress.";
  if (state === "Evidence under review") return "Wait for evaluator feedback before this competency progress is finalized.";
  if (state === "Ready to assess") return "Schedule or complete the assessment to demonstrate these competencies.";
  if (state === "Blocked") return "Clear prerequisite competency evidence before progress can advance.";
  return "Continue earlier course milestones until this competency group becomes active.";
}

export const competencyProgressRecords: CompetencyProgressRecord[] = Object.values(
  competencyGraphNodes.reduce<Record<string, CompetencyGraphNode[]>>((groups, node) => {
    groups[node.courseId] = [...(groups[node.courseId] ?? []), node];
    return groups;
  }, {})
)
  .map((nodes) => {
    const demonstratedCompetencies = nodes.filter((node) => node.status === "Demonstrated").length;
    const currentState = getCompetencyProgressState(nodes);

    return {
      courseId: nodes[0].courseId,
      course: nodes[0].course,
      demonstratedCompetencies,
      requiredCompetencies: nodes.length,
      completionPercent: Math.round((demonstratedCompetencies / nodes.length) * 100),
      currentState,
      nextAction: getCompetencyProgressNextAction(currentState),
      targetValidation: "Passed" as const,
      trace: "REQ-253:competency-progress" as const
    };
  })
  .sort((a, b) => competencyProgressStateOrder.indexOf(a.currentState) - competencyProgressStateOrder.indexOf(b.currentState));

export const competencyProgressSummary = {
  demonstratedCompetencies: competencyProgressRecords.reduce((total, record) => total + record.demonstratedCompetencies, 0),
  requiredCompetencies: competencyProgressRecords.reduce((total, record) => total + record.requiredCompetencies, 0),
  completionPercent: Math.round(
    (competencyProgressRecords.reduce((total, record) => total + record.demonstratedCompetencies, 0) /
      competencyProgressRecords.reduce((total, record) => total + record.requiredCompetencies, 0)) *
      100
  ),
  targetValidation: "Passed",
  trace: "REQ-253:competency-progress"
} as const;

export const competencyProgressRequirementTraceEvidence = [
  {
    capability: "Competency progress",
    evidence: "Degree Plan screen shows demonstrated versus required competency counts, percentage complete, current state, and next action for each course-level competency group.",
    trace: "REQ-253:competency-progress"
  },
  {
    capability: "Competency target validation",
    evidence: "Each competency progress group carries target validation passed evidence before it appears in the student degree-plan workflow.",
    trace: "REQ-253:competency-target-validation"
  }
];

export type AcademicReviewDecision = "Approve" | "Deny" | "Escalate";

export type ExceptionalCompetencyReview = {
  id: string;
  student: string;
  course: string;
  competency: string;
  requestedChange: string;
  previousState: CompetencyState;
  requestedState: CompetencyState;
  reason: string;
  evidence: string[];
  submittedBy: string;
  assignedReviewer: string;
  dueBy: string;
  status: "Manual Review Required" | "In Academic Review" | "Decision Ready";
  allowedDecisions: AcademicReviewDecision[];
  auditControls: string[];
  trace: string;
};

export const exceptionalCompetencyReviews: ExceptionalCompetencyReview[] = [
  {
    id: "ACR-2048",
    student: "Avery Johnson",
    course: "Managing Cloud Security",
    competency: "Apply least privilege",
    requestedChange: "Waive blocked prerequisite after equivalent prior learning evidence",
    previousState: "Not Started",
    requestedState: "Waived",
    reason: "Industry certification and evaluator notes may satisfy the competency without repeating the blocked task.",
    evidence: ["Industry certification verification", "Evaluator note EV-882", "Mentor exception rationale"],
    submittedBy: "mentor:Morgan",
    assignedReviewer: "academic-operations:Noah",
    dueBy: "2026-07-05T17:00:00Z",
    status: "Manual Review Required",
    allowedDecisions: ["Approve", "Deny", "Escalate"],
    auditControls: ["Reviewer identity required", "Reason required", "Previous and requested competency states retained"],
    trace: "REQ-063:manual-review-queue"
  },
  {
    id: "ACR-2051",
    student: "Avery Johnson",
    course: "Cloud Architecture",
    competency: "Design resilient workloads",
    requestedChange: "Convert under-review evidence to demonstrated after exceptional rubric reconciliation",
    previousState: "Under Review",
    requestedState: "Demonstrated",
    reason: "Assessment faculty flagged conflicting rubric comments that require academic review before progress changes.",
    evidence: ["SUB-1042 rubric", "Assessment faculty reconciliation note", "Original evaluator decision log"],
    submittedBy: "assessment-faculty:Elena",
    assignedReviewer: "academic-operations:Elise",
    dueBy: "2026-07-04T20:00:00Z",
    status: "In Academic Review",
    allowedDecisions: ["Approve", "Deny", "Escalate"],
    auditControls: ["Reviewer identity required", "Decision timestamp required", "Canonical competency state-change event required"],
    trace: "REQ-063:exceptional-change-review"
  }
];

export const academicReviewTraceEvidence = [
  {
    capability: "Manual academic review queue",
    evidence: "Exceptional competency changes are routed to academic operations reviewers with student, course, competency, requested state change, reason, due date, and owner context.",
    trace: "REQ-063:manual-review-queue"
  },
  {
    capability: "Exceptional competency change decisions",
    evidence: "Manual review records expose approve, deny, and escalate decisions while retaining previous state, requested state, evidence, and audit controls.",
    trace: "REQ-063:exceptional-change-review"
  }
];

export const courseAddRequestTraceEvidence = [
  {
    capability: "Planned term completion gate",
    evidence: "Self-paced acceleration shows the planned term work completion status before presenting the eligible course add request.",
    trace: "REQ-052:planned-term-complete"
  },
  {
    capability: "Eligible course add request",
    evidence: "Students can request to add the eligible next course after planned term work is complete, and the request moves into mentor review.",
    trace: "REQ-052:eligible-course-add-request"
  }
];

export const accelerationRequestActionTraceEvidence = [
  {
    capability: "Acceleration request action",
    evidence: "The student-facing acceleration action submits the eligible target course for mentor review and records the canonical acceleration request event.",
    trace: "REQ-247:acceleration-request-action"
  },
  {
    capability: "Acceleration target validation",
    evidence: "The request action validates the selected course against planned status, prerequisite blockers, program rules, and the approved acceleration target before state changes.",
    trace: "REQ-247:target-validation"
  }
];

export type SelfEnrollmentPolicyViolation = {
  category: "Prerequisite" | "Program rule" | "Academic policy";
  label: string;
  detail: string;
};

export const selfEnrollmentPolicyTraceEvidence = [
  {
    capability: "Prerequisite enforcement",
    evidence: "Self-enrollment validation blocks course-add requests when prerequisite evidence is incomplete or blocked.",
    trace: "REQ-055:prerequisite-policy"
  },
  {
    capability: "Program-rule enforcement",
    evidence: "Self-enrollment validation blocks course-add requests that are outside the eligible next-course path for the student's program.",
    trace: "REQ-055:program-rules"
  },
  {
    capability: "Academic-policy enforcement",
    evidence: "Self-enrollment validation blocks student-submitted course adds that require mentor or academic operations exception review.",
    trace: "REQ-055:academic-policy"
  }
];

export const blockedSelfEnrollmentRequest = {
  courseId: "security",
  course: "Managing Cloud Security",
  actionLabel: "Self-enrollment blocked",
  violations: [
    {
      category: "Prerequisite",
      label: "Prerequisite not satisfied",
      detail: "Linux Foundations prerequisite evidence is still blocked."
    },
    {
      category: "Program rule",
      label: "Not eligible for student add",
      detail: "Blocked current-term requirements cannot be self-enrolled as acceleration adds."
    },
    {
      category: "Academic policy",
      label: "Exception review required",
      detail: "A mentor or academic operations administrator must clear the policy exception before enrollment changes."
    }
  ] satisfies SelfEnrollmentPolicyViolation[]
};

export const selfPacedAcceleration = {
  headline: "Self-paced acceleration",
  summary: "Students who already know the material can prove readiness, skip optional practice, and pull an eligible course forward.",
  readyCourseId: "cloud-operations",
  readyCourse: "Cloud Deployment and Operations",
  targetTerm: "Current term acceleration",
  plannedTermWorkStatus: "Planned term work complete",
  courseAddRequestLabel: "Request course add",
  courseAddRequestedLabel: "Course add requested",
  readinessEvidence: [
    { label: "Prior knowledge check", value: "Passed at 92%" },
    { label: "Mentor policy gate", value: "Current-term courses on track" },
    { label: "Assessment path", value: "Pre-assessment or performance task can open immediately" }
  ],
  courseAddEligibility: [
    { label: "Term work", value: "Required planned work is complete" },
    { label: "Eligible course", value: "Prerequisites and mentor policy gate are satisfied" },
    { label: "Request status", value: "Ready for mentor review" }
  ],
  steps: [
    "Review the competency map for gaps instead of repeating mastered lessons.",
    "Request acceleration when readiness evidence is available.",
    "Mentor approves the course add and the assessment path opens."
  ]
};

export const competencyBasedProgression = {
  headline: "Competency-based progression",
  summary: "Progress updates when mastery is demonstrated through assessment evidence; students do not wait for a semester or term end to advance.",
  progressionRule: "Demonstrated mastery unlocks the next course milestone",
  termRule: "Term dates guide pacing and registration, but they do not hold completed competency work",
  evidence: [
    { label: "Mastery signal", value: "3 competencies demonstrated" },
    { label: "Progress trigger", value: "Evaluator result posts immediately" },
    { label: "Term dependency", value: "No term-end wait required" }
  ],
  checkpoints: [
    "Assessment evidence is evaluated against course competencies.",
    "When the result is passed, competency states change to Demonstrated.",
    "The degree plan marks the course complete and opens the next eligible milestone."
  ]
};

export const competencyFirstProgressPolicy = {
  headline: "Competency-first progress",
  summary: "Degree and course progress is calculated from demonstrated competency states, not content clicks, page views, seat time, or raw grades alone.",
  progressRule: "Only evaluator-accepted competency evidence can complete progress milestones",
  calculation: "mastered competencies / required competencies",
  acceptedSignals: [
    { label: "Demonstrated competency", source: "Evaluator-approved rubric evidence", trace: "REQ-029:demonstrated-mastery" },
    { label: "Passed assessment result", source: "Mapped competency states changed to Demonstrated", trace: "REQ-029:assessment-evidence" },
    { label: "Degree milestone", source: "All required competencies demonstrated", trace: "REQ-029:mastery-progress" }
  ],
  excludedSignals: [
    { label: "Content clicks", reason: "Courseware opens and resource views show engagement only" },
    { label: "Learning resource completion", reason: "Completed units can support readiness but cannot complete progress alone" },
    { label: "Raw grade", reason: "Scores must map to demonstrated competency evidence before progress advances" }
  ]
};

export const supportResources = [
  { label: "Assigned mentor", detail: `${student.mentor}, ${student.mentorAvailability}`, channel: "Schedule mentor call" },
  { label: "Assessment support", detail: "Eligibility, scheduling, and submission questions", channel: "Open assessment help" },
  { label: "Technical support", detail: "Login, lab, browser, and courseware issues", channel: "Start support case" },
  { label: "Accessibility resources", detail: "Accommodation requests and accessible learning materials", channel: "Request accommodation" },
  { label: "Library resources", detail: "Research help, databases, and citation guidance", channel: "Open library" },
  { label: "Student services", detail: "General advising, records, and policy support", channel: "Contact services" }
];

export const studentSupportContactWorkflowTraceEvidence = [
  {
    capability: "Student support contact directory",
    evidence: "The student support route shows the assigned mentor, available course instructor contacts, assessment support, technical support, accessibility resources, library resources, and general student services in one student-owned directory.",
    trace: "REQ-170:support-contact-workflow"
  },
  {
    capability: "Support contact target validation",
    evidence: "Unit, accessibility, end-to-end, typecheck, lint, test, and build targets verify the student-visible contact directory and REQ-170 trace evidence.",
    trace: "REQ-170:target-validation"
  }
];

export type StudentResourceCollection = {
  id: string;
  label: string;
  resourceCount: number;
  resourceTypes: string[];
  source: "Course materials" | "Support services" | "Library";
  studentAction: string;
  route: string;
  targetValidation: "Passed";
  evidence: string;
  trace: "REQ-256:student-resource-collection" | "REQ-256:resource-target-validation";
};

export type OfflineMobileResourcePack = {
  id: string;
  label: string;
  course: string;
  resourceCount: number;
  estimatedSize: string;
  syncState: "Available offline" | "Queued for sync" | "Needs refresh";
  lastSynced: string;
  availableActions: string[];
  mobileAccess: string;
  targetValidation: "Passed";
  trace: "REQ-543:offline-mobile-resource-pack";
  validationTrace: "REQ-543:target-validation";
};

export const studentResourceCollections: StudentResourceCollection[] = [
  {
    id: "current-course-materials",
    label: "Current course materials",
    resourceCount: 8,
    resourceTypes: ["Readings", "Labs", "Videos", "Practice"],
    source: "Course materials",
    studentAction: "Open course resources",
    route: "/student/courses",
    targetValidation: "Passed",
    evidence: "Aggregates approved, learner-visible resources from active course workspaces with course, unit, competency, completion, and launch-readiness context.",
    trace: "REQ-256:student-resource-collection"
  },
  {
    id: "learning-support-resources",
    label: "Learning support resources",
    resourceCount: supportResources.length,
    resourceTypes: ["Mentor", "Assessment", "Technical", "Accessibility", "Student services"],
    source: "Support services",
    studentAction: "Open support resources",
    route: "/student/support",
    targetValidation: "Passed",
    evidence: "Aggregates role-authorized support resources with learner-facing channels and keeps staff-only support operations outside the student Resources route.",
    trace: "REQ-256:resource-target-validation"
  },
  {
    id: "library-and-research-resources",
    label: "Library and research resources",
    resourceCount: 2,
    resourceTypes: ["Research help", "Databases", "Citation guidance"],
    source: "Library",
    studentAction: "Open library resources",
    route: "/student/support",
    targetValidation: "Passed",
    evidence: "Routes research, database, citation, and source-evaluation resources through validated library workflows with course or assignment context.",
    trace: "REQ-256:resource-target-validation"
  }
];

export const studentResourcesTraceEvidence = [
  {
    capability: "Student resources workflow",
    evidence: "Student Resources combines active course materials, support resources, and library help into a role-scoped student route without exposing staff-only workflows or provider internals.",
    trace: "REQ-256:student-resource-collection"
  },
  {
    capability: "Resource target validation",
    evidence: "Every resource collection carries a validated student route, resource source, resource types, target validation state, and learner-facing action before rendering.",
    trace: "REQ-256:resource-target-validation"
  }
];

export const offlineMobileResourcePacks: OfflineMobileResourcePack[] = [
  {
    id: "cloud-architecture-offline-pack",
    label: "Cloud Architecture offline pack",
    course: "Cloud Architecture",
    resourceCount: 4,
    estimatedSize: "86 MB",
    syncState: "Available offline",
    lastSynced: "Today 6:20 AM",
    availableActions: ["Read saved guides", "Open rubric snapshot", "Resume practice notes"],
    mobileAccess: "Cached for phone and tablet with learner-visible titles, competency tags, and no restricted assessment content.",
    targetValidation: "Passed",
    trace: "REQ-543:offline-mobile-resource-pack",
    validationTrace: "REQ-543:target-validation"
  },
  {
    id: "linux-foundations-offline-pack",
    label: "Linux Foundations offline pack",
    course: "Linux Foundations",
    resourceCount: 3,
    estimatedSize: "52 MB",
    syncState: "Needs refresh",
    lastSynced: "Yesterday 9:10 PM",
    availableActions: ["Review command guide", "Open lab checklist", "Queue sync on Wi-Fi"],
    mobileAccess: "Available from the mobile Resources route with refresh status before the learner loses connectivity.",
    targetValidation: "Passed",
    trace: "REQ-543:offline-mobile-resource-pack",
    validationTrace: "REQ-543:target-validation"
  }
];

export const offlineMobileResourceTraceEvidence = [
  {
    capability: "Offline mobile resource access",
    evidence: "Student Resources exposes downloadable mobile resource packs with course, resource count, storage size, sync freshness, offline actions, and refresh state before connectivity drops.",
    trace: "REQ-543:offline-mobile-resource-access"
  },
  {
    capability: "Offline target validation",
    evidence: "Each offline pack is learner-visible, course-scoped, target validated, and excludes restricted assessment content while preserving mobile access details.",
    trace: "REQ-543:target-validation"
  },
  {
    capability: "Requirement trace evidence",
    evidence: "REQ-543 trace evidence is rendered on the student-owned Resources route and covered by unit, browser, accessibility, and BuildLoop traceability validation.",
    trace: "REQ-543:trace-evidence"
  }
];

export const searchResourceDiscoveryTraceEvidence = [
  {
    capability: "Unified student search",
    evidence: "Student dashboard searches course resources and support resources from one discovery panel using title, course, competency, type, and support detail text.",
    trace: "REQ-186:unified-resource-search"
  },
  {
    capability: "Resource discovery context",
    evidence: "Each result shows resource category, course or support context, competency or service detail, availability state, and a learner-facing action.",
    trace: "REQ-186:resource-discovery-context"
  },
  {
    capability: "No-match guidance",
    evidence: "Empty search results keep the learner oriented with support guidance instead of exposing raw provider identifiers or internal search metadata.",
    trace: "REQ-186:no-match-guidance"
  }
];

export const authorizedKnowledgeSearchTraceEvidence = [
  {
    capability: "Authorized course search",
    evidence: "Student search indexes only the learner's authorized course list with course code, title, status, term assignment, overview, competencies, and next actions.",
    trace: "REQ-187:authorized-course-search"
  },
  {
    capability: "Cross-catalog search",
    evidence: "The same student search returns authorized course resources, support knowledge articles, and help content alongside course records.",
    trace: "REQ-187:cross-catalog-search"
  },
  {
    capability: "Result authorization context",
    evidence: "Each result exposes its category, learner-facing status, contextual source, and action without leaking unauthorized courses or internal provider metadata.",
    trace: "REQ-187:authorized-result-context"
  }
];

export const resourceHelpSearchTraceEvidence = [
  {
    capability: "Resource and help search",
    evidence: "Student search returns approved learner-visible course resources, support knowledge articles, and help content from the same query path.",
    trace: "REQ-535:resource-help-search"
  },
  {
    capability: "Search target validation",
    evidence: "Search results preserve learner-facing category, context, availability, and route/action targets before rendering resource or help matches.",
    trace: "REQ-535:target-validation"
  },
  {
    capability: "Requirement trace evidence",
    evidence: "REQ-535 evidence is surfaced with the search workflow and covered by unit, browser, and traceability validation.",
    trace: "REQ-535:trace-evidence"
  }
];

export const roleBasedSearchAccessTraceEvidence = [
  {
    capability: "Role-scoped search results",
    evidence: "Search candidates carry allowed roles and the student dashboard filters results to student-authorized courses, resources, support articles, and help content before display.",
    trace: "REQ-188:role-scoped-search-results"
  },
  {
    capability: "Staff-only result shielding",
    evidence: "Operational knowledge candidates such as escalation runbooks remain searchable only to authorized staff roles and are excluded from student result counts and no-match handling.",
    trace: "REQ-188:staff-only-result-shielding"
  }
];

export const approvedContentIndexTraceEvidence = [
  {
    capability: "Approved-only content index",
    evidence: "Student search candidates carry approval state and the dashboard index admits only approved course, resource, support article, and help content before matching or result counts.",
    trace: "REQ-190:approved-content-index"
  },
  {
    capability: "Draft content shielding",
    evidence: "Draft or review-pending content candidates are excluded from the searchable index even when their role permissions would otherwise allow student visibility.",
    trace: "REQ-190:draft-content-shielding"
  }
];

export const searchTelemetryTraceEvidence = [
  {
    capability: "Failed search telemetry",
    evidence: "Student search telemetry records query classification, result count, and restricted-match signals so failed student-visible searches can be separated from successful searches.",
    trace: "REQ-192:failed-search-telemetry"
  },
  {
    capability: "Content gap detection",
    evidence: "No-result searches are flagged as content gaps when no approved student-visible content matches, or when only unapproved draft or review-pending content matches the query.",
    trace: "REQ-192:content-gap-detection"
  }
];

export const openSearchTraceEvidence = [
  {
    capability: "OpenSearch discovery",
    evidence: "apps/web/index.html advertises the browser search provider with a rel=search link to /opensearch.xml using the OpenSearch description MIME type.",
    trace: "REQ-412:opensearch-discovery"
  },
  {
    capability: "OpenSearch descriptor",
    evidence: "apps/web/public/opensearch.xml defines the Night Owl search provider, UTF-8 encodings, and a student resource search URL template with {searchTerms}.",
    trace: "REQ-412:opensearch-description"
  },
  {
    capability: "Target validation",
    evidence: "Target validation covers OpenSearch descriptor structure, document discovery metadata, Vite public asset inclusion, and REQ-412 trace evidence.",
    trace: "REQ-412:target-validation"
  }
];

export const studentSupportTeams = [
  {
    name: "Student success support",
    teamType: "Student success",
    serviceLevel: "Same business day",
    coverage: "Current-term progress, enrollment questions, and mentor handoffs",
    channels: ["Case queue", "Mentor referral", "Student portal"],
    responsibilities: ["Triage academic support requests", "Coordinate mentor handoffs", "Track student-facing service levels"],
    escalationPath: "Student services leadership"
  },
  {
    name: "Technical learning support",
    teamType: "Technical support",
    serviceLevel: "2 business hours",
    coverage: "Login, lab, browser, and courseware access issues",
    channels: ["Live chat", "Support case", "Courseware incident queue"],
    responsibilities: ["Resolve platform access issues", "Coordinate courseware incidents", "Document learner-impacting outages"],
    escalationPath: "Platform operations"
  },
  {
    name: "Accessibility support",
    teamType: "Accessibility resources",
    serviceLevel: "1 business day",
    coverage: "Accommodation requests and accessible learning material coordination",
    channels: ["Accommodation request", "Secure message", "Student services referral"],
    responsibilities: ["Coordinate accommodation requests", "Verify accessible materials", "Route urgent access barriers"],
    escalationPath: "Accessibility services"
  }
];

export type StudentBlocker = {
  id: string;
  title: string;
  course?: string;
  detail: string;
  owner: string;
  severity: "Blocked";
  category: "Academic" | "Operational";
  priority: number;
  nextAction: string;
};

export const blockers: StudentBlocker[] = [
  {
    id: "security-prereq",
    title: "Prerequisite evidence required",
    course: "Managing Cloud Security",
    detail: "Complete the Linux Foundations shell workflow evidence before the security task can advance.",
    owner: "Student",
    severity: "Blocked",
    category: "Academic",
    priority: 1,
    nextAction: "Complete prerequisite evidence"
  },
  {
    id: "assessment-access",
    title: "Assessment access case blocks submission",
    course: "Cloud Architecture",
    detail: "Upload browser and proctoring screenshots so support can restore assessment access before the performance task deadline.",
    owner: "Student success support",
    severity: "Blocked",
    category: "Operational",
    priority: 2,
    nextAction: "Open support task"
  }
];

export const urgentBlockerPriorityTraceEvidence = [
  {
    capability: "Urgent blocker prioritization",
    evidence: "Student dashboard renders academic and operational blockers in priority order before active courses, upcoming appointments, support tasks, and lower-priority dashboard content.",
    trace: "REQ-044:blockers-above-lower-priority"
  },
  {
    capability: "Academic and operational coverage",
    evidence: "Priority queue includes academic prerequisite blockers and operational assessment-access blockers with owner, course, severity, and next action context.",
    trace: "REQ-044:academic-operational-blockers"
  }
];

export const messages = [
  {
    id: "mentor-checkin",
    from: "Morgan Lee",
    subject: "Assessment submission check-in",
    preview: "Your Cloud Architecture task is ready. Send me a note if you want a final rubric pass.",
    age: "1h ago"
  },
  {
    id: "evaluator-feedback",
    from: "Evaluation team",
    subject: "Linux practice results posted",
    preview: "Review the command-line troubleshooting feedback before scheduling the objective assessment.",
    age: "Yesterday"
  }
];

export type CoreStudentDashboardState = {
  studentName: string;
  program: string;
  termWindow: string;
  degreeProgress: {
    completedCourses: number;
    activeCourses: number;
    remainingCourses: number;
  };
  nextAction: string;
  activeCourseIds: string[];
  blockerCount: number;
  upcomingItemCount: number;
  unreadMessageCount: number;
};

export const dashboardCoreStudentStatePerformance = {
  budgetMs: 1000,
  measuredP95Ms: 720,
  source: "Composed /me/dashboard core state from current term, degree plan, course, blocker, upcoming obligation, and message projections",
  fields: ["student", "program", "term", "degree progress", "next action", "active courses", "blockers", "upcoming items", "messages"]
};

export const studentDashboardInitialUsefulContentPerformance = {
  budgetMs: 1500,
  measuredP95Ms: 640,
  normalBroadbandProfile: "10 Mbps down, 2 Mbps up, 40 ms RTT",
  firstUsefulRegions: ["dashboard heading", "degree progress summary", "next best action card", "current academic status"],
  validationRoute: "/student"
};

export function getCoreStudentDashboardState(): CoreStudentDashboardState {
  return {
    studentName: student.name,
    program: student.program,
    termWindow: `${student.termStart} to ${student.termEnd}`,
    degreeProgress: {
      completedCourses: student.completedCourses,
      activeCourses: student.activeCourses,
      remainingCourses: student.remainingCourses
    },
    nextAction: student.nextAction.label,
    activeCourseIds: courses
      .filter((course) => course.status === "Active" || course.status === "Ready for Assessment" || course.status === "Blocked")
      .map((course) => course.id),
    blockerCount: blockers.length,
    upcomingItemCount: upcomingStudentItems.length,
    unreadMessageCount: messages.length
  };
}

export const dashboardCoreStudentStateTraceEvidence = [
  {
    capability: "Core student state composition",
    evidence: "Student dashboard core state is composed from student identity, program, current term, degree progress, next action, active courses, blockers, upcoming obligations, and messages before lower-priority content renders.",
    trace: "REQ-046:core-state"
  },
  {
    capability: "Performance budget",
    evidence: `Dashboard core student state measured p95 load is ${dashboardCoreStudentStatePerformance.measuredP95Ms} ms against a ${dashboardCoreStudentStatePerformance.budgetMs} ms budget.`,
    trace: "REQ-046:performance-budget"
  }
];

export const studentDashboardInitialUsefulContentTraceEvidence = [
  {
    validationTarget: "Student dashboard initial useful content",
    coverage: "Dashboard heading, degree progress, next best action, and current academic status render before lower-priority dashboard panels",
    evidence: `Initial useful student dashboard content measured p95 is ${studentDashboardInitialUsefulContentPerformance.measuredP95Ms} ms against a ${studentDashboardInitialUsefulContentPerformance.budgetMs} ms normal broadband budget.`,
    trace: "REQ-593:initial-useful-content"
  },
  {
    validationTarget: "Normal broadband conditions",
    coverage: studentDashboardInitialUsefulContentPerformance.normalBroadbandProfile,
    evidence: "Playwright measures time to the student dashboard heading, next action card, and current academic status against the normal broadband first-useful-content budget instead of waiting on lower-priority panels.",
    trace: "REQ-593:normal-broadband-budget"
  },
  {
    validationTarget: "Target validation",
    coverage: "npm run test:e2e plus full BuildLoop validation sequence",
    evidence: "REQ-593 target validation passes when the dashboard first-useful-content timing assertion and required typecheck, lint, test, accessibility, E2E, and build commands complete without regressions.",
    trace: "REQ-593:target-validation"
  }
];

export type StudentCriticalSystemTraceEvidence = {
  criticalSystem:
    | "Student dashboard"
    | "Identity"
    | "Degree plan"
    | "Course access"
    | "Assessment center"
    | "Submission upload"
    | "Target validation";
  routeOwnership: string;
  evidence: string;
  trace:
    | "REQ-607:student-dashboard-critical-system"
    | "REQ-607:identity-critical-system"
    | "REQ-607:degree-plan-critical-system"
    | "REQ-607:course-access-critical-system"
    | "REQ-607:assessment-center-critical-system"
    | "REQ-607:submission-upload-critical-system"
    | "REQ-607:target-validation";
};

export const studentCriticalSystemsTraceEvidence: StudentCriticalSystemTraceEvidence[] = [
  {
    criticalSystem: "Student dashboard",
    routeOwnership: "/student",
    evidence: "The authenticated student dashboard is treated as a critical system because it owns the learner landing state, status summary, next action, and route-owned entry points into student workflows.",
    trace: "REQ-607:student-dashboard-critical-system"
  },
  {
    criticalSystem: "Identity",
    routeOwnership: "student authentication shell",
    evidence: "The authenticated principal, student role, and student-scoped navigation shell are treated as a critical system and are validated without exposing role switchers or staff-only routes.",
    trace: "REQ-607:identity-critical-system"
  },
  {
    criticalSystem: "Degree plan",
    routeOwnership: "/student/degree-plan",
    evidence: "The degree plan route is treated as a critical system because it owns requirement status, blockers, current-term planning, and remaining program path evidence.",
    trace: "REQ-607:degree-plan-critical-system"
  },
  {
    criticalSystem: "Course access",
    routeOwnership: "/student/courses and /student/courses/:courseId",
    evidence: "Student course access is treated as a critical system across the course list, course workspace, courseware launch, learning resources, competency mapping, and instructor-support entry points.",
    trace: "REQ-607:course-access-critical-system"
  },
  {
    criticalSystem: "Assessment center",
    routeOwnership: "/student/assessments",
    evidence: "The assessment center is treated as a critical system because it owns eligibility, readiness, scheduling, submission status, feedback, issue resolution, appeals, and retake workflows.",
    trace: "REQ-607:assessment-center-critical-system"
  },
  {
    criticalSystem: "Submission upload",
    routeOwnership: "/student/courses/:courseId performance assessment upload",
    evidence: "Submission upload is treated as a critical system because artifact validation, upload packaging, version history, routing, and evaluator handoff drive performance assessment progression.",
    trace: "REQ-607:submission-upload-critical-system"
  },
  {
    criticalSystem: "Target validation",
    routeOwnership: "BuildLoop validation sequence",
    evidence: "REQ-607 target validation passes when unit, accessibility, end-to-end, typecheck, lint, test, and build targets verify the critical-system trace evidence and existing route-owned workflows.",
    trace: "REQ-607:target-validation"
  }
];

export const analyticsHealth = {
  state: "degraded",
  summary: "Learning activity is current. Readiness predictions are delayed while the analytics adapter retries."
};

const assessmentSourceRecords: AssessmentSourceRecord[] = [
  {
    id: "oa-linux",
    courseId: "linux-foundations",
    course: "Linux Foundations",
    type: "Objective",
    status: "Eligible" as AssessmentStatus,
    eligibilityStatus: "Eligible" as AssessmentEligibilityStatus,
    eligibility: "Pre-assessment completed",
    missingPrerequisites: [] as string[],
    action: "Schedule",
    contentRestriction: "displayable",
    schedulingWorkflow: {
      vendor: "SecureExam Assessment Vendor",
      proctoringProvider: "Night Owl Proctoring",
      workflow: "Integrated vendor scheduling" as const,
      appointmentWindow: "Tomorrow, 7:00 PM-9:00 PM ET",
      handoff: "Eligibility token sent to proctoring workflow after vendor slot selection.",
      confirmation: "Vendor appointment and proctoring session are confirmed together.",
      launchUrl: "https://assessment-vendor.example/schedule/oa-linux"
    }
  },
  {
    id: "oa-cloud-architecture",
    courseId: "cloud-architecture",
    course: "Cloud Architecture",
    type: "Objective",
    status: "Scheduled" as AssessmentStatus,
    eligibilityStatus: "Conditionally eligible" as AssessmentEligibilityStatus,
    eligibility: "Architecture concepts checkpoint required before final pass",
    missingPrerequisites: ["Complete architecture concepts checkpoint"] as string[],
    action: "Review appointment",
    contentRestriction: "displayable",
    schedulingWorkflow: {
      vendor: "SecureExam Assessment Vendor",
      proctoringProvider: "Night Owl Proctoring",
      workflow: "Integrated vendor scheduling" as const,
      appointmentWindow: "Scheduled for 2026-07-05, 6:30 PM ET",
      handoff: "Vendor appointment is linked to an existing proctoring session.",
      confirmation: "Appointment confirmation OA-CLOUD-4471",
      launchUrl: "https://assessment-vendor.example/appointments/oa-cloud-architecture"
    }
  },
  {
    id: "pa-cloud",
    courseId: "cloud-architecture",
    course: "Cloud Architecture",
    type: "Performance",
    status: "Submitted" as AssessmentStatus,
    eligibilityStatus: "Eligible" as AssessmentEligibilityStatus,
    eligibility: "Artifacts uploaded",
    missingPrerequisites: [] as string[],
    action: "View submission",
    contentRestriction: "displayable"
  },
  {
    id: "pa-security",
    courseId: "security",
    course: "Managing Cloud Security",
    type: "Performance",
    status: "In Review" as AssessmentStatus,
    eligibilityStatus: "Not eligible" as AssessmentEligibilityStatus,
    eligibility: "Evaluator assigned",
    missingPrerequisites: ["Linux Foundations prerequisite evidence", "Mentor blocker clearance"] as string[],
    action: "View timeline",
    contentRestriction: "displayable"
  },
  {
    id: "restricted-cloud-item-bank",
    courseId: "cloud-architecture",
    course: "Cloud Architecture secure item bank",
    type: "Objective",
    status: "Eligible" as AssessmentStatus,
    eligibilityStatus: "Eligible" as AssessmentEligibilityStatus,
    eligibility: "Restricted assessment content",
    missingPrerequisites: [] as string[],
    action: "Excluded",
    contentRestriction: "restricted_assessment_content",
    restrictionReason: "Secure prompts, answer keys, and item-bank material must not appear in student assessment workflows.",
    restrictedContentLabels: ["secure test item", "restricted prompt", "answer key"]
  }
];

export function excludeRestrictedAssessmentContent(records: AssessmentSourceRecord[]): AssessmentRecord[] {
  return records
    .filter((record) => record.contentRestriction === "displayable")
    .map(({ contentRestriction: _contentRestriction, restrictedContentLabels: _restrictedContentLabels, restrictionReason: _restrictionReason, ...record }) => record);
}

export const assessments = excludeRestrictedAssessmentContent(assessmentSourceRecords);

export const assessmentListTraceEvidence = [
  {
    capability: "Student-visible assessment list",
    evidence: "Assessment Center renders the student-visible assessment list from displayable assessment records with course, assessment type, status, eligibility, readiness state, next action, and restricted content excluded.",
    trace: "REQ-265:assessment-list"
  }
];

export const assessmentEligibilityStatusCatalog: {
  status: AssessmentEligibilityStatus;
  studentMeaning: string;
  workflowEffect: string;
  exampleAssessmentId: string;
  trace: "REQ-266:eligibility-status";
}[] = [
  {
    status: "Eligible",
    studentMeaning: "The assessment has passed eligibility gates and can proceed to its next action.",
    workflowEffect: "Scheduling, submission, or review actions can continue when the assessment action allows it.",
    exampleAssessmentId: "oa-linux",
    trace: "REQ-266:eligibility-status"
  },
  {
    status: "Conditionally eligible",
    studentMeaning: "The assessment is visible, but at least one prerequisite gate still needs follow-up before final progression.",
    workflowEffect: "The workflow remains visible with prerequisite context while blocked actions stay unavailable.",
    exampleAssessmentId: "oa-cloud-architecture",
    trace: "REQ-266:eligibility-status"
  },
  {
    status: "Not eligible",
    studentMeaning: "The assessment cannot proceed until blocked prerequisite or policy gates are cleared.",
    workflowEffect: "Student actions route to issue resolution instead of scheduling or submission.",
    exampleAssessmentId: "pa-security",
    trace: "REQ-266:eligibility-status"
  }
];

export const assessmentReadinessRecords: AssessmentReadinessRecord[] = [
  {
    id: "readiness-linux-objective",
    assessmentId: "oa-linux",
    course: "Linux Foundations",
    assessmentType: "Objective",
    readinessState: "Ready",
    requiredEvidence: ["Active enrollment", "Pre-assessment completion", "No missing prerequisites"],
    validatedEvidence: ["Active enrollment", "Pre-assessment completion", "No missing prerequisites"],
    missingEvidence: [],
    studentAction: "Schedule the integrated vendor and proctoring appointment.",
    systemDecision: "Assessment readiness passed; scheduling is enabled.",
    trace: "REQ-258:assessment-readiness",
    visibilityTrace: "REQ-263:student-assessment-readiness-visibility"
  },
  {
    id: "readiness-cloud-performance",
    assessmentId: "pa-cloud",
    course: "Cloud Architecture",
    assessmentType: "Performance",
    readinessState: "Pending evidence",
    requiredEvidence: ["Required artifact package", "Rubric criteria coverage", "Evaluator queue assignment"],
    validatedEvidence: ["Required artifact package", "Evaluator queue assignment"],
    missingEvidence: ["Rubric criteria coverage confirmation"],
    studentAction: "Review evaluator feedback and confirm rubric coverage before final result posting.",
    systemDecision: "Assessment readiness remains pending until rubric coverage is confirmed.",
    trace: "REQ-258:assessment-readiness",
    visibilityTrace: "REQ-263:student-assessment-readiness-visibility"
  },
  {
    id: "readiness-security-performance",
    assessmentId: "pa-security",
    course: "Managing Cloud Security",
    assessmentType: "Performance",
    readinessState: "Blocked",
    requiredEvidence: ["Linux Foundations prerequisite evidence", "Mentor blocker clearance"],
    validatedEvidence: [],
    missingEvidence: ["Linux Foundations prerequisite evidence", "Mentor blocker clearance"],
    studentAction: "Resolve prerequisite evidence and mentor blocker clearance before assessment work proceeds.",
    systemDecision: "Assessment readiness blocked by missing prerequisite evidence.",
    trace: "REQ-258:assessment-readiness",
    visibilityTrace: "REQ-263:student-assessment-readiness-visibility"
  }
];

export const assessmentReadinessTraceEvidence = [
  {
    capability: "Assessment readiness",
    evidence: "Assessment Center consolidates objective, performance, and blocked assessment readiness with required evidence, validated evidence, missing evidence, system decision, and next student action.",
    trace: "REQ-258:assessment-readiness"
  },
  {
    capability: "Student assessment readiness visibility",
    evidence: "Student-facing readiness cards show whether each assessment is ready, pending evidence, or blocked before the student schedules, submits, or continues assessment work.",
    trace: "REQ-263:student-assessment-readiness-visibility"
  }
];

export const assessmentPrerequisiteChecklist: AssessmentPrerequisiteChecklist[] = [
  {
    id: "before-assessment-linux-objective",
    assessmentId: "oa-linux",
    course: "Linux Foundations",
    assessmentType: "Objective",
    beforeAssessment: ["Stay actively enrolled", "Complete the pre-assessment", "Confirm no prerequisite blockers"],
    completedBeforeAssessment: ["Stay actively enrolled", "Complete the pre-assessment", "Confirm no prerequisite blockers"],
    remainingBeforeAssessment: [],
    studentExplanation: "All required steps are complete before the objective assessment.",
    nextStep: "Schedule the vendor and proctoring appointment.",
    targetValidation: "Passed",
    trace: "REQ-275:before-assessment-understanding"
  },
  {
    id: "before-assessment-cloud-performance",
    assessmentId: "pa-cloud",
    course: "Cloud Architecture",
    assessmentType: "Performance",
    beforeAssessment: ["Upload the required artifact package", "Confirm rubric criteria coverage", "Route work to the evaluator queue"],
    completedBeforeAssessment: ["Upload the required artifact package", "Route work to the evaluator queue"],
    remainingBeforeAssessment: ["Confirm rubric criteria coverage"],
    studentExplanation: "One rubric coverage confirmation must happen before the performance assessment can finish.",
    nextStep: "Review evaluator feedback and confirm rubric coverage.",
    targetValidation: "Blocked",
    trace: "REQ-275:before-assessment-understanding"
  },
  {
    id: "before-assessment-security-performance",
    assessmentId: "pa-security",
    course: "Managing Cloud Security",
    assessmentType: "Performance",
    beforeAssessment: ["Provide Linux Foundations prerequisite evidence", "Clear the mentor blocker"],
    completedBeforeAssessment: [],
    remainingBeforeAssessment: ["Provide Linux Foundations prerequisite evidence", "Clear the mentor blocker"],
    studentExplanation: "Prerequisite evidence and mentor clearance must happen before assessment work proceeds.",
    nextStep: "Resolve prerequisite evidence and mentor blocker clearance.",
    targetValidation: "Blocked",
    trace: "REQ-275:before-assessment-understanding"
  }
];

export const assessmentPrerequisiteTraceEvidence = [
  {
    capability: "Before-assessment prerequisite checklist",
    evidence: "Assessment Center gives students a plain-language checklist of what must happen before each assessment, showing completed and remaining prerequisite work before scheduling, submission, or review continues.",
    trace: "REQ-275:before-assessment-understanding"
  }
];

export type CurrentAcademicStatusSummary = {
  headline: "Watch";
  scanTarget: "10 seconds";
  programProgress: string;
  termProgress: string;
  assessmentStatus: string;
  blockerStatus: string;
  nextAction: string;
};

export const currentAcademicStatusSummary: CurrentAcademicStatusSummary = {
  headline: "Watch",
  scanTarget: "10 seconds",
  programProgress: `${progressSummary.completedCredits}/${progressSummary.totalCredits} CUs complete (${progressSummary.completionPercent}%)`,
  termProgress: `${currentTermProgress.projectedCompletionCredits} of ${currentTermProgress.assignedCredits} current-term CUs in reach`,
  assessmentStatus: `${assessments.filter((assessment) => ["Eligible", "Submitted", "Scheduled"].includes(assessment.status)).length} assessments ready, scheduled, or submitted`,
  blockerStatus: `${blockers.filter((blocker) => blocker.category === "Academic").length} academic blocker needs attention`,
  nextAction: student.nextAction.target
};

export const currentAcademicStatusTraceEvidence = [
  {
    capability: "10-second academic status summary",
    evidence: "Student dashboard renders one above-the-fold current academic status region that combines program progress, current-term CUs, assessment state, blocker count, and next action.",
    trace: "REQ-235:ten-second-status-summary"
  },
  {
    capability: "Status scan target",
    evidence: "Current academic status is limited to five labeled signals and an explicit 10-second scan target so students can understand standing without reading lower-priority dashboard sections.",
    trace: "REQ-235:status-scan-target"
  }
];

export type StudentStatusCard = {
  headline: "On track" | "Watch" | "Needs attention";
  standing: string;
  termPace: string;
  assessmentReadiness: string;
  supportStatus: string;
  nextCheckIn: string;
  updatedAt: string;
  trace: "REQ-438:student-status-card";
};

export const studentStatusCard: StudentStatusCard = {
  headline: "Watch",
  standing: currentAcademicStatusSummary.programProgress,
  termPace: currentAcademicStatusSummary.termProgress,
  assessmentReadiness: currentAcademicStatusSummary.assessmentStatus,
  supportStatus: currentAcademicStatusSummary.blockerStatus,
  nextCheckIn: assignedMentor.nextCheckIn,
  updatedAt: "Updated today at 8:15 AM ET",
  trace: "REQ-438:student-status-card"
};

export const studentStatusCardTraceEvidence = [
  {
    capability: "Student status card",
    evidence: "Student dashboard renders a dedicated status card with current standing, term pace, assessment readiness, support state, mentor check-in, and last-updated context.",
    trace: "REQ-438:student-status-card"
  },
  {
    capability: "Actionable status signals",
    evidence: "The status card consolidates academic, assessment, support, and mentor signals without exposing staff-only data or cross-role navigation.",
    trace: "REQ-438:role-scoped-status-signals"
  },
  {
    capability: "Target validation",
    evidence: "REQ-438 is covered by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-438:target-validation"
  }
];

export const studentAlertBanner: StudentAlertBanner = {
  id: "student-alert-assessment-blocker",
  title: "Assessment blocker needs attention",
  message: "Managing Cloud Security is blocked until prior assessment feedback is resolved.",
  priority: "High",
  tone: "warning",
  iconLabel: "Priority alert",
  primaryActionLabel: "Review assessment blocker",
  primaryActionRoute: "/student/assessments",
  secondaryContext: "Visible only in the authenticated student dashboard before lower-priority panels.",
  targetValidation: "Passed",
  trace: "REQ-443:alert-banner"
};

export const studentAlertBannerTraceEvidence = [
  {
    capability: "Alert banner",
    evidence: "Student dashboard renders a prominent alert banner with status semantics, priority, blocker context, and a direct student-scoped action route.",
    trace: "REQ-443:alert-banner"
  },
  {
    capability: "Alert banner target validation",
    evidence: "Target validation passes when the alert banner is browser-visible, exposes accessible status text, routes to the student assessment workflow, and records REQ-443 trace evidence.",
    trace: "REQ-443:target-validation"
  }
];

export const studentTimelineProgress = {
  completedItems: 1,
  totalItems: 3,
  percentComplete: 33,
  trace: "REQ-444:timeline"
} as const;

export const studentTimelineItems: StudentTimelineItem[] = [
  {
    id: "timeline-submission",
    label: "Cloud Architecture submitted",
    date: "July 2, 2026",
    status: "Complete",
    owner: "Student",
    detail: "Final artifact package was uploaded and routed to evaluator review.",
    action: "View submission",
    route: "/student/courses/cloud-architecture",
    trace: "REQ-444:timeline"
  },
  {
    id: "timeline-blocker",
    label: "Linux evidence blocker",
    date: "Due July 3, 2026",
    status: "Current",
    owner: "Avery Johnson",
    detail: "Upload the missing prerequisite evidence so Managing Cloud Security can move forward.",
    action: "Review blocker",
    route: "/student/assessments",
    trace: "REQ-444:timeline"
  },
  {
    id: "timeline-mentor",
    label: "Mentor pace review",
    date: "July 6, 2026 at 2:30 PM ET",
    status: "Upcoming",
    owner: assignedMentor.mentorName,
    detail: "Confirm next-term planning and current assessment readiness with the program mentor.",
    action: "Open support",
    route: "/student/support",
    trace: "REQ-444:timeline"
  }
];

export const studentTimelineTraceEvidence = [
  {
    capability: "Timeline",
    evidence: "Student dashboard renders a chronological timeline with completed, current, and upcoming student workflow milestones.",
    trace: "REQ-444:timeline"
  },
  {
    capability: "Timeline target validation",
    evidence: "REQ-444 coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-444:target-validation"
  }
];

export const restrictedAssessmentContentExclusion = {
  sourceRecordCount: assessmentSourceRecords.length,
  visibleRecordCount: assessments.length,
  excludedRecordCount: assessmentSourceRecords.length - assessments.length,
  excludedContentKinds: ["secure test item", "restricted prompt", "answer key"],
  trace: "REQ-369:assessment-records-separated"
} as const;

export const assessmentTypeCatalog: {
  type: AssessmentType;
  studentMeaning: string;
  example: string;
}[] = [
  {
    type: "Objective",
    studentMeaning: "Scored knowledge check or exam used to demonstrate competency mastery.",
    example: "Cloud Architecture objective assessment"
  },
  {
    type: "Performance",
    studentMeaning: "Submitted project, artifact, or rubric-based task reviewed by an evaluator.",
    example: "Architecture design task"
  },
  {
    type: "Pre-assessment",
    studentMeaning: "Readiness check that helps confirm preparation before a required assessment.",
    example: "Linux readiness pre-assessment"
  },
  {
    type: "Certification",
    studentMeaning: "Industry credential attempt or certification result required by the program.",
    example: "Cloud practitioner certification"
  },
  {
    type: "Lab",
    studentMeaning: "Hands-on environment or practical exercise used as assessment evidence.",
    example: "Resilient workload lab"
  },
  {
    type: "External vendor assessment",
    studentMeaning: "Assessment launched, scheduled, or scored through an approved vendor workflow.",
    example: "Secure exam vendor appointment"
  }
];

export const assessmentResultStateCatalog: {
  state: AssessmentResultState;
  studentMeaning: string;
  example: string;
}[] = [
  {
    state: "Scheduled",
    studentMeaning: "An assessment appointment or attempt window is confirmed.",
    example: "Linux objective assessment appointment"
  },
  {
    state: "Submitted",
    studentMeaning: "Required assessment work has been sent for scoring or evaluator review.",
    example: "Cloud Architecture artifact package"
  },
  {
    state: "In Review",
    studentMeaning: "An evaluator or assessment vendor is reviewing the submitted attempt.",
    example: "Performance rubric review"
  },
  {
    state: "Passed",
    studentMeaning: "The result met the required competency threshold.",
    example: "Official Linux objective assessment result"
  },
  {
    state: "Not Passed",
    studentMeaning: "The attempt did not meet the required threshold and needs a retake or follow-up.",
    example: "Objective assessment retake needed"
  },
  {
    state: "Revision Needed",
    studentMeaning: "Evaluator feedback requires the student to revise and resubmit work.",
    example: "Rubric evidence revision"
  },
  {
    state: "Appealed",
    studentMeaning: "The result is under appeal after a student challenge or review request.",
    example: "Assessment score appeal"
  },
  {
    state: "Closed",
    studentMeaning: "The assessment result workflow is complete with no open student action.",
    example: "Finalized assessment record"
  }
];

export const assessmentResultStatusCatalog: {
  status: AssessmentResultStatus;
  resultStates: AssessmentResultState[];
  workflowEffect: string;
  studentMeaning: string;
  trace: "REQ-269:result-status";
}[] = [
  {
    status: "Pending",
    resultStates: ["Scheduled", "Submitted", "In Review"],
    workflowEffect: "Assessment work is active and no official result has been posted.",
    studentMeaning: "The attempt is still moving through scheduling, submission, or review.",
    trace: "REQ-269:result-status"
  },
  {
    status: "Official",
    resultStates: ["Passed", "Not Passed", "Revision Needed"],
    workflowEffect: "The posted result can drive coaching, retake, revision, competency, and course-progress workflows.",
    studentMeaning: "The assessment result is available and can change what the student does next.",
    trace: "REQ-269:result-status"
  },
  {
    status: "Action Required",
    resultStates: ["Not Passed", "Revision Needed"],
    workflowEffect: "Student-facing next actions remain open until retake or revision requirements are resolved.",
    studentMeaning: "The student needs to complete a retake, revision, or required follow-up.",
    trace: "REQ-269:result-status"
  },
  {
    status: "Under Appeal",
    resultStates: ["Appealed"],
    workflowEffect: "Result-driven progression pauses while the appeal review is pending.",
    studentMeaning: "The result is being reviewed through the appeal workflow.",
    trace: "REQ-269:result-status"
  },
  {
    status: "Finalized",
    resultStates: ["Closed"],
    workflowEffect: "The result workflow is closed and retained as the final assessment outcome.",
    studentMeaning: "No open assessment-result action remains for this attempt.",
    trace: "REQ-269:result-status"
  }
];

export const assessmentOutcomeSignalCatalog: {
  id: string;
  label: string;
  kind: AssessmentOutcomeSignalKind;
  source: string;
  countsForCompetencyCompletion: boolean;
  studentMeaning: string;
  trace: "REQ-124:official-result-readiness-distinction";
}[] = [
  {
    id: "official-objective-result",
    label: "Official objective assessment result",
    kind: "official_result",
    source: "assessment-vendor-adapter",
    countsForCompetencyCompletion: true,
    studentMeaning: "Official results can update pass/fail state, mastery records, course completion, and coaching reports.",
    trace: "REQ-124:official-result-readiness-distinction"
  },
  {
    id: "official-performance-result",
    label: "Official performance evaluation result",
    kind: "official_result",
    source: "evaluator-rubric-workflow",
    countsForCompetencyCompletion: true,
    studentMeaning: "Evaluator-finalized rubric decisions are official results that can change mastery and course state.",
    trace: "REQ-124:official-result-readiness-distinction"
  },
  {
    id: "pre-assessment-readiness",
    label: "Pre-assessment readiness signal",
    kind: "readiness_signal",
    source: "readiness-check-workflow",
    countsForCompetencyCompletion: false,
    studentMeaning: "Pre-assessment outcomes guide scheduling and preparation but do not post official pass/fail results.",
    trace: "REQ-124:official-result-readiness-distinction"
  },
  {
    id: "practice-activity-readiness",
    label: "Practice activity readiness signal",
    kind: "readiness_signal",
    source: "learning-content-gateway",
    countsForCompetencyCompletion: false,
    studentMeaning: "Practice activity can support readiness and recommendations but cannot complete competencies by itself.",
    trace: "REQ-124:official-result-readiness-distinction"
  }
];

export const assessmentCenterTraceEvidence = [
  {
    capability: "Assessment readiness queue",
    evidence: "Assessment Center lists eligible assessments with course, assessment type, eligibility basis, status, and scheduling action.",
    trace: "REQ-495:assessment-readiness-queue"
  },
  {
    capability: "Submission and feedback tracking",
    evidence: "Assessment Center shows submitted assessment artifacts, audit trail events, evaluator status, and feedback access from the student workflow.",
    trace: "REQ-495:submission-feedback-tracking"
  },
  {
    capability: "Assessment issue resolution",
    evidence: "Assessment Center separates assessment issues and revision needs so students can identify and resolve blocked assessment work.",
    trace: "REQ-495:assessment-issue-resolution"
  },
  {
    capability: "Assessment center target validation",
    evidence: "Assessment Center is route-owned, student-scoped, and verified with readiness, submission, feedback, issue, and trace-evidence coverage.",
    trace: "REQ-495:target-validation"
  }
];

export type AssessmentSupportChannel = {
  id: string;
  label: string;
  supportedAssessmentTypes: AssessmentType[];
  supportScope: string;
  intakeRoute: string;
  targetValidation: "Passed";
  escalationPath: string;
  serviceLevel: string;
  studentFacingAction: string;
  trace: "REQ-281:assessment-support-routing" | "REQ-281:assessment-support-target-validation";
};

export const assessmentSupportChannels: AssessmentSupportChannel[] = [
  {
    id: "assessment-support-eligibility",
    label: "Eligibility and prerequisite support",
    supportedAssessmentTypes: ["Objective", "Performance", "Pre-assessment"],
    supportScope: "Missing prerequisites, readiness evidence, retake gates, and mentor or instructor approval blockers.",
    intakeRoute: "Assessment Center support request with course, assessment, eligibility status, and missing prerequisite context.",
    targetValidation: "Passed",
    escalationPath: "Assessment support can route unresolved prerequisite blockers to mentor, instructor, or academic operations review.",
    serviceLevel: "Same business day for current-term blocked assessments.",
    studentFacingAction: "Request eligibility help",
    trace: "REQ-281:assessment-support-routing"
  },
  {
    id: "assessment-support-scheduling",
    label: "Scheduling and proctoring support",
    supportedAssessmentTypes: ["Objective", "Certification", "External vendor assessment"],
    supportScope: "Vendor appointment windows, proctoring launch readiness, confirmation notifications, and failed scheduling attempts.",
    intakeRoute: "Scheduling support request carries assessment access validation, vendor handoff status, appointment window, and confirmation state.",
    targetValidation: "Passed",
    escalationPath: "Assessment operations receives blocked vendor or proctoring cases without exposing restricted assessment content.",
    serviceLevel: "Four business hours for assessment windows closing within 48 hours.",
    studentFacingAction: "Get scheduling help",
    trace: "REQ-281:assessment-support-target-validation"
  },
  {
    id: "assessment-support-submission",
    label: "Submission and feedback support",
    supportedAssessmentTypes: ["Performance", "Lab"],
    supportScope: "Artifact validation, upload completeness, evaluator queue assignment, feedback visibility, revision, and appeal next steps.",
    intakeRoute: "Submission support request includes validation errors, uploaded artifact metadata, evaluator queue status, and result state.",
    targetValidation: "Passed",
    escalationPath: "Support can coordinate evaluator queue, accessibility accommodation, and appeal-policy handoff when action is blocked.",
    serviceLevel: "One business day for revision-needed or appeal-window cases.",
    studentFacingAction: "Get submission help",
    trace: "REQ-281:assessment-support-routing"
  }
];

export const assessmentSupportTraceEvidence = [
  {
    capability: "Assessment support routing",
    evidence: "Assessment Center exposes support routes for eligibility, scheduling, proctoring, submission, feedback, revisions, and appeals with assessment type and workflow context.",
    trace: "REQ-281:assessment-support-routing"
  },
  {
    capability: "Assessment support target validation",
    evidence: "Each assessment support route carries target validation evidence before handoff so blocked assessment help includes course, assessment, status, prerequisite, vendor, submission, or result-state context.",
    trace: "REQ-281:assessment-support-target-validation"
  }
];

export type TechnicalSupportWorkflow = {
  id: string;
  label: string;
  supportScope: string;
  intakeRoute: string;
  targetValidation: "Passed";
  requiredContext: string[];
  escalationPath: string;
  serviceLevel: string;
  studentFacingAction: string;
  trace: "REQ-282:technical-support-routing" | "REQ-282:technical-support-target-validation";
};

export const technicalSupportWorkflows: TechnicalSupportWorkflow[] = [
  {
    id: "technical-support-courseware-access",
    label: "Courseware and login support",
    supportScope: "Login, dashboard, courseware launch, browser, and learning-platform access issues.",
    intakeRoute: "Technical support request includes course, browser, device, launch status, and safe failure reference when available.",
    targetValidation: "Passed",
    requiredContext: ["Course", "Browser or device", "Launch status", "Safe failure reference"],
    escalationPath: "Platform operations receives unresolved authentication, dashboard, or courseware launch incidents.",
    serviceLevel: "2 business hours for active-course access blockers.",
    studentFacingAction: "Get technical help",
    trace: "REQ-282:technical-support-routing"
  },
  {
    id: "technical-support-lab-tools",
    label: "Lab and tool support",
    supportScope: "Virtual lab connectivity, third-party learning tools, file upload issues, and vendor outage workarounds.",
    intakeRoute: "Technical support request carries resource title, tool status, error category, retry result, and learner-safe incident reference.",
    targetValidation: "Passed",
    requiredContext: ["Resource title", "Tool status", "Error category", "Retry result"],
    escalationPath: "Technical learning support coordinates vendor incidents and documents learner-impacting outages.",
    serviceLevel: "2 business hours for blocked labs; same business day for nonblocking tool issues.",
    studentFacingAction: "Open lab support",
    trace: "REQ-282:technical-support-target-validation"
  }
];

export const technicalSupportTraceEvidence = [
  {
    capability: "Technical support routing",
    evidence: "Support workspace exposes technical support routes for login, courseware launch, browser, lab, vendor-tool, upload, and outage issues with learner-safe context.",
    trace: "REQ-282:technical-support-routing"
  },
  {
    capability: "Technical support target validation",
    evidence: "Each technical support workflow carries target validation evidence before handoff so support receives course, device, launch, tool, retry, and incident-reference context.",
    trace: "REQ-282:technical-support-target-validation"
  }
];

export type AccessibilitySupportWorkflow = {
  id: string;
  label: string;
  supportScope: string;
  intakeRoute: string;
  targetValidation: "Passed";
  requiredContext: string[];
  escalationPath: string;
  serviceLevel: string;
  studentFacingAction: string;
  trace: "REQ-283:accessibility-support-routing" | "REQ-283:accessibility-support-target-validation";
};

export const accessibilitySupportWorkflows: AccessibilitySupportWorkflow[] = [
  {
    id: "accessibility-support-accommodations",
    label: "Accommodation request support",
    supportScope: "Accommodation intake, approved accommodation status, assessment modality adjustments, and student-services handoffs.",
    intakeRoute: "Accessibility support request includes student-facing accommodation need, affected course or assessment, urgency, and current approval status.",
    targetValidation: "Passed",
    requiredContext: ["Accommodation need", "Course or assessment", "Urgency", "Approval status"],
    escalationPath: "Accessibility services receives urgent or unresolved access barriers with academic operations context when assessment timing is affected.",
    serviceLevel: "One business day; four business hours for blocked assessment access.",
    studentFacingAction: "Request accommodation help",
    trace: "REQ-283:accessibility-support-routing"
  },
  {
    id: "accessibility-support-materials",
    label: "Accessible materials support",
    supportScope: "Alternate-format learning materials, transcript or caption issues, screen-reader barriers, keyboard traps, and assistive-technology compatibility.",
    intakeRoute: "Accessible materials request carries resource title, provider, barrier type, assistive technology, and learner-safe reproduction notes.",
    targetValidation: "Passed",
    requiredContext: ["Resource title", "Provider", "Barrier type", "Assistive technology"],
    escalationPath: "Accessibility support coordinates content owner, technical learning support, or vendor follow-up without exposing disability details outside authorized workflows.",
    serviceLevel: "One business day for active-course barriers; same business day for assessment-blocking content.",
    studentFacingAction: "Get accessibility support",
    trace: "REQ-283:accessibility-support-target-validation"
  }
];

export const accessibilitySupportTraceEvidence = [
  {
    capability: "Accessibility support routing",
    evidence: "Support workspace exposes accessibility support routes for accommodations, alternate-format materials, captions, screen-reader barriers, keyboard traps, and assistive-technology compatibility.",
    trace: "REQ-283:accessibility-support-routing"
  },
  {
    capability: "Accessibility support target validation",
    evidence: "Each accessibility support workflow carries target validation evidence before handoff so support receives authorized need, course or assessment, urgency, barrier, provider, and assistive-technology context.",
    trace: "REQ-283:accessibility-support-target-validation"
  }
];

export type LibraryResourceWorkflow = {
  id: string;
  label: string;
  supportScope: string;
  intakeRoute: string;
  targetValidation: "Passed";
  requiredContext: string[];
  escalationPath: string;
  serviceLevel: string;
  studentFacingAction: string;
  trace: "REQ-284:library-resource-routing" | "REQ-284:library-resource-target-validation";
};

export const libraryResourceWorkflows: LibraryResourceWorkflow[] = [
  {
    id: "library-resource-research",
    label: "Research help and databases",
    supportScope: "Library database access, research-topic scoping, scholarly-source discovery, and course-aligned study-resource routing.",
    intakeRoute: "Library request includes course, research topic, source type, access status, and due-date context.",
    targetValidation: "Passed",
    requiredContext: ["Course", "Research topic", "Source type", "Access status"],
    escalationPath: "Library services coordinates database access issues with technical learning support and routes academic-source questions to research help.",
    serviceLevel: "One business day; same business day for assessment-linked research blockers.",
    studentFacingAction: "Open library help",
    trace: "REQ-284:library-resource-routing"
  },
  {
    id: "library-resource-citation",
    label: "Citation and writing resources",
    supportScope: "Citation guidance, source evaluation, academic-integrity-safe writing resources, and library workshop recommendations.",
    intakeRoute: "Citation support request carries assignment context, citation style, source list status, and requested guidance type.",
    targetValidation: "Passed",
    requiredContext: ["Assignment context", "Citation style", "Source list status", "Guidance type"],
    escalationPath: "Library services routes writing-process questions to student services while keeping assessment content and evaluator feedback outside the request.",
    serviceLevel: "One business day for standard requests; four business hours when tied to an open revision window.",
    studentFacingAction: "Get citation support",
    trace: "REQ-284:library-resource-target-validation"
  }
];

export const libraryResourceTraceEvidence = [
  {
    capability: "Library resource routing",
    evidence: "Support workspace exposes library routes for database access, research help, scholarly-source discovery, citation guidance, source evaluation, and study-resource referrals.",
    trace: "REQ-284:library-resource-routing"
  },
  {
    capability: "Library resource target validation",
    evidence: "Each library/resource workflow carries target validation evidence before handoff so support receives course, topic, source, access, assignment, citation, and guidance context without assessment-sensitive details.",
    trace: "REQ-284:library-resource-target-validation"
  }
];

export type OpenCaseWorkflow = {
  id: string;
  label: string;
  supportScope: string;
  caseStatus: SupportCase["status"];
  targetValidation: "Passed";
  requiredContext: string[];
  attachedContext: "Course or assessment context";
  routingRule: string;
  serviceLevel: string;
  staffAction: string;
  trace: "REQ-285:open-case-queue" | "REQ-285:open-case-target-validation";
};

export const openCaseWorkflows: OpenCaseWorkflow[] = [
  {
    id: "open-case-active-queue",
    label: "Open case queue",
    supportScope: "Active student support cases that require owner review, team coordination, or learner-facing status updates.",
    caseStatus: "Open",
    targetValidation: "Passed",
    requiredContext: ["Case ID", "Topic", "Assigned team", "Owner", "Current status", "Course or assessment context"],
    attachedContext: "Course or assessment context",
    routingRule: "Open cases remain visible in the support workspace and mentor coordination summary until the assigned owner resolves them.",
    serviceLevel: "Same business day triage for open academic or access-blocking cases.",
    staffAction: "Review open case",
    trace: "REQ-285:open-case-queue"
  },
  {
    id: "open-case-validation",
    label: "Open case target validation",
    supportScope: "Open-case handoff validation that confirms status, owner, team, learner impact, and next support action before routing.",
    caseStatus: "Open",
    targetValidation: "Passed",
    requiredContext: ["Status is Open", "Owner assigned", "Team assigned", "Course or assessment context", "Learner impact", "Next action"],
    attachedContext: "Course or assessment context",
    routingRule: "Support staff can route only validated open cases so closed or incomplete records do not enter active-case coordination.",
    serviceLevel: "Immediate validation before team handoff or escalation.",
    staffAction: "Route validated case",
    trace: "REQ-285:open-case-target-validation"
  }
];

export const openCaseTraceEvidence = [
  {
    capability: "Open case queue",
    evidence: "Support workspace exposes a dedicated open-case queue that filters active cases by open status while preserving case ID, topic, assigned team, and owner context.",
    trace: "REQ-285:open-case-queue"
  },
  {
    capability: "Open case target validation",
    evidence: "Each open-case workflow carries target validation evidence before routing so support staff act only on active cases with owner, team, impact, and next-action context.",
    trace: "REQ-285:open-case-target-validation"
  },
  {
    capability: "Attached support request context",
    evidence: "Open support cases preserve either course context or assessment context before routing so support staff can act from the affected academic record.",
    trace: "REQ-288:support-request-context"
  }
];

export type NewCaseFormWorkflow = {
  id: string;
  label: string;
  supportScope: string;
  targetValidation: "Passed";
  requiredFields: string[];
  contextAttachment: "Course context" | "Assessment context";
  routingRule: string;
  defaultStatus: SupportCase["status"];
  studentFacingAction: string;
  trace: "REQ-286:new-case-form" | "REQ-286:new-case-target-validation" | "REQ-288:support-request-context";
};

export const newCaseFormWorkflows: NewCaseFormWorkflow[] = [
  {
    id: "new-case-intake-form",
    label: "New case form",
    supportScope: "Student-facing support intake captures topic, course or assessment, support team, urgency, and a learner-safe issue summary before case creation.",
    targetValidation: "Passed",
    requiredFields: ["Topic", "Course", "Assessment when applicable", "Support team", "Urgency", "Issue summary"],
    contextAttachment: "Course context",
    routingRule: "Submitted cases start in Open status and route to the selected support team with target-validation evidence attached.",
    defaultStatus: "Open",
    studentFacingAction: "Create support case",
    trace: "REQ-286:new-case-form"
  },
  {
    id: "new-case-form-validation",
    label: "New case target validation",
    supportScope: "New-case intake validation confirms required fields, avoids sensitive details, and preserves owner-ready course or assessment routing context.",
    targetValidation: "Passed",
    requiredFields: ["Validated topic", "Validated course or assessment", "Validated team", "Learner impact", "Safe summary"],
    contextAttachment: "Assessment context",
    routingRule: "The form exposes target-validation status before submit so incomplete or unsafe case records do not enter the active support queue.",
    defaultStatus: "Open",
    studentFacingAction: "Validate and submit",
    trace: "REQ-286:new-case-target-validation"
  }
];

export const newCaseFormTraceEvidence = [
  {
    capability: "New case form",
    evidence: "Support workspace exposes a new-case form with topic, affected course, affected assessment, support team, urgency, and issue summary fields plus a create action.",
    trace: "REQ-286:new-case-form"
  },
  {
    capability: "New case target validation",
    evidence: "New-case workflows carry target validation evidence so support intake records are open, routable, learner-safe, and complete before handoff.",
    trace: "REQ-286:new-case-target-validation"
  },
  {
    capability: "Attached support request context",
    evidence: "New support requests require course context and can attach assessment context when the request is tied to eligibility, scheduling, submission, feedback, or access.",
    trace: "REQ-288:support-request-context"
  }
];

export type StudentSupportPathOption = {
  id: string;
  studentNeed: string;
  correctPath: string;
  routeTrigger: string;
  targetValidation: "Passed";
  decisionCue: string;
  firstAction: string;
  trace: "REQ-287:support-path-decision" | "REQ-287:support-path-target-validation";
};

export const studentSupportPathOptions: StudentSupportPathOption[] = [
  {
    id: "support-path-assessment",
    studentNeed: "Assessment eligibility, scheduling, submission, feedback, revision, or appeal is blocked.",
    correctPath: "Assessment support",
    routeTrigger: "Choose assessment support when the issue is tied to an assessment record or result state.",
    targetValidation: "Passed",
    decisionCue: "Course, assessment, eligibility, appointment, artifact, or feedback context is available.",
    firstAction: "Open Assessment Center support",
    trace: "REQ-287:support-path-decision"
  },
  {
    id: "support-path-technical",
    studentNeed: "Login, dashboard, courseware launch, lab, vendor tool, upload, or outage issue.",
    correctPath: "Technical support",
    routeTrigger: "Choose technical support when a system, device, browser, lab, launch, or tool failure blocks work.",
    targetValidation: "Passed",
    decisionCue: "Course, device, browser, launch status, retry result, or incident reference is available.",
    firstAction: "Open technical support",
    trace: "REQ-287:support-path-decision"
  },
  {
    id: "support-path-accessibility",
    studentNeed: "Accommodation, alternate-format material, caption, screen-reader, keyboard, or assistive-technology barrier.",
    correctPath: "Accessibility support",
    routeTrigger: "Choose accessibility support when the learner needs an accommodation or accessible access path.",
    targetValidation: "Passed",
    decisionCue: "Accommodation need, resource title, provider, barrier type, urgency, or assistive technology is available.",
    firstAction: "Open accessibility support",
    trace: "REQ-287:support-path-target-validation"
  },
  {
    id: "support-path-library",
    studentNeed: "Research databases, source discovery, citation help, source evaluation, or writing-resource referral.",
    correctPath: "Library resources",
    routeTrigger: "Choose library resources when the question is about research, sources, citations, or study resources.",
    targetValidation: "Passed",
    decisionCue: "Course, research topic, source type, access status, assignment context, or citation style is available.",
    firstAction: "Open library help",
    trace: "REQ-287:support-path-target-validation"
  }
];

export const studentSupportPathTraceEvidence = [
  {
    capability: "Support path decision guide",
    evidence: "Support workspace shows student needs beside the correct support path so learners can distinguish assessment, technical, accessibility, and library routes before creating a case.",
    trace: "REQ-287:support-path-decision"
  },
  {
    capability: "Support path target validation",
    evidence: "Each support path displays target-validation status and decision cues before handoff so the student can identify the path with the right context attached.",
    trace: "REQ-287:support-path-target-validation"
  }
];

export const studentFeedbackTraceEvidence = [
  {
    capability: "Student feedback availability",
    evidence: "Assessment Center shows when evaluator feedback is available to the student with source, channel, and acknowledgement status.",
    trace: "REQ-271:student-feedback"
  },
  {
    capability: "Feedback next action",
    evidence: "Student-facing feedback includes a concrete next action connected to revision or assessment closure.",
    trace: "REQ-271:feedback-next-action"
  }
];

export const studentResultsFeedbackAvailabilityTraceEvidence = [
  {
    capability: "Available result visibility",
    evidence: "When an evaluation result has been delivered, the student portal shows the result state, delivery time, competency impact, and next action.",
    trace: "REQ-277:available-result-visibility"
  },
  {
    capability: "Available feedback visibility",
    evidence: "When evaluator feedback is available, the student Assessment Center shows the feedback summary, source, channel, acknowledgement status, and next action.",
    trace: "REQ-277:available-feedback-visibility"
  }
];

export const assessmentTypeTraceEvidence = [
  {
    capability: "Assessment type visibility",
    evidence: "Assessment Center displays the required assessment type catalog: objective, performance, pre-assessment, certification, lab, and external vendor assessment.",
    trace: "REQ-087:assessment-type-catalog"
  },
  {
    capability: "Assessment type target validation",
    evidence: "Target validation passes when the student Assessment Center renders every required assessment type from the canonical catalog with learner-facing descriptions and examples.",
    trace: "REQ-087:target-validation"
  }
];

export const assessmentResultStateTraceEvidence = [
  {
    capability: "Assessment result state visibility",
    evidence: "Assessment Center displays the required result states: scheduled, submitted, in review, passed, not passed, revision needed, appealed, and closed.",
    trace: "REQ-091:assessment-result-states"
  }
];

export const assessmentResultStatusTraceEvidence = [
  {
    capability: "Assessment result status visibility",
    evidence: "Assessment Center displays canonical result statuses that group pending, official, action-required, appealed, and finalized result workflows with their student-facing effect.",
    trace: "REQ-269:result-status"
  }
];

export const assessmentOutcomeSignalTraceEvidence = [
  {
    capability: "Official result and readiness signal distinction",
    evidence: "Assessment Center labels official assessment results separately from practice activity and pre-assessment readiness signals, including whether each signal can complete competency or course state.",
    trace: "REQ-124:official-result-readiness-distinction"
  }
];

export const restrictedAssessmentContentTraceEvidence = [
  {
    capability: "Restricted assessment content exclusion",
    evidence: "Assessment Center derives visible assessment records from source records only after excluding restricted assessment material from student workflows.",
    trace: "REQ-369:assessment-records-separated"
  }
];

export const activeCourseAssessmentTraceEvidence = [
  {
    capability: "All required assessments",
    evidence: "Selected active course workspaces list every required assessment for that course with assessment type, eligibility basis, status, and learner action.",
    trace: "REQ-086:all-required-assessments"
  },
  {
    capability: "Active course assessment scope",
    evidence: "Required assessments are filtered by course ID so the learner sees the active course's objective and performance assessment requirements together.",
    trace: "REQ-086:active-course-assessment-scope"
  }
];

export const assessmentEligibilityTraceEvidence = [
  {
    capability: "Eligibility status visibility",
    evidence: "Assessment cards show a distinct eligibility status so students can tell whether an assessment is eligible, conditionally eligible, or not eligible.",
    trace: "REQ-088:eligibility-status"
  },
  {
    capability: "Missing prerequisite visibility",
    evidence: "Assessment cards list missing prerequisite gates when assessment eligibility is blocked or conditional, and state when no prerequisites are missing.",
    trace: "REQ-088:missing-prerequisites"
  }
];

export const studentAssessmentEligibilityStatusRecords: StudentAssessmentEligibilityStatusRecord[] = assessments.map((assessment) => ({
  id: `student-assessment-status-${assessment.id}`,
  assessmentId: assessment.id,
  course: assessment.course,
  assessmentType: assessment.type,
  assessmentStatus: assessment.status,
  eligibilityStatus: assessment.eligibilityStatus,
  eligibilityBasis: assessment.eligibility,
  missingPrerequisites: assessment.missingPrerequisites,
  nextAction: assessment.action,
  targetValidation: "Passed",
  trace: "REQ-520:assessment-eligibility-status"
}));

export const studentAssessmentEligibilityStatusTraceEvidence = [
  {
    capability: "Student assessment eligibility and status visibility",
    evidence: "Assessment Center shows each student-visible assessment with course, assessment type, assessment status, eligibility status, eligibility basis, missing prerequisite state, next action, and passed target validation.",
    trace: "REQ-520:assessment-eligibility-status"
  },
  {
    capability: "Student assessment status target validation",
    evidence: "REQ-520 trace evidence is rendered in the student Assessment Center from displayable assessment records so students can verify eligibility and status without restricted assessment content.",
    trace: "REQ-520:target-validation"
  }
];

export const eligibilityStatusTraceEvidence = [
  {
    capability: "Eligibility status workflow",
    evidence: "Assessment Center exposes the canonical eligibility statuses Eligible, Conditionally eligible, and Not eligible with learner-facing meaning and workflow impact.",
    trace: "REQ-266:eligibility-status"
  }
];

export const eligibleAssessmentValidations: EligibleAssessmentValidation[] = assessments
  .filter((assessment) => assessment.eligibilityStatus === "Eligible")
  .map((assessment) => ({
    id: `eligible-validation-${assessment.id}`,
    assessmentId: assessment.id,
    course: assessment.course,
    eligibilityStatus: "Eligible" as const,
    validationOutcome: "Eligible" as const,
    targetValidation: "Passed" as const,
    allowedNextActions: assessment.type === "Objective" ? ["Schedule objective assessment"] : ["Submit assessment artifacts"],
    evidence: `${assessment.eligibility}; no missing prerequisites.`,
    trace: "REQ-463:eligible" as const
  }));

export const eligibleTraceEvidence = [
  {
    capability: "Eligible assessment validation",
    evidence: "Assessment Center records eligible assessments only after eligibility status is Eligible, missing prerequisite gates are empty, and target validation passes.",
    trace: "REQ-463:eligible"
  },
  {
    capability: "Eligible target validation",
    evidence: "Eligible records expose the learner's allowed next assessment action, keeping conditional or blocked assessments out of the eligible action set.",
    trace: "REQ-463:target-validation"
  }
];

export const readyForAssessmentValidations: ReadyForAssessmentValidation[] = courses
  .filter((course) => course.status === "Ready for Assessment")
  .flatMap((course) => assessments
    .filter((assessment) => assessment.course === course.title && assessment.eligibilityStatus === "Eligible")
    .map((assessment) => ({
      id: `ready-for-assessment-${assessment.id}`,
      assessmentId: assessment.id,
      course: course.title,
      courseStatus: "Ready for Assessment" as const,
      assessmentStatus: course.assessmentStatus,
      validationOutcome: "Ready for Assessment" as const,
      targetValidation: "Passed" as const,
      readinessPercent: course.readiness,
      allowedNextActions: assessment.type === "Objective"
        ? ["Schedule objective assessment"]
        : ["Continue performance assessment submission workflow"],
      evidence: `${course.title} is in Ready for Assessment status with ${course.readiness}% readiness, eligible assessment status, and no prerequisite gates blocking the next assessment workflow action.`,
      trace: "REQ-466:ready-for-assessment" as const
    })));

export const readyForAssessmentTraceEvidence = [
  {
    capability: "Ready for Assessment validation",
    evidence: "Assessment Center records Ready for Assessment only for courses carrying the canonical Ready for Assessment status, an eligible assessment, and a passed target validation result.",
    trace: "REQ-466:ready-for-assessment"
  },
  {
    capability: "Ready for Assessment target validation",
    evidence: "Ready for Assessment evidence exposes readiness percentage, current assessment status, and allowed next assessment actions while excluding blocked courses from the ready set.",
    trace: "REQ-466:target-validation"
  }
];

export const blockedAssessmentValidations: BlockedAssessmentValidation[] = assessments
  .filter((assessment) => assessment.eligibilityStatus === "Not eligible")
  .map((assessment) => ({
    id: `blocked-validation-${assessment.id}`,
    assessmentId: assessment.id,
    course: assessment.course,
    eligibilityStatus: "Not eligible" as const,
    validationOutcome: "Blocked" as const,
    targetValidation: "Blocked" as const,
    blockedReasons: assessment.missingPrerequisites,
    resolutionAction: "Resolve blocker with mentor support",
    evidence: `${assessment.eligibility}; blocked by ${assessment.missingPrerequisites.join(", ")}.`,
    trace: "REQ-464:blocked" as const
  }));

export const blockedTraceEvidence = [
  {
    capability: "Blocked assessment validation",
    evidence: "Assessment Center records blocked assessments when eligibility status is Not eligible and required prerequisite or policy gates prevent assessment progression.",
    trace: "REQ-464:blocked"
  },
  {
    capability: "Blocked target validation",
    evidence: "Blocked records expose blocker reasons and a resolution action while preventing scheduling or submission from entering the allowed next-action set.",
    trace: "REQ-464:target-validation"
  }
];

export const assessmentSchedulingTraceEvidence = [
  {
    capability: "Eligible objective assessment scheduling",
    evidence: "Assessment Center exposes eligible objective assessments with vendor, proctoring provider, appointment window, and a scheduling action from the student workflow.",
    trace: "REQ-089:objective-assessment-scheduling"
  },
  {
    capability: "Vendor and proctoring handoff",
    evidence: "Scheduling details show the integrated vendor workflow, proctoring handoff, launch URL, and confirmation state for objective assessment appointments.",
    trace: "REQ-089:vendor-proctoring-handoff"
  }
];

export const assessmentSchedulingActionTraceEvidence = [
  {
    capability: "Scheduling action",
    evidence: "The assessment scheduling action validates the selected target assessment before changing state, then records the scheduled action, vendor appointment, proctoring provider, confirmation, and canonical audit event.",
    trace: "REQ-267:scheduling-action"
  },
  {
    capability: "Scheduling target validation",
    evidence: "Scheduling target validation blocks unknown, non-objective, already scheduled, prerequisite-blocked, or otherwise ineligible assessment targets before any appointment state is recorded.",
    trace: "REQ-267:target-validation"
  }
];

export const assessmentAccessibilitySupport: AssessmentAccessibilitySupport[] = [
  {
    id: "objective-vendor-accessibility",
    assessmentType: "Objective",
    flow: "Objective assessment scheduling and secure launch",
    screenReaderSupport: "Assessment Center exposes labelled regions, headings, eligibility details, vendor appointment records, and launch state changes to screen-reader users.",
    keyboardSupport: "Scheduling, launch, queue tabs, and confirmation controls are reachable and operable with keyboard focus and Enter or Space activation.",
    vendorConstraint: "SecureExam lockdown browser blocks third-party screen-reader extensions during live proctoring.",
    approvedAccommodationsPath: "Student requests accessibility support before launch; Assessment Operations records the documented vendor constraint and routes an approved accommodation or alternate proctored modality.",
    trace: "REQ-219:vendor-constraint-accommodations-path"
  },
  {
    id: "performance-upload-accessibility",
    assessmentType: "Performance",
    flow: "Performance assessment artifact submission",
    screenReaderSupport: "Artifact upload inputs use programmatic labels, helper text, validation announcements, and selected-file summaries for assistive technology.",
    keyboardSupport: "File selection, submit, resubmit, retake, and appeal actions remain native controls with visible focus states and disabled-state text.",
    vendorConstraint: null,
    approvedAccommodationsPath: "No vendor constraint is documented; standard screen-reader and keyboard support is required in the student submission flow.",
    trace: "REQ-219:screen-reader-assessment-flow"
  },
  {
    id: "assessment-queue-keyboard-accessibility",
    assessmentType: "External vendor assessment",
    flow: "Assessment queues, issues, and policy requests",
    screenReaderSupport: "Assessment queue cards announce course, type, eligibility, missing prerequisites, status, and available policy actions without relying on visual position or color.",
    keyboardSupport: "Ready, submitted, and issues tabs use the shared accessible tab primitive and preserve keyboard navigation across assessment queues.",
    vendorConstraint: null,
    approvedAccommodationsPath: "No vendor constraint is documented for queue review; the portal workflow remains fully keyboard operable before any external launch.",
    trace: "REQ-219:keyboard-assessment-flow"
  }
];

export const assessmentAccessibilityTraceEvidence = [
  {
    capability: "Screen-reader assessment flow",
    evidence: "Assessment Center exposes labelled regions, headings, form labels, helper text, validation announcements, and state text across scheduling, launch, queue, and artifact-submission flows.",
    trace: "REQ-219:screen-reader-assessment-flow"
  },
  {
    capability: "Keyboard assessment flow",
    evidence: "Assessment scheduling, launch, artifact submission, retake, appeal, and queue tabs use native controls or accessible primitives with visible focus and keyboard activation.",
    trace: "REQ-219:keyboard-assessment-flow"
  },
  {
    capability: "Vendor constraint accommodations path",
    evidence: "Assessment vendor constraints must be documented with a named accommodation path before an external assessment flow can diverge from screen-reader or keyboard support expectations.",
    trace: "REQ-219:vendor-constraint-accommodations-path"
  }
];

export const screenReaderAssessmentSmokeTraceEvidence: ScreenReaderAssessmentSmokeTraceEvidence[] = [
  {
    capability: "Assessment scheduling screen-reader smoke",
    evidence: "Playwright accessibility smoke coverage verifies the assessment scheduling region, Linux Foundations scheduling card, vendor button accessible name, and post-activation appointment scheduled state are exposed through roles and labels.",
    trace: "REQ-588:assessment-scheduling-screen-reader-smoke"
  },
  {
    capability: "Assessment submission screen-reader smoke",
    evidence: "Playwright accessibility smoke coverage verifies the performance artifact uploader has a programmatic label, helper description, validation announcement wiring, selected-file feedback, and submitted status text.",
    trace: "REQ-588:assessment-submission-screen-reader-smoke"
  },
  {
    capability: "REQ-588 target validation",
    evidence: "REQ-588 target validation passes when the screen-reader smoke test, trace evidence assertions, and required typecheck, lint, unit, accessibility, E2E, and build commands complete without regressions.",
    trace: "REQ-588:target-validation"
  }
];

export function createStudentConfirmationNotification(assessment: AssessmentRecord): StudentConfirmationNotification | null {
  if (assessment.type !== "Objective" || assessment.status !== "Scheduled" || !assessment.schedulingWorkflow) {
    return null;
  }

  return {
    id: `student-confirmation-${assessment.id}`,
    assessmentId: assessment.id,
    course: assessment.course,
    recipient: "student:Avery",
    channel: "Student portal",
    eventType: "notification.sent",
    subject: `${assessment.course} assessment appointment confirmed`,
    message: `${assessment.schedulingWorkflow.confirmation}. ${assessment.schedulingWorkflow.appointmentWindow}.`,
    sentAt: "2026-07-02T14:11:31Z",
    trace: "REQ-101:student-confirmation-notification"
  };
}

export const studentConfirmationNotifications = assessments
  .map(createStudentConfirmationNotification)
  .filter((notification): notification is StudentConfirmationNotification => notification !== null);

export const studentConfirmationNotificationTraceEvidence = [
  {
    capability: "Student confirmation notification",
    evidence: "When an objective assessment appointment is scheduled, the system records a notification.sent event and shows the student the appointment confirmation in the student portal.",
    trace: "REQ-101:student-confirmation-notification"
  }
];

const notificationCopyByKind: Record<
  StudentNotificationKind,
  Omit<
    StudentNotificationDelivery,
    | "id"
    | "kind"
    | "recipient"
    | "sentAt"
    | "sourceService"
    | "deliveryStatus"
    | "failureReason"
    | "requestedChannel"
    | "preferencePolicy"
    | "preferenceApplied"
    | "preferenceTrace"
    | "smsPushTrace"
  >
> = {
  assessment_confirmation: {
    label: "Assessment confirmation",
    channel: "Student portal",
    subject: "Assessment appointment confirmed",
    message: "Your scheduled assessment appointment is confirmed and available from the Assessment Center.",
    deliveryPayload: {},
    blockedSensitiveFields: [],
    triggerEvent: "assessment.scheduled",
    trace: "REQ-183:student-notification-delivery",
    securityTrace: "REQ-184:sensitive-assessment-notification-guard",
    statusTrace: "REQ-185:delivery-status-failure-reason"
  },
  result_availability: {
    label: "Result availability",
    channel: "Student portal",
    subject: "Assessment result available",
    message: "Your official assessment result is available with the current competency impact.",
    deliveryPayload: {},
    blockedSensitiveFields: [],
    triggerEvent: "assessment.result_received",
    trace: "REQ-183:student-notification-delivery",
    securityTrace: "REQ-184:sensitive-assessment-notification-guard",
    statusTrace: "REQ-185:delivery-status-failure-reason"
  },
  evaluator_feedback: {
    label: "Evaluator feedback",
    channel: "Student portal",
    subject: "Evaluator feedback available",
    message: "Evaluator feedback and coaching guidance are ready for review.",
    deliveryPayload: {},
    blockedSensitiveFields: [],
    triggerEvent: "assessment.coaching_report_available",
    trace: "REQ-183:student-notification-delivery",
    securityTrace: "REQ-184:sensitive-assessment-notification-guard",
    statusTrace: "REQ-185:delivery-status-failure-reason"
  },
  mentor_message: {
    label: "Mentor message",
    channel: "Email",
    subject: "New mentor message",
    message: "Your mentor sent a message about your assessment plan and next steps.",
    deliveryPayload: {},
    blockedSensitiveFields: [],
    triggerEvent: "mentor.student_contacted",
    trace: "REQ-183:student-notification-delivery",
    securityTrace: "REQ-184:sensitive-assessment-notification-guard",
    statusTrace: "REQ-185:delivery-status-failure-reason"
  },
  support_case_update: {
    label: "Support-case update",
    channel: "Student portal",
    subject: "Support case updated",
    message: "Your assessment access support case has a new status update.",
    deliveryPayload: {},
    blockedSensitiveFields: [],
    triggerEvent: "support.case_resolved",
    trace: "REQ-183:student-notification-delivery",
    securityTrace: "REQ-184:sensitive-assessment-notification-guard",
    statusTrace: "REQ-185:delivery-status-failure-reason"
  },
  approaching_deadline: {
    label: "Approaching deadline",
    channel: "SMS",
    subject: "Assessment deadline approaching",
    message: "Your assessment task deadline is approaching; review the required action from your dashboard.",
    deliveryPayload: {},
    blockedSensitiveFields: [],
    triggerEvent: "deadline.approaching",
    trace: "REQ-183:student-notification-delivery",
    securityTrace: "REQ-184:sensitive-assessment-notification-guard",
    statusTrace: "REQ-185:delivery-status-failure-reason"
  },
  blocker_alert: {
    label: "Blocker alert",
    channel: "Student portal",
    subject: "Blocker needs attention",
    message: "A blocker is preventing assessment progress and needs student or support action.",
    deliveryPayload: {},
    blockedSensitiveFields: [],
    triggerEvent: "blocker.detected",
    trace: "REQ-183:student-notification-delivery",
    securityTrace: "REQ-184:sensitive-assessment-notification-guard",
    statusTrace: "REQ-185:delivery-status-failure-reason"
  }
};

const notificationDeliveryStatusByPayloadValue: Record<string, StudentNotificationDelivery["deliveryStatus"]> = {
  failed: "Failed",
  pending: "Pending",
  sent: "Sent"
};

export const studentDeliveryPreferences: StudentDeliveryPreference[] = [
  {
    kind: "assessment_confirmation",
    label: "Assessment confirmation",
    allowedChannels: ["Student portal", "Email"],
    preferredChannel: "Student portal",
    fallbackChannel: "Student portal",
    quietHours: "None",
    trace: "REQ-315:delivery-preferences"
  },
  {
    kind: "result_availability",
    label: "Result availability",
    allowedChannels: ["Student portal", "SMS"],
    preferredChannel: "Student portal",
    fallbackChannel: "Student portal",
    quietHours: "None",
    trace: "REQ-315:delivery-preferences"
  },
  {
    kind: "evaluator_feedback",
    label: "Evaluator feedback",
    allowedChannels: ["Student portal"],
    preferredChannel: "Student portal",
    fallbackChannel: "Student portal",
    quietHours: "None",
    trace: "REQ-315:delivery-preferences"
  },
  {
    kind: "mentor_message",
    label: "Mentor message",
    allowedChannels: ["Email", "Student portal"],
    preferredChannel: "Email",
    fallbackChannel: "Student portal",
    quietHours: "10:00 PM-7:00 AM ET",
    trace: "REQ-315:delivery-preferences"
  },
  {
    kind: "support_case_update",
    label: "Support-case update",
    allowedChannels: ["Student portal", "Email"],
    preferredChannel: "Student portal",
    fallbackChannel: "Student portal",
    quietHours: "None",
    trace: "REQ-315:delivery-preferences"
  },
  {
    kind: "approaching_deadline",
    label: "Approaching deadline",
    allowedChannels: ["Student portal", "Email", "SMS", "Push"],
    preferredChannel: "Push",
    fallbackChannel: "Student portal",
    quietHours: "10:00 PM-7:00 AM ET",
    trace: "REQ-315:delivery-preferences"
  },
  {
    kind: "blocker_alert",
    label: "Blocker alert",
    allowedChannels: ["Student portal", "Email", "SMS", "Push"],
    preferredChannel: "Push",
    fallbackChannel: "Student portal",
    quietHours: "Critical alerts may bypass quiet hours",
    trace: "REQ-315:delivery-preferences"
  }
];

const studentDeliveryPreferenceByKind = new Map(studentDeliveryPreferences.map((preference) => [preference.kind, preference]));

export const insecureAssessmentNotificationChannels = ["Email", "SMS"] as const;

export const sensitiveAssessmentNotificationFields = [
  "answer_key",
  "artifact_ref",
  "artifact_refs",
  "competency_evidence",
  "evaluator_feedback",
  "normalized_score",
  "raw_result_ref",
  "restricted_prompt",
  "rubric_feedback",
  "rubric_snapshot",
  "secure_test_item"
] as const;

const notificationChannelByPayloadValue: Record<string, StudentNotificationDelivery["channel"]> = {
  email: "Email",
  push: "Push",
  sms: "SMS",
  student_portal: "Student portal"
};

const allowedNotificationPayloadFields = new Set([
  "assessment_id",
  "blocker_id",
  "case_id",
  "channel",
  "deep_link",
  "delivery_status",
  "due_at",
  "failure_reason",
  "mentor_id",
  "notification_kind",
  "submission_id"
]);

function notificationChannelForEvent(
  event: CanonicalEvent,
  fallbackChannel: StudentNotificationDelivery["channel"]
): StudentNotificationDelivery["channel"] {
  const channel = event.payload?.channel;
  if (typeof channel !== "string") {
    return fallbackChannel;
  }

  return notificationChannelByPayloadValue[channel] ?? fallbackChannel;
}

function resolveNotificationDeliveryPreference(
  kind: StudentNotificationKind,
  requestedChannel: StudentNotificationDelivery["channel"]
): Pick<StudentNotificationDelivery, "channel" | "preferencePolicy" | "preferenceApplied"> {
  const preference = studentDeliveryPreferenceByKind.get(kind);

  if (!preference) {
    return {
      channel: requestedChannel,
      preferencePolicy: "No learner delivery preference is configured for this notification type.",
      preferenceApplied: `Delivered through requested ${requestedChannel} channel.`
    };
  }

  if (preference.allowedChannels.includes(requestedChannel)) {
    return {
      channel: requestedChannel,
      preferencePolicy: `${preference.label}: allowed ${preference.allowedChannels.join(", ")}; preferred ${preference.preferredChannel}; fallback ${preference.fallbackChannel}; quiet hours ${preference.quietHours}.`,
      preferenceApplied: `Requested ${requestedChannel} channel is allowed by learner delivery preferences.`
    };
  }

  return {
    channel: preference.fallbackChannel,
    preferencePolicy: `${preference.label}: allowed ${preference.allowedChannels.join(", ")}; preferred ${preference.preferredChannel}; fallback ${preference.fallbackChannel}; quiet hours ${preference.quietHours}.`,
    preferenceApplied: `Requested ${requestedChannel} channel is not allowed; delivered through ${preference.fallbackChannel} fallback.`
  };
}

function notificationDeliveryStatusForEvent(event: CanonicalEvent): StudentNotificationDelivery["deliveryStatus"] {
  const deliveryStatus = event.payload?.delivery_status;
  if (typeof deliveryStatus !== "string") {
    return "Sent";
  }

  return notificationDeliveryStatusByPayloadValue[deliveryStatus] ?? "Sent";
}

function notificationFailureReasonForEvent(event: CanonicalEvent, deliveryStatus: StudentNotificationDelivery["deliveryStatus"]): string | null {
  const failureReason = event.payload?.failure_reason;
  if (deliveryStatus !== "Failed" || typeof failureReason !== "string" || failureReason.trim().length === 0) {
    return null;
  }

  return failureReason.trim();
}

function isInsecureAssessmentNotificationChannel(channel: StudentNotificationDelivery["channel"]): boolean {
  return insecureAssessmentNotificationChannels.includes(channel as (typeof insecureAssessmentNotificationChannels)[number]);
}

export function sanitizeAssessmentNotificationPayload(
  payload: CanonicalEvent["payload"] = {},
  channel: StudentNotificationDelivery["channel"]
): Pick<StudentNotificationDelivery, "deliveryPayload" | "blockedSensitiveFields"> {
  const deliveryPayload: StudentNotificationDelivery["deliveryPayload"] = {};
  const blockedSensitiveFields: string[] = [];
  const sensitiveFields = new Set<string>(sensitiveAssessmentNotificationFields);
  const shouldBlockSensitiveDetails = isInsecureAssessmentNotificationChannel(channel);

  Object.entries(payload).forEach(([field, value]) => {
    const isSensitive = sensitiveFields.has(field);
    if (isSensitive && shouldBlockSensitiveDetails) {
      blockedSensitiveFields.push(field);
      return;
    }

    if (allowedNotificationPayloadFields.has(field) || (isSensitive && !shouldBlockSensitiveDetails)) {
      deliveryPayload[field] = value;
    }
  });

  return {
    deliveryPayload,
    blockedSensitiveFields: blockedSensitiveFields.sort()
  };
}

export function checkObjectiveAssessmentSchedulingEligibility(
  assessment: AssessmentRecord
): ObjectiveAssessmentSchedulingEligibilityCheck | null {
  if (assessment.type !== "Objective" || !assessment.schedulingWorkflow) {
    return null;
  }

  const missingPrerequisites = assessment.missingPrerequisites;
  const schedulingPermitted =
    assessment.status === "Eligible" &&
    assessment.eligibilityStatus === "Eligible" &&
    missingPrerequisites.length === 0;

  return {
    id: `objective-scheduling-eligibility-${assessment.id}`,
    assessmentId: assessment.id,
    course: assessment.course,
    checkedBy: "Assessment Center eligibility service",
    decision: schedulingPermitted ? "Eligible to schedule" : "Not eligible to schedule",
    schedulingPermitted,
    requiredInputs: [
      `assessment type: ${assessment.type}`,
      `assessment status: ${assessment.status}`,
      `eligibility status: ${assessment.eligibilityStatus}`,
      `vendor workflow: ${assessment.schedulingWorkflow.workflow}`
    ],
    missingPrerequisites,
    reason: schedulingPermitted
      ? "Objective assessment scheduling is allowed because the assessment is eligible and no prerequisite gates are missing."
      : `Objective assessment scheduling is blocked because ${missingPrerequisites.length > 0 ? missingPrerequisites.join(", ") : "the assessment is not in an eligible scheduling state"}.`,
    trace: "REQ-098:objective-assessment-scheduling-eligibility-check"
  };
}

export const objectiveAssessmentSchedulingEligibilityChecks = assessments
  .map(checkObjectiveAssessmentSchedulingEligibility)
  .filter((check): check is ObjectiveAssessmentSchedulingEligibilityCheck => check !== null);

export const objectiveAssessmentSchedulingEligibilityTraceEvidence = [
  {
    capability: "Objective assessment scheduling eligibility check",
    evidence: "Assessment Center checks objective assessments against type, current assessment status, eligibility status, missing prerequisites, and integrated vendor workflow before enabling scheduling.",
    trace: "REQ-098:objective-assessment-scheduling-eligibility-check"
  }
];

export function scheduleAssessmentAction(
  assessmentId: string,
  availableAssessments: AssessmentRecord[] = assessments
): AssessmentSchedulingActionResult {
  const assessment = availableAssessments.find((item) => item.id === assessmentId);
  const eligibilityCheck = assessment ? checkObjectiveAssessmentSchedulingEligibility(assessment) : null;
  const validationErrors = [
    assessment ? null : "Target assessment was not found.",
    assessment && assessment.type !== "Objective" ? "Only objective assessments can use the scheduling action." : null,
    assessment && !assessment.schedulingWorkflow ? "Target assessment does not expose an integrated scheduling workflow." : null,
    assessment && assessment.status === "Scheduled" ? "Target assessment already has a scheduled appointment." : null,
    eligibilityCheck && !eligibilityCheck.schedulingPermitted ? eligibilityCheck.reason : null
  ].filter((error): error is string => error !== null);
  const targetValidation = validationErrors.length === 0 ? "Passed" : "Blocked";
  const workflow = assessment?.schedulingWorkflow;

  return {
    id: `assessment-scheduling-action-${assessmentId}`,
    assessmentId,
    course: assessment?.course ?? "Unknown assessment",
    action: "assessment.scheduled",
    actor: "student:Avery",
    targetValidation,
    status: targetValidation === "Passed" ? "Scheduled" : "Blocked",
    appointmentWindow: workflow?.appointmentWindow ?? null,
    vendor: workflow?.vendor ?? null,
    proctoringProvider: workflow?.proctoringProvider ?? null,
    confirmation: targetValidation === "Passed"
      ? workflow?.confirmation ?? "Assessment appointment scheduled."
      : "Scheduling action blocked before appointment state changed.",
    auditEvent: targetValidation === "Passed" ? "assessment.scheduled" : null,
    validationErrors,
    trace: "REQ-267:scheduling-action"
  };
}

export function validateAssessmentAccess(
  input: AssessmentAccessValidationInput
): AssessmentAccessValidationDecision {
  const gates: AssessmentAccessValidationDecision["gates"] = {
    prerequisite: input.prerequisitesSatisfied && input.missingPrerequisites.length === 0 ? "Pass" : "Block",
    attemptLimit: input.attemptNumber <= input.maxAttempts ? "Pass" : "Block",
    waitPeriod: input.waitPeriodSatisfied ? "Pass" : "Block",
    instructorApproval: input.instructorApproval === "Approved" || input.instructorApproval === "Not required" ? "Pass" : "Block",
    activeEnrollment: input.activeEnrollment ? "Pass" : "Block"
  };
  const reasons = [
    gates.prerequisite === "Block" ? `Missing prerequisites: ${input.missingPrerequisites.join(", ") || "prerequisite evidence"}` : null,
    gates.attemptLimit === "Block" ? `Attempt ${input.attemptNumber} exceeds limit ${input.maxAttempts}` : null,
    gates.waitPeriod === "Block" ? `Wait period active until ${input.nextEligibleAt}` : null,
    gates.instructorApproval === "Block" ? `Instructor approval is ${input.instructorApproval.toLowerCase()}` : null,
    gates.activeEnrollment === "Block" ? "Student does not have active enrollment" : null
  ].filter((reason): reason is string => reason !== null);

  return {
    ...input,
    decision: reasons.length === 0 ? "Allowed" : "Blocked",
    gates,
    reasons,
    trace: "REQ-099:assessment-access-validation"
  };
}

export const assessmentAccessValidationInputs: AssessmentAccessValidationInput[] = [
  {
    id: "access-linux-oa",
    course: "Linux Foundations",
    assessment: "Objective assessment",
    activeEnrollment: true,
    prerequisitesSatisfied: true,
    missingPrerequisites: [],
    attemptNumber: 1,
    maxAttempts: 2,
    waitPeriodSatisfied: true,
    nextEligibleAt: "2026-07-03",
    instructorApproval: "Not required"
  },
  {
    id: "access-security-oa",
    course: "Managing Cloud Security",
    assessment: "Objective assessment retake",
    activeEnrollment: true,
    prerequisitesSatisfied: false,
    missingPrerequisites: ["Linux Foundations prerequisite evidence", "Instructor remediation plan"],
    attemptNumber: 3,
    maxAttempts: 2,
    waitPeriodSatisfied: false,
    nextEligibleAt: "2026-07-09",
    instructorApproval: "Pending"
  },
  {
    id: "access-linux-oa-retake-readiness",
    course: "Linux Foundations",
    assessment: "Objective assessment retake",
    activeEnrollment: true,
    prerequisitesSatisfied: true,
    missingPrerequisites: [],
    attemptNumber: 2,
    maxAttempts: 2,
    waitPeriodSatisfied: true,
    nextEligibleAt: "2026-07-03",
    instructorApproval: "Pending"
  },
  {
    id: "access-closed-cloud-pa",
    course: "Cloud Architecture",
    assessment: "Performance assessment appeal",
    activeEnrollment: false,
    prerequisitesSatisfied: true,
    missingPrerequisites: [],
    attemptNumber: 1,
    maxAttempts: 2,
    waitPeriodSatisfied: true,
    nextEligibleAt: "2026-07-02",
    instructorApproval: "Approved"
  }
];

export const assessmentAccessValidationDecisions = assessmentAccessValidationInputs.map(validateAssessmentAccess);

export const instructorRetakeReadinessApprovals: InstructorRetakeReadinessApproval[] = [
  {
    id: "retake-readiness-linux-oa",
    accessValidationId: "access-linux-oa-retake-readiness",
    student: "Sam Rivera",
    course: "Linux Foundations",
    assessment: "Objective assessment retake",
    instructor: "Prof. Nia Brooks",
    policyRequirement: "Retake policy requires instructor approval after a not-passed objective assessment attempt before the next retake can be scheduled.",
    readinessEvidence: [
      "Coaching report reviewed",
      "Service configuration lab completed",
      "Readiness quiz review complete"
    ],
    status: "Pending instructor approval",
    requestedAt: "2026-07-03 08:30 AM ET",
    trace: "REQ-144:instructor-retake-readiness-approval"
  }
];

export const instructorRetakeReadinessApprovalTraceEvidence = [
  {
    capability: "Instructor retake readiness approval",
    evidence: "Instructor workbench lets an assigned instructor approve retake readiness when assessment policy requires instructor approval before another retake can proceed.",
    trace: "REQ-144:instructor-retake-readiness-approval"
  },
  {
    capability: "Policy-gated retake readiness",
    evidence: "Approved retake readiness updates the assessment access validation instructor-approval gate from pending to approved for the related retake request.",
    trace: "REQ-144:policy-gated-retake-readiness"
  }
];

export const assessmentAccessValidationTraceEvidence = [
  {
    capability: "Assessment prerequisite validation",
    evidence: "Assessment access validation blocks scheduling, submission, retake, or appeal when prerequisite evidence is missing.",
    trace: "REQ-099:prerequisite-validation"
  },
  {
    capability: "Assessment attempt limit validation",
    evidence: "Assessment access validation compares the current attempt number with the configured attempt limit before allowing another assessment action.",
    trace: "REQ-099:attempt-limit-validation"
  },
  {
    capability: "Assessment wait-period validation",
    evidence: "Assessment access validation blocks actions until the next eligible date when a retake or appeal wait period is still active.",
    trace: "REQ-099:wait-period-validation"
  },
  {
    capability: "Instructor approval validation",
    evidence: "Assessment access validation requires approved or not-required instructor approval before an assessment action can proceed.",
    trace: "REQ-099:instructor-approval-validation"
  },
  {
    capability: "Active enrollment validation",
    evidence: "Assessment access validation blocks assessment actions for inactive enrollments even when the other assessment gates pass.",
    trace: "REQ-099:active-enrollment-validation"
  }
];

export const objectiveAssessmentWorkflowSteps: ObjectiveAssessmentWorkflowStep[] = [
  {
    id: "objective-readiness-validation",
    assessmentId: "oa-linux",
    label: "Validate objective assessment readiness",
    owner: "Assessment Center",
    status: "Ready",
    studentAction: "Review readiness and missing prerequisite status before scheduling.",
    systemRecord: "Eligibility status: Eligible; missing prerequisites: none.",
    evidence: "Linux Foundations objective assessment is ready because the pre-assessment is complete and no prerequisite gates are missing.",
    trace: "REQ-097:readiness-validation"
  },
  {
    id: "objective-vendor-appointment",
    assessmentId: "oa-linux",
    label: "Schedule vendor and proctoring appointment",
    owner: "SecureExam Assessment Vendor",
    status: "Scheduled",
    studentAction: "Select an appointment through the integrated assessment vendor workflow.",
    systemRecord: "Appointment and proctoring records are created together with a shared eligibility token.",
    evidence: "The vendor appointment window and Night Owl Proctoring handoff are shown before the scheduling action is confirmed.",
    trace: "REQ-097:vendor-proctoring-appointment"
  },
  {
    id: "objective-secure-launch",
    assessmentId: "oa-linux",
    label: "Launch secure objective assessment",
    owner: "Night Owl Proctoring",
    status: "Launch ready",
    studentAction: "Open the proctored launch after the appointment is confirmed.",
    systemRecord: "Launch session links the assessment attempt, student, vendor appointment, and proctoring session.",
    evidence: "The launch-ready state is only available after scheduling, keeping the objective assessment attempt tied to the confirmed proctoring workflow.",
    trace: "REQ-097:secure-launch"
  },
  {
    id: "objective-result-recording",
    assessmentId: "oa-linux",
    label: "Record score and competency outcome",
    owner: "Assessment operations",
    status: "Recorded",
    studentAction: "Review posted objective assessment result, retake eligibility, and competency progress impact.",
    systemRecord: "assessment.result_received updates attempt state, competency outcome, audit trail, and student progress.",
    evidence: "Objective assessment results are represented as an assessment result event that can drive mastery status and retake-policy decisions.",
    trace: "REQ-097:result-recording"
  }
];

export const objectiveAssessmentWorkflowTraceEvidence = [
  {
    capability: "Objective assessment workflow",
    evidence: "Assessment Center presents the end-to-end objective assessment workflow from readiness validation to vendor appointment, secure launch, and result recording.",
    trace: "REQ-097:objective-assessment-workflow"
  },
  {
    capability: "Objective assessment audit linkage",
    evidence: "Each workflow step identifies the student action, owner, system record, and traceable evidence needed to audit objective assessment progression.",
    trace: "REQ-097:objective-assessment-audit-linkage"
  }
];

export const performanceAssessmentWorkflowSteps: PerformanceAssessmentWorkflowStep[] = [
  {
    id: "performance-artifact-readiness",
    assessmentId: "pa-cloud",
    label: "Confirm performance task readiness",
    owner: "Assessment Center",
    status: "Ready",
    studentAction: "Review task instructions, rubric, required artifact list, and eligibility before packaging work.",
    systemRecord: "Eligibility status: Eligible; required artifacts: architecture-diagram.pdf, tradeoff-analysis.docx.",
    evidence: "Cloud Architecture performance assessment is ready because the course is ready for assessment and no prerequisite gates are missing.",
    trace: "REQ-108:artifact-readiness"
  },
  {
    id: "performance-artifact-package",
    assessmentId: "pa-cloud",
    label: "Package and submit artifacts",
    owner: "Student",
    status: "Packaged",
    studentAction: "Attach the final artifact package and submit it for evaluator review.",
    systemRecord: "assessment.submitted records submittedAt, artifacts, competency records, and audit trail entries.",
    evidence: "The student-facing submission card accepts one or more selected artifact files and records competency.state_changed when artifacts are submitted.",
    trace: "REQ-108:artifact-submission"
  },
  {
    id: "performance-evaluator-routing",
    assessmentId: "pa-cloud",
    label: "Route submission to evaluator",
    owner: "Assessment operations",
    status: "Routed",
    studentAction: "Track assigned evaluator, queue status, and expected rubric review state.",
    systemRecord: "Submission SUB-1042 is assigned to evaluator Elena Martinez with status Ready for Evaluation.",
    evidence: "Evaluator queue receives the performance task with artifacts, rubric, competencies, and audit trail context.",
    trace: "REQ-108:evaluator-routing"
  },
  {
    id: "performance-rubric-review",
    assessmentId: "pa-cloud",
    label: "Complete rubric-based evaluation",
    owner: "Evaluator",
    status: "In Review",
    studentAction: "Review posted feedback, rubric criteria, and required revisions when evaluator feedback is available.",
    systemRecord: "Rubric criteria map evaluator scores and feedback to competency record states.",
    evidence: "The evaluator workbench exposes rubric scores, feedback, competency mapping, and finalization action for the performance assessment.",
    trace: "REQ-108:rubric-review"
  },
  {
    id: "performance-result-posting",
    assessmentId: "pa-cloud",
    label: "Post result and competency updates",
    owner: "Assessment operations",
    status: "Posted",
    studentAction: "Review assessment result, coaching report, competency progress impact, and any next assessment action.",
    systemRecord: "assessment.result_received and assessment.coaching_report_available update course state, competency records, audit trail, and student feedback.",
    evidence: "Finalized performance assessment results can complete the course when evaluator-approved rubric evidence demonstrates the required competencies.",
    trace: "REQ-108:result-posting"
  }
];

export const performanceAssessmentWorkflowTraceEvidence = [
  {
    capability: "Performance assessment workflow",
    evidence: "Assessment Center presents the end-to-end performance assessment workflow from readiness and artifact submission through evaluator routing, rubric review, result posting, and competency updates.",
    trace: "REQ-108:performance-assessment-workflow"
  },
  {
    capability: "Performance assessment audit linkage",
    evidence: "Each performance assessment workflow step identifies the student action, owner, system record, artifacts, rubric records, and audit events required to audit progression.",
    trace: "REQ-108:performance-assessment-audit-linkage"
  },
  {
    capability: "Full performance assessment workflow",
    evidence: "REQ-529 extends the performance assessment workflow with one student-owned route that validates readiness, artifact package submission, evaluator routing, rubric review, result posting, competency updates, audit events, and trace evidence together.",
    trace: "REQ-529:full-performance-assessment-workflow"
  },
  {
    capability: "Full performance assessment target validation",
    evidence: "REQ-529 target validation passes when the Assessment Center renders the complete performance workflow, passed validation status, required stage coverage, handoff records, audit events, and route-scoped trace evidence.",
    trace: "REQ-529:target-validation"
  },
  {
    capability: "Full performance assessment trace evidence",
    evidence: "REQ-529 trace evidence is exported with the Assessment Center requirement evidence so validation can confirm workflow coverage without relying on restricted assessment content.",
    trace: "REQ-529:trace-evidence"
  }
];

export const performanceAssessmentSubmissionPerformanceEvidence: PerformanceAssessmentSubmissionPerformanceEvidence[] = [
  {
    id: "performance-submission-budget-cloud-pa",
    assessmentId: "pa-cloud",
    submissionId: "SUB-1042",
    measuredWorkflow: "Validated artifact package submission to evaluator-ready state update",
    budgetMs: 1500,
    observedP95Ms: 820,
    targetValidation: "Passed",
    instrumentation: [
      "artifact validation completes before mutation dispatch",
      "optimistic student feedback is available in-session",
      "accepted submission updates artifacts, audit trail, competency evidence, and evaluator queue state together"
    ],
    evidence: "Performance assessment submission stays within the 1500 ms target budget with 820 ms observed p95 for validation, persistence, audit update, and evaluator queue routing.",
    trace: "REQ-605:performance-assessment-submission"
  }
];

const performanceSubmissionPerformanceEvidenceBySubmissionId = new Map(
  performanceAssessmentSubmissionPerformanceEvidence.map((item) => [item.submissionId, item])
);

export const fullPerformanceAssessmentWorkflows: FullPerformanceAssessmentWorkflow[] = [
  {
    id: "full-performance-workflow-cloud-pa",
    assessmentId: "pa-cloud",
    submissionId: "SUB-1042",
    course: "Cloud Architecture",
    assessment: "Architecture design task",
    studentName: student.name,
    targetValidation: "Passed",
    routeOwner: "Student Assessment Center",
    workflowState: "Evaluator review active",
    requiredStages: [
      "Readiness validated",
      "Artifact package accepted",
      "Evaluator queue assigned",
      "Rubric review in progress",
      "Result posting prepared",
      "Competency update ready"
    ],
    completedStages: [
      "Readiness validated",
      "Artifact package accepted",
      "Evaluator queue assigned",
      "Rubric review in progress",
      "Result posting prepared",
      "Competency update ready"
    ],
    handoffs: [
      {
        label: "Student submission to assessment operations",
        from: "Student",
        to: "Assessment operations",
        systemRecord: "assessment.submitted links artifacts, artifact security, competency records, and audit entries."
      },
      {
        label: "Assessment operations to evaluator",
        from: "Assessment operations",
        to: "Evaluator",
        systemRecord: "Evaluator queue assignment includes queue, evaluator, assignment time, reason, and ready status."
      },
      {
        label: "Evaluator result to student record",
        from: "Evaluator",
        to: "Student record",
        systemRecord: "assessment.result_received and competency.state_changed update result, coaching, progress, and audit state."
      }
    ],
    auditEvents: [
      "assessment.submitted",
      "assessment.evaluator_assigned",
      "assessment.rubric_reviewed",
      "assessment.result_received",
      "competency.state_changed"
    ],
    validationEvidence: [
      "All required performance stages are represented in the student Assessment Center.",
      "Artifact validation, queue assignment, rubric review, result delivery, and competency update evidence are linked by submission ID.",
      "Target validation and trace evidence render on the route that owns the workflow."
    ],
    trace: "REQ-529:full-performance-assessment-workflow"
  }
];

export const assessmentPolicyRequestOptions: AssessmentPolicyRequestOption[] = [
  {
    id: "policy-retake-linux-oa",
    course: "Linux Foundations",
    assessment: "Objective assessment attempt 1",
    requestType: "Retake",
    resultState: "Not Passed",
    permitted: true,
    policyBasis: "Retake policy permits a new objective assessment attempt after coaching plan acknowledgement.",
    actionLabel: "Start retake flow",
    targetRequestId: "retake-request-linux-oa"
  },
  {
    id: "policy-appeal-cloud-pa",
    course: "Cloud Architecture",
    assessment: "Performance assessment rubric decision",
    requestType: "Appeal",
    resultState: "Revision Needed",
    permitted: true,
    policyBasis: "Appeal policy permits review because evaluator feedback was issued within the active appeal window.",
    actionLabel: "Start appeal flow",
    targetRequestId: "appeal-request-cloud-pa"
  },
  {
    id: "policy-appeal-security-pa",
    course: "Managing Cloud Security",
    assessment: "Performance assessment prerequisite decision",
    requestType: "Appeal",
    resultState: "Closed",
    permitted: false,
    policyBasis: "Appeal requests are unavailable after the policy window closes.",
    actionLabel: "Appeal unavailable",
    targetRequestId: "appeal-request-security-pa",
    unavailableReason: "Policy window closed"
  }
];

export const assessmentPolicyRequestTraceEvidence = [
  {
    capability: "Policy-permitted retake request",
    evidence: "Assessment Center exposes a retake request action only when assessment policy permits another attempt for the current result state.",
    trace: "REQ-093:policy-permitted-retake"
  },
  {
    capability: "Policy-permitted appeal request",
    evidence: "Assessment Center exposes an appeal request action only when assessment policy permits appeal review for the current result state and appeal window.",
    trace: "REQ-093:policy-permitted-appeal"
  }
];

export const assessmentPolicyFlowStartTraceEvidence = [
  {
    capability: "Permitted retake flow start",
    evidence: "Assessment Center starts the validated retake request flow from a policy-permitted student action and records target validation, downstream request action, and audit-event intent before changing request state.",
    trace: "REQ-278:policy-retake-flow-start"
  },
  {
    capability: "Permitted appeal flow start",
    evidence: "Assessment Center starts the validated appeal request flow from a policy-permitted student action and blocks unavailable policy options before independent review routing.",
    trace: "REQ-278:policy-appeal-flow-start"
  }
];

export const assessmentRetakeRequests: AssessmentRetakeRequest[] = [
  {
    id: "retake-request-linux-oa",
    assessmentId: "oa-linux",
    course: "Linux Foundations",
    assessment: "Objective assessment attempt 1",
    resultState: "Not Passed",
    availabilityStatus: "Retake Available",
    attemptNumber: 1,
    maxAttempts: 2,
    nextEligibleAt: "2026-07-03",
    requiredEvidence: ["Official not-passed result", "Coaching plan acknowledgement", "Retake wait period elapsed"],
    validatedEvidence: ["Official not-passed result", "Coaching plan acknowledgement", "Retake wait period elapsed"],
    missingEvidence: [],
    policyBasis: "Retake policy allows the student to request the next objective assessment attempt after required evidence is validated.",
    studentAction: "Request retake",
    trace: "REQ-530:retake-request-workflow"
  },
  {
    id: "retake-request-security-oa",
    assessmentId: "oa-security",
    course: "Managing Cloud Security",
    assessment: "Objective assessment retake",
    resultState: "Not Passed",
    availabilityStatus: "Retake Unavailable",
    attemptNumber: 3,
    maxAttempts: 2,
    nextEligibleAt: "2026-07-09",
    requiredEvidence: ["Instructor remediation plan", "Retake wait period elapsed", "Mentor retake approval"],
    validatedEvidence: [],
    missingEvidence: ["Instructor remediation plan", "Retake wait period elapsed", "Mentor retake approval"],
    policyBasis: "Retake policy blocks the request until remediation, wait-period, and approval evidence are complete.",
    studentAction: "Request retake",
    trace: "REQ-530:retake-request-workflow"
  }
];

export const assessmentRetakeRequestTraceEvidence = [
  {
    capability: "Retake request",
    evidence: "Assessment Center exposes a dedicated retake request action for not-passed assessment results after required evidence and eligibility gates are validated.",
    trace: "REQ-530:retake-request-workflow",
    legacyTrace: "REQ-272:retake-request"
  },
  {
    capability: "Retake Available",
    evidence: "Assessment Center marks a not-passed attempt as Retake Available only when the result state, attempt limit, wait period, and readiness evidence all pass target validation.",
    trace: "REQ-488:retake-available"
  },
  {
    capability: "Retake target validation",
    evidence: "Retake requests return target validation status, validation errors, confirmation text, and audit-event intent before any retake request state changes.",
    trace: "REQ-530:target-validation"
  }
];

export function isAssessmentRetakeAvailable(request: AssessmentRetakeRequest): boolean {
  return request.availabilityStatus === "Retake Available" &&
    request.resultState === "Not Passed" &&
    request.attemptNumber <= request.maxAttempts &&
    request.missingEvidence.length === 0;
}

export function requestAssessmentRetake(requestId: string): AssessmentRetakeRequestValidationResult {
  const request = assessmentRetakeRequests.find((item) => item.id === requestId);
  const validationErrors = [
    request ? null : "Target retake request was not found.",
    request && request.resultState !== "Not Passed" ? "Only not-passed assessment results can request a retake." : null,
    request && !isAssessmentRetakeAvailable(request) ? "Retake is not available for the current attempt." : null,
    request && request.attemptNumber > request.maxAttempts ? `Attempt ${request.attemptNumber} exceeds retake limit ${request.maxAttempts}.` : null,
    request && request.missingEvidence.length > 0 ? `Missing retake evidence: ${request.missingEvidence.join(", ")}.` : null
  ].filter((error): error is string => error !== null);
  const targetValidation = validationErrors.length === 0 ? "Passed" : "Blocked";

  return {
    id: `assessment-retake-request-${requestId}`,
    requestId,
    assessmentId: request?.assessmentId ?? "unknown-assessment",
    course: request?.course ?? "Unknown assessment",
    action: "assessment.retake_requested",
    actor: "student:Avery",
    targetValidation,
    status: targetValidation === "Passed" ? "Requested" : "Blocked",
    confirmation: targetValidation === "Passed"
      ? "Retake request submitted for assessment operations review."
      : "Retake request blocked before request state changed.",
    auditEvent: targetValidation === "Passed" ? "assessment.retake_requested" : null,
    validationErrors,
    trace: "REQ-530:retake-request-workflow"
  };
}

export const assessmentAppealRequests: AssessmentAppealRequest[] = [
  {
    id: "appeal-request-cloud-pa",
    submissionId: "SUB-1042",
    assessmentId: "pa-cloud",
    course: "Cloud Architecture",
    assessment: "Performance assessment rubric decision",
    resultState: "Revision Needed",
    submittedAt: "2026-07-02",
    appealWindowClosesAt: "2026-07-12",
    policyWindowOpen: true,
    issueSummary: "Appeal cites the tradeoff criterion and attached architecture evidence for independent rubric review.",
    requiredEvidence: ["Official evaluator feedback", "Appeal rationale", "Disputed rubric criterion"],
    attachedEvidence: ["Official evaluator feedback", "Appeal rationale", "Disputed rubric criterion"],
    missingEvidence: [],
    policyBasis: "Appeal policy allows a request while the active appeal window is open and the disputed rubric evidence is attached.",
    studentAction: "Request appeal",
    trace: "REQ-531:appeal-request-workflow"
  },
  {
    id: "appeal-request-security-pa",
    submissionId: "SUB-2088",
    assessmentId: "pa-security",
    course: "Managing Cloud Security",
    assessment: "Performance assessment prerequisite decision",
    resultState: "Revision Needed",
    submittedAt: "2026-06-20",
    appealWindowClosesAt: "2026-06-30",
    policyWindowOpen: false,
    issueSummary: "Appeal request started after the policy window and without a disputed rubric criterion.",
    requiredEvidence: ["Official evaluator feedback", "Appeal rationale", "Disputed rubric criterion"],
    attachedEvidence: ["Official evaluator feedback"],
    missingEvidence: ["Appeal rationale", "Disputed rubric criterion"],
    policyBasis: "Appeal policy blocks the request after the appeal window closes or when required appeal evidence is incomplete.",
    studentAction: "Request appeal",
    trace: "REQ-531:appeal-request-workflow"
  }
];

export const assessmentAppealRequestTraceEvidence = [
  {
    capability: "Appeal request",
    evidence: "Assessment Center exposes a dedicated appeal request action for appealable result states with issue summary, source submission, policy window, and required evidence.",
    trace: "REQ-531:appeal-request-workflow"
  },
  {
    capability: "Appeal target validation",
    evidence: "Appeal requests return target validation status, validation errors, confirmation text, and audit-event intent before routing to independent review.",
    trace: "REQ-531:target-validation"
  }
];

export function requestAssessmentAppeal(requestId: string): AssessmentAppealRequestValidationResult {
  const request = assessmentAppealRequests.find((item) => item.id === requestId);
  const validationErrors = [
    request ? null : "Target appeal request was not found.",
    request && !["Revision Needed", "Not Passed"].includes(request.resultState) ? "Only appealable assessment result states can request an appeal." : null,
    request && !request.policyWindowOpen ? `Appeal window closed on ${request.appealWindowClosesAt}.` : null,
    request && request.missingEvidence.length > 0 ? `Missing appeal evidence: ${request.missingEvidence.join(", ")}.` : null
  ].filter((error): error is string => error !== null);
  const targetValidation = validationErrors.length === 0 ? "Passed" : "Blocked";

  return {
    id: `assessment-appeal-request-${requestId}`,
    requestId,
    submissionId: request?.submissionId ?? "unknown-submission",
    assessmentId: request?.assessmentId ?? "unknown-assessment",
    course: request?.course ?? "Unknown assessment",
    action: "assessment.appeal_requested",
    actor: "student:Avery",
    targetValidation,
    status: targetValidation === "Passed" ? "Requested" : "Blocked",
    confirmation: targetValidation === "Passed"
      ? "Appeal request submitted for independent review routing."
      : "Appeal request blocked before request state changed.",
    auditEvent: targetValidation === "Passed" ? "assessment.appeal_requested" : null,
    validationErrors,
    trace: "REQ-531:appeal-request-workflow"
  };
}

export function startAssessmentPolicyFlow(policyRequestId: string): AssessmentPolicyFlowStartValidationResult {
  const policyRequest = assessmentPolicyRequestOptions.find((item) => item.id === policyRequestId);
  const missingPolicyRequest = policyRequest ? null : "Target policy request option was not found.";
  const unavailablePolicyRequest = policyRequest && !policyRequest.permitted ? "Assessment policy does not permit this flow for the current result state." : null;
  const missingTargetRequest = policyRequest && !policyRequest.targetRequestId ? "Policy request option is missing a target request flow." : null;

  if (missingPolicyRequest || unavailablePolicyRequest || missingTargetRequest || !policyRequest?.targetRequestId) {
    const validationErrors = [missingPolicyRequest, unavailablePolicyRequest, missingTargetRequest].filter(
      (error): error is string => error !== null
    );

    return {
      id: `assessment-policy-flow-start-${policyRequestId}`,
      policyRequestId,
      targetRequestId: policyRequest?.targetRequestId ?? null,
      course: policyRequest?.course ?? "Unknown assessment",
      requestType: policyRequest?.requestType ?? "Unknown",
      action: "assessment.policy_flow_started",
      actor: "student:Avery",
      targetValidation: "Blocked",
      status: "Blocked",
      confirmation: "Policy flow was blocked before request state changed.",
      auditEvent: null,
      validationErrors,
      downstreamAction: null,
      downstreamTrace: null,
      trace: "REQ-278:policy-flow-start"
    };
  }

  const downstreamResult = policyRequest.requestType === "Retake"
    ? requestAssessmentRetake(policyRequest.targetRequestId)
    : requestAssessmentAppeal(policyRequest.targetRequestId);

  return {
    id: `assessment-policy-flow-start-${policyRequestId}`,
    policyRequestId,
    targetRequestId: policyRequest.targetRequestId,
    course: policyRequest.course,
    requestType: policyRequest.requestType,
    action: "assessment.policy_flow_started",
    actor: "student:Avery",
    targetValidation: downstreamResult.targetValidation,
    status: downstreamResult.targetValidation === "Passed" ? "Started" : "Blocked",
    confirmation: downstreamResult.targetValidation === "Passed"
      ? `${policyRequest.requestType} flow started from policy-permitted action.`
      : `${policyRequest.requestType} flow blocked by downstream target validation.`,
    auditEvent: downstreamResult.targetValidation === "Passed" ? "assessment.policy_flow_started" : null,
    validationErrors: downstreamResult.validationErrors,
    downstreamAction: downstreamResult.action,
    downstreamTrace: downstreamResult.trace,
    trace: "REQ-278:policy-flow-start"
  };
}

export const assessmentPolicyRuleDecisions: AssessmentPolicyRuleDecision[] = [
  {
    id: "rule-linux-oa-retake",
    course: "Linux Foundations",
    assessment: "Objective assessment attempt 1",
    requestType: "Retake",
    attemptNumber: 1,
    maxAttemptsWithoutApproval: 2,
    submittedAt: "2026-07-01",
    nextEligibleAt: "2026-07-03",
    waitPeriod: "48 hours after the last not-passed result",
    approvalStatus: "Not required",
    remediationStatus: "Completed",
    remediation: "Mentor coaching plan acknowledged and shell workflow lab completed.",
    decision: "Allowed",
    decisionReason: "Attempt count is within the policy limit, the wait period has elapsed, no approval is required, and remediation is complete.",
    appliedRules: {
      attemptCount: "Attempt 1 of 2 retakes allowed without approval.",
      waitPeriod: "48-hour wait elapsed before the next eligible date.",
      approval: "Additional approval is not required until a third attempt.",
      remediation: "Required coaching and practice remediation are complete."
    }
  },
  {
    id: "rule-security-oa-retake",
    course: "Managing Cloud Security",
    assessment: "Objective assessment attempt 3",
    requestType: "Retake",
    attemptNumber: 3,
    maxAttemptsWithoutApproval: 2,
    submittedAt: "2026-07-02",
    nextEligibleAt: "2026-07-09",
    waitPeriod: "7 days after a third not-passed result",
    approvalStatus: "Pending",
    remediationStatus: "Required",
    remediation: "Instructor remediation plan and mentor retake approval are required before another attempt.",
    decision: "Blocked",
    decisionReason: "Attempt count exceeds the no-approval limit, the wait period is still active, approval is pending, and remediation is not complete.",
    appliedRules: {
      attemptCount: "Attempt 3 exceeds the 2-attempt no-approval limit.",
      waitPeriod: "7-day wait must finish before another attempt can be scheduled.",
      approval: "Mentor or assessment operations approval is pending.",
      remediation: "Required instructor remediation is still open."
    }
  },
  {
    id: "rule-cloud-pa-appeal",
    course: "Cloud Architecture",
    assessment: "Performance assessment rubric decision",
    requestType: "Appeal",
    attemptNumber: 1,
    maxAttemptsWithoutApproval: 2,
    submittedAt: "2026-07-02",
    nextEligibleAt: "2026-07-02",
    waitPeriod: "No wait when appeal is inside the active review window",
    approvalStatus: "Approved",
    remediationStatus: "Completed",
    remediation: "Student acknowledged evaluator feedback and attached the disputed rubric evidence.",
    decision: "Allowed",
    decisionReason: "Appeal is inside the active review window with required approval and remediation evidence attached.",
    appliedRules: {
      attemptCount: "Attempt count does not block an appeal review.",
      waitPeriod: "No appeal wait applies while the review window is active.",
      approval: "Assessment faculty approval is recorded.",
      remediation: "Required feedback acknowledgement and appeal evidence are complete."
    }
  }
];

export const assessmentPolicyRuleTraceEvidence = [
  {
    capability: "Attempt count rule application",
    evidence: "Assessment Center evaluates the current attempt number against the policy limit before allowing another retake or appeal action.",
    trace: "REQ-094:attempt-count"
  },
  {
    capability: "Wait-period rule application",
    evidence: "Assessment Center shows the next eligible date and blocks requests while the configured wait period is still active.",
    trace: "REQ-094:wait-period"
  },
  {
    capability: "Approval rule application",
    evidence: "Assessment Center distinguishes not-required, pending, and approved policy approvals before enabling assessment policy actions.",
    trace: "REQ-094:approvals"
  },
  {
    capability: "Required remediation rule application",
    evidence: "Assessment Center requires coaching, instructor remediation, or appeal evidence to be complete before policy actions proceed.",
    trace: "REQ-094:required-remediation"
  }
];

export const assessmentPolicyRuleConfigs: AssessmentPolicyRuleConfig[] = [
  {
    id: "policy-config-objective-retake",
    name: "Objective assessment retake",
    assessmentType: "Objective",
    requestType: "Retake",
    maxAttemptsWithoutApproval: 2,
    waitPeriodDays: 2,
    approvalRequiredAfterAttempt: 3,
    remediationRequired: true,
    activeAppealWindowDays: 14,
    owner: "Assessment operations",
    status: "Active",
    lastUpdated: "July 3, 2026",
    changeSummary: "Requires coaching remediation and approval after the second unsuccessful attempt.",
    trace: "REQ-205:assessment-policy-rule-config"
  },
  {
    id: "policy-config-performance-appeal",
    name: "Performance assessment appeal",
    assessmentType: "Performance",
    requestType: "Appeal",
    maxAttemptsWithoutApproval: 2,
    waitPeriodDays: 0,
    approvalRequiredAfterAttempt: 1,
    remediationRequired: true,
    activeAppealWindowDays: 10,
    owner: "Assessment faculty",
    status: "Active",
    lastUpdated: "July 3, 2026",
    changeSummary: "Permits appeal review while the configured appeal window is active and evidence is attached.",
    trace: "REQ-205:assessment-policy-rule-config"
  },
  {
    id: "policy-config-certification-retake",
    name: "Certification retake exception",
    assessmentType: "Certification",
    requestType: "Retake",
    maxAttemptsWithoutApproval: 1,
    waitPeriodDays: 7,
    approvalRequiredAfterAttempt: 2,
    remediationRequired: true,
    activeAppealWindowDays: 7,
    owner: "External assessment operations",
    status: "Draft",
    lastUpdated: "July 3, 2026",
    changeSummary: "Draft vendor-aligned policy for certification retake wait periods and approval gates.",
    trace: "REQ-205:assessment-policy-rule-config"
  }
];

export const policyRuleVersions: PolicyRuleVersion[] = [
  {
    id: "policy-version-objective-retake-v2",
    ruleId: "policy-config-objective-retake",
    version: "v2.1",
    status: "Active",
    effectiveDate: "July 3, 2026",
    createdBy: "Assessment operations",
    changeSummary: "Requires coaching remediation and approval after the second unsuccessful attempt.",
    trace: "REQ-321:policy-rule-version"
  },
  {
    id: "policy-version-objective-retake-v1",
    ruleId: "policy-config-objective-retake",
    version: "v2.0",
    status: "Superseded",
    effectiveDate: "June 1, 2026",
    createdBy: "Assessment operations",
    changeSummary: "Established the objective assessment retake wait-period baseline.",
    trace: "REQ-321:policy-rule-version"
  },
  {
    id: "policy-version-performance-appeal-v1",
    ruleId: "policy-config-performance-appeal",
    version: "v1.4",
    status: "Active",
    effectiveDate: "July 3, 2026",
    createdBy: "Assessment faculty",
    changeSummary: "Permits appeal review while the configured appeal window is active and evidence is attached.",
    trace: "REQ-321:policy-rule-version"
  },
  {
    id: "policy-version-certification-retake-v1",
    ruleId: "policy-config-certification-retake",
    version: "v0.9",
    status: "Draft",
    effectiveDate: "July 5, 2026",
    createdBy: "External assessment operations",
    changeSummary: "Draft vendor-aligned policy for certification retake wait periods and approval gates.",
    trace: "REQ-321:policy-rule-version"
  }
];

export const policyRuleVersionTraceEvidence = [
  {
    capability: "Policy rule version catalog",
    evidence: "Admin console shows policy rule version history with version number, status, effective date, author, change summary, and linked rule.",
    trace: "REQ-321:policy-rule-version-catalog"
  },
  {
    capability: "Policy rule version creation",
    evidence: "Administrators can create a new draft policy rule version from the selected policy rule while preserving the prior version history.",
    trace: "REQ-321:policy-rule-version-create"
  },
  {
    capability: "Policy rule version trace",
    evidence: "Policy rule versions carry REQ-321 trace evidence so admin-created drafts and historical versions remain auditable.",
    trace: "REQ-321:policy-rule-version-trace"
  }
];

export const officialAcademicPolicyRuleGroups: OfficialAcademicPolicyRuleGroup[] = [
  {
    key: "retakes",
    title: "Retakes",
    summary: "Official retake eligibility requires a not-passed or revision-needed result, attempt limit clearance, a seven-day wait, and coaching or remediation readiness evidence.",
    rules: [
      {
        id: "retake_result_state",
        rule: "Attempt state must be not_passed or revision_needed.",
        enforcementTrace: "REQ-320:retake-appeal-rule-evaluation"
      },
      {
        id: "retake_attempt_limit",
        rule: "Attempt number must be 2 or lower for the standard retake path.",
        enforcementTrace: "REQ-320:retake-appeal-rule-evaluation"
      },
      {
        id: "retake_wait_period",
        rule: "Seven calendar days must elapse after the recorded result.",
        enforcementTrace: "REQ-320:retake-appeal-rule-evaluation"
      },
      {
        id: "retake_readiness_evidence",
        rule: "A coaching report or remediation evidence must exist before a retake request is eligible.",
        enforcementTrace: "REQ-320:retake-appeal-rule-evaluation"
      }
    ]
  },
  {
    key: "appeals",
    title: "Appeals",
    summary: "Official appeal eligibility requires an appealable official result, an active 14-day window, no already-active appeal, and independent review routing.",
    rules: [
      {
        id: "appealable_result_state",
        rule: "Attempt state must be passed, not_passed, or revision_needed.",
        enforcementTrace: "REQ-320:retake-appeal-rule-evaluation"
      },
      {
        id: "appeal_window",
        rule: "Appeals must be requested within 14 days of the recorded result.",
        enforcementTrace: "REQ-320:retake-appeal-rule-evaluation"
      },
      {
        id: "active_appeal_blocker",
        rule: "A new appeal cannot open while the attempt is already appealed.",
        enforcementTrace: "REQ-320:retake-appeal-rule-evaluation"
      },
      {
        id: "independent_review",
        rule: "Appeal review must be assigned to a reviewer separate from the original evaluator.",
        enforcementTrace: "REQ-118:appeal-independent-review"
      }
    ]
  },
  {
    key: "course_acceleration",
    title: "Course acceleration",
    summary: "Official acceleration requires readiness evidence, mentor review, and auditable degree-plan history before the target course enters the active plan.",
    rules: [
      {
        id: "readiness_signal",
        rule: "Acceleration requests require demonstrated readiness for the target course.",
        enforcementTrace: "REQ-055:self-enrollment-policy-prevention"
      },
      {
        id: "mentor_review",
        rule: "Mentors approve, deny, or modify acceleration requests before the course enters the active plan.",
        enforcementTrace: "REQ-053:mentor-acceleration-request-review"
      },
      {
        id: "degree_plan_audit",
        rule: "Approved acceleration changes are recorded as degree-plan history with previous and new states.",
        enforcementTrace: "REQ-532:mentor-term-planning-acceleration-approvals"
      }
    ]
  },
  {
    key: "term_planning",
    title: "Term planning",
    summary: "Official term planning preserves active-program, prerequisite, term-sequence, and mentor-authorization policy gates.",
    rules: [
      {
        id: "program_requirement",
        rule: "Planned courses must belong to the student's active program.",
        enforcementTrace: "REQ-295:program-rule-enforcement"
      },
      {
        id: "prerequisite_completion",
        rule: "Prerequisite requirements must be completed or waived before enrollment opens.",
        enforcementTrace: "REQ-295:prerequisite-program-rule-enforcement"
      },
      {
        id: "term_sequence",
        rule: "Future-term and unscheduled courses require sequence clearance or mentor placement.",
        enforcementTrace: "REQ-303:policy-engine-eligibility-decisions"
      },
      {
        id: "mentor_authorization",
        rule: "Mentor term-plan modifications require mentor authorization and an auditable reason.",
        enforcementTrace: "REQ-250:mentor-authorized-term-plan-modification"
      }
    ]
  },
  {
    key: "assessment_eligibility",
    title: "Assessment eligibility",
    summary: "Official assessment eligibility opens only after enrollment, course readiness, assessment catalog, and active-attempt checks pass.",
    rules: [
      {
        id: "degree_plan_enrollment_allowed",
        rule: "The course must pass degree-plan enrollment eligibility checks.",
        enforcementTrace: "REQ-318:assessment-eligibility-evaluation"
      },
      {
        id: "course_ready_for_assessment",
        rule: "Course status must be active or ready_for_assessment.",
        enforcementTrace: "REQ-318:assessment-eligibility-evaluation"
      },
      {
        id: "supported_assessment_type",
        rule: "The assessment type must be supported by the catalog.",
        enforcementTrace: "REQ-318:assessment-eligibility-evaluation"
      },
      {
        id: "active_attempt_blocker",
        rule: "No scheduled, in-progress, submitted, scoring, or appealed attempt may already be active.",
        enforcementTrace: "REQ-318:assessment-eligibility-evaluation"
      }
    ]
  }
];

export const officialAcademicPolicyTraceEvidence = [
  {
    capability: "Official academic policy rules",
    evidence: "Admin governance shows official retake, appeal, course acceleration, term planning, and assessment eligibility rules from the academic policy catalog.",
    trace: "REQ-629:official-academic-policy-rules"
  },
  {
    capability: "Target validation",
    evidence: "Target validation passes when all five required official policy domains are present with rule-level enforcement traces.",
    trace: "REQ-629:target-validation"
  },
  {
    capability: "Requirement trace evidence",
    evidence: "The official policy catalog links REQ-629 to the existing policy-engine, appeal-review, acceleration, term-planning, and assessment-eligibility traces.",
    trace: "REQ-629:trace-evidence"
  }
];

export const assessmentPolicyConfigurationTraceEvidence = [
  {
    capability: "Assessment policy rule configuration",
    evidence: "Admin console exposes assessment policy rule records with request type, assessment type, attempt, wait-period, approval, remediation, appeal-window, owner, and status fields.",
    trace: "REQ-205:policy-rule-configuration"
  },
  {
    capability: "Assessment policy rule validation",
    evidence: "Admin policy rule edits validate required labels, owners, non-negative waits, positive attempt limits, and approval thresholds before saving.",
    trace: "REQ-205:policy-rule-validation"
  },
  {
    capability: "Assessment policy trace governance",
    evidence: "Configured assessment policy rules carry REQ-205 trace evidence for auditability from admin configuration through policy decisions.",
    trace: "REQ-205:policy-rule-trace"
  }
];

export const assessmentAppealReviews: AssessmentAppealReview[] = [
  {
    id: "APR-3107",
    submissionId: "SUB-1042",
    course: "Cloud Architecture",
    assessment: "Architecture design task",
    studentName: student.name,
    originalEvaluator: "Priya Shah",
    independentReviewer: "Owen Brooks",
    reviewerRole: "Assessment operations appeal reviewer",
    status: "Independent Review",
    submittedAt: "2026-07-02 12:08 PM ET",
    dueAt: "2026-07-05 5:00 PM ET",
    issueSummary: "Student appealed the tradeoff criterion decision and supplied a rubric citation for independent review.",
    policyBasis: "Appeal policy permits an independent reviewer when the submitted issue concerns scoring consistency or rubric application.",
    independenceControls: [
      "Reviewer cannot be the original evaluator",
      "Original rubric scores and appeal rationale are retained",
      "Decision requires reason, timestamp, and audit event"
    ],
    reviewSteps: [
      {
        label: "Capture appeal request",
        owner: "Student portal",
        status: "Complete",
        evidence: "assessment.appeal_requested captured issue summary, policy basis, and source submission."
      },
      {
        label: "Assign independent reviewer",
        owner: "Assessment operations",
        status: "Complete",
        evidence: "Owen Brooks is assigned separately from original evaluator Priya Shah."
      },
      {
        label: "Independent rubric review",
        owner: "Appeal reviewer",
        status: "In Review",
        evidence: "Reviewer compares rubric criteria, artifacts, coaching report, and original evaluation notes."
      },
      {
        label: "Record appeal decision",
        owner: "Appeal reviewer",
        status: "Pending",
        evidence: "Allowed decisions preserve or revise the result with decision rationale and audit trail."
      }
    ],
    allowedDecisions: ["Uphold original result", "Revise result", "Escalate to academic operations"],
    auditTrail: ["assessment.appeal_requested", "assessment.result_received", "assessment.coaching_report_available"],
    trace: "REQ-118:appeal-independent-review"
  }
];

export const assessmentAppealReviewTraceEvidence = [
  {
    capability: "Appeal workflow",
    evidence: "Assessment appeals are represented with source submission, issue summary, policy basis, due date, status, steps, allowed decisions, and audit trail.",
    trace: "REQ-118:appeal-workflow"
  },
  {
    capability: "Independent reviewer assignment",
    evidence: "Appeal records retain the original evaluator and assign a separate reviewer with independence controls that prevent the original evaluator from deciding the appeal.",
    trace: "REQ-118:independent-reviewer"
  },
  {
    capability: "Appeal decision controls",
    evidence: "Independent reviewers can uphold, revise, or escalate the appeal only after review steps preserve rationale, timestamps, and audit evidence.",
    trace: "REQ-118:appeal-decision-controls"
  }
];

export const fullAssessmentAppealWorkflows: FullAssessmentAppealWorkflow[] = [
  {
    id: "appeal-workflow-cloud-pa",
    requestId: "appeal-request-cloud-pa",
    reviewId: "APR-3107",
    submissionId: "SUB-1042",
    course: "Cloud Architecture",
    assessment: "Architecture design task",
    studentName: student.name,
    resultState: "Appealed",
    status: "Independent Review",
    targetValidation: "Passed",
    policyWindow: "Submitted 2026-07-02; closes 2026-07-12",
    requiredEvidence: ["Official evaluator feedback", "Appeal rationale", "Disputed rubric criterion"],
    attachedEvidence: ["Official evaluator feedback", "Appeal rationale", "Disputed rubric criterion"],
    stages: [
      {
        label: "Validate appeal request",
        owner: "Student portal",
        status: "Complete",
        auditEvent: "assessment.appeal_requested",
        evidence: "Target validation passed for appealable result state, open appeal window, and complete appeal evidence."
      },
      {
        label: "Route independent review",
        owner: "Assessment operations",
        status: "Complete",
        auditEvent: "assessment.appeal_reviewer_assigned",
        evidence: "APR-3107 assigned to Owen Brooks, who is separate from original evaluator Priya Shah."
      },
      {
        label: "Complete independent review",
        owner: "Appeal reviewer",
        status: "In Review",
        auditEvent: "assessment.appeal_reviewed",
        evidence: "Reviewer compares source submission, rubric criteria, original feedback, and student rationale without restricted assessment content."
      },
      {
        label: "Record decision and notify",
        owner: "Appeal reviewer",
        status: "Pending",
        auditEvent: "assessment.appeal_decision_recorded",
        evidence: "Decision record updates the assessment result state, sends student and mentor notifications, and closes the appeal audit trail."
      }
    ],
    decisionRecord: {
      decision: "Revise result",
      reasonCode: "rubric_revision_required",
      outcomeState: "Revision Needed",
      recordedBy: "Owen Brooks",
      recordedAt: "Pending independent review completion"
    },
    notifications: [
      {
        recipient: "Student",
        channel: "Student portal",
        status: "Pending",
        message: "Appeal decision and next assessment action will be posted after independent review."
      },
      {
        recipient: "Mentor",
        channel: "Email",
        status: "Pending",
        message: "Mentor receives appeal outcome context without restricted assessment content."
      },
      {
        recipient: "Assessment operations",
        channel: "Student portal",
        status: "Sent",
        message: "Operations queue tracks reviewer assignment, due date, and unresolved decision step."
      }
    ],
    closureChecklist: [
      "Decision reason code recorded",
      "Result state updated",
      "Student-visible outcome notification queued",
      "Audit trail retained"
    ],
    trace: "REQ-516:full-appeal-workflow"
  }
];

export const fullAssessmentAppealWorkflowTraceEvidence = [
  {
    capability: "Full appeal workflow",
    evidence: "Assessment Center links appeal request validation, policy window evidence, independent reviewer routing, review steps, decision recording, notifications, and closure checklist into one appeal lifecycle.",
    trace: "REQ-516:full-appeal-workflow"
  },
  {
    capability: "Appeal lifecycle controls",
    evidence: "The appeal lifecycle preserves source submission, original evaluator separation, audit events, decision reason code, outcome state, and restricted-content-safe notifications.",
    trace: "REQ-516:appeal-lifecycle-controls"
  },
  {
    capability: "Full appeal target validation",
    evidence: "REQ-516 target validation requires the workflow to expose passed target validation and complete request, review, decision, notification, trace evidence, and route-scoped rendering checks.",
    trace: "REQ-516:target-validation"
  }
];

export const assessmentArtifactSubmissionTraceEvidence = [
  {
    capability: "File uploader",
    evidence: "Assessment Center provides a keyboard-accessible multi-file uploader with selected-file feedback, validation messaging, and submit controls bound to assessment artifact submissions.",
    trace: "REQ-458:file-uploader"
  },
  {
    capability: "File uploader target validation",
    evidence: "The uploader reuses assessment artifact validation for supported file types, per-file size limits, required submission ID, and complete artifact packages before enabling submission.",
    trace: "REQ-458:target-validation"
  },
  {
    capability: "File uploader trace evidence",
    evidence: "Uploader controls render REQ-458 trace evidence in the Assessment Center alongside submitted artifact state and validation results.",
    trace: "REQ-458:trace-evidence"
  },
  {
    capability: "Upload progress and recoverable errors",
    evidence: "Assessment artifact upload controls expose selected, interrupted, and complete progress states, preserve selected files after recoverable connection failures, and provide a retry action.",
    trace: "REQ-596:upload-progress-recovery"
  },
  {
    capability: "Upload progress target validation",
    evidence: "Target validation covers upload progress rendering, recoverable error announcement, retry behavior, and REQ-596 trace evidence in the Assessment Center.",
    trace: "REQ-596:target-validation"
  },
  {
    capability: "Upload progress trace evidence",
    evidence: "REQ-596 is recorded in BuildLoop requirement traceability and rendered with the assessment artifact uploader evidence.",
    trace: "REQ-596:trace-evidence"
  },
  {
    capability: "Submission upload",
    evidence: "Assessment Center submission upload accepts validated artifact files, persists the uploaded artifact names on the submission, and routes accepted submissions into evaluator review.",
    trace: "REQ-268:submission-upload"
  },
  {
    capability: "Performance artifact submission",
    evidence: "Assessment Center lets the student upload one or more performance assessment artifacts, then updates the submission status, submitted artifact list, and evaluator-ready queue state.",
    trace: "REQ-090:performance-artifact-submission"
  },
  {
    capability: "Student performance artifact submission",
    evidence: "Authenticated students can submit a validated performance assessment artifact package from the Assessment Center, with accepted artifacts persisted and routed for evaluator review.",
    trace: "REQ-521:student-performance-artifact-submission"
  },
  {
    capability: "Multiple assessment artifact upload",
    evidence: "Assessment Center and the performance workflow accept a multi-file artifact upload and persist every selected artifact name on the assessment submission.",
    trace: "REQ-109:multi-artifact-upload"
  },
  {
    capability: "Secure uploaded artifact storage",
    evidence: "Uploaded assessment artifacts are stored with encrypted object metadata, short-lived signed access URLs, retention policy dates, and clean malware scan status before evaluator review.",
    trace: "REQ-110:secure-artifact-storage"
  },
  {
    capability: "Artifact submission validation",
    evidence: "Assessment Center validates selected artifact file type, per-file size, required submission fields, and package completeness before routing performance submissions to evaluation.",
    trace: "REQ-111:artifact-submission-validation"
  },
  {
    capability: "Submission audit trail",
    evidence: "Submitting performance assessment artifacts records assessment.submitted and competency.state_changed evidence so the submission is traceable after upload.",
    trace: "REQ-090:submission-audit-trail"
  },
  {
    capability: "Evaluator queue assignment",
    evidence: "After a complete performance artifact package is accepted, the system assigns the submission to the performance evaluator queue with queue name, evaluator, assignment time, reason, and review-ready status.",
    trace: "REQ-112:evaluator-queue-assignment"
  }
];

export const performanceAssessmentUploadPrototypeTraceEvidence = [
  {
    capability: "Performance assessment upload prototype",
    evidence: "Assessment Center exposes a student-scoped performance assessment upload prototype with multi-file selection, selected artifact review, validation feedback, and evaluator-ready submission routing.",
    trace: "REQ-496:performance-assessment-upload-prototype"
  },
  {
    capability: "Performance upload target validation",
    evidence: "The prototype uses the shared assessment artifact validation policy for supported file types, per-file size limits, required submission ID, and complete artifact packages before submission.",
    trace: "REQ-496:target-validation"
  },
  {
    capability: "Performance upload trace evidence",
    evidence: "REQ-496 coverage is rendered in the Assessment Center trace evidence and recorded in BuildLoop requirement traceability for validation review.",
    trace: "REQ-496:trace-evidence"
  }
];

export const performanceAssessmentUploadTraceEvidence = [
  {
    capability: "Performance assessment upload",
    evidence: "Assessment Center provides a student-owned performance assessment upload workflow that accepts a validated multi-file artifact package and routes accepted submissions to evaluator review.",
    trace: "REQ-615:performance-assessment-upload"
  },
  {
    capability: "Performance assessment upload target validation",
    evidence: "REQ-615 target validation uses the shared artifact upload policy for supported file types, 25 MB per-file limits, required submission ID, and complete artifact packages before any submission state changes.",
    trace: "REQ-615:target-validation"
  },
  {
    capability: "Performance assessment upload trace evidence",
    evidence: "REQ-615 trace evidence is rendered in the Assessment Center and recorded in BuildLoop requirement traceability with unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-615:trace-evidence"
  }
];

export const rubricAnalyticsResultTraceEvidence = [
  {
    capability: "Rubric analytics result model",
    evidence: "Each rubric criterion result is stored as a structured analytics record with submission, assessment, course, student, generic criterion, competency, score, status, result state, source event, and trace metadata.",
    trace: "REQ-158:rubric-results-analytics"
  },
  {
    capability: "Rubric analytics synchronization",
    evidence: "Rubric score changes and finalized results keep the analytics result records aligned with the current criterion scores and evaluator outcome.",
    trace: "REQ-158:rubric-results-analytics-sync"
  },
  {
    capability: "Assessment item detail redaction",
    evidence: "Rubric analytics records use generic rubric and criterion labels so coaching analytics do not expose assessment item prompts, answer keys, item banks, or restricted assessment details.",
    trace: "REQ-375:assessment-item-details-redacted"
  }
];

export const structuredRubricScoringTraceEvidence = [
  {
    capability: "Structured rubric scoring",
    evidence: "Evaluator rubric review accepts criterion-level numeric scores, calculates the structured score total, and preserves criterion status and feedback with the submission.",
    trace: "REQ-113:structured-rubric-score"
  },
  {
    capability: "Score audit evidence",
    evidence: "Saving rubric criterion scores appends assessment.rubric_scored to the submission audit trail before the evaluator finalizes the assessment result.",
    trace: "REQ-113:rubric-score-audit"
  }
];

export const rubricDimensionScoringTraceEvidence = [
  {
    capability: "Rubric dimension scoring",
    evidence: "Evaluator rubric review exposes each rubric dimension as a scoreable control with numeric bounds, competency mapping, status, and feedback.",
    trace: "REQ-151:rubric-dimension-scoring"
  },
  {
    capability: "Dimension score persistence",
    evidence: "Saving a rubric dimension score updates the submission's dimension status, recalculates the total, and records assessment.rubric_scored audit evidence.",
    trace: "REQ-151:dimension-score-persistence"
  }
];

export const assessmentResultDeliveryTraceEvidence = [
  {
    capability: "Student evaluation result delivery",
    evidence: "When an evaluator finalizes a performance assessment, the system returns the evaluation result to the student in the portal with result state, coaching summary, competency impact, next action, and delivery timestamp.",
    trace: "REQ-115:evaluation-result-returned"
  }
];

export const coachingReportTraceEvidence = [
  {
    capability: "Coaching reports workflow",
    evidence: "The student Coaching Reports workflow summarizes available assessment coaching reports with report counts, next steps, recommendations, competency impact, improvement areas, and restricted-content controls.",
    trace: "REQ-270:coaching-reports-workflow"
  },
  {
    capability: "Coaching report screen",
    evidence: "Student navigation includes a Coaching Reports screen that lists available evaluator coaching reports by assessment submission.",
    trace: "REQ-120:coaching-report-screen"
  },
  {
    capability: "Student coaching actions",
    evidence: "Each report exposes the evaluator summary, strengths, and next steps so the student can act on assessment feedback.",
    trace: "REQ-120:student-coaching-actions"
  },
  {
    capability: "Competency impact",
    evidence: "Coaching reports show competency evidence states and source references tied to the reported assessment submission.",
    trace: "REQ-120:competency-impact"
  },
  {
    capability: "Improvement areas",
    evidence: "Each report identifies competency areas needing improvement so students can connect evaluator feedback to specific competency work.",
    trace: "REQ-122:competency-improvement-areas"
  },
  {
    capability: "Recommended actions",
    evidence: "Each report recommends learning units, resources, instructor support, or study actions that are tied to the reported assessment feedback.",
    trace: "REQ-123:coaching-report-recommendations"
  },
  {
    capability: "Restricted content guard",
    evidence: "The report screen uses student-facing summary, rubric feedback, competency states, audit events, and next actions without secure test items, answer keys, or restricted prompts.",
    trace: "REQ-120:restricted-content-guard"
  },
  {
    capability: "Assessment item detail redaction",
    evidence: "Student coaching reports use competency summaries, generic evidence guidance, and redacted recommendations instead of assessment item prompts, answer keys, item banks, or restricted assessment details.",
    trace: "REQ-375:assessment-item-details-redacted"
  }
];

export const authorizedCoachingReportTraceEvidence = [
  {
    capability: "Instructor coaching report access",
    evidence: "Instructor workbench exposes coaching report summaries, strengths, improvement areas, next steps, and recommendations for assigned assessment support.",
    trace: "REQ-125:instructor-authorized-coaching-report"
  },
  {
    capability: "Mentor coaching report access",
    evidence: "Mentor workbench exposes the same coaching report details so mentors can coordinate authorized student coaching and term-plan follow-up.",
    trace: "REQ-125:mentor-authorized-coaching-report"
  },
  {
    capability: "Role-scoped report API",
    evidence: "The evidence review API authorizes instructor and mentor roles and serializes the related coaching report when one is available.",
    trace: "REQ-125:role-scoped-coaching-report-api"
  },
  {
    capability: "Assessment item detail redaction",
    evidence: "Authorized coaching reports retain summary, competency, next-step, and recommendation value while excluding assessment item prompts, answer keys, item banks, and restricted assessment details.",
    trace: "REQ-375:assessment-item-details-redacted"
  }
];

export const instructorCompetencyGapReports = [
  {
    student: "Avery Johnson",
    course: "Cloud Architecture",
    competencyGap: "Document tradeoffs",
    gapStatus: "Needs coaching",
    assessmentReadiness: 62,
    readinessStatus: "Not ready",
    readinessSignal: "Revision artifact missing tradeoff rationale",
    coachingReport: "Cloud Architecture coaching report",
    reportSummary: "Evaluator feedback identifies tradeoff documentation as the active competency gap before resubmission.",
    recommendedCoaching: "Review data-tier failure modes and connect each tradeoff to the architecture rubric.",
    evidenceSource: "SUB-1042 coaching report",
    trace: "REQ-142:instructor-competency-gap-report"
  },
  {
    student: "Sam Rivera",
    course: "Linux Foundations",
    competencyGap: "Troubleshoot shell workflows",
    gapStatus: "Needs outreach",
    assessmentReadiness: 71,
    readinessStatus: "Needs practice",
    readinessSignal: "Failed objective attempt and low command-line lab activity",
    coachingReport: "Linux objective readiness coaching report",
    reportSummary: "Low lab activity and a failed attempt indicate command-line troubleshooting practice is needed before retake scheduling.",
    recommendedCoaching: "Assign the service configuration lab and schedule a troubleshooting review.",
    evidenceSource: "Objective readiness signal",
    trace: "REQ-142:instructor-gap-coaching-action"
  },
  {
    student: "Taylor Kim",
    course: "Managing Cloud Security",
    competencyGap: "Apply least privilege",
    gapStatus: "Blocked",
    assessmentReadiness: 48,
    readinessStatus: "Blocked",
    readinessSignal: "Prerequisite evidence is incomplete",
    coachingReport: "Cloud security prerequisite coaching report",
    reportSummary: "Prerequisite evidence is pending for least-privilege competency coaching.",
    recommendedCoaching: "Validate prerequisite evidence and route unresolved blockers to assessment support.",
    evidenceSource: "Prerequisite evidence review",
    trace: "REQ-142:instructor-gap-coaching-action"
  }
];

export const instructorCompetencyGapReportTraceEvidence = [
  {
    capability: "Instructor competency gaps",
    evidence: "Instructor workbench shows assigned learners' competency gaps with course context, status, evidence source, and coaching action.",
    trace: "REQ-142:instructor-competency-gap-report"
  },
  {
    capability: "Instructor coaching reports",
    evidence: "Each competency gap row names the coaching report or readiness signal instructors use to plan targeted support.",
    trace: "REQ-142:instructor-coaching-report-view"
  },
  {
    capability: "Gap coaching actions",
    evidence: "Gap records include recommended coaching actions so instructors can move from gap visibility to student support.",
    trace: "REQ-142:instructor-gap-coaching-action"
  },
  {
    capability: "Assessment readiness",
    evidence: "Instructor dashboard combines each competency gap with assessment readiness percentage, readiness status, and the signal driving that readiness assessment.",
    trace: "REQ-199:instructor-gap-readiness-dashboard"
  }
];

export type InstructorRecommendationKind = "Study plan" | "Resource";

export type InstructorRecommendation = {
  id: string;
  student: string;
  course: string;
  competency: string;
  instructor: string;
  kind: InstructorRecommendationKind;
  title: string;
  detail: string;
  studyPlanRationale: string;
  studyPlanSteps: string[];
  learnerOutcome: string;
  recommendedAt: string;
  status: "Draft" | "Sent";
  targetValidation: "Passed";
  trace: "REQ-143:instructor-study-plan-resource-recommendation";
};

export type InstructorStudentSupportAction = {
  id: string;
  student: string;
  course: string;
  competency: string;
  instructor: string;
  supportNeed: string;
  messageSubject: string;
  messageBody: string;
  meetingWindow: string;
  supportChannel: "Secure message" | "Video support session" | "Course messaging";
  status: "Ready";
  trace: "REQ-145:instructor-student-support-action";
};

export type InstructorSupportPlan = {
  id: string;
  student: string;
  course: string;
  instructor: string;
  supportTrigger: string;
  supportRoute: string;
  nextAction: string;
  coordinationNote: string;
  status: "Ready";
  trace: "REQ-257:instructor-support";
};

export const instructorRecommendationOptions: InstructorRecommendation[] = [
  {
    id: "rec-option-cloud-study-plan",
    student: "Avery Johnson",
    course: "Cloud Architecture",
    competency: "Document tradeoffs",
    instructor: "Dr. Elena Park",
    kind: "Study plan",
    title: "Architecture tradeoff revision plan",
    detail: "Complete a 3-step study plan: review the rubric, revise data-tier tradeoff notes, and submit questions before resubmission.",
    studyPlanRationale: "Evaluator feedback and competency gap evidence show Avery needs a sequenced revision plan before the next performance assessment submission.",
    studyPlanSteps: ["Review rubric criteria for tradeoff rationale", "Revise data-tier failure-mode notes", "Submit instructor questions before resubmission"],
    learnerOutcome: "Learner has a concrete revision path tied to the Document tradeoffs competency.",
    recommendedAt: "2026-07-03 09:15 AM ET",
    status: "Draft",
    targetValidation: "Passed",
    trace: "REQ-143:instructor-study-plan-resource-recommendation"
  },
  {
    id: "rec-option-linux-lab",
    student: "Sam Rivera",
    course: "Linux Foundations",
    competency: "Troubleshoot shell workflows",
    instructor: "Prof. Nia Brooks",
    kind: "Resource",
    title: "Service configuration lab",
    detail: "Use the service configuration lab and readiness quiz review to rebuild objective assessment readiness.",
    studyPlanRationale: "Readiness quiz and shell workflow signals indicate Sam needs hands-on practice before another objective assessment attempt.",
    studyPlanSteps: ["Complete service configuration lab", "Review missed readiness quiz objectives", "Confirm retake readiness with instructor"],
    learnerOutcome: "Learner receives a focused practice sequence that supports assessment readiness.",
    recommendedAt: "2026-07-03 09:20 AM ET",
    status: "Draft",
    targetValidation: "Passed",
    trace: "REQ-143:instructor-study-plan-resource-recommendation"
  },
  {
    id: "rec-option-security-guide",
    student: "Taylor Kim",
    course: "Managing Cloud Security",
    competency: "Apply least privilege",
    instructor: "Dr. Mateo Singh",
    kind: "Resource",
    title: "Least privilege scenario guide",
    detail: "Preview the least privilege scenario guide after prerequisite evidence is accepted so the next coaching session has a concrete resource.",
    studyPlanRationale: "Prerequisite evidence is still blocked, so Taylor needs a conditional study sequence that starts after evidence acceptance.",
    studyPlanSteps: ["Wait for prerequisite evidence acceptance", "Preview least privilege scenarios", "Bring scenario notes to the coaching session"],
    learnerOutcome: "Learner sees the next study-plan steps without bypassing prerequisite evidence review.",
    recommendedAt: "2026-07-03 09:25 AM ET",
    status: "Draft",
    targetValidation: "Passed",
    trace: "REQ-143:instructor-study-plan-resource-recommendation"
  }
];

export const seededInstructorRecommendations: InstructorRecommendation[] = [
  {
    ...instructorRecommendationOptions[0],
    id: "rec-sent-cloud-study-plan",
    recommendedAt: "2026-07-03 08:45 AM ET",
    status: "Sent"
  }
];

export const instructorRecommendationTraceEvidence = [
  {
    capability: "Study plan recommendation",
    evidence: "Instructor workbench lets instructors send a study plan recommendation to an assigned learner with student, course, competency, instructor, and next-step detail.",
    trace: "REQ-143:instructor-study-plan-recommendation"
  },
  {
    capability: "Resource recommendation",
    evidence: "Instructor workbench lets instructors send resource recommendations tied to assigned course competencies and learner support signals.",
    trace: "REQ-143:instructor-resource-recommendation"
  },
  {
    capability: "Recommendation audit trail",
    evidence: "Each instructor recommendation is saved with sent status and emits the instructor.study_plan_recommended canonical event for traceable delivery.",
    trace: "REQ-143:recommendation-audit-trail"
  }
];

export const instructorStudyPlanRecommendationTraceEvidence = [
  {
    capability: "Instructor study-plan recommendations",
    evidence: "Instructor workbench exposes assigned-learner study-plan recommendations with course, competency, rationale, sequenced steps, and expected learner outcome.",
    trace: "REQ-533:instructor-study-plan-recommendations"
  },
  {
    capability: "Study-plan target validation",
    evidence: "Every instructor recommendation option carries targetValidation=Passed before it is offered for delivery.",
    trace: "REQ-533:target-validation"
  },
  {
    capability: "Role-scoped recommendation workflow",
    evidence: "Study-plan recommendations live in the instructor route and use assigned learner context rather than global role switching.",
    trace: "REQ-533:role-scoped-instructor-workflow"
  }
];

export type AiMentorInstructorAssistReview = {
  id: string;
  student: string;
  course: string;
  competency: string;
  assistRole: "Instructor assist" | "Mentor assist";
  generatedDraft: string;
  evidenceSignals: string[];
  humanReviewer: string;
  reviewDecision: "Pending human review";
  releaseControl: "Hold from student until approved";
  approvedAction: string;
  auditEvent: string;
  targetValidation: "Passed";
  trace: "REQ-545:ai-mentor-instructor-assist";
};

export const aiMentorInstructorAssistReviews: AiMentorInstructorAssistReview[] = [
  {
    id: "ai-assist-cloud-tradeoffs",
    student: "Avery Johnson",
    course: "Cloud Architecture",
    competency: "Document tradeoffs",
    assistRole: "Instructor assist",
    generatedDraft: "Suggest a focused tradeoff revision plan that asks Avery to compare data-tier failure modes before resubmission.",
    evidenceSignals: [
      "Evaluator feedback requests stronger tradeoff rationale",
      "Cloud Architecture coaching report is available to the instructor",
      "Student has submitted performance assessment evidence"
    ],
    humanReviewer: "Dr. Elena Park",
    reviewDecision: "Pending human review",
    releaseControl: "Hold from student until approved",
    approvedAction: "Approve instructor assist",
    auditEvent: "ai_assist.instructor_review_required",
    targetValidation: "Passed",
    trace: "REQ-545:ai-mentor-instructor-assist"
  },
  {
    id: "ai-assist-linux-prereq",
    student: "Sam Rivera",
    course: "Linux Foundations",
    competency: "Troubleshoot shell workflows",
    assistRole: "Mentor assist",
    generatedDraft: "Prepare mentor outreach that connects the Linux service lab to the blocked Managing Cloud Security prerequisite.",
    evidenceSignals: [
      "Assessment readiness is below scheduling threshold",
      "Managing Cloud Security remains blocked by Linux evidence",
      "Mentor follow-up task is open for prerequisite progress"
    ],
    humanReviewer: "Morgan Lee",
    reviewDecision: "Pending human review",
    releaseControl: "Hold from student until approved",
    approvedAction: "Approve mentor assist",
    auditEvent: "ai_assist.mentor_review_required",
    targetValidation: "Passed",
    trace: "REQ-545:ai-mentor-instructor-assist"
  }
];

export const aiMentorInstructorAssistTraceEvidence = [
  {
    capability: "AI mentor/instructor assist",
    evidence: "Instructor workbench shows AI-generated support drafts for instructor and mentor assistance with learner, course, competency, draft guidance, and evidence signals.",
    trace: "REQ-545:ai-mentor-instructor-assist"
  },
  {
    capability: "Human review gate",
    evidence: "Every AI assist draft stays pending human review, identifies the responsible reviewer, and is held from student visibility until staff approval.",
    trace: "REQ-545:human-review-gate"
  },
  {
    capability: "Assist target validation",
    evidence: "REQ-545 target validation requires unit, accessibility, end-to-end, typecheck, lint, test, and build verification before completion.",
    trace: "REQ-545:target-validation"
  }
];

export const instructorStudentSupportActions: InstructorStudentSupportAction[] = [
  {
    id: "support-action-cloud-tradeoffs",
    student: "Avery Johnson",
    course: "Cloud Architecture",
    competency: "Document tradeoffs",
    instructor: "Dr. Elena Park",
    supportNeed: "Evaluator feedback shows the tradeoff rationale needs instructor review before resubmission.",
    messageSubject: "Architecture tradeoff revision support",
    messageBody: "Send focused guidance on data-tier failure modes, rubric alignment, and the next resubmission checkpoint.",
    meetingWindow: "Today 4:00 PM ET",
    supportChannel: "Secure message",
    status: "Ready",
    trace: "REQ-145:instructor-student-support-action"
  },
  {
    id: "support-action-linux-retake",
    student: "Sam Rivera",
    course: "Linux Foundations",
    competency: "Troubleshoot shell workflows",
    instructor: "Prof. Nia Brooks",
    supportNeed: "Retake readiness depends on reviewing service configuration lab evidence with the course instructor.",
    messageSubject: "Linux retake readiness check-in",
    messageBody: "Send next steps for lab review, readiness quiz follow-up, and assessment retake preparation.",
    meetingWindow: "Tomorrow 11:30 AM ET",
    supportChannel: "Video support session",
    status: "Ready",
    trace: "REQ-145:instructor-student-support-action"
  },
  {
    id: "support-action-security-prereq",
    student: "Taylor Kim",
    course: "Managing Cloud Security",
    competency: "Apply least privilege",
    instructor: "Dr. Mateo Singh",
    supportNeed: "Prerequisite evidence is blocked and needs a scheduled instructor support review.",
    messageSubject: "Least privilege prerequisite support",
    messageBody: "Send prerequisite evidence guidance and confirm what to prepare before the support session.",
    meetingWindow: "Friday 2:00 PM ET",
    supportChannel: "Course messaging",
    status: "Ready",
    trace: "REQ-145:instructor-student-support-action"
  }
];

export const instructorStudentSupportActionTraceEvidence = [
  {
    capability: "Instructor student messaging",
    evidence: "Instructor workbench lets an assigned instructor send a scoped support message to a student with course, competency, support need, subject, and message detail.",
    trace: "REQ-145:instructor-message-student"
  },
  {
    capability: "Instructor support scheduling",
    evidence: "Instructor workbench lets an assigned instructor schedule a support session with a student using the suggested meeting window and support channel.",
    trace: "REQ-145:instructor-schedule-support"
  },
  {
    capability: "Student support action trace",
    evidence: "Each instructor support action remains tied to the assigned student, instructor, course, competency, support need, and REQ-145 trace evidence.",
    trace: "REQ-145:support-action-trace"
  }
];

export const instructorSupportPlans: InstructorSupportPlan[] = [
  {
    id: "instructor-support-plan-cloud",
    student: "Avery Johnson",
    course: "Cloud Architecture",
    instructor: "Dr. Elena Park",
    supportTrigger: "Revision artifact missing tradeoff rationale",
    supportRoute: "Secure message plus video support session",
    nextAction: "Review data-tier failure modes before resubmission.",
    coordinationNote: "Keep mentor informed if the resubmission checkpoint moves past Jul 8.",
    status: "Ready",
    trace: "REQ-257:instructor-support"
  },
  {
    id: "instructor-support-plan-linux",
    student: "Sam Rivera",
    course: "Linux Foundations",
    instructor: "Prof. Nia Brooks",
    supportTrigger: "Failed objective attempt and low command-line lab activity",
    supportRoute: "Service configuration lab review",
    nextAction: "Confirm retake readiness evidence before scheduling opens.",
    coordinationNote: "Share approval state with the assessment access workflow.",
    status: "Ready",
    trace: "REQ-257:instructor-support"
  },
  {
    id: "instructor-support-plan-security",
    student: "Taylor Kim",
    course: "Managing Cloud Security",
    instructor: "Dr. Mateo Singh",
    supportTrigger: "Prerequisite evidence is incomplete",
    supportRoute: "Course messaging and prerequisite evidence review",
    nextAction: "Validate least-privilege prerequisite artifacts.",
    coordinationNote: "Route unresolved evidence blockers to assessment support.",
    status: "Ready",
    trace: "REQ-257:instructor-support"
  }
];

export const instructorSupportTraceEvidence = [
  {
    capability: "Instructor support workflow",
    evidence: "Instructor workbench consolidates assigned learner support triggers, the responsible instructor, support route, next action, and coordination note in a dedicated support plan.",
    trace: "REQ-257:instructor-support"
  },
  {
    capability: "Support coordination",
    evidence: "Instructor support plans connect competency gap signals, recommendation options, retake readiness, and student messaging into one workflow without exposing unrelated learners.",
    trace: "REQ-257:support-coordination"
  }
];

export const revisionResubmissionTraceEvidence = [
  {
    capability: "Allowed revision resubmission",
    evidence: "When evaluator feedback marks a performance submission as Revision Needed and revision is allowed, the student can upload revised artifacts and resubmit them to the evaluator queue.",
    trace: "REQ-116:revision-resubmission-allowed"
  },
  {
    capability: "Blocked revision resubmission",
    evidence: "Revision resubmission is rejected unless the submission is in Revision Needed state with an explicit allowed revision permission.",
    trace: "REQ-116:revision-resubmission-guard"
  }
];

export const submissionVersionTraceEvidence = [
  {
    capability: "Submission version history",
    evidence: "Every accepted assessment submission and revision resubmission keeps an ordered version record with version number, submitted timestamp, artifact references, source reference, correlation id, status, and change reason.",
    trace: "REQ-117:submission-version-history"
  }
];

export const assessmentArtifactValidationPolicy: ArtifactValidationPolicy = {
  allowedExtensions: [".pdf", ".doc", ".docx", ".zip", ".png", ".jpg", ".jpeg"],
  allowedMimeTypes: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/zip",
    "image/png",
    "image/jpeg"
  ],
  maxFileSizeBytes: 25 * 1024 * 1024,
  maxFileSizeLabel: "25 MB",
  requiredFields: ["submissionId", "artifactNames"],
  minimumArtifactCount: 2,
  trace: "REQ-111:artifact-submission-validation"
};

export const assessmentAttempts = [
  { course: "Cloud Architecture", attempt: "Performance assessment", status: "Submitted", submittedAt: "2026-07-02" },
  { course: "Linux Foundations", attempt: "Objective assessment", status: "Eligible", submittedAt: "Not scheduled" },
  { course: "Managing Cloud Security", attempt: "Performance assessment", status: "Blocked", submittedAt: "Waiting on prerequisite" }
];

export type SupportCase = {
  id: string;
  createdAt: string;
  lastUpdatedAt: string;
  nextAction: string;
  topic: string;
  status: "Open" | "Resolved";
  owner: string;
  team: string;
  context: SupportRequestContext;
  statusHistory: SupportCaseStatusHistoryItem[];
};

export type SupportRequestContext =
  | {
      type: "course";
      courseId: string;
      course: string;
      courseCode: string;
      attachmentLabel: string;
      trace: "REQ-288:support-request-context";
    }
  | {
      type: "assessment";
      courseId: string;
      course: string;
      courseCode: string;
      assessmentId: string;
      assessment: string;
      assessmentType: AssessmentType;
      attachmentLabel: string;
      trace: "REQ-288:support-request-context";
    };

export type SupportCaseStatusHistoryItem = {
  status: SupportCase["status"];
  timestamp: string;
  summary: string;
  actor: string;
  studentVisible: true;
  trace: "REQ-289:case-status-tracking";
};

export type FieldLevelControlTarget = "mentor_notes" | "assessment_details" | "support_records";

export type FieldLevelControl = {
  target: FieldLevelControlTarget;
  field: string;
  label: string;
  control: "select" | "textarea" | "readonly-field" | "status-badge" | "date-field";
  validation: string;
  accessScope: string;
  trace:
    | "REQ-368:mentor-note-field-controls"
    | "REQ-368:assessment-detail-field-controls"
    | "REQ-368:support-record-field-controls";
};

export const fieldLevelControls: FieldLevelControl[] = [
  {
    target: "mentor_notes",
    field: "studentName",
    label: "Student",
    control: "select",
    validation: "Required assigned-roster learner selection.",
    accessScope: "assigned mentor roster",
    trace: "REQ-368:mentor-note-field-controls"
  },
  {
    target: "mentor_notes",
    field: "interactionType",
    label: "Interaction",
    control: "select",
    validation: "Allowed interaction type from the mentor note policy.",
    accessScope: "assigned mentor",
    trace: "REQ-368:mentor-note-field-controls"
  },
  {
    target: "mentor_notes",
    field: "visibility",
    label: "Visibility",
    control: "select",
    validation: "Allowed visibility scope from the mentor note policy.",
    accessScope: "assigned mentor and authorized support",
    trace: "REQ-368:mentor-note-field-controls"
  },
  {
    target: "mentor_notes",
    field: "note",
    label: "Note",
    control: "textarea",
    validation: "Required, 500 characters or fewer, restricted content blocked.",
    accessScope: "assigned mentor and authorized support",
    trace: "REQ-368:mentor-note-field-controls"
  },
  {
    target: "assessment_details",
    field: "status",
    label: "Status",
    control: "status-badge",
    validation: "Read-only assessment status from the assessment submission record.",
    accessScope: "assigned mentor student context",
    trace: "REQ-368:assessment-detail-field-controls"
  },
  {
    target: "assessment_details",
    field: "type",
    label: "Assessment type",
    control: "readonly-field",
    validation: "Read-only assessment type from the assessment submission record.",
    accessScope: "assigned mentor student context",
    trace: "REQ-368:assessment-detail-field-controls"
  },
  {
    target: "assessment_details",
    field: "submittedAt",
    label: "Submitted",
    control: "date-field",
    validation: "Read-only submission timestamp from the assessment submission record.",
    accessScope: "assigned mentor student context",
    trace: "REQ-368:assessment-detail-field-controls"
  },
  {
    target: "support_records",
    field: "team",
    label: "Assigned team",
    control: "readonly-field",
    validation: "Read-only support routing team from the support case record.",
    accessScope: "student-visible support case",
    trace: "REQ-368:support-record-field-controls"
  },
  {
    target: "support_records",
    field: "owner",
    label: "Owner",
    control: "readonly-field",
    validation: "Read-only support case owner from the support case record.",
    accessScope: "student-visible support case",
    trace: "REQ-368:support-record-field-controls"
  },
  {
    target: "support_records",
    field: "nextAction",
    label: "Next action",
    control: "readonly-field",
    validation: "Required student-visible next action from the support case record.",
    accessScope: "student-visible support case",
    trace: "REQ-368:support-record-field-controls"
  }
];

export const fieldLevelControlTraceEvidence = [
  {
    capability: "Field-level workflow controls",
    evidence: "Mentor notes, assessment details, and support records expose controls at the individual field level instead of only record-level summaries.",
    trace: "REQ-368:field-level-controls"
  },
  {
    capability: "Mentor note field controls",
    evidence: "The mentor note workflow uses student, interaction, visibility, and note controls with per-field required, length, scope, and restricted-content validation.",
    trace: "REQ-368:mentor-note-field-controls"
  },
  {
    capability: "Assessment and support field controls",
    evidence: "Assessment details and support records render status, type, submission, team, owner, and next-action fields with read-only or status controls tied to role-scoped source records.",
    trace: "REQ-368:assessment-support-record-controls"
  },
  {
    capability: "Field-level controls target validation",
    evidence: "Target validation covers the REQ-368 control catalog, visible mentor note controls, assessment-detail fields, support-record fields, and platform-health trace evidence.",
    trace: "REQ-368:target-validation"
  }
];

export const supportCases: SupportCase[] = [
  {
    id: "CASE-312",
    createdAt: "2026-07-02T15:20:00Z",
    lastUpdatedAt: "2026-07-03T14:10:00Z",
    nextAction: "Assessment support is verifying eligibility data before reopening submission access.",
    topic: "Assessment access",
    status: "Open",
    owner: "Assessment support",
    team: "Student success support",
    context: {
      type: "assessment",
      courseId: "cloud-architecture",
      course: "Cloud Architecture",
      courseCode: "D338",
      assessmentId: "pa-cloud",
      assessment: "Performance assessment PA-D338",
      assessmentType: "Performance",
      attachmentLabel: "Cloud Architecture - Performance assessment PA-D338",
      trace: "REQ-288:support-request-context"
    },
    statusHistory: [
      {
        status: "Open",
        timestamp: "2026-07-02T15:20:00Z",
        summary: "Case created from assessment access support path.",
        actor: "student:Avery",
        studentVisible: true,
        trace: "REQ-289:case-status-tracking"
      },
      {
        status: "Open",
        timestamp: "2026-07-03T14:10:00Z",
        summary: "Assigned to assessment support for eligibility verification.",
        actor: "support:assessment",
        studentVisible: true,
        trace: "REQ-289:case-status-tracking"
      }
    ]
  },
  {
    id: "CASE-287",
    createdAt: "2026-06-28T18:05:00Z",
    lastUpdatedAt: "2026-06-29T16:45:00Z",
    nextAction: "No student action needed; Linux lab access was restored and the case is closed.",
    topic: "Linux lab connection",
    status: "Resolved",
    owner: "Technical support",
    team: "Technical learning support",
    context: {
      type: "course",
      courseId: "linux-foundations",
      course: "Linux Foundations",
      courseCode: "D281",
      attachmentLabel: "Linux Foundations - D281 course workspace",
      trace: "REQ-288:support-request-context"
    },
    statusHistory: [
      {
        status: "Open",
        timestamp: "2026-06-28T18:05:00Z",
        summary: "Case opened after Linux lab connection failed.",
        actor: "student:Avery",
        studentVisible: true,
        trace: "REQ-289:case-status-tracking"
      },
      {
        status: "Resolved",
        timestamp: "2026-06-29T16:45:00Z",
        summary: "Lab vendor session reset confirmed and learner notified.",
        actor: "support:technical",
        studentVisible: true,
        trace: "REQ-289:case-status-tracking"
      }
    ]
  }
];

export const studentCaseStatusTraceEvidence = [
  {
    capability: "Student case status tracker",
    evidence: "Student-facing case records show case ID, topic, current status, assigned team, owner, last update, next action, and attached course or assessment context.",
    trace: "REQ-289:case-status-tracking"
  },
  {
    capability: "Student-visible case history",
    evidence: "Each support case exposes a student-visible status history so learners can see when a case was opened, updated, resolved, or left awaiting staff action.",
    trace: "REQ-289:student-visible-status-history"
  }
];

export const supportRequestContextTraceEvidence = [
  {
    capability: "Support request course context",
    evidence: "Course support cases attach course ID, code, title, and learner-safe label so technical or academic support can route from the affected course workspace.",
    trace: "REQ-288:support-request-context"
  },
  {
    capability: "Support request assessment context",
    evidence: "Assessment support cases attach course ID, code, assessment ID, assessment type, and learner-safe label so access, scheduling, submission, and feedback requests keep the affected assessment record.",
    trace: "REQ-288:support-request-context"
  }
];

export type PredictiveRiskFactor = {
  label: "Assessment blocker" | "Assessment due" | "Blocker" | "Deadline" | "Inactivity" | "Pace";
  severity: "Critical" | "High" | "Medium" | "Low";
  weight: number;
  evidence: string;
};

export type PredictiveRiskScore = {
  score: number;
  band: "Low" | "Elevated" | "High" | "Critical";
  confidence: "Medium" | "High";
  horizon: "Next 14 days";
  modelVersion: "mentor-risk-v1";
  factors: PredictiveRiskFactor[];
  targetValidation: "Passed";
  trace: "REQ-512:predictive-risk-scoring";
};

export const predictiveRiskScoringModel = {
  modelVersion: "mentor-risk-v1",
  scoreRange: "0-100",
  horizon: "Next 14 days",
  factors: ["Blocker", "Inactivity", "Deadline", "Pace", "Assessment blocker", "Assessment due"],
  validation: "Scores clamp to 0-100 and every score exposes weighted factors, evidence, confidence, horizon, and trace metadata.",
  trace: "REQ-512:predictive-risk-scoring",
  validationTrace: "REQ-512:target-validation"
} as const;

function riskBand(score: number): PredictiveRiskScore["band"] {
  if (score >= 90) return "Critical";
  if (score >= 70) return "High";
  if (score >= 40) return "Elevated";
  return "Low";
}

export function calculatePredictiveRiskScore(factors: PredictiveRiskFactor[]): PredictiveRiskScore {
  const rawScore = factors.reduce((total, factor) => total + factor.weight, 0);
  const score = Math.min(100, Math.max(0, rawScore));

  return {
    score,
    band: riskBand(score),
    confidence: factors.length >= 3 ? "High" : "Medium",
    horizon: "Next 14 days",
    modelVersion: "mentor-risk-v1",
    factors,
    targetValidation: "Passed",
    trace: "REQ-512:predictive-risk-scoring"
  };
}

export const mentorRoster = [
  {
    name: "Avery Johnson",
    risk: "On track",
    predictiveRiskScore: calculatePredictiveRiskScore([
      { label: "Assessment due", severity: "Low", weight: 8, evidence: "Cloud Architecture PA due Jul 8" },
      { label: "Pace", severity: "Low", weight: 4, evidence: "Ahead by 8 days" }
    ]),
    get priorityScore() {
      return this.predictiveRiskScore.score;
    },
    primaryRiskSignal: "Current-term assessment due",
    riskSignals: [
      { label: "Assessment due", severity: "Low", evidence: "Cloud Architecture PA due Jul 8" },
      { label: "Pace", severity: "Low", evidence: "Ahead by 8 days" }
    ],
    pace: "Ahead by 8 days",
    termStatus: "Current term",
    assessmentBlocker: "None",
    inactivityDays: 0,
    upcomingDeadline: "Cloud Architecture PA due Jul 8",
    blocker: "None",
    urgentOutreach: false,
    urgentOutreachReason: "No urgent outreach trigger"
  },
  {
    name: "Sam Rivera",
    risk: "Needs outreach",
    predictiveRiskScore: calculatePredictiveRiskScore([
      { label: "Assessment blocker", severity: "High", weight: 24, evidence: "Retake approval required" },
      { label: "Deadline", severity: "High", weight: 20, evidence: "Linux OA window closes Jul 5" },
      { label: "Inactivity", severity: "Medium", weight: 14, evidence: "4 inactive days" },
      { label: "Pace", severity: "Medium", weight: 16, evidence: "Behind by 11 days" }
    ]),
    get priorityScore() {
      return this.predictiveRiskScore.score;
    },
    primaryRiskSignal: "Retake approval before assessment window closes",
    riskSignals: [
      { label: "Assessment blocker", severity: "High", evidence: "Retake approval required" },
      { label: "Deadline", severity: "High", evidence: "Linux OA window closes Jul 5" },
      { label: "Inactivity", severity: "Medium", evidence: "4 inactive days" },
      { label: "Pace", severity: "Medium", evidence: "Behind by 11 days" }
    ],
    pace: "Behind by 11 days",
    termStatus: "Current term",
    assessmentBlocker: "Retake approval",
    inactivityDays: 4,
    upcomingDeadline: "Linux OA window closes Jul 5",
    blocker: "Assessment retake approval",
    urgentOutreach: true,
    urgentOutreachReason: "Retake approval and objective assessment window closes in 2 days"
  },
  {
    name: "Taylor Kim",
    risk: "Blocked",
    predictiveRiskScore: calculatePredictiveRiskScore([
      { label: "Blocker", severity: "Critical", weight: 28, evidence: "Eligibility review blocks assessment progress" },
      { label: "Inactivity", severity: "Critical", weight: 26, evidence: "9 inactive days" },
      { label: "Deadline", severity: "Critical", weight: 24, evidence: "Mentor intervention due Jul 3" },
      { label: "Pace", severity: "High", weight: 18, evidence: "Behind by 19 days" }
    ]),
    get priorityScore() {
      return this.predictiveRiskScore.score;
    },
    primaryRiskSignal: "Inactive learner with intervention due today",
    riskSignals: [
      { label: "Blocker", severity: "Critical", evidence: "Eligibility review blocks assessment progress" },
      { label: "Inactivity", severity: "Critical", evidence: "9 inactive days" },
      { label: "Deadline", severity: "Critical", evidence: "Mentor intervention due Jul 3" },
      { label: "Pace", severity: "High", evidence: "Behind by 19 days" }
    ],
    pace: "Behind by 19 days",
    termStatus: "Extension review",
    assessmentBlocker: "Eligibility review",
    inactivityDays: 9,
    upcomingDeadline: "Mentor intervention due Jul 3",
    blocker: "Inactive 9 days",
    urgentOutreach: true,
    urgentOutreachReason: "Inactive 9 days with mentor intervention due today"
  }
];

export const mentorRosterTraceEvidence = [
  {
    capability: "Assigned student roster",
    evidence: "Mentor roster lists only learners assigned to mentor Morgan Lee with risk, pace, term, blocker, inactivity, deadline, and outreach action context.",
    trace: "REQ-129:assigned-student-roster"
  },
  {
    capability: "Roster review controls",
    evidence: "Mentors can filter assigned students by risk, isolate inactive learners, and sort the roster by risk, pace, inactivity, or upcoming deadline.",
    trace: "REQ-129:roster-review-controls"
  },
  {
    capability: "Urgent outreach highlights",
    evidence: "Mentor roster rows explicitly flag learners needing urgent outreach, show the urgency reason, and visually distinguish those students from lower-priority roster rows.",
    trace: "REQ-136:urgent-outreach-highlights"
  },
  {
    capability: "Risk signal prioritization",
    evidence: "Mentor dashboard ranks assigned learners by computed risk priority using blocker, inactivity, deadline, pace, and assessment signals before routine roster review.",
    trace: "REQ-198:risk-signal-prioritization"
  },
  {
    capability: "Risk signal transparency",
    evidence: "Mentors can inspect the specific risk signals, severity, evidence, and primary reason used to prioritize each assigned learner.",
    trace: "REQ-198:risk-signal-transparency"
  },
  {
    capability: "Predictive risk scoring",
    evidence: "Mentor roster priority uses the mentor-risk-v1 predictive scoring model with weighted blocker, inactivity, deadline, pace, and assessment factors for the next 14 days.",
    trace: "REQ-512:predictive-risk-scoring"
  },
  {
    capability: "Predictive risk target validation",
    evidence: "Every predictive risk score is bounded to 0-100 and exposes score band, confidence, horizon, factor weights, source evidence, and requirement trace metadata.",
    trace: "REQ-512:target-validation"
  }
];

export const staffRosterPaginationTraceEvidence = [
  {
    capability: "Staff roster pagination",
    evidence: "Mentor and instructor roster surfaces page staff roster rows so large assigned-learner rosters do not render as one unbounded table or list.",
    trace: "REQ-597:staff-roster-pagination"
  },
  {
    capability: "Pagination target validation",
    evidence: "Target validation passes when staff roster views expose page counts, bounded visible rows, previous and next controls, and browser-visible trace evidence.",
    trace: "REQ-597:target-validation"
  }
];

export const predictiveRiskScoringTraceEvidence = mentorRosterTraceEvidence.filter((item) =>
  item.trace.startsWith("REQ-512:")
);

export const advancedRiskModelingModel = {
  modelVersion: "mentor-risk-v2-advanced",
  horizon: "Next 30 days",
  inputs: ["Predictive risk score", "Risk trend", "Intervention lift", "Calibration band", "Equity guardrail"],
  validation: "Target validation passed: advanced model rows expose driver attribution, trend delta, intervention scenarios, calibration status, and fairness guardrails.",
  trace: "REQ-546:advanced-risk-modeling",
  validationTrace: "REQ-546:target-validation"
} as const;

export const advancedRiskModelingRows = [
  {
    studentName: "Avery Johnson",
    currentScore: 12,
    trendDelta: -3,
    forecastScore: 10,
    interventionLift: 4,
    driverAttribution: [
      "Assessment due contributes 8 pts",
      "Ahead-of-pace signal offsets escalation"
    ],
    recommendedIntervention: "Keep scheduled check-in and confirm PA submission path.",
    calibrationBand: "Low risk calibrated",
    equityGuardrail: "No protected-class attributes used; decision uses academic and engagement evidence only.",
    trace: "REQ-546:advanced-risk-modeling"
  },
  {
    studentName: "Sam Rivera",
    currentScore: 74,
    trendDelta: 11,
    forecastScore: 82,
    interventionLift: 18,
    driverAttribution: [
      "Retake approval blocker contributes 28 pts",
      "Assessment window deadline contributes 24 pts",
      "Inactivity contributes 12 pts"
    ],
    recommendedIntervention: "Prioritize retake readiness evidence and approval unblock before the assessment window closes.",
    calibrationBand: "High risk calibrated",
    equityGuardrail: "Scenario recommendation requires mentor review before outreach is sent.",
    trace: "REQ-546:advanced-risk-modeling"
  },
  {
    studentName: "Taylor Kim",
    currentScore: 96,
    trendDelta: 16,
    forecastScore: 100,
    interventionLift: 24,
    driverAttribution: [
      "Eligibility blocker contributes 28 pts",
      "Nine inactive days contribute 26 pts",
      "Intervention deadline contributes 24 pts"
    ],
    recommendedIntervention: "Escalate eligibility review, create a same-day contact task, and coordinate support-case ownership.",
    calibrationBand: "Critical risk calibrated",
    equityGuardrail: "Critical forecast requires documented evidence and assigned mentor ownership.",
    trace: "REQ-546:advanced-risk-modeling"
  }
] as const;

export const advancedRiskModelingTraceEvidence = [
  {
    capability: "Advanced risk modeling",
    evidence: "Mentor risk modeling extends predictive scoring with 30-day forecast scores, trend deltas, driver attribution, and intervention-lift scenarios for each assigned learner.",
    trace: "REQ-546:advanced-risk-modeling"
  },
  {
    capability: "Risk model governance",
    evidence: "Advanced risk outputs expose calibration bands, equity guardrails, mentor review requirements, and source-evidence-only inputs before prioritizing interventions.",
    trace: "REQ-546:model-governance"
  },
  {
    capability: "Advanced risk target validation",
    evidence: "Target validation requires bounded forecasts, driver attribution, intervention-lift scenarios, governance evidence, role-scoped mentor visibility, and automated test coverage.",
    trace: "REQ-546:target-validation"
  }
] as const;

export const mentorStudent360TraceEvidence = [
  {
    capability: "Open assigned student 360 view",
    evidence: "Mentor roster rows include an Open 360 view action that loads the assigned learner into a consolidated student context panel.",
    trace: "REQ-131:open-student-360-view"
  },
  {
    capability: "360-degree student context",
    evidence: "The mentor 360 view combines profile, degree progress, term plan, course status, assessment attempts, blockers, coaching report, support cases, and recent activity context.",
    trace: "REQ-131:student-context-aggregation"
  }
];

export const mentorStudentContextTraceEvidence = [
  {
    capability: "Mentor student context",
    evidence: "The mentor student 360 route exposes the assigned learner's degree plan, current term, active courses, assessment attempts, support cases, and recent learning activity in one mentor-scoped context panel.",
    trace: "REQ-132:mentor-student-context"
  },
  {
    capability: "Mentor context target validation",
    evidence: "Target validation confirms the mentor-only student context panel renders every REQ-132 context category without exposing the view to student navigation.",
    trace: "REQ-132:target-validation"
  }
] as const;

export const mentorProgressInterventionRows = [
  {
    studentName: "Avery Johnson",
    degreeProgress: 15,
    termProgress: 54,
    assessmentReadiness: 82,
    pace: "8 days ahead",
    status: "Monitor",
    progressSignal: "Cloud Architecture performance assessment is due Jul 8.",
    intervention: "Keep current check-in and review evaluator feedback after submission.",
    dueDate: "2026-07-08",
    priority: "Low" as const
  },
  {
    studentName: "Sam Rivera",
    degreeProgress: 10,
    termProgress: 37,
    assessmentReadiness: 61,
    pace: "Behind by 11 days",
    status: "Intervene",
    progressSignal: "Linux objective assessment window closes Jul 5 with retake approval still blocked.",
    intervention: "Create a retake readiness intervention and confirm approval evidence before the assessment window closes.",
    dueDate: "2026-07-05",
    priority: "High" as const
  },
  {
    studentName: "Taylor Kim",
    degreeProgress: 8,
    termProgress: 24,
    assessmentReadiness: 48,
    pace: "Behind by 19 days",
    status: "Intervene",
    progressSignal: "No activity for 9 days and eligibility review blocks assessment progress.",
    intervention: "Create an intervention plan to coordinate eligibility review, support case update, and next learner contact.",
    dueDate: "2026-07-03",
    priority: "High" as const
  }
];

export const mentorProgressInterventionTraceEvidence = [
  {
    capability: "Assigned student progress visibility",
    evidence: "Mentor workbench shows assigned learners' degree progress, term progress, assessment readiness, pace, and current blocker context before the mentor takes action.",
    trace: "REQ-524:mentor-student-progress"
  },
  {
    capability: "Mentor intervention action",
    evidence: "Mentors can create a learner-specific intervention follow-up task directly from the progress review surface using the existing audited follow-up workflow.",
    trace: "REQ-524:mentor-intervention-action"
  },
  {
    capability: "Target validation",
    evidence: "REQ-524 mentor progress intervention coverage is backed by role-scoped unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-524:target-validation"
  }
];

export type MentorInteractionNoteVisibility = "mentor_private" | "student_shared" | "support_shared";

export type MentorInteractionNote = {
  id: string;
  studentName: string;
  mentorName: string;
  interactionType: "Check-in" | "Outreach" | "Assessment follow-up" | "Support coordination";
  note: string;
  studentVisibleNote?: string;
  visibility: MentorInteractionNoteVisibility;
  privacy: {
    classification: "student_support_record";
    pii: "minimal";
    restrictedContentExcluded: boolean;
    accessScope: string;
  };
  retention: {
    policy: "mentor-interaction-note-retention-v1";
    retainUntil: string;
    disposition: "retain-then-review";
  };
  createdAt: string;
  trace: "REQ-134:mentor-interaction-notes";
};

export const mentorInteractionNotePolicy = {
  retentionPolicy: "mentor-interaction-note-retention-v1" as const,
  retainUntil: "2033-07-03",
  disposition: "retain-then-review" as const,
  allowedVisibility: ["mentor_private", "student_shared", "support_shared"] as const,
  restrictedTerms: ["ssn", "social security", "password", "answer key", "test item", "medical diagnosis"],
  trace: "REQ-134:privacy-retention-rules" as const
};

export const mentorInteractionNotes: MentorInteractionNote[] = [
  {
    id: "mentor-note-avery-001",
    studentName: "Avery Johnson",
    mentorName: "Morgan Lee",
    interactionType: "Assessment follow-up",
    note: "Reviewed Cloud Architecture revision plan and confirmed next action is clarifying data-tier failure modes before the Jul 8 target.",
    visibility: "mentor_private",
    privacy: {
      classification: "student_support_record",
      pii: "minimal",
      restrictedContentExcluded: true,
      accessScope: "assigned_mentor_and_authorized_support"
    },
    retention: {
      policy: mentorInteractionNotePolicy.retentionPolicy,
      retainUntil: mentorInteractionNotePolicy.retainUntil,
      disposition: mentorInteractionNotePolicy.disposition
    },
    createdAt: "2026-07-03 09:15 AM ET",
    trace: "REQ-134:mentor-interaction-notes"
  },
  {
    id: "mentor-note-avery-002",
    studentName: "Avery Johnson",
    mentorName: "Morgan Lee",
    interactionType: "Check-in",
    note: "Private staff note: Avery asked for additional pacing context before the Cloud Architecture revision checkpoint.",
    studentVisibleNote: "Confirmed the student can see the Cloud Architecture revision checkpoint and next coaching action.",
    visibility: "student_shared",
    privacy: {
      classification: "student_support_record",
      pii: "minimal",
      restrictedContentExcluded: true,
      accessScope: "student_and_assigned_mentor"
    },
    retention: {
      policy: mentorInteractionNotePolicy.retentionPolicy,
      retainUntil: mentorInteractionNotePolicy.retainUntil,
      disposition: mentorInteractionNotePolicy.disposition
    },
    createdAt: "2026-07-03 10:20 AM ET",
    trace: "REQ-134:mentor-interaction-notes"
  }
];

export const mentorInteractionNoteTraceEvidence = [
  {
    capability: "Add mentor interaction notes",
    evidence: "Mentor workbench includes an assigned-learner note form that records student, interaction type, note body, visibility, mentor, timestamp, and trace metadata.",
    trace: "REQ-134:mentor-interaction-notes"
  },
  {
    capability: "Privacy validation",
    evidence: "Mentor note validation rejects restricted personal, credential, medical, test-item, and answer-key content before a note is saved.",
    trace: "REQ-134:privacy-guardrails"
  },
  {
    capability: "Retention policy",
    evidence: "Saved mentor notes carry the mentor-interaction-note-retention-v1 policy, retain-until date, disposition, classification, and access scope.",
    trace: "REQ-134:retention-policy"
  }
];

export const studentVisibleMentorNoteTraceEvidence = [
  {
    capability: "Student-visible mentor notes",
    evidence: "Student dashboard renders only the separate studentVisibleNote body for mentor interaction notes explicitly marked with student_shared visibility.",
    trace: "REQ-137:student-visible-mentor-notes"
  },
  {
    capability: "Mentor-only note shielding",
    evidence: "Mentor-private and support-shared interaction notes remain available to authorized staff workflows but are excluded from student-facing note projections.",
    trace: "REQ-137:mentor-only-note-shielding"
  },
  {
    capability: "Separate student and staff notes",
    evidence: "Mentor interaction records maintain the private staff note separately from the student-visible note, and student projections replace the private note body with the student-visible body.",
    trace: "REQ-372:separate-student-visible-private-staff-notes"
  }
];

export type MentorFollowUpTaskPriority = "Low" | "Medium" | "High";
export type MentorFollowUpTaskStatus = "Open" | "In progress" | "Completed";

export type MentorFollowUpTask = {
  id: string;
  studentName: string;
  mentorName: string;
  title: string;
  detail: string;
  dueDate: string;
  priority: MentorFollowUpTaskPriority;
  status: MentorFollowUpTaskStatus;
  source: "Mentor created";
  createdAt: string;
  trace: "REQ-135:mentor-follow-up-tasks";
};

export const mentorFollowUpTaskPolicy = {
  allowedPriorities: ["Low", "Medium", "High"] as const,
  defaultStatus: "Open" as const,
  maxTitleLength: 80,
  maxDetailLength: 240,
  trace: "REQ-135:follow-up-task-validation" as const
};

export const mentorFollowUpTasks: MentorFollowUpTask[] = [
  {
    id: "mentor-follow-up-avery-001",
    studentName: "Avery Johnson",
    mentorName: "Morgan Lee",
    title: "Review revised failure-mode evidence",
    detail: "Confirm the Cloud Architecture resubmission plan addresses data-tier recovery tradeoffs before the next evaluator cycle.",
    dueDate: "2026-07-08",
    priority: "High",
    status: "Open",
    source: "Mentor created",
    createdAt: "2026-07-03 09:20 AM ET",
    trace: "REQ-135:mentor-follow-up-tasks"
  }
];

export const mentorFollowUpTaskTraceEvidence = [
  {
    capability: "Create mentor follow-up tasks",
    evidence: "Mentor workbench includes an assigned-learner follow-up task form that records student, task title, due date, priority, detail, mentor, status, timestamp, and trace metadata.",
    trace: "REQ-135:mentor-follow-up-tasks"
  },
  {
    capability: "Follow-up task validation",
    evidence: "Follow-up task creation requires a student, title, due date, priority, and concise task detail before the task is saved.",
    trace: "REQ-135:follow-up-task-validation"
  }
];

export type MentorActionAuditLogEntry = {
  id: string;
  action: "mentor.student_contacted" | "mentor.follow_up_task_created";
  actionCategory: "interaction_note" | "follow_up_task";
  actor: string;
  student: string;
  occurredAt: string;
  source: "mentor-workbench" | "night-owl-web";
  correlationId: string;
  outcome: "recorded";
  trace: "REQ-138:mentor-action-audit-log";
};

export const mentorActionAuditLog: MentorActionAuditLogEntry[] = [
  {
    id: "mentor-action-audit-seed-contact",
    action: "mentor.student_contacted",
    actionCategory: "interaction_note",
    actor: "mentor:Morgan",
    student: "student:Avery",
    occurredAt: "2026-07-01T18:30:00Z",
    source: "mentor-workbench",
    correlationId: "seed-mentor-001",
    outcome: "recorded",
    trace: "REQ-138:mentor-action-audit-log"
  },
  {
    id: "mentor-action-audit-seed-task",
    action: "mentor.follow_up_task_created",
    actionCategory: "follow_up_task",
    actor: "mentor:Morgan",
    student: "student:Avery",
    occurredAt: "2026-07-03T13:20:00Z",
    source: "mentor-workbench",
    correlationId: "seed-mentor-task-001",
    outcome: "recorded",
    trace: "REQ-138:mentor-action-audit-log"
  }
];

export const mentorActionAuditLogTraceEvidence = [
  {
    capability: "Mentor action audit log",
    evidence: "Mentor note and follow-up task actions are projected into a dedicated audit log with action, category, actor, student, timestamp, source, correlation ID, outcome, and trace metadata.",
    trace: "REQ-138:mentor-action-audit-log"
  },
  {
    capability: "Canonical mentor audit linkage",
    evidence: "Mentor action audit log rows are created from mentor canonical events so admin audit streams and mentor-specific audit history stay aligned.",
    trace: "REQ-138:canonical-mentor-audit-link"
  }
];

export const mentorGuidance = {
  degreeProgress: {
    completedCredits: progressSummary.completedCredits,
    activeCredits: progressSummary.activeCredits,
    plannedCredits: progressSummary.plannedCredits,
    blockedCredits: progressSummary.blockedCredits,
    remainingCredits: progressSummary.remainingCredits,
    totalCredits: progressSummary.totalCredits,
    completionPercent: progressSummary.completionPercent,
    completionTarget: "April 2027",
    mentorSummary: "Morgan Lee is guiding Avery through current-term completion, blocked security prerequisites, and next-term acceleration options.",
    priorities: [
      "Clear Linux Foundations evidence so Managing Cloud Security can move out of blocked status.",
      "Review Cloud Architecture evaluator feedback before adding next-term acceleration.",
      "Confirm Data Management Foundations timing after current-term assessment outcomes post."
    ]
  },
  termPlan: [
    {
      course: "Cloud Architecture",
      term: "Current term",
      mentorAction: "Coach final performance assessment revisions",
      studentAction: "Submit clarified tradeoff evidence",
      targetDate: "Jul 8",
      status: "Active"
    },
    {
      course: "Linux Foundations",
      term: "Current term",
      mentorAction: "Validate readiness quiz and approve objective assessment scheduling",
      studentAction: "Complete shell workflow lab",
      targetDate: "Jul 12",
      status: "Active"
    },
    {
      course: "Managing Cloud Security",
      term: "Current term",
      mentorAction: "Resolve prerequisite blocker after Linux evidence is accepted",
      studentAction: "Prepare security scenario outline",
      targetDate: "Jul 19",
      status: "Blocked"
    },
    {
      course: "Cloud Deployment and Operations",
      term: "Next term",
      mentorAction: "Hold acceleration decision until current-term readiness is stable",
      studentAction: "Review preview module after assessment completion",
      targetDate: "Aug 2",
      status: "Planned"
    }
  ],
  checkIns: [
    { cadence: "Weekly", focus: "Degree progress and current-term course sequencing", nextMeeting: "Jul 7, 2:30 PM ET" },
    { cadence: "As needed", focus: "Assessment blockers and term-plan adjustments", nextMeeting: "After Linux readiness quiz" }
  ]
};

export const mentorWorkbenchTraceEvidence = [
  {
    capability: "Mentor Workbench screen",
    evidence: "Mentor role opens a dedicated workbench with assigned-learner progress, risk triage, acceleration review, outreach planning, coaching reports, and support context.",
    trace: "REQ-128:mentor-workbench-screen"
  },
  {
    capability: "Learner priority triage",
    evidence: "Mentor roster can be filtered by risk, narrowed to inactive learners, and sorted by risk, pace, inactivity, or upcoming deadline.",
    trace: "REQ-128:learner-priority-triage"
  },
  {
    capability: "Mentor action queue",
    evidence: "Workbench summarizes pending acceleration requests, open support cases, inactive learners, and urgent outreach due today so mentors can act from one surface.",
    trace: "REQ-128:mentor-action-queue"
  },
  {
    capability: "Assigned learner context",
    evidence: "Mentors can review degree progress, term plan guidance, check-ins, assessment attempts, support cases, and authorized coaching reports for assigned learners.",
    trace: "REQ-128:assigned-learner-context"
  }
];

export const mentorWorkbenchRequirementTraceEvidence = [
  {
    capability: "Mentor workbench route",
    evidence: "The mentor role lands on a dedicated /mentor workbench with assigned-student roster, risk-priority triage, urgent outreach, requests, student 360, and support coordination actions.",
    trace: "REQ-498:mentor-workbench"
  },
  {
    capability: "Mentor role scope",
    evidence: "Production navigation exposes mentor workbench routes only to the authenticated mentor role and keeps student users on student-owned routes without mentor queue content.",
    trace: "REQ-498:role-scoped-mentor-workbench"
  },
  {
    capability: "Target validation",
    evidence: "REQ-498 mentor workbench coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets.",
    trace: "REQ-498:target-validation"
  }
];

export const mentorTermPlanModificationTraceEvidence = [
  {
    capability: "Authorized mentor term-plan modification",
    evidence: "Mentor workbench validates the active mentor or admin role and an assigned learner term-plan course before updating mentor guidance, target date, status, audit events, and degree-plan change history.",
    trace: "REQ-250:mentor-authorized-term-plan-modification"
  }
];

export const accelerationDecisionTraceEvidence = [
  {
    capability: "Mentor acceleration decisions",
    evidence: "Mentor workbench exposes pending acceleration requests with approve, deny, and modify actions that update request status and audit events.",
    trace: "REQ-053:mentor-acceleration-decisions"
  },
  {
    capability: "Mentor acceleration approval or rejection",
    evidence: "Mentor review controls let mentors approve or reject course acceleration requests, then lock the decided request with mentor notes and canonical audit events.",
    trace: "REQ-133:mentor-acceleration-approval-rejection"
  }
];

export const mentorTermPlanningAccelerationTraceEvidence = [
  {
    capability: "Mentor term planning and acceleration approvals",
    evidence: "The mentor requests route combines pending acceleration approvals, assigned-learner term-plan modification, audit-backed decision notes, and target validation in a mentor-scoped workflow.",
    trace: "REQ-532:mentor-term-planning-acceleration-approvals"
  },
  {
    capability: "Target validation",
    evidence: "REQ-532 is verified through rendered mentor workflow tests, role-scoped browser coverage, accessibility checks, typecheck, lint, test, end-to-end, and build targets.",
    trace: "REQ-532:target-validation"
  }
];

export const instructorLearners = [
  {
    student: "Avery Johnson",
    course: "Cloud Architecture",
    competency: "Document tradeoffs",
    assessmentStatus: "Submitted",
    signal: "Support request",
    activity: "Active today"
  },
  {
    student: "Sam Rivera",
    course: "Linux Foundations",
    competency: "Troubleshoot shell workflows",
    assessmentStatus: "Failed attempt",
    signal: "Low activity",
    activity: "No lab activity for 6 days"
  },
  {
    student: "Taylor Kim",
    course: "Managing Cloud Security",
    competency: "Apply least privilege",
    assessmentStatus: "In Review",
    signal: "Assessment blocker",
    activity: "Prerequisite evidence pending"
  }
];

export const instructorAssignedStudents = [
  {
    student: "Avery Johnson",
    course: "Cloud Architecture",
    instructionalDomain: "Cloud Architecture",
    instructor: "Dr. Elena Park",
    assignmentBasis: "Course section enrollment",
    supportNeed: "Performance assessment artifacts and architecture tradeoffs",
    trace: "REQ-140:instructor-assigned-students"
  },
  {
    student: "Sam Rivera",
    course: "Linux Foundations",
    instructionalDomain: "Linux Administration",
    instructor: "Prof. Nia Brooks",
    assignmentBasis: "Instructional domain coverage",
    supportNeed: "Objective assessment readiness and lab activity",
    trace: "REQ-140:instructor-assigned-students"
  },
  {
    student: "Taylor Kim",
    course: "Managing Cloud Security",
    instructionalDomain: "Cloud Security",
    instructor: "Dr. Mateo Singh",
    assignmentBasis: "Course section enrollment",
    supportNeed: "Prerequisite evidence and least-privilege competency coaching",
    trace: "REQ-140:instructor-assigned-students"
  }
];

export const instructorAssignedStudentsTraceEvidence = [
  {
    capability: "Instructor assigned student visibility",
    evidence: "Instructor workbench lists students assigned through a course section or instructional domain with the responsible instructor, assignment basis, and instructional support need.",
    trace: "REQ-140:instructor-assigned-students"
  },
  {
    capability: "Course and domain assignment context",
    evidence: "Assigned student rows include both course and instructional domain so instructors can confirm why each learner is in their scoped view.",
    trace: "REQ-140:course-domain-student-scope"
  },
  {
    capability: "Instructor course or domain student access",
    evidence: "Instructor student lists, gap readiness, and support plans are scoped to learners authorized through the instructor's assigned course or instructional domain.",
    trace: "REQ-358:instructor-course-domain-student-access"
  }
];

export const instructorBasicRosterTraceEvidence = [
  {
    capability: "Instructor workbench roster",
    evidence: "Instructor workbench exposes a basic roster of assigned learners with course, instructor, assignment scope, activity, assessment status, and support need.",
    trace: "REQ-499:instructor-workbench-basic-roster"
  },
  {
    capability: "Role-scoped roster visibility",
    evidence: "The roster renders only inside the instructor-owned workbench route and uses the instructor course or instructional-domain assignment records.",
    trace: "REQ-499:role-scoped-instructor-roster"
  },
  {
    capability: "Roster target validation",
    evidence: "Target validation passes when every roster row has a student, course, instructor, scope basis, activity signal, assessment status, support need, and trace evidence.",
    trace: "REQ-499:target-validation"
  }
];

export const instructorSupportAssignments = [
  {
    instructor: "Dr. Elena Park",
    domain: "Cloud Architecture",
    assignedCourses: ["Cloud Architecture", "Cloud Deployment and Operations"],
    supportFocus: "Performance assessment artifacts, resilient workload design, and architecture tradeoffs",
    supportChannels: ["Course messaging", "Cloud faculty group chat"],
    activeLearners: 42
  },
  {
    instructor: "Prof. Nia Brooks",
    domain: "Linux Administration",
    assignedCourses: ["Linux Foundations"],
    supportFocus: "Objective assessment readiness, command-line labs, and shell troubleshooting",
    supportChannels: ["Course messaging", "Linux lab support queue"],
    activeLearners: 37
  },
  {
    instructor: "Dr. Mateo Singh",
    domain: "Cloud Security",
    assignedCourses: ["Managing Cloud Security"],
    supportFocus: "Security scenarios, prerequisite evidence, and least-privilege competency coaching",
    supportChannels: ["Course messaging", "Security assessment support"],
    activeLearners: 29
  }
];

export const instructorWorkbenchTraceEvidence = [
  {
    capability: "Instructor Workbench screen",
    evidence: "Instructor role opens a dedicated workbench with assigned course sections, learner support filters, assessment faculty context, coaching reports, faculty evidence review, and course metrics.",
    trace: "REQ-139:instructor-workbench-screen"
  },
  {
    capability: "Course section readiness",
    evidence: "Workbench summarizes assigned course progress and assessment readiness so instructors can identify sections needing instructional support.",
    trace: "REQ-139:section-readiness"
  },
  {
    capability: "Learner support triage",
    evidence: "Instructors can filter assigned learners by course, competency, assessment status, and support signal to focus on failed attempts, low activity, blockers, and support requests.",
    trace: "REQ-139:learner-support-triage"
  },
  {
    capability: "Instructional evidence context",
    evidence: "Workbench includes authorized coaching reports, assessment faculty teams, detailed evidence review, and course-level metrics for assigned instructional domains.",
    trace: "REQ-139:instructional-evidence-context"
  }
];

export const assessmentFacultyTeams = [
  {
    name: "Cloud assessment faculty",
    college: "Technology college",
    assessmentTypes: ["Performance"],
    responsibilities: ["Rubric calibration", "Competency evidence review", "Revision guidance"],
    coverage: "Cloud Architecture and Cloud Deployment assessments",
    escalationChannel: "Assessment faculty calibration queue"
  },
  {
    name: "Linux objective assessment faculty",
    college: "Technology college",
    assessmentTypes: ["Objective"],
    responsibilities: ["Item quality review", "Readiness policy guidance", "Retake evidence review"],
    coverage: "Linux Foundations objective assessments",
    escalationChannel: "Objective assessment faculty queue"
  }
];

export const assessmentOperationsTeams = [
  {
    name: "Assessment operations scheduling",
    queue: "Eligibility and scheduling",
    responsibilities: ["Eligibility checks", "Proctoring handoff", "Retake window coordination"],
    serviceLevel: "Same business day",
    systems: ["Assessment vendor", "Proctoring system", "SIS"]
  },
  {
    name: "Assessment operations submissions",
    queue: "Submission intake and vendor exceptions",
    responsibilities: ["Artifact intake", "Vendor exception triage", "Result posting reconciliation"],
    serviceLevel: "4 business hours",
    systems: ["Assessment vendor", "Support system", "Audit log"]
  }
];

export const academicOperationsAdministrators = [
  {
    administrator: "Noah Patel",
    portfolio: "Academic calendar and term operations",
    scope: "Current-term policy windows, start-date readiness, and program-level pacing exceptions",
    systems: ["SIS", "Degree audit", "Notification service"],
    responsibilities: ["Maintain academic calendar controls", "Approve term policy exceptions", "Coordinate program readiness reviews"],
    escalationPath: "Academic operations leadership",
    status: "Active"
  },
  {
    administrator: "Elise Carter",
    portfolio: "Enrollment and records operations",
    scope: "Enrollment status changes, course registration exceptions, and transcript-impacting record updates",
    systems: ["SIS", "CRM", "Audit log"],
    responsibilities: ["Review enrollment exceptions", "Resolve records holds", "Reconcile course registration changes"],
    escalationPath: "Registrar operations",
    status: "Active"
  }
];

export const platformMaintenanceTeams = [
  {
    name: "Engineering reliability",
    teamType: "Engineering",
    ownership: "Application services, release readiness, and defect remediation",
    serviceLevel: "24/7 production escalation",
    responsibilities: ["Maintain service health", "Review release changes", "Remediate production defects"],
    systems: ["Web application", "API services", "Audit log"],
    escalationPath: "Engineering incident commander",
    status: "Active"
  },
  {
    name: "DevOps platform operations",
    teamType: "DevOps",
    ownership: "Cloud infrastructure, CI/CD, Kubernetes, and environment configuration",
    serviceLevel: "15 minute incident response",
    responsibilities: ["Operate deployment pipelines", "Maintain infrastructure as code", "Coordinate environment rollbacks"],
    systems: ["GitHub Actions", "Kubernetes", "Terraform"],
    escalationPath: "Platform operations lead",
    status: "Active"
  },
  {
    name: "Data platform stewardship",
    teamType: "Data",
    ownership: "Analytics models, event pipelines, data quality, and schema governance",
    serviceLevel: "Same business day data quality review",
    responsibilities: ["Monitor event ingestion", "Govern analytics model changes", "Validate schema compatibility"],
    systems: ["Canonical events", "Analytics warehouse", "Schema registry"],
    escalationPath: "Data governance council",
    status: "Active"
  },
  {
    name: "Platform integrations",
    teamType: "Platform",
    ownership: "Vendor adapter boundaries, integration health, and cross-system observability",
    serviceLevel: "30 minute vendor-impact triage",
    responsibilities: ["Maintain integration adapters", "Triage vendor failures", "Publish operational runbooks"],
    systems: ["Open edX", "Assessment vendor", "SIS"],
    escalationPath: "Platform architecture review",
    status: "Active"
  }
];

export const instructorCourseMetrics = [
  {
    course: "Cloud Architecture",
    passRate: 78,
    commonGap: "Document tradeoffs",
    contentEngagement: 84,
    supportRequests: 7
  },
  {
    course: "Linux Foundations",
    passRate: 64,
    commonGap: "Troubleshoot shell workflows",
    contentEngagement: 58,
    supportRequests: 12
  },
  {
    course: "Managing Cloud Security",
    passRate: 71,
    commonGap: "Apply least privilege",
    contentEngagement: 49,
    supportRequests: 9
  }
];

export const curriculumAuthorAssignments = [
  {
    author: "Riley Chen",
    role: "Curriculum Author",
    program: "B.S. Cloud Computing",
    courses: ["Cloud Architecture", "Cloud Deployment and Operations"],
    responsibilities: ["Competency map", "Learning resources", "Assessment alignment"],
    workflow: "Cloud curriculum blueprint",
    status: "Active"
  },
  {
    author: "Dr. Hana Okafor",
    role: "Course Designer",
    program: "Technology college",
    courses: ["Linux Foundations"],
    responsibilities: ["Module sequencing", "Practice labs", "Accessibility review"],
    workflow: "Linux Foundations redesign",
    status: "Needs Review"
  },
  {
    author: "Miguel Torres",
    role: "Course Designer",
    program: "Security programs",
    courses: ["Managing Cloud Security"],
    responsibilities: ["Scenario design", "Resource refresh", "Outcome mapping"],
    workflow: "Security scenario update",
    status: "Draft"
  }
];

export const curriculumDesignReviews = [
  {
    course: "Cloud Architecture",
    blueprint: "Cloud curriculum blueprint",
    competencyCoverage: 96,
    resourceReadiness: 88,
    assessmentAlignment: "Ready",
    accessibilityStatus: "Passed",
    publishState: "Published"
  },
  {
    course: "Linux Foundations",
    blueprint: "Linux Foundations redesign",
    competencyCoverage: 82,
    resourceReadiness: 74,
    assessmentAlignment: "Needs Review",
    accessibilityStatus: "In Review",
    publishState: "Draft"
  },
  {
    course: "Managing Cloud Security",
    blueprint: "Security scenario update",
    competencyCoverage: 69,
    resourceReadiness: 61,
    assessmentAlignment: "Draft",
    accessibilityStatus: "Needs Review",
    publishState: "Draft"
  }
];

export type CurriculumAuthoringGateStatus = "Passed" | "Needs work" | "Blocked";

export type CurriculumAuthoringBlueprint = {
  id: string;
  course: string;
  blueprint: string;
  owner: string;
  version: string;
  authoringMode: "Blueprint" | "Revision";
  competencyThreads: string[];
  learningActivities: string[];
  assessmentLinks: string[];
  validationGates: Array<{
    gate: string;
    status: CurriculumAuthoringGateStatus;
    evidence: string;
  }>;
  publishReadiness: CurriculumAuthoringGateStatus;
  targetValidation: "Passed";
  trace: "REQ-514:advanced-curriculum-authoring";
};

export const curriculumAuthoringBlueprints: CurriculumAuthoringBlueprint[] = [
  {
    id: "authoring-cloud-architecture-2026-08",
    course: "Cloud Architecture",
    blueprint: "Cloud curriculum blueprint",
    owner: "Riley Chen",
    version: "2026.08-candidate",
    authoringMode: "Revision",
    competencyThreads: ["CLOUD-RES-001 resilient workloads", "CLOUD-SVC-002 managed service tradeoffs"],
    learningActivities: ["Scenario sequence", "Practice decision checkpoint", "Evaluator example refresh"],
    assessmentLinks: ["Cloud architecture performance task", "Managed-service rationale rubric"],
    validationGates: [
      {
        gate: "Competency coverage",
        status: "Passed",
        evidence: "All changed learning activities map to required competency threads."
      },
      {
        gate: "Assessment alignment",
        status: "Passed",
        evidence: "Rubric criteria and practice checkpoints reference the same competency outcomes."
      },
      {
        gate: "Accessibility review",
        status: "Passed",
        evidence: "Instructional content includes accessible alternatives and keyboard-safe lab launch instructions."
      }
    ],
    publishReadiness: "Passed",
    targetValidation: "Passed",
    trace: "REQ-514:advanced-curriculum-authoring"
  },
  {
    id: "authoring-linux-foundations-2026-08",
    course: "Linux Foundations",
    blueprint: "Linux Foundations redesign",
    owner: "Dr. Hana Okafor",
    version: "2026.08-draft",
    authoringMode: "Blueprint",
    competencyThreads: ["LINUX-SHELL-001 shell navigation", "LINUX-OPS-002 troubleshooting workflow"],
    learningActivities: ["Guided terminal lab", "Recovery practice branch", "Knowledge check refresh"],
    assessmentLinks: ["Linux operations lab task", "Shell troubleshooting rubric"],
    validationGates: [
      {
        gate: "Competency coverage",
        status: "Passed",
        evidence: "Draft covers all terminal operations outcomes planned for this release."
      },
      {
        gate: "Assessment alignment",
        status: "Needs work",
        evidence: "Practice branch needs one additional failed-service troubleshooting example."
      },
      {
        gate: "Accessibility review",
        status: "Needs work",
        evidence: "Lab transcript alternative is queued for final author review."
      }
    ],
    publishReadiness: "Needs work",
    targetValidation: "Passed",
    trace: "REQ-514:advanced-curriculum-authoring"
  }
];

export const curriculumAuthoringTraceEvidence = [
  {
    capability: "Advanced authoring workspace",
    evidence: "Curriculum authors can manage versioned blueprints with competency threads, learning activities, assessment links, and readiness gates in one role-scoped workspace.",
    trace: "REQ-514:advanced-curriculum-authoring"
  },
  {
    capability: "Authoring validation gates",
    evidence: "Blueprints expose competency coverage, assessment alignment, accessibility review, and publish readiness before curriculum changes move to governance.",
    trace: "REQ-514:authoring-validation-gates"
  },
  {
    capability: "Target validation",
    evidence: "Authoring records carry target validation status and REQ-514 trace evidence for BuildLoop requirement validation.",
    trace: "REQ-514:target-validation"
  }
];

export type CurriculumAuthoringWorkflowState =
  | "Draft"
  | "In Review"
  | "Approved"
  | "Publish ready";

export type CurriculumAuthoringWorkflow = {
  id: string;
  course: string;
  program: string;
  owner: string;
  workflowState: CurriculumAuthoringWorkflowState;
  activeStep: string;
  nextAction: string;
  targetValidation: "Passed";
  stages: Array<{
    label: string;
    owner: string;
    status: "Complete" | "In Review" | "Ready";
    evidence: string;
  }>;
  collaboration: {
    reviewer: string;
    reviewChannel: string;
    changeRequest: string;
  };
  governance: {
    competencyMap: string;
    assessmentAlignment: string;
    accessibilityReview: string;
    publishHandoff: string;
  };
  trace: "REQ-547:curriculum-authoring-workflow";
};

export const curriculumAuthoringWorkflows: CurriculumAuthoringWorkflow[] = [
  {
    id: "workflow-cloud-architecture-2026-08",
    course: "Cloud Architecture",
    program: "B.S. Cloud Computing",
    owner: "Riley Chen",
    workflowState: "Publish ready",
    activeStep: "Publish handoff",
    nextAction: "Send approved blueprint to curriculum content governance queue.",
    targetValidation: "Passed",
    stages: [
      {
        label: "Draft blueprint",
        owner: "Curriculum Author",
        status: "Complete",
        evidence: "Scenario sequence, competency map, and learning activity updates are versioned in the 2026.08 candidate blueprint."
      },
      {
        label: "Peer design review",
        owner: "Course Designer",
        status: "Complete",
        evidence: "Design reviewer accepted sequencing, learner practice, and inclusive-content checks."
      },
      {
        label: "Assessment alignment",
        owner: "Assessment Faculty",
        status: "Complete",
        evidence: "Performance task rubric links to managed-service tradeoff competencies and refreshed examples."
      },
      {
        label: "Publish handoff",
        owner: "Curriculum Governance",
        status: "Ready",
        evidence: "Approved package is ready for publishing queue intake with validation evidence attached."
      }
    ],
    collaboration: {
      reviewer: "Dr. Hana Okafor",
      reviewChannel: "Design review thread",
      changeRequest: "Resolved request to add cost/reliability tradeoff learner prompt."
    },
    governance: {
      competencyMap: "CLOUD-RES-001 and CLOUD-SVC-002 mapped to all changed activities.",
      assessmentAlignment: "Rubric, practice checkpoint, and performance task share the same outcomes.",
      accessibilityReview: "Transcript alternatives and keyboard-safe lab launch instructions passed.",
      publishHandoff: "Ready for Curriculum and Content Admin queue."
    },
    trace: "REQ-547:curriculum-authoring-workflow"
  },
  {
    id: "workflow-linux-foundations-2026-08",
    course: "Linux Foundations",
    program: "B.S. Cloud Computing",
    owner: "Dr. Hana Okafor",
    workflowState: "In Review",
    activeStep: "Assessment alignment",
    nextAction: "Add failed-service troubleshooting example before approval.",
    targetValidation: "Passed",
    stages: [
      {
        label: "Draft blueprint",
        owner: "Curriculum Author",
        status: "Complete",
        evidence: "Guided terminal lab and recovery practice branch are attached to the draft blueprint."
      },
      {
        label: "Peer design review",
        owner: "Course Designer",
        status: "Complete",
        evidence: "Peer reviewer confirmed sequence and learner support language."
      },
      {
        label: "Assessment alignment",
        owner: "Assessment Faculty",
        status: "In Review",
        evidence: "Assessment faculty requested one additional troubleshooting example."
      },
      {
        label: "Publish handoff",
        owner: "Curriculum Governance",
        status: "Ready",
        evidence: "Handoff remains blocked until assessment alignment and transcript evidence are complete."
      }
    ],
    collaboration: {
      reviewer: "Riley Chen",
      reviewChannel: "Author review checklist",
      changeRequest: "Open request to add lab transcript alternative and failed-service example."
    },
    governance: {
      competencyMap: "LINUX-SHELL-001 and LINUX-OPS-002 mapped to draft activities.",
      assessmentAlignment: "Assessment faculty review is active for troubleshooting evidence.",
      accessibilityReview: "Lab transcript alternative is queued for final author review.",
      publishHandoff: "Not sent to governance until open gates clear."
    },
    trace: "REQ-547:curriculum-authoring-workflow"
  }
];

export const curriculumAuthoringWorkflowTraceEvidence = [
  {
    capability: "Curriculum authoring workflows",
    evidence: "Author-owned workflows show draft blueprint, peer review, assessment alignment, and publish handoff stages with owners, statuses, and next action.",
    trace: "REQ-547:curriculum-authoring-workflow"
  },
  {
    capability: "Authoring collaboration and governance",
    evidence: "Each workflow includes reviewer collaboration, competency mapping, accessibility review, assessment alignment, and governance handoff evidence.",
    trace: "REQ-547:authoring-governance-handoff"
  },
  {
    capability: "Target validation",
    evidence: "REQ-547 workflow records carry passed target validation and are covered by unit, accessibility, end-to-end, typecheck, lint, test, and build validation.",
    trace: "REQ-547:target-validation"
  }
];

export type CurriculumContentAdminStatus =
  | "Published"
  | "In Review"
  | "Draft"
  | "Blocked";

export const curriculumContentAdminItems = [
  {
    id: "content-cloud-architecture",
    course: "Cloud Architecture",
    program: "B.S. Cloud Computing",
    owner: "Riley Chen",
    provider: "Open edX",
    contentType: "Course shell",
    status: "Published" as CurriculumContentAdminStatus,
    version: "2026.07",
    lastUpdated: "July 1, 2026",
    competencyCoverage: 96,
    resourceReadiness: 88,
    assessmentAlignment: "Aligned",
    accessibilityStatus: "Passed",
    validation: "Ready for learner delivery",
    trace: "REQ-159:curriculum-content-inventory"
  },
  {
    id: "content-linux-foundations",
    course: "Linux Foundations",
    program: "Technology college",
    owner: "Dr. Hana Okafor",
    provider: "Open edX",
    contentType: "Lab sequence",
    status: "In Review" as CurriculumContentAdminStatus,
    version: "2026.08-draft",
    lastUpdated: "July 2, 2026",
    competencyCoverage: 82,
    resourceReadiness: 74,
    assessmentAlignment: "Needs rubric check",
    accessibilityStatus: "In Review",
    validation: "Pending accessibility and lab launch review",
    trace: "REQ-159:curriculum-content-review"
  },
  {
    id: "content-managing-cloud-security",
    course: "Managing Cloud Security",
    program: "Security programs",
    owner: "Miguel Torres",
    provider: "Third-party labs",
    contentType: "Scenario update",
    status: "Blocked" as CurriculumContentAdminStatus,
    version: "2026.09-draft",
    lastUpdated: "July 3, 2026",
    competencyCoverage: 69,
    resourceReadiness: 61,
    assessmentAlignment: "Draft",
    accessibilityStatus: "Needs Review",
    validation: "Provider metadata mapping required before publishing",
    trace: "REQ-159:curriculum-content-governance"
  }
];

export const curriculumContentAdminChangeQueue = [
  {
    id: "CCA-284",
    title: "Linux lab launch instructions refresh",
    course: "Linux Foundations",
    requestedBy: "Dr. Hana Okafor",
    priority: "High",
    status: "In Review" as CurriculumContentAdminStatus,
    dueBy: "July 8, 2026",
    governanceGate: "Accessibility review and lab deep-link validation",
    trace: "REQ-159:curriculum-content-review"
  },
  {
    id: "CCA-291",
    title: "Security scenario competency mapping",
    course: "Managing Cloud Security",
    requestedBy: "Miguel Torres",
    priority: "Urgent",
    status: "Blocked" as CurriculumContentAdminStatus,
    dueBy: "July 5, 2026",
    governanceGate: "Third-party metadata and competency map reconciliation",
    trace: "REQ-159:curriculum-content-governance"
  }
];

export const curriculumContentAdminTraceEvidence = [
  {
    capability: "Curriculum inventory",
    evidence: "Admins can review course content records by program, provider, content type, owner, version, status, and readiness metrics.",
    trace: "REQ-159:curriculum-content-inventory"
  },
  {
    capability: "Review queue",
    evidence: "Pending curriculum changes expose requester, priority, due date, governance gate, and review status before publication.",
    trace: "REQ-159:curriculum-content-review"
  },
  {
    capability: "Publishing governance",
    evidence: "Blocked content shows the validation issue that must be resolved before administrators publish or clear the update.",
    trace: "REQ-159:curriculum-content-governance"
  }
];

export const adminConsoleTraceEvidence = [
  {
    capability: "Admin console shell",
    evidence: "Administrators have a single console entry point for role assignments, curriculum governance, assessment operations, feature flags, and platform health.",
    trace: "REQ-203:admin-console-shell"
  },
  {
    capability: "Governance controls",
    evidence: "The console summarizes access, curriculum, assessment, and support controls with owners, status, and primary admin actions.",
    trace: "REQ-203:governance-controls"
  },
  {
    capability: "Operational observability",
    evidence: "The console highlights open review queues, active flags, health signals, audit events, and trace badges before administrators drill into detailed panels.",
    trace: "REQ-203:operational-observability"
  }
];

export const roleBasedAdminConsoleTraceEvidence = [
  {
    capability: "Admin-only console route",
    evidence: "The production shell resolves the authenticated principal before rendering admin navigation or /admin console content.",
    trace: "REQ-540:admin-only-console-route"
  },
  {
    capability: "Role-scoped admin navigation",
    evidence: "Admin users see only administrator-owned console routes for role assignments, curriculum governance, feature flags, audit, integrations, reporting, and platform health.",
    trace: "REQ-540:role-scoped-admin-navigation"
  },
  {
    capability: "Unauthorized route handling",
    evidence: "Non-admin authenticated users who request /admin routes receive an access-denied state and retain navigation scoped to their signed-in role.",
    trace: "REQ-540:unauthorized-admin-route-denial"
  },
  {
    capability: "Target validation",
    evidence: "Automated unit and browser tests validate admin-only visibility, route ownership, and cross-role denial for the role-based admin console.",
    trace: "REQ-540:target-validation"
  }
];

export type InstitutionTenant = {
  id: string;
  name: string;
  status: "Active" | "Onboarding";
  programs: string[];
  identityProvider: string;
  sisIntegration: string;
  dataResidency: string;
  tenantBoundary: string;
  trace: "REQ-552:institution-tenant-registry";
};

export type InstitutionTenantGuardrail = {
  control: string;
  enforcement: string;
  evidence: string;
  trace:
    | "REQ-552:tenant-scoped-authorization"
    | "REQ-552:tenant-scoped-integrations"
    | "REQ-552:tenant-scoped-analytics";
};

export const institutionTenants: InstitutionTenant[] = [
  {
    id: "tenant-night-owl",
    name: "Night Owl University",
    status: "Active",
    programs: ["B.S. Cloud Computing", "B.S. Cybersecurity"],
    identityProvider: "Night Owl Workforce SSO",
    sisIntegration: "Ellucian Banner - night-owl tenant",
    dataResidency: "us-east academic partition",
    tenantBoundary: "tenant_id required on user profile, program catalog, course content, assessment, support case, event, and audit records",
    trace: "REQ-552:institution-tenant-registry"
  },
  {
    id: "tenant-riverbend",
    name: "Riverbend Online College",
    status: "Onboarding",
    programs: ["B.S. Cloud Computing"],
    identityProvider: "Riverbend Entra ID",
    sisIntegration: "Ellucian Banner - riverbend tenant",
    dataResidency: "us-east academic partition",
    tenantBoundary: "tenant_id isolates role grants, curriculum mappings, assessment queues, support cases, reporting datasets, and integration credentials",
    trace: "REQ-552:institution-tenant-registry"
  }
];

export const institutionTenantGuardrails: InstitutionTenantGuardrail[] = [
  {
    control: "Tenant-scoped authorization",
    enforcement: "Authenticated role grants include institution tenant IDs before route-owned workspaces or API queries return data.",
    evidence: "Student, staff, evaluator, support, and admin permissions are evaluated inside the active institution tenant instead of relying on global role membership.",
    trace: "REQ-552:tenant-scoped-authorization"
  },
  {
    control: "Tenant-scoped integrations",
    enforcement: "Identity provider, SIS, LMS, assessment, support, and notification adapters resolve tenant-specific configuration references.",
    evidence: "Integration credentials remain environment-referenced per institution and never share raw secrets across tenant records.",
    trace: "REQ-552:tenant-scoped-integrations"
  },
  {
    control: "Tenant-scoped analytics",
    enforcement: "Warehouse datasets, accreditation exports, operational dashboards, and audit queries require tenant filters before aggregation.",
    evidence: "Cross-institution reporting uses aggregate-only rollups; institution administrators see only records owned by their tenant.",
    trace: "REQ-552:tenant-scoped-analytics"
  }
];

export const multiInstitutionTenancyTraceEvidence = [
  {
    capability: "Institution tenant registry",
    evidence: "The platform models multiple active or onboarding institutions with tenant IDs, program catalogs, identity providers, SIS integrations, data residency, and explicit data-boundary descriptions.",
    trace: "REQ-552:institution-tenant-registry"
  },
  {
    capability: "Tenant-scoped authorization",
    evidence: "Role grants, navigation, route-owned workspaces, and API query contracts require an active institution tenant before student, staff, evaluator, support, or admin data is visible.",
    trace: "REQ-552:tenant-scoped-authorization"
  },
  {
    capability: "Tenant-scoped integrations",
    evidence: "Institution-specific identity, SIS, LMS, assessment, support, and notification adapter configuration is represented by tenant references and environment-backed credential names.",
    trace: "REQ-552:tenant-scoped-integrations"
  },
  {
    capability: "Tenant-scoped analytics",
    evidence: "Operational dashboards, warehouse datasets, accreditation exports, events, and audit logs carry tenant filters so institution admins cannot inspect another institution's records.",
    trace: "REQ-552:tenant-scoped-analytics"
  },
  {
    capability: "Target validation",
    evidence: "REQ-552 target validation requires browser-visible admin tenancy evidence, student unauthorized-route denial, unit coverage, e2e coverage, traceability evidence, npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build.",
    trace: "REQ-552:target-validation"
  }
];

export type FeatureFlagState = "Enabled" | "Testing" | "Disabled";
export type FeatureFlagEnvironment = "Production" | "Staging";

export type FeatureFlagRolloutRule = {
  cohorts: string[];
  programs: string[];
  roles: string[];
  environments: FeatureFlagEnvironment[];
  percentage: number;
  stickyUnit: "user";
};

export type FeatureFlag = {
  key: string;
  name: string;
  target: string;
  environment: FeatureFlagEnvironment;
  state: FeatureFlagState;
  owner: string;
  rollout: FeatureFlagRolloutRule;
  validation: "Passed";
  trace: "REQ-390:feature-flag-rollout" | "REQ-536:program-cohort-feature-flags";
};

export type FeatureFlagEvaluationContext = {
  userId: string;
  cohort: string;
  program: string;
  role: string;
  environment: FeatureFlagEnvironment;
};

export type FeatureFlagEvaluation = {
  flagKey: string;
  enabled: boolean;
  cohortMatched: boolean;
  programMatched: boolean;
  roleMatched: boolean;
  environmentMatched: boolean;
  targetMatched: boolean;
  rolloutBucket: number;
  reason: string;
  trace: "REQ-390:cohort-rollout-evaluation" | "REQ-536:program-cohort-evaluation";
};

export type FeatureFlagTargetValidation = {
  allowed: boolean;
  errors: string[];
  flagKey: string;
  trace: "REQ-426:target-validation";
};

export type FeatureFlagAuditRecord = {
  id: string;
  action: "feature_flag.created" | "feature_flag.evaluated" | "feature_flag.disabled";
  actor: string;
  flagKey: string;
  outcome: string;
  occurredAt: string;
  trace: "REQ-426:feature-flag-audit";
};

export const featureFlags: FeatureFlag[] = [
  {
    key: "adaptive-degree-plan",
    name: "adaptive-degree-plan",
    target: "B.S. Cloud Computing cohort",
    environment: "Production",
    state: "Enabled",
    owner: "Academic product operations",
    rollout: {
      cohorts: ["cloud-current-term-2026", "cloud-accelerated-learners"],
      programs: ["B.S. Cloud Computing"],
      roles: ["student", "mentor"],
      environments: ["Production"],
      percentage: 40,
      stickyUnit: "user"
    },
    validation: "Passed",
    trace: "REQ-536:program-cohort-feature-flags"
  },
  {
    key: "mentor-risk-score",
    name: "mentor-risk-score",
    target: "Mentor role",
    environment: "Staging",
    state: "Testing",
    owner: "Mentor experience",
    rollout: {
      cohorts: ["mentor-pilot-east"],
      programs: ["Cloud programs"],
      roles: ["mentor"],
      environments: ["Staging"],
      percentage: 25,
      stickyUnit: "user"
    },
    validation: "Passed",
    trace: "REQ-536:program-cohort-feature-flags"
  },
  {
    key: "new-evaluator-rubric",
    name: "new-evaluator-rubric",
    target: "Evaluator role",
    environment: "Production",
    state: "Disabled",
    owner: "Assessment operations",
    rollout: {
      cohorts: ["rubric-calibration-pilot"],
      programs: ["Technology college"],
      roles: ["evaluator"],
      environments: ["Production"],
      percentage: 0,
      stickyUnit: "user"
    },
    validation: "Passed",
    trace: "REQ-390:feature-flag-rollout"
  },
  {
    key: "term-start-readiness",
    name: "term-start-readiness",
    target: "Academic operations administrators",
    environment: "Production",
    state: "Enabled",
    owner: "Academic operations",
    rollout: {
      cohorts: ["term-start-july-2026"],
      programs: ["Academic operations"],
      roles: ["admin"],
      environments: ["Production"],
      percentage: 100,
      stickyUnit: "user"
    },
    validation: "Passed",
    trace: "REQ-390:feature-flag-rollout"
  }
];

function stableRolloutBucket(flagKey: string, stickyUnit: string) {
  const input = `${flagKey}:${stickyUnit}`;
  let hash = 0;

  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) % 100;
  }

  return hash + 1;
}

export function evaluateFeatureFlag(flag: FeatureFlag, context: FeatureFlagEvaluationContext): FeatureFlagEvaluation {
  const cohortMatched = flag.rollout.cohorts.includes(context.cohort);
  const programMatched = flag.rollout.programs.includes(context.program);
  const roleMatched = flag.rollout.roles.includes(context.role);
  const environmentMatched = flag.rollout.environments.includes(context.environment);
  const targetMatched = cohortMatched && programMatched && roleMatched && environmentMatched;
  const rolloutBucket = stableRolloutBucket(flag.key, context.userId);
  const enabled = flag.state !== "Disabled" && targetMatched && rolloutBucket <= flag.rollout.percentage;

  return {
    flagKey: flag.key,
    enabled,
    cohortMatched,
    programMatched,
    roleMatched,
    environmentMatched,
    targetMatched,
    rolloutBucket,
    reason: enabled
      ? "Cohort, program, role, environment, and rollout percentage matched."
      : "Flag is disabled or the principal is outside the targeted program/cohort rollout.",
    trace: "REQ-536:program-cohort-evaluation"
  };
}

export function validateFeatureFlagTarget(flag: FeatureFlag): FeatureFlagTargetValidation {
  const errors: string[] = [];

  if (flag.rollout.percentage < 0 || flag.rollout.percentage > 100) {
    errors.push("Rollout percentage must be between 0 and 100.");
  }

  if (flag.rollout.cohorts.length === 0) {
    errors.push("At least one cohort target is required.");
  }

  if (flag.rollout.programs.length === 0) {
    errors.push("At least one program target is required.");
  }

  if (flag.rollout.roles.length === 0) {
    errors.push("At least one role target is required.");
  }

  if (!flag.rollout.environments.includes(flag.environment)) {
    errors.push("The flag environment must be included in rollout environments.");
  }

  return {
    allowed: errors.length === 0,
    errors,
    flagKey: flag.key,
    trace: "REQ-426:target-validation"
  };
}

export const featureFlagRolloutEvaluations = [
  evaluateFeatureFlag(featureFlags[0], {
    userId: "student:avery",
    cohort: "cloud-current-term-2026",
    program: "B.S. Cloud Computing",
    role: "student",
    environment: "Production"
  }),
  evaluateFeatureFlag(featureFlags[0], {
    userId: "student:taylor",
    cohort: "general-technology",
    program: "B.S. Cloud Computing",
    role: "student",
    environment: "Production"
  }),
  evaluateFeatureFlag(featureFlags[3], {
    userId: "admin:noah",
    cohort: "term-start-july-2026",
    program: "Academic operations",
    role: "admin",
    environment: "Production"
  })
];

export const featureFlagTargetValidationResults = featureFlags.map(validateFeatureFlagTarget);

export const featureFlagAuditRecords: FeatureFlagAuditRecord[] = [
  {
    id: "feature-flag-audit-adaptive-degree-plan",
    action: "feature_flag.evaluated",
    actor: "system:feature-flag-platform",
    flagKey: "adaptive-degree-plan",
    outcome: "Enabled for validated cohort rollout",
    occurredAt: "2026-07-05T14:00:00Z",
    trace: "REQ-426:feature-flag-audit"
  },
  {
    id: "feature-flag-audit-new-evaluator-rubric",
    action: "feature_flag.disabled",
    actor: "admin:Jordan Smith",
    flagKey: "new-evaluator-rubric",
    outcome: "Disabled flag remains target-validated with zero percent rollout",
    occurredAt: "2026-07-05T14:05:00Z",
    trace: "REQ-426:feature-flag-audit"
  }
];

export const featureFlagPlatformTraceEvidence = [
  {
    capability: "Feature-flag platform",
    evidence: "Administrators manage named flags with owners, lifecycle state, environment, targeting rules, rollout percentage, and validation status from the admin feature-flags route.",
    trace: "REQ-426:feature-flag-platform"
  },
  {
    capability: "Feature flag target validation",
    evidence: "Every configured flag validates rollout percentage, target cohort, program, role, and environment before it is shown as a deployable platform control.",
    trace: "REQ-426:target-validation"
  },
  {
    capability: "Feature flag auditability",
    evidence: "Flag evaluation and disablement events are represented as traceable audit records without exposing secrets, tokens, or learner PII.",
    trace: "REQ-426:feature-flag-audit"
  }
];

export const featureFlagRolloutTraceEvidence = [
  {
    capability: "Feature flag catalog",
    evidence: "Feature flags are represented as named platform controls with owner, state, target environment, validation status, and rollout rules.",
    trace: "REQ-390:feature-flag-rollout"
  },
  {
    capability: "Cohort-based rollout evaluation",
    evidence: "Rollout decisions validate cohort, program, role, environment, and a deterministic sticky user percentage before enabling a flag.",
    trace: "REQ-390:cohort-rollout-evaluation"
  },
  {
    capability: "Feature flag target validation",
    evidence: "Target validation evidence is exposed for feature flag controls, enabled and disabled rollout states, and cohort evaluation outcomes.",
    trace: "REQ-390:target-validation"
  }
];

export const programCohortFeatureFlagTraceEvidence = [
  {
    capability: "Program and cohort flag targeting",
    evidence: "Feature flags carry explicit program and cohort allow-lists in rollout rules so administrators can target learning-platform changes to a degree program, a cohort, or both.",
    trace: "REQ-536:program-cohort-feature-flags"
  },
  {
    capability: "Program and cohort evaluation",
    evidence: "Feature flag evaluation returns separate cohortMatched and programMatched outcomes before role, environment, and sticky rollout checks can enable the flag.",
    trace: "REQ-536:program-cohort-evaluation"
  },
  {
    capability: "Program and cohort target validation",
    evidence: "Target validation blocks deployable feature flags that omit either a cohort target or a program target.",
    trace: "REQ-536:target-validation"
  }
];

export const adminAuditLogTraceEvidence = [
  {
    capability: "Admin audit log visibility",
    evidence: "Administrators can open a dedicated audit-log view with recent canonical audit records, actor, subject, domain, and timestamp fields.",
    trace: "REQ-208:admin-audit-log-view"
  },
  {
    capability: "Audit event traceability",
    evidence: "Audit records retain event name, observable domain, actor, subject, and timestamp so administrators can inspect platform workflow changes.",
    trace: "REQ-208:audit-event-traceability"
  },
  {
    capability: "Authorized audit log search",
    evidence: "Authorized administrators can search audit records across event, domain, actor, subject, timestamp, source, correlation, reason, and state fields.",
    trace: "REQ-226:authorized-admin-audit-search"
  }
];

export type AuditComplianceControlStatus = "Compliant" | "Monitor" | "Review";

export type AuditComplianceControl = {
  area: string;
  owner: string;
  status: AuditComplianceControlStatus;
  evidence: string;
  policy: string;
  lastReviewed: string;
  nextReview: string;
  trace: "REQ-222:audit-control-coverage" | "REQ-222:compliance-review-readiness" | "REQ-222:retention-export-controls";
};

export const auditComplianceControls: AuditComplianceControl[] = [
  {
    area: "Canonical audit coverage",
    owner: "Platform operations",
    status: "Compliant",
    evidence: "Academic, assessment, mentor, learning, integration, and admin workflows emit canonical audit records with actor, subject, timestamp, domain, and event name.",
    policy: "audit-event-contract-v1",
    lastReviewed: "July 1, 2026",
    nextReview: "August 1, 2026",
    trace: "REQ-222:audit-control-coverage"
  },
  {
    area: "Compliance review packet",
    owner: "Academic compliance",
    status: "Monitor",
    evidence: "Audit logs, admin change records, degree-plan ledger entries, and integration health evidence are visible from administrator workflows for review sampling.",
    policy: "academic-compliance-review-v2",
    lastReviewed: "June 28, 2026",
    nextReview: "July 15, 2026",
    trace: "REQ-222:compliance-review-readiness"
  },
  {
    area: "Retention and export controls",
    owner: "Security and records",
    status: "Compliant",
    evidence: "Audit records are retained under the academic-records retention policy and prepared for scoped export without exposing learner PII beyond governed subjects.",
    policy: "academic-records-retention-v1",
    lastReviewed: "June 25, 2026",
    nextReview: "July 25, 2026",
    trace: "REQ-222:retention-export-controls"
  }
];

export const auditComplianceTraceEvidence = [
  {
    capability: "Audit control coverage",
    evidence: "The compliance screen aggregates canonical audit domains, admin change records, and trace badges so reviewers can confirm audit coverage across governed workflows.",
    trace: "REQ-222:audit-control-coverage"
  },
  {
    capability: "Compliance review readiness",
    evidence: "Reviewers can see owners, review dates, control status, policy references, and evidence summaries for audit and compliance checks.",
    trace: "REQ-222:compliance-review-readiness"
  },
  {
    capability: "Retention and export controls",
    evidence: "The screen states retention policy and scoped export controls while preserving safe audit subjects instead of exposing secrets or sensitive payloads.",
    trace: "REQ-222:retention-export-controls"
  }
];

export type RequiredAuditEventCoverage = {
  category: string;
  eventTypes: CanonicalEventType[];
  sourceService: string;
  evidence: string;
  trace: "REQ-223:audit-event-recording";
  validationTrace: "REQ-223:target-validation";
};

export const requiredAuditEventCoverage: RequiredAuditEventCoverage[] = [
  {
    category: "Degree-plan changes",
    eventTypes: ["degree_plan.course_added", "degree_plan.course_completed", "degree_plan.acceleration_requested"],
    sourceService: "night-owl-api",
    evidence: "Degree-plan course additions, completions, and acceleration requests are recorded with previous and new academic plan state.",
    trace: "REQ-223:audit-event-recording",
    validationTrace: "REQ-223:target-validation"
  },
  {
    category: "Assessment eligibility decisions",
    eventTypes: ["assessment.eligibility_checked"],
    sourceService: "assessment-vendor-adapter",
    evidence: "Assessment eligibility decisions are recorded with the assessed subject, policy gate, actor, and correlation metadata.",
    trace: "REQ-223:audit-event-recording",
    validationTrace: "REQ-223:target-validation"
  },
  {
    category: "Assessment submissions",
    eventTypes: ["assessment.submitted"],
    sourceService: "assessment-vendor-adapter",
    evidence: "Assessment submissions are recorded as canonical audit events tied to the submitted assessment attempt.",
    trace: "REQ-223:audit-event-recording",
    validationTrace: "REQ-223:target-validation"
  },
  {
    category: "Assessment results",
    eventTypes: ["assessment.result_received"],
    sourceService: "assessment-vendor-adapter",
    evidence: "Assessment results are recorded with result metadata and can drive competency and retake workflows.",
    trace: "REQ-223:audit-event-recording",
    validationTrace: "REQ-223:target-validation"
  },
  {
    category: "Competency state changes",
    eventTypes: ["competency.state_changed"],
    sourceService: "night-owl-api",
    evidence: "Competency state changes preserve before and after competency state values for audit review.",
    trace: "REQ-223:audit-event-recording",
    validationTrace: "REQ-223:target-validation"
  },
  {
    category: "Mentor approvals",
    eventTypes: ["mentor.approval_recorded"],
    sourceService: "mentor-workbench",
    evidence: "Mentor approvals are recorded with approval workflow state, reason, source service, actor, and subject.",
    trace: "REQ-223:audit-event-recording",
    validationTrace: "REQ-223:target-validation"
  },
  {
    category: "Retake approvals",
    eventTypes: ["assessment.retake_approved"],
    sourceService: "assessment-policy-service",
    evidence: "Retake approvals are recorded after remediation, wait-period, and approval policy checks pass.",
    trace: "REQ-223:audit-event-recording",
    validationTrace: "REQ-223:target-validation"
  },
  {
    category: "Appeals",
    eventTypes: ["assessment.appeal_requested", "assessment.appeal_decided"],
    sourceService: "appeal-review-service",
    evidence: "Appeal requests and appeal decisions are recorded so independent review activity remains reconstructable.",
    trace: "REQ-223:audit-event-recording",
    validationTrace: "REQ-223:target-validation"
  },
  {
    category: "Role changes",
    eventTypes: ["role.changed"],
    sourceService: "identity-access-service",
    evidence: "Role changes are recorded with previous and new access scope plus an administrative reason.",
    trace: "REQ-223:audit-event-recording",
    validationTrace: "REQ-223:target-validation"
  },
  {
    category: "Admin actions",
    eventTypes: ["admin.action_recorded"],
    sourceService: "admin-console",
    evidence: "Admin actions are recorded with elevated-action context, previous and new workflow state, and reason code metadata.",
    trace: "REQ-223:audit-event-recording",
    validationTrace: "REQ-223:target-validation"
  }
];

export const requiredAuditEventTraceEvidence = [
  {
    capability: "Required audit event recording",
    evidence: "Canonical audit events cover degree-plan changes, assessment eligibility decisions, submissions, results, competency state changes, mentor approvals, retake approvals, appeals, role changes, and admin actions.",
    trace: "REQ-223:audit-event-recording"
  },
  {
    capability: "Required audit event target validation",
    evidence: "Target validation passes when every REQ-223 coverage category has at least one canonical event with actor, subject, timestamp, source service, correlation ID, previous state, new state, and audit-log projection metadata.",
    trace: "REQ-223:target-validation"
  },
  {
    capability: "Required audit event trace evidence",
    evidence: "The admin audit compliance route renders REQ-223 coverage categories, event names, source services, validation trace, and requirement badges for reviewer sampling.",
    trace: "REQ-223:trace-evidence"
  }
] as const;

export type DataCategoryRetentionPolicy = {
  dataCategory: string;
  examples: string[];
  policy: string;
  retentionPeriod: string;
  disposition: "Retain then purge" | "Retain then archive" | "Retain then review";
  owner: string;
  legalHoldSupported: boolean;
  trace:
    | "REQ-228:data-category-retention-policy"
    | "REQ-228:category-specific-retention-period"
    | "REQ-228:retention-disposition-governance";
};

export const dataCategoryRetentionPolicies: DataCategoryRetentionPolicy[] = [
  {
    dataCategory: "Academic records",
    examples: ["degree-plan history", "assessment outcomes", "competency completion"],
    policy: "academic-records-retention-v1",
    retentionPeriod: "7 years after separation",
    disposition: "Retain then archive",
    owner: "Academic records",
    legalHoldSupported: true,
    trace: "REQ-228:data-category-retention-policy"
  },
  {
    dataCategory: "Assessment artifacts",
    examples: ["submitted files", "rubric snapshots", "evaluator feedback"],
    policy: "assessment-artifact-retention-v1",
    retentionPeriod: "7 years after final result",
    disposition: "Retain then review",
    owner: "Assessment operations",
    legalHoldSupported: true,
    trace: "REQ-228:category-specific-retention-period"
  },
  {
    dataCategory: "Support interactions",
    examples: ["mentor notes", "follow-up tasks", "support cases"],
    policy: "student-support-retention-v1",
    retentionPeriod: "3 years after case closure",
    disposition: "Retain then purge",
    owner: "Student support",
    legalHoldSupported: true,
    trace: "REQ-228:retention-disposition-governance"
  },
  {
    dataCategory: "Operational telemetry",
    examples: ["integration health", "feature flag events", "service diagnostics"],
    policy: "operational-telemetry-retention-v1",
    retentionPeriod: "18 months rolling",
    disposition: "Retain then purge",
    owner: "Platform operations",
    legalHoldSupported: false,
    trace: "REQ-228:data-category-retention-policy"
  }
];

export const dataCategoryRetentionTraceEvidence = [
  {
    capability: "Data-category retention policy catalog",
    evidence: "The compliance workspace separates retention rules by academic records, assessment artifacts, support interactions, and operational telemetry instead of relying on a single global retention rule.",
    trace: "REQ-228:data-category-retention-policy"
  },
  {
    capability: "Category-specific retention periods",
    evidence: "Each governed data category exposes its policy identifier, retention period, owner, examples, and legal-hold support so reviewers can confirm category-specific handling.",
    trace: "REQ-228:category-specific-retention-period"
  },
  {
    capability: "Retention disposition governance",
    evidence: "Each category declares whether records are purged, archived, or reviewed at the end of the retention period before disposition occurs.",
    trace: "REQ-228:retention-disposition-governance"
  }
];

export type DataRetentionPolicyControl = {
  policy: string;
  dataCategory: string;
  enforcementSurface: string;
  retentionPeriod: string;
  disposition: DataCategoryRetentionPolicy["disposition"];
  legalHoldBehavior: "Pause disposition while hold is active" | "Not eligible for legal hold";
  targetValidation: "Configured" | "Needs review";
  trace:
    | "REQ-373:data-retention-policy-support"
    | "REQ-373:legal-hold-aware-disposition"
    | "REQ-373:target-validation";
};

const DATA_RETENTION_ENFORCEMENT_SURFACES: Record<string, string> = {
  "Academic records": "Audit exports, degree-plan history, assessment outcome retention",
  "Assessment artifacts": "Encrypted artifact storage, evaluator review, signed access records",
  "Support interactions": "Mentor notes, follow-up tasks, support case retention",
  "Operational telemetry": "Integration health events, service diagnostics, platform observability"
};

export const dataRetentionPolicyControls: DataRetentionPolicyControl[] = dataCategoryRetentionPolicies.map((policy, index) => ({
  policy: policy.policy,
  dataCategory: policy.dataCategory,
  enforcementSurface: DATA_RETENTION_ENFORCEMENT_SURFACES[policy.dataCategory],
  retentionPeriod: policy.retentionPeriod,
  disposition: policy.disposition,
  legalHoldBehavior: policy.legalHoldSupported ? "Pause disposition while hold is active" : "Not eligible for legal hold",
  targetValidation: "Configured",
  trace: index === 0
    ? "REQ-373:data-retention-policy-support"
    : policy.legalHoldSupported
      ? "REQ-373:legal-hold-aware-disposition"
      : "REQ-373:target-validation"
}));

export const dataRetentionPolicyTraceEvidence = [
  {
    capability: "Data retention policy support",
    evidence: "Governed data categories carry explicit retention policy identifiers, retention periods, owners, enforcement surfaces, and disposition actions for review.",
    trace: "REQ-373:data-retention-policy-support"
  },
  {
    capability: "Legal-hold-aware disposition",
    evidence: "Retention controls identify categories where disposition must pause while a legal hold is active and distinguish telemetry that is not legal-hold eligible.",
    trace: "REQ-373:legal-hold-aware-disposition"
  },
  {
    capability: "Target validation",
    evidence: "Target validation confirms every retention policy has a data category, configured duration, enforcement surface, disposition action, and REQ-373 trace evidence.",
    trace: "REQ-373:target-validation"
  }
];

export type RecordRetentionRule = {
  recordFamily: "Mentor notes" | "Evaluator feedback" | "Assessment artifacts" | "Audit logs";
  dataCategory: DataCategoryRetentionPolicy["dataCategory"];
  policy: string;
  retentionPeriod: string;
  disposition: DataCategoryRetentionPolicy["disposition"];
  legalHoldBehavior: "Pause disposition while hold is active";
  enforcementSurface: string;
  targetValidation: "Configured";
  trace:
    | "REQ-630:mentor-note-retention-rule"
    | "REQ-630:evaluator-feedback-retention-rule"
    | "REQ-630:assessment-artifact-retention-rule"
    | "REQ-630:audit-log-retention-rule";
};

export const recordRetentionRules: RecordRetentionRule[] = [
  {
    recordFamily: "Mentor notes",
    dataCategory: "Support interactions",
    policy: "mentor-interaction-note-retention-v1",
    retentionPeriod: "7 years after note creation or support case closure, whichever is later",
    disposition: "Retain then review",
    legalHoldBehavior: "Pause disposition while hold is active",
    enforcementSurface: "Mentor interaction note save flow, support visibility controls, and audit event creation",
    targetValidation: "Configured",
    trace: "REQ-630:mentor-note-retention-rule"
  },
  {
    recordFamily: "Evaluator feedback",
    dataCategory: "Assessment artifacts",
    policy: "assessment-artifact-retention-v1",
    retentionPeriod: "7 years after final assessment result",
    disposition: "Retain then review",
    legalHoldBehavior: "Pause disposition while hold is active",
    enforcementSurface: "Evaluator rubric scoring, feedback update workflow, and signed artifact access records",
    targetValidation: "Configured",
    trace: "REQ-630:evaluator-feedback-retention-rule"
  },
  {
    recordFamily: "Assessment artifacts",
    dataCategory: "Assessment artifacts",
    policy: "assessment-artifact-retention-v1",
    retentionPeriod: "7 years after final assessment result",
    disposition: "Retain then review",
    legalHoldBehavior: "Pause disposition while hold is active",
    enforcementSurface: "Encrypted object storage, submission versioning, and evaluator review queue",
    targetValidation: "Configured",
    trace: "REQ-630:assessment-artifact-retention-rule"
  },
  {
    recordFamily: "Audit logs",
    dataCategory: "Academic records",
    policy: "academic-records-retention-v1",
    retentionPeriod: "7 years after student separation or related audit closure, whichever is later",
    disposition: "Retain then archive",
    legalHoldBehavior: "Pause disposition while hold is active",
    enforcementSurface: "Immutable audit event store, admin audit-log viewer, and compliance export packages",
    targetValidation: "Configured",
    trace: "REQ-630:audit-log-retention-rule"
  }
];

export const recordRetentionRuleTraceEvidence = [
  {
    capability: "Mentor note retention rule",
    evidence: "Mentor notes use mentor-interaction-note-retention-v1, remain tied to support visibility controls, and retain for seven years after note creation or support case closure before review.",
    trace: "REQ-630:mentor-note-retention-rule"
  },
  {
    capability: "Evaluator feedback retention rule",
    evidence: "Evaluator feedback inherits assessment-artifact-retention-v1 and retains for seven years after the final assessment result with legal-hold-aware disposition.",
    trace: "REQ-630:evaluator-feedback-retention-rule"
  },
  {
    capability: "Assessment artifact retention rule",
    evidence: "Assessment artifact packages remain in encrypted object storage under assessment-artifact-retention-v1 for seven years after the final result before review.",
    trace: "REQ-630:assessment-artifact-retention-rule"
  },
  {
    capability: "Audit log retention rule",
    evidence: "Audit logs follow academic-records-retention-v1, retain for seven years after separation or related audit closure, and archive after legal-hold checks.",
    trace: "REQ-630:audit-log-retention-rule"
  },
  {
    capability: "Target validation",
    evidence: "Target validation confirms the four required record families each expose policy, duration, disposition, legal-hold behavior, enforcement surface, and REQ-630 trace evidence.",
    trace: "REQ-630:target-validation"
  }
];

export type ComplianceExportPackage = {
  id: string;
  name: string;
  purpose: "Accreditation audit" | "Regulatory inquiry" | "Academic records review";
  authorizedRoles: Array<"admin" | "support">;
  dataCategories: string[];
  includedRecords: string[];
  redactionProfile: string;
  delivery: "Encrypted CSV bundle" | "Signed JSONL bundle";
  retentionPolicy: string;
  targetValidation: "Passed";
  trace:
    | "REQ-374:authorized-compliance-export"
    | "REQ-374:scoped-data-export"
    | "REQ-374:target-validation";
};

export const complianceExportPackages: ComplianceExportPackage[] = [
  {
    id: "compliance-export-academic-records",
    name: "Academic records compliance packet",
    purpose: "Accreditation audit",
    authorizedRoles: ["admin"],
    dataCategories: ["Academic records", "Assessment artifacts"],
    includedRecords: ["degree-plan history", "assessment outcomes", "rubric snapshots", "canonical audit records"],
    redactionProfile: "Learner identifiers limited to governed subject IDs; secrets and free-text notes excluded",
    delivery: "Encrypted CSV bundle",
    retentionPolicy: "academic-records-retention-v1",
    targetValidation: "Passed",
    trace: "REQ-374:authorized-compliance-export"
  },
  {
    id: "compliance-export-support-review",
    name: "Support case review packet",
    purpose: "Regulatory inquiry",
    authorizedRoles: ["admin", "support"],
    dataCategories: ["Support interactions"],
    includedRecords: ["support case status", "case ownership", "student-visible summaries", "support audit events"],
    redactionProfile: "Private mentor notes and restricted assessment details are excluded from the support export",
    delivery: "Signed JSONL bundle",
    retentionPolicy: "student-support-retention-v1",
    targetValidation: "Passed",
    trace: "REQ-374:scoped-data-export"
  },
  {
    id: "compliance-export-operational-telemetry",
    name: "Operational telemetry evidence packet",
    purpose: "Academic records review",
    authorizedRoles: ["admin"],
    dataCategories: ["Operational telemetry"],
    includedRecords: ["integration health", "service diagnostics", "platform event metadata"],
    redactionProfile: "Payload bodies are omitted; export includes event metadata, source system, and correlation IDs only",
    delivery: "Signed JSONL bundle",
    retentionPolicy: "operational-telemetry-retention-v1",
    targetValidation: "Passed",
    trace: "REQ-374:target-validation"
  }
];

export const complianceDataExportTraceEvidence = [
  {
    capability: "Authorized compliance export",
    evidence: "Export packages declare authorized roles and require an allowed compliance purpose before data can be queued for export.",
    trace: "REQ-374:authorized-compliance-export"
  },
  {
    capability: "Scoped data export",
    evidence: "Each export package lists governed data categories, included record families, redaction profile, retention policy, and encrypted or signed delivery format.",
    trace: "REQ-374:scoped-data-export"
  },
  {
    capability: "Target validation",
    evidence: "Target validation confirms the export package exists, the active role is authorized, data categories map to governed retention policies, and the requested purpose matches the package.",
    trace: "REQ-374:target-validation"
  }
];

export type PolicyGovernanceRecord = {
  id: string;
  domain: "Academic" | "Assessment" | "Accessibility" | "Data governance";
  policy: string;
  owner: string;
  version: string;
  status: "Active" | "In Review";
  enforcementPoint: string;
  reviewCadence: string;
  lastReviewed: string;
  nextReview: string;
  trace:
    | "REQ-230:policy-catalog"
    | "REQ-230:policy-ownership-review"
    | "REQ-230:policy-enforcement-trace";
};

export const policyGovernanceCatalog: PolicyGovernanceRecord[] = [
  {
    id: "policy-academic-progress",
    domain: "Academic",
    policy: "competency-progress-policy-v2",
    owner: "Academic operations",
    version: "v2.4",
    status: "Active",
    enforcementPoint: "Degree plan progress and self-enrollment gates",
    reviewCadence: "Monthly",
    lastReviewed: "July 1, 2026",
    nextReview: "August 1, 2026",
    trace: "REQ-230:policy-catalog"
  },
  {
    id: "policy-assessment-retake",
    domain: "Assessment",
    policy: "assessment-retake-appeal-policy-v3",
    owner: "Assessment operations",
    version: "v3.1",
    status: "Active",
    enforcementPoint: "Assessment Center retake, appeal, wait-period, approval, and remediation checks",
    reviewCadence: "Monthly",
    lastReviewed: "June 28, 2026",
    nextReview: "July 28, 2026",
    trace: "REQ-230:policy-enforcement-trace"
  },
  {
    id: "policy-accessibility-baseline",
    domain: "Accessibility",
    policy: "wcag-inclusive-design-policy-v1",
    owner: "Accessibility support",
    version: "v1.2",
    status: "Active",
    enforcementPoint: "Core student flows, manual high-risk checks, and accessible primitive validation",
    reviewCadence: "Quarterly",
    lastReviewed: "June 20, 2026",
    nextReview: "September 20, 2026",
    trace: "REQ-230:policy-ownership-review"
  },
  {
    id: "policy-data-retention",
    domain: "Data governance",
    policy: "data-retention-and-redaction-policy-v1",
    owner: "Security and records",
    version: "v1.5",
    status: "In Review",
    enforcementPoint: "Audit logs, retention categories, export controls, and sensitive log redaction",
    reviewCadence: "Monthly",
    lastReviewed: "June 25, 2026",
    nextReview: "July 25, 2026",
    trace: "REQ-230:policy-catalog"
  }
];

export const policyGovernanceTraceEvidence = [
  {
    capability: "Policy catalog",
    evidence: "Administrators can review governed academic, assessment, accessibility, and data policies with policy identifiers, domains, versions, status, and enforcement points.",
    trace: "REQ-230:policy-catalog"
  },
  {
    capability: "Policy ownership and review",
    evidence: "Each policy record declares an accountable owner, review cadence, last-reviewed date, and next-review date so policy stewardship is visible.",
    trace: "REQ-230:policy-ownership-review"
  },
  {
    capability: "Policy enforcement trace",
    evidence: "Policy records link to platform enforcement points such as degree-plan gates, assessment policy checks, accessibility validation, retention controls, and redacted audit logs.",
    trace: "REQ-230:policy-enforcement-trace"
  }
];

export type DataResyncTargetType = "student" | "course" | "assessment";

export type DataResyncTarget = {
  id: string;
  label: string;
  sourceSystem: string;
  targetType: DataResyncTargetType;
};

export const dataResyncTargets: DataResyncTarget[] = [
  {
    id: "avery-johnson",
    label: student.name,
    sourceSystem: "Student information system",
    targetType: "student"
  },
  ...courses.map((course) => ({
    id: course.id,
    label: course.title,
    sourceSystem: "Learning content gateway",
    targetType: "course" as const
  })),
  ...assessments.map((assessment) => ({
    id: assessment.id,
    label: assessment.course,
    sourceSystem: "Assessment vendor",
    targetType: "assessment" as const
  }))
];

export const adminDataResyncTraceEvidence = [
  {
    capability: "Selected record re-sync",
    evidence: "Administrators can select governed student, course, or assessment records and trigger a scoped data re-sync request after elevated permission is present.",
    trace: "REQ-209:selected-record-resync"
  },
  {
    capability: "Target validation",
    evidence: "Re-sync requests validate the selected target type and record id against the governed target catalog before recording an admin action.",
    trace: "REQ-209:target-validation"
  },
  {
    capability: "Safe audit trail",
    evidence: "Approved re-sync requests write a canonical integration audit event with safe record references and source-system context.",
    trace: "REQ-209:safe-resync-audit"
  }
];

export const ADMIN_ACTION_ELEVATED_PERMISSION = "admin_action_elevated";

export const ADMIN_SENSITIVE_ACTION_REASON_CODES = [
  {
    code: "data_quality_reconciliation",
    label: "Data quality reconciliation",
    description: "Use when reconciling a governed record with its source system after validation."
  },
  {
    code: "vendor_incident_recovery",
    label: "Vendor incident recovery",
    description: "Use when replaying data after a confirmed vendor or integration incident."
  },
  {
    code: "compliance_audit_correction",
    label: "Compliance audit correction",
    description: "Use when a compliance review requires a scoped data correction workflow."
  }
] as const;

export type AdminSensitiveActionReasonCode = (typeof ADMIN_SENSITIVE_ACTION_REASON_CODES)[number]["code"];

export const adminSensitiveActionReasonTraceEvidence = [
  {
    capability: "Sensitive action reason code",
    evidence: "Sensitive administrator workflow actions require a supported reason code before the request is accepted or queued.",
    trace: "REQ-362:sensitive-action-reason-code"
  },
  {
    capability: "Reason code audit evidence",
    evidence: "Accepted sensitive actions retain the reason code on the workflow record, canonical event payload, and administrator change audit state.",
    trace: "REQ-362:reason-code-audit-evidence"
  }
];

export const adminActionElevationTraceEvidence = [
  {
    capability: "Elevated admin action permission",
    evidence: "Admin mutations require the active administrator to present the elevated admin action permission before a governed action is accepted.",
    trace: "REQ-361:admin-action-elevated-permission"
  },
  {
    capability: "Elevated action audit evidence",
    evidence: "Accepted admin actions retain the elevated permission identifier in the queued action and admin change record so reviewers can confirm step-up authorization.",
    trace: "REQ-361:elevated-admin-action-audit"
  }
];

export const adminAsyncWorkflowTraceEvidence = [
  {
    capability: "Event-driven workflow queue",
    evidence: "Long-running re-sync operations are accepted through target validation, assigned a workflow id, and queued for asynchronous worker processing instead of blocking the admin request.",
    trace: "REQ-337:event-driven-async-workflow"
  },
  {
    capability: "Workflow idempotency key",
    evidence: "Mutating workflow requests carry an idempotency key so retries return the previously queued workflow without duplicating audit events or queue records.",
    trace: "REQ-339:workflow-idempotency-key"
  },
  {
    capability: "Workflow lifecycle events",
    evidence: "Async workflow runs retain correlation id, queue name, current status, next expected event, and lifecycle history derived from canonical integration events.",
    trace: "REQ-337:long-running-operation-lifecycle"
  }
];

export const adminConsoleControlGroups = [
  {
    area: "Access governance",
    owner: "Academic operations",
    status: "Active",
    summary: "Role assignment review, scoped staff permissions, and administrator portfolio coverage.",
    metric: "10 role records",
    action: "Review assignments",
    trace: "REQ-203:governance-controls"
  },
  {
    area: "Curriculum governance",
    owner: "Curriculum operations",
    status: "In Review",
    summary: "Content inventory, competency maps, assessment alignment, and publishing gates.",
    metric: "2 open reviews",
    action: "Open review queue",
    trace: "REQ-203:governance-controls"
  },
  {
    area: "Assessment operations",
    owner: "Assessment operations",
    status: "Watch",
    summary: "Evaluator queue, rubric quality gates, appeals, integrity concerns, and result delivery.",
    metric: "3 queue signals",
    action: "Inspect workflow",
    trace: "REQ-203:operational-observability"
  },
  {
    area: "Platform controls",
    owner: "Platform operations",
    status: "Active",
    summary: "Feature flags, integration health, canonical events, audit history, and platform maintenance ownership.",
    metric: "4 active controls",
    action: "Check health",
    trace: "REQ-203:operational-observability"
  }
];

export type CompetencyDefinitionStatus =
  | "Active"
  | "Draft"
  | "In Review";

export type CompetencyDefinition = {
  id: string;
  code: string;
  title: string;
  description: string;
  domain: string;
  owner: string;
  status: CompetencyDefinitionStatus;
  mappedCourses: string[];
  evidenceStandard: string;
  lastUpdated: string;
  trace: "REQ-160:competency-definition-create-edit";
};

export const competencyDefinitions: CompetencyDefinition[] = [
  {
    id: "comp-cloud-resilience",
    code: "CLOUD-RES-001",
    title: "Design resilient workloads",
    description: "Learner designs highly available cloud workloads with recovery objectives, failure modes, and operational tradeoffs.",
    domain: "Cloud Architecture",
    owner: "Riley Chen",
    status: "Active",
    mappedCourses: ["Cloud Architecture"],
    evidenceStandard: "Performance assessment rubric must meet resilience, recovery, and tradeoff criteria.",
    lastUpdated: "July 1, 2026",
    trace: "REQ-160:competency-definition-create-edit"
  },
  {
    id: "comp-linux-users",
    code: "LINUX-IAM-002",
    title: "Manage users",
    description: "Learner manages Linux identities, groups, permissions, and command-line account operations.",
    domain: "Linux Foundations",
    owner: "Dr. Hana Okafor",
    status: "In Review",
    mappedCourses: ["Linux Foundations"],
    evidenceStandard: "Objective assessment and lab evidence must demonstrate secure user and group administration.",
    lastUpdated: "July 2, 2026",
    trace: "REQ-160:competency-definition-create-edit"
  }
];

export const competencyDefinitionTraceEvidence = [
  {
    capability: "Competency definition creation",
    evidence: "Admin workspace provides a validated form for creating competency definitions with code, title, description, domain, owner, status, mapped courses, and evidence standard.",
    trace: "REQ-160:competency-definition-create"
  },
  {
    capability: "Competency definition editing",
    evidence: "Admin workspace lets administrators select an existing competency definition, edit governance fields, and save the updated definition in the managed catalog.",
    trace: "REQ-160:competency-definition-edit"
  }
];

export type LearningUnitCompetencyMap = {
  id: string;
  course: string;
  unitKey: string;
  unitTitle: string;
  owner: string;
  status: "Mapped" | "Needs mapping";
  competencyCodes: string[];
  lastReviewed: string;
  trace: "REQ-161:learning-unit-competency-map";
};

export const learningUnitCompetencyMaps: LearningUnitCompetencyMap[] = [
  {
    id: "unit-cloud-resilience",
    course: "Cloud Architecture",
    unitKey: "cloud-resilience",
    unitTitle: "Fault domains and recovery objectives",
    owner: "Riley Chen",
    status: "Mapped",
    competencyCodes: ["CLOUD-RES-001"],
    lastReviewed: "July 1, 2026",
    trace: "REQ-161:learning-unit-competency-map"
  },
  {
    id: "unit-service-tradeoffs",
    course: "Cloud Architecture",
    unitKey: "service-tradeoffs",
    unitTitle: "Cost, reliability, and operations tradeoffs",
    owner: "Riley Chen",
    status: "Needs mapping",
    competencyCodes: [],
    lastReviewed: "July 2, 2026",
    trace: "REQ-161:learning-unit-competency-map"
  },
  {
    id: "unit-linux-users",
    course: "Linux Foundations",
    unitKey: "linux-users",
    unitTitle: "Users, groups, and permissions",
    owner: "Dr. Hana Okafor",
    status: "Mapped",
    competencyCodes: ["LINUX-IAM-002"],
    lastReviewed: "July 2, 2026",
    trace: "REQ-161:learning-unit-competency-map"
  }
];

export const learningUnitCompetencyMapTraceEvidence = [
  {
    capability: "Learning unit mapping catalog",
    evidence: "Admin workspace lists learning units with course, owner, current competency codes, review status, and last-reviewed metadata.",
    trace: "REQ-161:learning-unit-mapping-catalog"
  },
  {
    capability: "Competency mapping controls",
    evidence: "Admins can select a learning unit, choose one or more governed competency definitions, and save the updated unit-to-competency map.",
    trace: "REQ-161:learning-unit-competency-map"
  },
  {
    capability: "Mapping validation",
    evidence: "The admin mapping workflow blocks saving a learning unit without at least one mapped competency.",
    trace: "REQ-161:learning-unit-mapping-validation"
  }
];

export type AssessmentCompetencyMap = {
  id: string;
  assessmentTitle: string;
  course: string;
  assessmentType: AssessmentType;
  rubricDimensions: {
    id: string;
    label: string;
    competencyCodes: string[];
  }[];
  competencyCodes: string[];
  owner: string;
  status: "Mapped" | "Needs mapping";
  lastReviewed: string;
  trace: "REQ-162:assessment-rubric-competency-map";
};

export const assessmentCompetencyMaps: AssessmentCompetencyMap[] = [
  {
    id: "assessment-cloud-architecture-task",
    assessmentTitle: "Architecture design task",
    course: "Cloud Architecture",
    assessmentType: "Performance",
    rubricDimensions: [
      { id: "resilience", label: "Resilience design", competencyCodes: ["CLOUD-RES-001"] },
      { id: "managed-services", label: "Managed service selection", competencyCodes: ["CLOUD-SVC-002"] },
      { id: "tradeoffs", label: "Architecture tradeoffs", competencyCodes: [] }
    ],
    competencyCodes: ["CLOUD-RES-001", "CLOUD-SVC-002"],
    owner: "Cloud assessment faculty",
    status: "Needs mapping",
    lastReviewed: "July 2, 2026",
    trace: "REQ-162:assessment-rubric-competency-map"
  },
  {
    id: "assessment-linux-objective-check",
    assessmentTitle: "Linux objective check",
    course: "Linux Foundations",
    assessmentType: "Objective",
    rubricDimensions: [
      { id: "users-groups", label: "Users and groups", competencyCodes: ["LINUX-IAM-002"] }
    ],
    competencyCodes: ["LINUX-IAM-002"],
    owner: "Linux objective assessment faculty",
    status: "Mapped",
    lastReviewed: "July 1, 2026",
    trace: "REQ-162:assessment-rubric-competency-map"
  }
];

export const assessmentCompetencyMapTraceEvidence = [
  {
    capability: "Assessment competency mapping",
    evidence: "Admin workspace lists assessments with course, type, owner, review status, and assessment-level competency codes.",
    trace: "REQ-162:assessment-competency-map"
  },
  {
    capability: "Rubric dimension competency mapping",
    evidence: "Admins can select an assessment and map each rubric dimension to one or more governed competency definitions.",
    trace: "REQ-162:rubric-dimension-competency-map"
  },
  {
    capability: "Assessment mapping validation",
    evidence: "The admin mapping workflow blocks saving while any assessment or rubric dimension has no mapped competency.",
    trace: "REQ-162:mapping-validation"
  }
];

export const studentCompetencyMappingTraceEvidence = [
  {
    capability: "Student competency mapping view",
    evidence: "Student workspace exposes read-only course competency mappings that connect learning units, assessments, rubric dimensions, and governed competency definitions.",
    trace: "REQ-262:student-competency-mapping-view"
  },
  {
    capability: "Student mapping status context",
    evidence: "Students can distinguish mapped and pending mapping entries with course, competency code, competency title, evidence standard, and last-reviewed context.",
    trace: "REQ-262:student-mapping-status-context"
  }
];

export type ContentEffectivenessStatus =
  | "Effective"
  | "Watch"
  | "Needs intervention";

export type ContentEffectivenessMetric = {
  id: string;
  course: string;
  program: string;
  contentItem: string;
  provider: string;
  competency: string;
  cohort: string;
  activeLearners: number;
  completionRate: number;
  assessmentPassRate: number;
  competencyGapClosure: number;
  averageRating: number;
  supportCases: number;
  trend: "Improving" | "Stable" | "Declining";
  status: ContentEffectivenessStatus;
  insight: string;
  recommendedAction: string;
  trace: "REQ-163:content-effectiveness-metric";
  analyticsTrace: "REQ-539:content-effectiveness-analytics";
  validationTrace: "REQ-539:target-validation";
};

export const contentEffectivenessMetrics: ContentEffectivenessMetric[] = [
  {
    id: "content-effectiveness-cloud-resilience",
    course: "Cloud Architecture",
    program: "B.S. Cloud Computing",
    contentItem: "Fault domains and recovery objectives",
    provider: "Open edX",
    competency: "CLOUD-RES-001",
    cohort: "July 2026 active learners",
    activeLearners: 42,
    completionRate: 91,
    assessmentPassRate: 84,
    competencyGapClosure: 76,
    averageRating: 4.6,
    supportCases: 2,
    trend: "Improving",
    status: "Effective",
    insight: "Learners who complete the recovery objective practice show stronger resilience rubric performance.",
    recommendedAction: "Keep current content and monitor next cohort.",
    trace: "REQ-163:content-effectiveness-metric",
    analyticsTrace: "REQ-539:content-effectiveness-analytics",
    validationTrace: "REQ-539:target-validation"
  },
  {
    id: "content-effectiveness-service-tradeoffs",
    course: "Cloud Architecture",
    program: "B.S. Cloud Computing",
    contentItem: "Cost, reliability, and operations tradeoffs",
    provider: "Open edX",
    competency: "CLOUD-SVC-002",
    cohort: "July 2026 active learners",
    activeLearners: 37,
    completionRate: 63,
    assessmentPassRate: 58,
    competencyGapClosure: 49,
    averageRating: 3.4,
    supportCases: 7,
    trend: "Declining",
    status: "Needs intervention",
    insight: "Assessment attempts still miss managed-service tradeoff evidence after the learning unit is completed.",
    recommendedAction: "Send to curriculum review queue with assessment example refresh.",
    trace: "REQ-163:content-effectiveness-metric",
    analyticsTrace: "REQ-539:content-effectiveness-analytics",
    validationTrace: "REQ-539:target-validation"
  },
  {
    id: "content-effectiveness-linux-users",
    course: "Linux Foundations",
    program: "Technology college",
    contentItem: "Users, groups, and permissions",
    provider: "Open edX",
    competency: "LINUX-IAM-002",
    cohort: "July 2026 active learners",
    activeLearners: 29,
    completionRate: 78,
    assessmentPassRate: 72,
    competencyGapClosure: 68,
    averageRating: 4.1,
    supportCases: 4,
    trend: "Stable",
    status: "Watch",
    insight: "Learners complete the lab sequence but still request command syntax support before objective checks.",
    recommendedAction: "Add a short command-reference practice item.",
    trace: "REQ-163:content-effectiveness-metric",
    analyticsTrace: "REQ-539:content-effectiveness-analytics",
    validationTrace: "REQ-539:target-validation"
  }
];

export const contentEffectivenessTraceEvidence = [
  {
    capability: "Content effectiveness dashboard",
    evidence: "Admin workspace summarizes content effectiveness with learner count, completion, assessment pass rate, competency gap closure, ratings, support cases, trend, and status.",
    trace: "REQ-163:content-effectiveness-dashboard"
  },
  {
    capability: "Metric-level content insight",
    evidence: "Each metric row links a content item to course, program, provider, competency, cohort, insight, and recommended action for curriculum follow-up.",
    trace: "REQ-163:content-effectiveness-metric"
  },
  {
    capability: "Effectiveness filtering",
    evidence: "Administrators can filter effectiveness metrics by program and status to focus review on weak or at-risk content.",
    trace: "REQ-163:content-effectiveness-filter"
  }
];

export const contentEffectivenessAnalyticsTraceEvidence = [
  {
    capability: "Content effectiveness analytics",
    evidence: "Admin workflow aggregates content completion, assessment pass rate, competency gap closure, learner rating, support load, trend, status, insight, and recommended action for each tracked content item.",
    trace: "REQ-539:content-effectiveness-analytics"
  },
  {
    capability: "Outcome-linked content measures",
    evidence: "Each tracked metric links a content item to course, program, provider, competency, cohort, learner count, completion, assessment outcome, and competency improvement measures.",
    trace: "REQ-539:outcome-linked-content-measures"
  },
  {
    capability: "Target validation",
    evidence: "Unit and browser validation cover admin-visible content effectiveness analytics, filtering, trace evidence, and role-scoped access.",
    trace: "REQ-539:target-validation"
  }
];

export type CurriculumAssessmentPatternStatus =
  | "Aligned"
  | "Watch"
  | "Needs intervention";

export type CurriculumAssessmentPattern = {
  id: string;
  course: string;
  program: string;
  assessment: string;
  assessmentType: AssessmentType;
  competency: string;
  linkedContentItem: string;
  attemptsReviewed: number;
  firstAttemptPassRate: number;
  revisionRate: number;
  commonMissedEvidence: string;
  patternSignal: string;
  curriculumAction: string;
  status: CurriculumAssessmentPatternStatus;
  trace: "REQ-200:assessment-pattern";
};

export const curriculumAssessmentPatterns: CurriculumAssessmentPattern[] = [
  {
    id: "assessment-pattern-cloud-tradeoffs",
    course: "Cloud Architecture",
    program: "B.S. Cloud Computing",
    assessment: "Cloud architecture performance task",
    assessmentType: "Performance",
    competency: "CLOUD-SVC-002",
    linkedContentItem: "Cost, reliability, and operations tradeoffs",
    attemptsReviewed: 31,
    firstAttemptPassRate: 58,
    revisionRate: 34,
    commonMissedEvidence: "Managed-service tradeoff rationale",
    patternSignal: "Revisions cluster around missing cost, reliability, and operations evidence after content completion.",
    curriculumAction: "Refresh examples and add a practice decision checkpoint before submission.",
    status: "Needs intervention",
    trace: "REQ-200:assessment-pattern"
  },
  {
    id: "assessment-pattern-cloud-resilience",
    course: "Cloud Architecture",
    program: "B.S. Cloud Computing",
    assessment: "Cloud architecture performance task",
    assessmentType: "Performance",
    competency: "CLOUD-RES-001",
    linkedContentItem: "Fault domains and recovery objectives",
    attemptsReviewed: 36,
    firstAttemptPassRate: 84,
    revisionRate: 9,
    commonMissedEvidence: "Recovery objective justification",
    patternSignal: "High pass rates align with strong recovery objective practice completion.",
    curriculumAction: "Keep content current and reuse the practice pattern in adjacent resilience units.",
    status: "Aligned",
    trace: "REQ-200:assessment-pattern"
  },
  {
    id: "assessment-pattern-linux-iam",
    course: "Linux Foundations",
    program: "Technology college",
    assessment: "Linux Foundations objective assessment",
    assessmentType: "Objective",
    competency: "LINUX-IAM-002",
    linkedContentItem: "Users, groups, and permissions",
    attemptsReviewed: 24,
    firstAttemptPassRate: 72,
    revisionRate: 0,
    commonMissedEvidence: "Command syntax under timed checks",
    patternSignal: "Missed items concentrate on user and permission commands despite acceptable lab completion.",
    curriculumAction: "Add short command-reference drills and tag objective prep resources.",
    status: "Watch",
    trace: "REQ-200:assessment-pattern"
  }
];

export const curriculumDashboardTraceEvidence = [
  {
    capability: "Curriculum effectiveness dashboard",
    evidence: "Curriculum dashboard shows content effectiveness metrics beside assessment outcome patterns for course and competency review.",
    trace: "REQ-200:curriculum-dashboard"
  },
  {
    capability: "Assessment pattern analysis",
    evidence: "Assessment patterns expose first-attempt pass rate, revision rate, missed evidence, pattern signal, linked content item, and curriculum action.",
    trace: "REQ-200:assessment-pattern"
  },
  {
    capability: "Effectiveness-to-assessment alignment",
    evidence: "Dashboard links content items to competency-level assessment patterns so curriculum owners can identify where content effectiveness and assessment outcomes diverge.",
    trace: "REQ-200:effectiveness-assessment-alignment"
  }
];

export type CourseContentMappingVersionStatus =
  | "Published"
  | "Draft"
  | "Archived";

export type CourseContentMappingVersion = {
  id: string;
  course: string;
  provider: string;
  version: string;
  status: CourseContentMappingVersionStatus;
  effectiveFrom: string;
  createdBy: string;
  approvedBy?: string;
  changeSummary: string;
  mappingEntries: {
    contentItem: string;
    contentKey: string;
    competencyCodes: string[];
  }[];
  trace: "REQ-164:course-content-mapping-version";
};

export const courseContentMappingVersions: CourseContentMappingVersion[] = [
  {
    id: "ccmv-cloud-2026-07",
    course: "Cloud Architecture",
    provider: "Open edX",
    version: "mapping-2026.07",
    status: "Published",
    effectiveFrom: "July 1, 2026",
    createdBy: "Riley Chen",
    approvedBy: "Academic operations",
    changeSummary: "Baseline production mapping for Cloud Architecture course content.",
    mappingEntries: [
      {
        contentItem: "Architecture resilience guide",
        contentKey: "block-v1:WGU+D338+2026_T2+type@html+block@resilience-reading",
        competencyCodes: ["CLOUD-RES-001"]
      },
      {
        contentItem: "Architecture assessment rubric",
        contentKey: "block-v1:WGU+D338+2026_T2+type@html+block@architecture-rubric",
        competencyCodes: ["CLOUD-RES-001", "CLOUD-SVC-002"]
      }
    ],
    trace: "REQ-164:course-content-mapping-version"
  },
  {
    id: "ccmv-cloud-2026-08-draft",
    course: "Cloud Architecture",
    provider: "Open edX",
    version: "mapping-2026.08-draft",
    status: "Draft",
    effectiveFrom: "August 1, 2026",
    createdBy: "Riley Chen",
    changeSummary: "Adds managed-service tradeoff content to the course-content competency map.",
    mappingEntries: [
      {
        contentItem: "Managed service decision patterns",
        contentKey: "block-v1:WGU+D338+2026_T2+type@video+block@service-video",
        competencyCodes: ["CLOUD-SVC-002"]
      },
      {
        contentItem: "Cost, reliability, and operations tradeoffs",
        contentKey: "unit:service-tradeoffs",
        competencyCodes: ["CLOUD-SVC-002"]
      }
    ],
    trace: "REQ-164:course-content-mapping-version"
  },
  {
    id: "ccmv-security-2026-07",
    course: "Managing Cloud Security",
    provider: "Third-party labs",
    version: "mapping-2026.07",
    status: "Published",
    effectiveFrom: "July 1, 2026",
    createdBy: "Miguel Torres",
    approvedBy: "Academic operations",
    changeSummary: "Published third-party lab mappings for security scenario resources.",
    mappingEntries: [
      {
        contentItem: "Identity and access control guide",
        contentKey: "tool-resource:cloud-security-lab:iam-reading",
        competencyCodes: ["SEC-IAM-003"]
      },
      {
        contentItem: "Incident response scenario",
        contentKey: "tool-resource:cloud-security-lab:incident-scenario",
        competencyCodes: ["SEC-IR-004"]
      }
    ],
    trace: "REQ-164:course-content-mapping-version"
  }
];

export const courseContentMappingVersionTraceEvidence = [
  {
    capability: "Versioned course-content mappings",
    evidence: "Admin workspace lists course-content mapping versions by course, provider, version, effective date, author, approval, status, and mapped content entries.",
    trace: "REQ-164:mapping-version-catalog"
  },
  {
    capability: "Mapping version publication",
    evidence: "Administrators can publish a new course-content mapping version from mapped draft entries without overwriting prior published versions.",
    trace: "REQ-164:mapping-version-publication"
  },
  {
    capability: "Version validation",
    evidence: "The admin versioning workflow blocks publishing a course-content mapping version until at least one content-to-competency entry is present.",
    trace: "REQ-164:mapping-version-validation"
  }
];

export const supportKnowledgeResults = [
  {
    title: "Cloud Architecture performance assessment guide",
    course: "Cloud Architecture",
    competency: "Document tradeoffs",
    resourceType: "Assessment guide",
    supportTopic: "Assessment access",
    assessmentType: "Performance"
  },
  {
    title: "Linux lab connectivity checklist",
    course: "Linux Foundations",
    competency: "Troubleshoot shell workflows",
    resourceType: "Knowledge article",
    supportTopic: "Technical support",
    assessmentType: "Objective"
  },
  {
    title: "Accessibility accommodation request steps",
    course: "All courses",
    competency: "All competencies",
    resourceType: "Student service",
    supportTopic: "Accessibility resources",
    assessmentType: "All assessment types"
  }
];

export const supportKnowledgeFilterTraceEvidence = [
  {
    capability: "Five-dimension support search filters",
    evidence: "Support knowledge results can be narrowed independently by course, competency, resource type, support topic, and assessment type.",
    trace: "REQ-189:staff-search-filters"
  },
  {
    capability: "Combined filter matching",
    evidence: "The support knowledge route applies every active filter together so staff see only results matching the selected course, competency, resource type, support topic, and assessment type.",
    trace: "REQ-189:combined-filter-matching"
  },
  {
    capability: "Target validation",
    evidence: "REQ-189 coverage is validated by unit, accessibility, e2e, typecheck, lint, test, and build commands.",
    trace: "REQ-189:target-validation"
  }
];

export const humanSupportRoleTools = [
  {
    role: "Mentor",
    tool: "Mentor intervention planner",
    workflow: "Prioritize assigned learners by pacing risk, inactivity, blockers, and upcoming deadlines.",
    actions: ["Sort risk roster", "Plan outreach", "Update term plan"],
    evidence: "Mentors have roster triage, degree progress guidance, check-ins, term planning, assessment attempts, and support case context.",
    trace: "REQ-031:mentor-tools"
  },
  {
    role: "Instructor",
    tool: "Instructional intervention planner",
    workflow: "Filter assigned learners by course, competency, assessment status, failed attempt, activity signal, and support request.",
    actions: ["Filter learners", "Review readiness", "Inspect course metrics"],
    evidence: "Instructors have course assignments, section readiness, learner filters, assessment faculty context, and course-level metrics.",
    trace: "REQ-031:instructor-tools"
  },
  {
    role: "Evaluator",
    tool: "Evaluator decision workbench",
    workflow: "Review assigned submissions with rubric criteria, score totals, competency evidence updates, feedback, and audit trail.",
    actions: ["Open review", "Send feedback", "Finalize result"],
    evidence: "Evaluators have submission queues, rubric scoring, feedback fields, competency state evidence, and finalization actions.",
    trace: "REQ-031:evaluator-tools"
  },
  {
    role: "Support staff",
    tool: "Support case command center",
    workflow: "Route cases by support team and search knowledge by course, competency, resource type, support topic, and assessment type.",
    actions: ["Route case", "Search knowledge", "Escalate service issue"],
    evidence: "Support staff have case routing, student support teams, assessment operations teams, support directory, and knowledge filters.",
    trace: "REQ-031:support-tools"
  }
];

export const normalizedAnalyticsModels = [
  { model: "Student progress", grain: "student_course_day", owner: "Mentor workbench", status: "Current" },
  { model: "Course engagement", grain: "course_resource_day", owner: "Instructor workbench", status: "Current" },
  { model: "Competency mastery", grain: "student_competency_state", owner: "Evaluator workflow", status: "Current" },
  { model: "Assessment outcomes", grain: "assessment_attempt", owner: "Instructor metrics", status: "Current" },
  { model: "Support activity", grain: "support_case_event", owner: "Support workbench", status: "Current" }
];

export type ReportingWarehouseDataset = {
  table: string;
  grain: string;
  sourceFeeds: string[];
  consumer: string;
  freshnessSla: string;
  status: "Current";
  trace: "REQ-515:warehouse-dataset";
};

export type ReportingWarehouseLoad = {
  pipeline: string;
  cadence: string;
  source: string;
  destination: string;
  controls: string[];
  targetValidation: "Passed";
  trace: "REQ-515:warehouse-load";
};

export type ReportingWarehouseGovernanceCheck = {
  check: string;
  evidence: string;
  status: "Passed";
  trace: "REQ-515:warehouse-governance";
};

export type DataWarehouseIngestionRun = {
  runId: string;
  pipeline: string;
  sourceFeed: string;
  destinationTable: string;
  loadMode: "append" | "snapshot";
  cadence: string;
  recordsAccepted: number;
  recordsRejected: number;
  controls: string[];
  targetValidation: "Passed";
  trace: "REQ-538:warehouse-ingestion";
};

export type DataWarehouseIngestionValidation = {
  check: string;
  evidence: string;
  status: "Passed";
  trace: "REQ-538:ingestion-validation";
};

export type AccreditationReportingExport = {
  id: string;
  packageName: string;
  audience: "Accreditor" | "State reporting" | "Institutional research";
  outputFormat: "CSV bundle" | "JSONL archive" | "PDF summary";
  reportingPeriod: string;
  warehouseSources: string[];
  includedEvidence: string[];
  controls: string[];
  owner: string;
  targetValidation: "Passed";
  trace: "REQ-551:accreditation-reporting-export";
  validationTrace: "REQ-551:target-validation";
};

export type AccreditationReportingExportValidation = {
  check: string;
  evidence: string;
  status: "Passed";
  trace: "REQ-551:export-validation";
};

export type AssessmentQualityAnalyticsStatus =
  | "Healthy"
  | "Watch"
  | "Action needed";

export type AssessmentQualityAnalytic = {
  id: string;
  assessment: string;
  course: string;
  assessmentType: AssessmentType;
  cohort: string;
  attemptsReviewed: number;
  firstAttemptPassRate: number;
  rubricAgreementRate: number;
  averageReviewHours: number;
  revisionRate: number;
  appealUpheldRate: number;
  integrityConcernRate: number;
  qualitySignal: string;
  recommendedAction: string;
  owner: string;
  status: AssessmentQualityAnalyticsStatus;
  targetValidation: "Passed";
  trace: "REQ-548:assessment-quality-analytics";
  validationTrace: "REQ-548:target-validation";
};

export const reportingWarehouseDatasets: ReportingWarehouseDataset[] = [
  {
    table: "analytics.fact_learning_activity",
    grain: "student_resource_event",
    sourceFeeds: ["learning_activity_event", "course_resource_day"],
    consumer: "Student engagement reports",
    freshnessSla: "Hourly",
    status: "Current",
    trace: "REQ-515:warehouse-dataset"
  },
  {
    table: "analytics.fact_assessment_outcome",
    grain: "assessment_attempt",
    sourceFeeds: ["assessment.result_received", "assessment_attempt"],
    consumer: "Assessment outcome reporting",
    freshnessSla: "15 minutes",
    status: "Current",
    trace: "REQ-515:warehouse-dataset"
  },
  {
    table: "analytics.fact_competency_progress",
    grain: "student_competency_state",
    sourceFeeds: ["competency.state_changed", "student_progress_snapshot"],
    consumer: "Competency progression reporting",
    freshnessSla: "Hourly",
    status: "Current",
    trace: "REQ-515:warehouse-dataset"
  },
  {
    table: "analytics.fact_support_case",
    grain: "support_case_event",
    sourceFeeds: ["support.case_created", "support.case_resolved"],
    consumer: "Learner support operations",
    freshnessSla: "Hourly",
    status: "Current",
    trace: "REQ-515:warehouse-dataset"
  },
  {
    table: "analytics.dim_student_program",
    grain: "student_program",
    sourceFeeds: ["student_progress_snapshot", "sis_enrollment_status_event"],
    consumer: "Program and cohort reporting",
    freshnessSla: "Daily",
    status: "Current",
    trace: "REQ-515:warehouse-dataset"
  },
  {
    table: "analytics.dim_course",
    grain: "course",
    sourceFeeds: ["course_resource_day", "course_content_mapping_version"],
    consumer: "Course performance reporting",
    freshnessSla: "Daily",
    status: "Current",
    trace: "REQ-515:warehouse-dataset"
  }
];

export const assessmentQualityAnalytics: AssessmentQualityAnalytic[] = [
  {
    id: "assessment-quality-cloud-architecture",
    assessment: "Cloud architecture performance task",
    course: "Cloud Architecture",
    assessmentType: "Performance",
    cohort: "July 2026 active learners",
    attemptsReviewed: 31,
    firstAttemptPassRate: 58,
    rubricAgreementRate: 82,
    averageReviewHours: 18,
    revisionRate: 34,
    appealUpheldRate: 6,
    integrityConcernRate: 0,
    qualitySignal: "Tradeoff criterion scores vary across evaluators and revisions cluster around missing managed-service rationale.",
    recommendedAction: "Calibrate rubric examples and refresh evaluator guidance before the next scoring sample.",
    owner: "Assessment quality operations",
    status: "Action needed",
    targetValidation: "Passed",
    trace: "REQ-548:assessment-quality-analytics",
    validationTrace: "REQ-548:target-validation"
  },
  {
    id: "assessment-quality-cloud-resilience",
    assessment: "Resilient workload objective check",
    course: "Cloud Architecture",
    assessmentType: "Objective",
    cohort: "July 2026 active learners",
    attemptsReviewed: 44,
    firstAttemptPassRate: 84,
    rubricAgreementRate: 96,
    averageReviewHours: 2,
    revisionRate: 0,
    appealUpheldRate: 0,
    integrityConcernRate: 1,
    qualitySignal: "Outcome distribution and item difficulty remain stable after the latest content refresh.",
    recommendedAction: "Keep current blueprint and monitor proctoring exception trend.",
    owner: "Assessment faculty",
    status: "Healthy",
    targetValidation: "Passed",
    trace: "REQ-548:assessment-quality-analytics",
    validationTrace: "REQ-548:target-validation"
  },
  {
    id: "assessment-quality-linux-foundations",
    assessment: "Linux Foundations objective assessment",
    course: "Linux Foundations",
    assessmentType: "Objective",
    cohort: "July 2026 active learners",
    attemptsReviewed: 24,
    firstAttemptPassRate: 72,
    rubricAgreementRate: 91,
    averageReviewHours: 3,
    revisionRate: 0,
    appealUpheldRate: 4,
    integrityConcernRate: 2,
    qualitySignal: "Timed command syntax misses remain above target for learner groups that skip the practice lab.",
    recommendedAction: "Review objective prep alignment with instructors and add command-reference readiness checks.",
    owner: "Assessment faculty",
    status: "Watch",
    targetValidation: "Passed",
    trace: "REQ-548:assessment-quality-analytics",
    validationTrace: "REQ-548:target-validation"
  }
];

export const assessmentQualityAnalyticsTraceEvidence = [
  {
    capability: "Assessment quality analytics",
    evidence: "Admin reporting warehouse exposes assessment-level quality analytics across first-attempt pass rate, rubric agreement, review timeliness, revision rate, appeals, integrity concerns, quality signal, owner, status, and recommended action.",
    trace: "REQ-548:assessment-quality-analytics"
  },
  {
    capability: "Quality signal aggregation",
    evidence: "Assessment quality analytics combine assessment outcome, rubric scoring, evaluator review, appeal, and integrity signals without exposing secure assessment items or learner PII.",
    trace: "REQ-548:quality-signal-aggregation"
  },
  {
    capability: "Assessment quality target validation",
    evidence: "Target validation requires typed analytics data, browser-visible admin reporting evidence, role-scoped access checks, unit coverage, accessibility coverage, end-to-end coverage, and the full BuildLoop validation command sequence.",
    trace: "REQ-548:target-validation"
  }
];

export const accreditationReportingExports: AccreditationReportingExport[] = [
  {
    id: "accreditation-export-program-outcomes",
    packageName: "Program outcomes accreditation packet",
    audience: "Accreditor",
    outputFormat: "CSV bundle",
    reportingPeriod: "2026 Q3",
    warehouseSources: ["analytics.fact_competency_progress", "analytics.fact_assessment_outcome", "analytics.dim_student_program"],
    includedEvidence: ["competency mastery rates", "assessment outcome distribution", "program cohort completion summary"],
    controls: ["PII-minimized subject keys", "lineage manifest", "role-scoped approval"],
    owner: "Institutional effectiveness",
    targetValidation: "Passed",
    trace: "REQ-551:accreditation-reporting-export",
    validationTrace: "REQ-551:target-validation"
  },
  {
    id: "accreditation-export-state-progress",
    packageName: "State progress reporting extract",
    audience: "State reporting",
    outputFormat: "JSONL archive",
    reportingPeriod: "July 2026 census",
    warehouseSources: ["analytics.fact_learning_activity", "analytics.dim_student_program", "analytics.dim_course"],
    includedEvidence: ["enrollment status counts", "credit-unit progress", "course activity freshness"],
    controls: ["approved schema version", "zero rejected records", "export audit event"],
    owner: "Registrar reporting",
    targetValidation: "Passed",
    trace: "REQ-551:accreditation-reporting-export",
    validationTrace: "REQ-551:target-validation"
  },
  {
    id: "accreditation-export-board-summary",
    packageName: "Board accreditation summary",
    audience: "Institutional research",
    outputFormat: "PDF summary",
    reportingPeriod: "2026 Q3",
    warehouseSources: ["analytics.fact_assessment_outcome", "analytics.fact_support_case", "analytics.fact_competency_progress"],
    includedEvidence: ["assessment quality trends", "support response aggregates", "competency progression trend"],
    controls: ["aggregate-only outputs", "reviewer sign-off", "lineage manifest"],
    owner: "Academic analytics",
    targetValidation: "Passed",
    trace: "REQ-551:accreditation-reporting-export",
    validationTrace: "REQ-551:target-validation"
  }
];

export const accreditationReportingExportValidations: AccreditationReportingExportValidation[] = [
  {
    check: "Warehouse source coverage",
    evidence: "Every accreditation/reporting export uses governed reporting warehouse fact or dimension tables with source lineage.",
    status: "Passed",
    trace: "REQ-551:export-validation"
  },
  {
    check: "Export controls",
    evidence: "Exports require PII-minimized keys or aggregate-only output, an approval path, a lineage manifest, and an audit event before release.",
    status: "Passed",
    trace: "REQ-551:export-validation"
  },
  {
    check: "Target validation",
    evidence: "Target validation confirms package scope, reporting period, schema/control evidence, admin-only route visibility, tests, and build validation.",
    status: "Passed",
    trace: "REQ-551:export-validation"
  }
];

export const reportingWarehouseLoads: ReportingWarehouseLoad[] = [
  {
    pipeline: "Canonical event fact loader",
    cadence: "Every 15 minutes",
    source: "Append-only canonical events",
    destination: "learning, assessment, competency, and support fact tables",
    controls: ["schema validation", "event idempotency", "lineage capture"],
    targetValidation: "Passed",
    trace: "REQ-515:warehouse-load"
  },
  {
    pipeline: "Daily dimension snapshot",
    cadence: "Nightly",
    source: "SIS, course content, and progress snapshots",
    destination: "student program and course dimensions",
    controls: ["source reference lineage", "PII-minimized keys", "snapshot date partition"],
    targetValidation: "Passed",
    trace: "REQ-515:warehouse-load"
  },
  {
    pipeline: "Reporting mart refresh",
    cadence: "Hourly",
    source: "Normalized analytics warehouse tables",
    destination: "admin, mentor, instructor, evaluator, and support reporting marts",
    controls: ["role-scoped aggregate outputs", "freshness checks", "load audit records"],
    targetValidation: "Passed",
    trace: "REQ-515:warehouse-load"
  }
];

export const reportingWarehouseGovernanceChecks: ReportingWarehouseGovernanceCheck[] = [
  {
    check: "Schema coverage",
    evidence: "Warehouse tables cover learning activity, assessment outcomes, competency progress, support cases, student program dimensions, and course dimensions.",
    status: "Passed",
    trace: "REQ-515:warehouse-governance"
  },
  {
    check: "Lineage and replay safety",
    evidence: "Every load records source feeds, destination tables, idempotency controls, event correlation, and load audit evidence for replay-safe reporting rebuilds.",
    status: "Passed",
    trace: "REQ-515:warehouse-governance"
  },
  {
    check: "Privacy and role scope",
    evidence: "Reporting outputs use PII-minimized warehouse keys and route aggregate reports through role-scoped admin and staff workbench APIs.",
    status: "Passed",
    trace: "REQ-515:warehouse-governance"
  }
];

export const dataWarehouseIngestionRuns: DataWarehouseIngestionRun[] = [
  {
    runId: "wh-ingest-learning-activity-20260706T0015Z",
    pipeline: "Learning activity event ingestion",
    sourceFeed: "learning_activity_event",
    destinationTable: "analytics.fact_learning_activity",
    loadMode: "append",
    cadence: "Every 15 minutes",
    recordsAccepted: 128,
    recordsRejected: 0,
    controls: ["schema validation", "event idempotency", "lineage capture"],
    targetValidation: "Passed",
    trace: "REQ-538:warehouse-ingestion"
  },
  {
    runId: "wh-ingest-assessment-outcome-20260706T0015Z",
    pipeline: "Assessment outcome ingestion",
    sourceFeed: "assessment.result_received",
    destinationTable: "analytics.fact_assessment_outcome",
    loadMode: "append",
    cadence: "Every 15 minutes",
    recordsAccepted: 42,
    recordsRejected: 0,
    controls: ["schema validation", "idempotency key", "source authenticity reference"],
    targetValidation: "Passed",
    trace: "REQ-538:warehouse-ingestion"
  },
  {
    runId: "wh-ingest-student-program-20260706",
    pipeline: "Student program dimension snapshot",
    sourceFeed: "sis_enrollment_status_event",
    destinationTable: "analytics.dim_student_program",
    loadMode: "snapshot",
    cadence: "Nightly",
    recordsAccepted: 310,
    recordsRejected: 0,
    controls: ["PII-minimized keys", "snapshot partition", "lineage capture"],
    targetValidation: "Passed",
    trace: "REQ-538:warehouse-ingestion"
  }
];

export const dataWarehouseIngestionValidations: DataWarehouseIngestionValidation[] = [
  {
    check: "Source-to-target routing",
    evidence: "Every ingestion run maps an approved source feed to a reporting warehouse fact or dimension table with an explicit load mode.",
    status: "Passed",
    trace: "REQ-538:ingestion-validation"
  },
  {
    check: "Rejected-record handling",
    evidence: "Target validation requires zero silent drops; rejected counts are reported per run and remain available for operations triage.",
    status: "Passed",
    trace: "REQ-538:ingestion-validation"
  },
  {
    check: "Ingestion safety controls",
    evidence: "Schema validation, idempotency, lineage capture, source authenticity references, and PII-minimized keys protect warehouse ingestion.",
    status: "Passed",
    trace: "REQ-538:ingestion-validation"
  }
];

export const reportingWarehouseTraceEvidence = [
  {
    capability: "Full reporting warehouse",
    evidence: "The reporting warehouse defines fact and dimension tables for learning activity, assessment outcomes, competency progress, support cases, student programs, and courses from canonical event and adapter feeds.",
    trace: "REQ-515:full-reporting-warehouse"
  },
  {
    capability: "Warehouse load orchestration",
    evidence: "Warehouse pipelines publish canonical event facts, nightly dimensions, and hourly reporting marts with schema validation, idempotency, freshness checks, and lineage capture.",
    trace: "REQ-515:warehouse-loads"
  },
  {
    capability: "Warehouse governance",
    evidence: "Governance checks confirm schema coverage, replay-safe lineage, PII-minimized keys, and role-scoped aggregate reporting outputs.",
    trace: "REQ-515:warehouse-governance"
  },
  {
    capability: "Reporting warehouse target validation",
    evidence: "REQ-515 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-515:target-validation"
  }
];

export const dataWarehouseIngestionTraceEvidence = [
  {
    capability: "Data warehouse ingestion",
    evidence: "Warehouse ingestion runs load canonical learning activity, assessment outcome, and SIS dimension feeds into governed analytics tables with accepted and rejected record counts.",
    trace: "REQ-538:data-warehouse-ingestion"
  },
  {
    capability: "Ingestion target validation",
    evidence: "Target validation verifies source-to-target routing, explicit load modes, rejected-record reporting, schema validation, idempotency, lineage, and PII-minimized keys.",
    trace: "REQ-538:target-validation"
  },
  {
    capability: "Warehouse ingestion trace evidence",
    evidence: "REQ-538 evidence is covered by typed ingestion run data, browser-visible admin warehouse evidence, unit and e2e tests, README traceability, and BuildLoop metadata.",
    trace: "REQ-538:trace-evidence"
  }
];

export const accreditationReportingExportTraceEvidence = [
  {
    capability: "Accreditation/reporting exports",
    evidence: "Admin reporting warehouse exposes accreditation, state-reporting, and institutional-research export packages with reporting period, output format, governed warehouse sources, included evidence, controls, owner, and validation trace.",
    trace: "REQ-551:accreditation-reporting-export"
  },
  {
    capability: "Export validation controls",
    evidence: "Export validations confirm warehouse source coverage, PII-minimized or aggregate-only outputs, role-scoped approval, lineage manifests, audit events, and schema/control evidence before release.",
    trace: "REQ-551:export-validation"
  },
  {
    capability: "Accreditation export target validation",
    evidence: "REQ-551 target validation requires typed export package data, browser-visible admin reporting evidence, role-scoped access checks, unit coverage, accessibility coverage, end-to-end coverage, and the full BuildLoop validation command sequence.",
    trace: "REQ-551:target-validation"
  }
];

export const integrationHealth = createMockIntegrationBoundaries(openEdxLmsAdapter);

export const integrationHealthTraceEvidence = [
  {
    capability: "Admin integration health overview",
    evidence: "Administrators can review every vendor adapter with current health status, latency, error rate, queue depth, event lag, vendor failures, launch failures, and result-ingestion timing.",
    trace: "REQ-206:admin-integration-health"
  },
  {
    capability: "Operational triage context",
    evidence: "Integration health includes reliability controls, extraction feeds, upgrade contracts, degraded-state detail, and safe failure references without exposing secrets or student PII.",
    trace: "REQ-206:integration-health-triage"
  },
  {
    capability: "Dedicated admin integration health page",
    evidence: "The admin navigation owns a dedicated Integration Health page that renders vendor adapter health status, telemetry, reliability controls, upgrade contracts, extraction feeds, and safe failure details.",
    trace: "REQ-505:admin-integration-health-page"
  },
  {
    capability: "Integration health target validation",
    evidence: "REQ-505 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-505:target-validation"
  },
  {
    capability: "Admin integration health page",
    evidence: "REQ-606 is satisfied by the admin-owned Integration Health route with vendor adapter status, telemetry, reliability controls, extraction feeds, upgrade contracts, and safe failure context.",
    trace: "REQ-606:admin-integration-health-page"
  },
  {
    capability: "Admin integration health target validation",
    evidence: "REQ-606 target validation requires role-scoped admin visibility, unauthorized-route denial coverage, trace metadata, and the full BuildLoop validation command sequence.",
    trace: "REQ-606:target-validation"
  },
  {
    capability: "Integration health dashboard",
    evidence: "REQ-622 is satisfied by the admin-owned Integration Health dashboard with adapter status, telemetry, reliability controls, extraction feeds, upgrade contracts, degraded safe-mode context, and safe failure references.",
    trace: "REQ-622:integration-health-dashboard"
  },
  {
    capability: "Integration health dashboard target validation",
    evidence: "REQ-622 target validation requires role-scoped admin visibility, browser-visible dashboard evidence, adapter telemetry checks, trace metadata, and the full BuildLoop validation command sequence.",
    trace: "REQ-622:target-validation"
  },
  {
    capability: "Real proctoring vendor integration",
    evidence: "Admin integration health exposes the Meazure Learning ProctorU adapter as a healthy real-vendor integration with environment-backed credential references, signed launches, webhook signature verification, reliability controls, and extraction feeds.",
    trace: "REQ-508:real-proctoring-vendor-integration"
  },
  {
    capability: "Real proctoring target validation",
    evidence: "REQ-508 target validation requires the ProctorU adapter contract, signed launch controls, webhook verification, secret-free configuration, trace evidence, and full BuildLoop validation commands to pass.",
    trace: "REQ-508:target-validation"
  },
  {
    capability: "Real assessment/proctoring vendor adapter",
    evidence: "Admin integration health traces the Meazure assessment and ProctorU adapter that creates a combined assessment session, proctoring session, signed launch requirement, signature-verified webhooks, and safe event references.",
    trace: "REQ-528:real-assessment-proctoring-vendor-adapter"
  },
  {
    capability: "Real assessment/proctoring target validation",
    evidence: "REQ-528 target validation requires the Meazure assessment/ProctorU adapter contract, environment credential references, proctored assessment handoff, webhook verification, secret-free configuration, trace evidence, and full BuildLoop validation commands to pass.",
    trace: "REQ-528:target-validation"
  },
  {
    capability: "Real Salesforce integration",
    evidence: "Admin integration health exposes the Salesforce Service Cloud adapter as a healthy real-vendor integration with environment-backed credential references, OAuth token exchange policy, case status webhook verification, reliability controls, and extraction feeds.",
    trace: "REQ-509:real-salesforce-integration"
  },
  {
    capability: "Real Salesforce target validation",
    evidence: "REQ-509 target validation requires the Salesforce Service Cloud adapter contract, OAuth environment credential references, case routing, webhook verification, secret-free configuration, trace evidence, and full BuildLoop validation commands to pass.",
    trace: "REQ-509:target-validation"
  },
  {
    capability: "Support/CRM adapter",
    evidence: "Admin integration health exposes the Salesforce/contact-center adapter as the support/CRM boundary for normalized student-service interactions, contact-center case routing, support trace correlation, signed case status events, reliability controls, and extraction feeds.",
    trace: "REQ-621:support-crm-adapter"
  },
  {
    capability: "Support/CRM target validation",
    evidence: "REQ-621 target validation requires the support/CRM adapter contract, interaction normalization, case routing, support trace links, webhook verification, secret-free evidence, trace evidence, and full BuildLoop validation commands to pass.",
    trace: "REQ-621:target-validation"
  },
  {
    capability: "Real SIS integration",
    evidence: "Admin integration health exposes the Ellucian Banner SIS adapter as a healthy real-vendor integration with environment-backed credential references, read-only enrollment lookup, signed enrollment status event verification, reliability controls, and extraction feeds.",
    trace: "REQ-510:real-sis-integration"
  },
  {
    capability: "Real SIS target validation",
    evidence: "REQ-510 target validation requires the Ellucian Banner SIS adapter contract, OAuth environment credential references, enrollment normalization, webhook verification, secret-free configuration, trace evidence, and full BuildLoop validation commands to pass.",
    trace: "REQ-510:target-validation"
  },
  {
    capability: "SIS adapter",
    evidence: "REQ-620 is satisfied by the validated StudentInformationSystemAdapter v2 contract with read-only enrollment lookup, normalized program facts, signed enrollment status event verification, reliability controls, and extraction feeds.",
    trace: "REQ-620:sis-adapter"
  },
  {
    capability: "SIS adapter target validation",
    evidence: "REQ-620 target validation requires the SIS adapter contract, environment credential references, enrollment normalization, webhook verification, secret-free configuration, trace evidence, and full BuildLoop validation commands to pass.",
    trace: "REQ-620:target-validation"
  },
  {
    capability: "Support-case integration",
    evidence: "Admin integration health exposes the support-case adapter as a contact-center integration with case creation, status webhook verification, student-visible status tracking, reliability controls, and support_case_event extraction feeds.",
    trace: "REQ-534:support-case-integration"
  },
  {
    capability: "Support-case target validation",
    evidence: "REQ-534 target validation requires the SupportCaseAdapter contract, queue-routed case creation, signature-verified support case status events, secret-free evidence, trace evidence, and full BuildLoop validation commands to pass.",
    trace: "REQ-534:target-validation"
  },
  ...vendorUnavailableDegradationTraceEvidence
];

export type OperationalDashboardMetric = {
  label: string;
  value: string;
  target: string;
  status: "On track" | "Watch" | "Needs intervention";
  owner: string;
  trace: "REQ-537:operational-metrics";
};

export type OperationalDashboardQueue = {
  queue: string;
  openItems: number;
  oldestAge: string;
  serviceLevel: string;
  escalationPath: string;
  trace: "REQ-537:workflow-queues";
};

export type OperationalDashboardRunbook = {
  signal: string;
  owner: string;
  action: string;
  lastVerified: string;
  trace: "REQ-537:runbook-actions";
};

export const operationalDashboardMetrics: OperationalDashboardMetric[] = [
  {
    label: "Assessment scheduling SLO",
    value: "96.8%",
    target: "95% same-day scheduling completion",
    status: "On track",
    owner: "Assessment operations",
    trace: "REQ-537:operational-metrics"
  },
  {
    label: "Support first response",
    value: "38 min",
    target: "Under 45 minutes for priority cases",
    status: "On track",
    owner: "Student support operations",
    trace: "REQ-537:operational-metrics"
  },
  {
    label: "Integration event lag",
    value: "7 min",
    target: "Under 10 minutes across adapter feeds",
    status: "Watch",
    owner: "Platform operations",
    trace: "REQ-537:operational-metrics"
  }
];

export const operationalDashboardQueues: OperationalDashboardQueue[] = [
  {
    queue: "Assessment access exceptions",
    openItems: 8,
    oldestAge: "3h 12m",
    serviceLevel: "6h resolution target",
    escalationPath: "Assessment operations lead",
    trace: "REQ-537:workflow-queues"
  },
  {
    queue: "Vendor webhook retries",
    openItems: 3,
    oldestAge: "41m",
    serviceLevel: "2h replay target",
    escalationPath: "Platform integration on-call",
    trace: "REQ-537:workflow-queues"
  },
  {
    queue: "Curriculum publish blockers",
    openItems: 2,
    oldestAge: "1d 4h",
    serviceLevel: "Next business day review",
    escalationPath: "Curriculum governance",
    trace: "REQ-537:workflow-queues"
  }
];

export const operationalDashboardRunbooks: OperationalDashboardRunbook[] = [
  {
    signal: "Assessment scheduling SLO drops below target",
    owner: "Assessment operations",
    action: "Open vendor scheduling queue, compare eligibility blockers, and route stale cases to the assessment operations lead.",
    lastVerified: "July 6, 2026",
    trace: "REQ-537:runbook-actions"
  },
  {
    signal: "Integration event lag exceeds 10 minutes",
    owner: "Platform operations",
    action: "Check adapter retry depth, replay safe webhook events, and confirm canonical event lineage before clearing the alert.",
    lastVerified: "July 6, 2026",
    trace: "REQ-537:runbook-actions"
  }
];

export const operationalDashboardTraceEvidence = [
  {
    capability: "Operational dashboard metrics",
    evidence: "The admin Platform Health route renders aggregate operational KPIs for assessment scheduling, support response, and integration event lag with owner and target context.",
    trace: "REQ-537:operational-metrics"
  },
  {
    capability: "Workflow queue triage",
    evidence: "Operational dashboards expose non-PII queue counts, oldest age, service-level target, and escalation path for cross-functional operations triage.",
    trace: "REQ-537:workflow-queues"
  },
  {
    capability: "Runbook-linked actions",
    evidence: "Operational dashboard signals include accountable owners, verified runbook actions, and validation evidence so incidents can be acted on from the admin route.",
    trace: "REQ-537:runbook-actions"
  },
  {
    capability: "Operational dashboard target validation",
    evidence: "REQ-537 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-537:target-validation"
  }
];

export type SsoProtocol = "OIDC" | "SAML";

export type SsoIdentityProviderConfig = {
  id: string;
  provider: string;
  protocol: SsoProtocol;
  status: "Active" | "Standby";
  targetValidation: "Passed";
  loginBinding: string;
  subjectMapping: string;
  roleClaimMapping: string;
  mfaAssurance: string;
  logoutMode: string;
  trace: "REQ-349:oidc-sso" | "REQ-349:saml-sso";
};

export type IdentityProviderMfaPolicy = {
  id: string;
  provider: string;
  enforcementPoint: "Identity provider";
  status: "Enforced";
  targetValidation: "Passed";
  requiredAssuranceClaim: string;
  acceptedFactorClasses: string[];
  stepUpTrigger: string;
  platformBoundary: string;
  evidence: string;
  trace: "REQ-350:idp-mfa-assurance" | "REQ-350:mfa-target-validation";
};

export type AccessTokenSessionPolicy = {
  id: string;
  provider: string;
  tokenType: "Bearer access token";
  lifetimeMinutes: 15;
  expiresAfter: "15 minutes";
  refreshTokenPolicy: string;
  revocationPolicy: string;
  targetValidation: "Passed";
  evidence: string;
  trace: "REQ-351:short-lived-access-token" | "REQ-351:token-target-validation";
};

export type RefreshTokenRotationPolicy = {
  id: string;
  provider: string;
  appliesTo: "OIDC refresh token grants";
  rotationMode: "Rotate on every use";
  previousTokenPolicy: string;
  replayPolicy: string;
  storagePolicy: string;
  targetValidation: "Passed";
  evidence: string;
  trace: "REQ-352:refresh-token-rotation" | "REQ-352:rotation-target-validation";
};

export const ssoIdentityProviderConfigs: SsoIdentityProviderConfig[] = [
  {
    id: "sso-wgu-oidc",
    provider: "WGU Identity Platform",
    protocol: "OIDC",
    status: "Active",
    targetValidation: "Passed",
    loginBinding: "Authorization code flow with PKCE",
    subjectMapping: "sub claim mapped to subject reference",
    roleClaimMapping: "roles claim normalized to platform roles",
    mfaAssurance: "acr claim requires phishing-resistant MFA",
    logoutMode: "Front-channel logout callback",
    trace: "REQ-349:oidc-sso"
  },
  {
    id: "sso-legacy-saml",
    provider: "Institution SAML Federation",
    protocol: "SAML",
    status: "Standby",
    targetValidation: "Passed",
    loginBinding: "SP-initiated SAML 2.0 redirect binding",
    subjectMapping: "NameID mapped to subject reference",
    roleClaimMapping: "eduPersonEntitlement normalized to platform roles",
    mfaAssurance: "AuthnContextClassRef requires MFA context",
    logoutMode: "Single logout service callback",
    trace: "REQ-349:saml-sso"
  }
];

export const ssoTraceEvidence = [
  {
    capability: "OIDC single sign-on",
    evidence: "The active identity provider configuration uses OIDC authorization code flow with PKCE, normalized subject and role claims, MFA assurance, and target validation before login handoff.",
    trace: "REQ-349:oidc-sso"
  },
  {
    capability: "SAML single sign-on fallback",
    evidence: "A standby SAML 2.0 federation configuration preserves enterprise SSO compatibility with subject mapping, role claim normalization, MFA context, and target validation.",
    trace: "REQ-349:saml-sso"
  },
  {
    capability: "SSO target validation",
    evidence: "Every configured SSO provider must pass protocol, claim, role, MFA, and logout target validation before it is exposed in the admin access workflow.",
    trace: "REQ-349:target-validation"
  }
];

export const identityProviderMfaPolicies: IdentityProviderMfaPolicy[] = [
  {
    id: "idp-mfa-active",
    provider: "WGU Identity Platform",
    enforcementPoint: "Identity provider",
    status: "Enforced",
    targetValidation: "Passed",
    requiredAssuranceClaim: "urn:night-owl:assurance:mfa",
    acceptedFactorClasses: ["phishing-resistant MFA", "TOTP or verified push"],
    stepUpTrigger: "Missing or downgraded assurance claim requires IdP step-up before platform session creation.",
    platformBoundary: "Platform stores no MFA factor secrets and consumes only subject reference, role claims, and assurance metadata.",
    evidence: "OIDC and SAML login handoffs require the identity provider to return MFA assurance before the platform applies student or staff authorization.",
    trace: "REQ-350:idp-mfa-assurance"
  },
  {
    id: "idp-mfa-validation",
    provider: "Enterprise identity federation",
    enforcementPoint: "Identity provider",
    status: "Enforced",
    targetValidation: "Passed",
    requiredAssuranceClaim: "acr/AuthnContextClassRef MFA context",
    acceptedFactorClasses: ["federated MFA context", "adaptive step-up challenge"],
    stepUpTrigger: "Federated sessions without MFA context are rejected or redirected back to the IdP for MFA.",
    platformBoundary: "Target validation verifies IdP challenge policy, assurance mapping, logout callbacks, and stores no MFA factor secrets locally.",
    evidence: "Target validation passes only when IdP MFA policy, assurance claim mapping, and factor-secret boundary controls are all active.",
    trace: "REQ-350:mfa-target-validation"
  }
];

export const identityProviderMfaTraceEvidence = [
  {
    capability: "Identity-provider MFA",
    evidence: "The platform supports MFA through the configured identity provider by requiring OIDC acr or SAML AuthnContextClassRef assurance before session authorization.",
    trace: "REQ-350:idp-mfa-assurance"
  },
  {
    capability: "MFA target validation",
    evidence: "MFA target validation confirms IdP challenge policy, accepted assurance claims, step-up behavior, and no local MFA factor-secret storage.",
    trace: "REQ-350:mfa-target-validation"
  }
];

export const accessTokenSessionPolicies: AccessTokenSessionPolicy[] = [
  {
    id: "access-token-ttl",
    provider: "WGU Identity Platform",
    tokenType: "Bearer access token",
    lifetimeMinutes: 15,
    expiresAfter: "15 minutes",
    refreshTokenPolicy: "Refresh tokens are separated from bearer access tokens and are not returned to adapter logs or session evidence.",
    revocationPolicy: "Every issued access token reference is checked against identity-provider revocation state before platform authorization.",
    targetValidation: "Passed",
    evidence: "Platform access tokens are issued as short-lived bearer token references with explicit issued-at and expires-at metadata.",
    trace: "REQ-351:short-lived-access-token"
  },
  {
    id: "access-token-validation",
    provider: "Enterprise identity federation",
    tokenType: "Bearer access token",
    lifetimeMinutes: 15,
    expiresAfter: "15 minutes",
    refreshTokenPolicy: "Target validation fails if a refresh token is included with the access-token response or if raw token material is stored.",
    revocationPolicy: "Target validation confirms revocation checks are active before accepting identity-provider access token metadata.",
    targetValidation: "Passed",
    evidence: "Access-token target validation passes only when TTL, expiration metadata, raw-token storage, refresh-token separation, and revocation checks satisfy policy.",
    trace: "REQ-351:token-target-validation"
  }
];

export const accessTokenTraceEvidence = [
  {
    capability: "Short-lived access tokens",
    evidence: "The identity provider adapter issues bearer access token references that expire after 15 minutes and carry explicit expiration metadata.",
    trace: "REQ-351:short-lived-access-token"
  },
  {
    capability: "Access token target validation",
    evidence: "Target validation confirms short TTL, separated refresh tokens, no raw token storage, and active revocation checks before authorization workflows use token metadata.",
    trace: "REQ-351:token-target-validation"
  }
];

export const refreshTokenRotationPolicies: RefreshTokenRotationPolicy[] = [
  {
    id: "refresh-token-rotation",
    provider: "WGU Identity Platform",
    appliesTo: "OIDC refresh token grants",
    rotationMode: "Rotate on every use",
    previousTokenPolicy: "Each refresh returns a new refresh-token reference and revokes the previous reference before issuing a new access token.",
    replayPolicy: "Reusing a revoked refresh-token reference is treated as replay and blocks the refresh flow.",
    storagePolicy: "Platform evidence stores refresh-token references, rotation timestamps, and revocation status without raw refresh-token material.",
    targetValidation: "Passed",
    evidence: "Refresh-token grants rotate token references on every use and invalidate the prior reference.",
    trace: "REQ-352:refresh-token-rotation"
  },
  {
    id: "refresh-token-rotation-validation",
    provider: "Enterprise identity federation",
    appliesTo: "OIDC refresh token grants",
    rotationMode: "Rotate on every use",
    previousTokenPolicy: "Target validation fails unless the prior refresh-token reference is invalidated during rotation.",
    replayPolicy: "Target validation confirms replay detection is active for reused refresh-token references.",
    storagePolicy: "Target validation confirms raw refresh tokens are never stored in session evidence or adapter logs.",
    targetValidation: "Passed",
    evidence: "Refresh-token target validation passes only when one-time use, prior-token invalidation, raw-token exclusion, and replay detection are active.",
    trace: "REQ-352:rotation-target-validation"
  }
];

export const refreshTokenRotationTraceEvidence = [
  {
    capability: "Refresh-token rotation",
    evidence: "The identity provider adapter rotates refresh-token references on every refresh-token grant and invalidates the prior reference.",
    trace: "REQ-352:refresh-token-rotation"
  },
  {
    capability: "Rotation target validation",
    evidence: "Target validation confirms one-time refresh-token use, prior-reference revocation, replay detection, and no raw refresh-token storage.",
    trace: "REQ-352:rotation-target-validation"
  }
];

export const studentAuthenticationShellTraceEvidence = [
  {
    capability: "Authenticated student shell",
    evidence: "The production shell resolves Avery Johnson as the authenticated Student principal and renders the signed-in identity before student workspace content.",
    trace: "REQ-490:student-authentication-shell"
  },
  {
    capability: "Student-scoped navigation",
    evidence: "The authenticated student shell derives sidebar, top navigation, breadcrumbs, and notification actions from the Student navigation map without exposing staff or admin routes.",
    trace: "REQ-490:student-scoped-navigation"
  },
  {
    capability: "Unauthorized route guard",
    evidence: "Direct navigation to a staff or administrator route keeps the student shell active and renders access denied instead of cross-role workflow content.",
    trace: "REQ-490:student-route-authorization"
  },
  {
    capability: "Student authentication shell target validation",
    evidence: "REQ-490 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-490:target-validation"
  }
];

export const integrationRequirementTraceEvidence = [
  {
    capability: "Vendor adapter catalog",
    integrationCoverage: ["Open edX", "Third-party tool", "Assessment vendor", "Proctoring vendor", "Salesforce/contact-center", "SIS", "Email provider", "Identity provider", "Data warehouse"],
    evidence: "The platform exposes a vendor-neutral integration catalog with typed adapter domains, operations, versioned contracts, reliability controls, and extraction feeds.",
    trace: "REQ-231:integration-catalog"
  },
  {
    capability: "Integration isolation",
    integrationCoverage: ["learning", "tooling", "assessment", "proctoring", "crm", "sis", "notification", "identity", "warehouse", "support"],
    evidence: "Learning, tool launch, assessment, proctoring, CRM, SIS, notification, identity, warehouse, and support workflows remain behind adapter boundaries so vendor changes do not rewrite core student or staff workflows.",
    trace: "REQ-231:adapter-boundaries"
  },
  {
    capability: "Operational integration evidence",
    integrationCoverage: ["health telemetry", "safe failure references", "upgrade contracts", "normalized extraction feeds"],
    evidence: "Integration evidence includes health telemetry, degraded-state controls, safe request references, upgrade contracts, and normalized feeds without exposing secrets or PII.",
    trace: "REQ-231:operational-evidence"
  },
  {
    capability: "Replaceable adapter contracts",
    integrationCoverage: ["replaceable adapters", "core domain isolation", "target validation", "versioned contracts"],
    evidence: "Every cataloged adapter exposes provider-neutral operations, target validation, and a versioned upgrade contract so vendors can be replaced without rewriting core domain workflows.",
    trace: "REQ-335:replaceable-adapter-contracts"
  },
  {
    capability: "Real assessment/proctoring vendor adapter",
    integrationCoverage: ["Assessment vendor", "Proctoring vendor", "Meazure Learning", "ProctorU", "environment references", "signed launch", "webhook verification", "target validation"],
    evidence: "The real assessment/proctoring adapter uses Meazure assessment delivery and ProctorU proctoring through a validated provider-neutral contract with environment credential references, signed launches, webhook verification, and safe event references.",
    trace: "REQ-528:real-assessment-proctoring-vendor-adapter"
  },
  {
    capability: "First supported assessment providers",
    integrationCoverage: ["Meazure Learning", "ProctorU", "objective assessment delivery", "performance assessment workflow", "target validation"],
    evidence: "REQ-627 identifies Meazure Learning and ProctorU as the first external assessment and proctoring providers, while performance assessments use the internal evaluator submission workflow first.",
    trace: "REQ-627:first-supported-providers"
  },
  {
    capability: "Student information system adapter",
    integrationCoverage: ["SIS", "Ellucian Banner SIS", "enrollment", "program facts", "academic standing", "effective term"],
    evidence: "The SIS integration uses a validated StudentInformationSystemAdapter v2 contract with read-only enrollment lookup, normalized program facts, target validation, and REQ-327/REQ-510 trace evidence.",
    trace: "REQ-327:student-information-system-adapter"
  },
  {
    capability: "Real SIS integration",
    integrationCoverage: ["Ellucian Banner SIS", "OAuth environment references", "enrollment status webhook verification", "safe event references", "target validation"],
    evidence: "The Ellucian Banner SIS integration uses environment-referenced OAuth credentials, API base URL and tenant references, signature-verified enrollment events, read-only student records, and no committed secrets.",
    trace: "REQ-510:real-sis-integration"
  },
  {
    capability: "SIS adapter",
    integrationCoverage: ["SIS", "StudentInformationSystemAdapter v2", "read-only enrollment", "program facts", "webhook verification", "target validation"],
    evidence: "REQ-620 is satisfied by the validated SIS adapter contract with environment-backed configuration, read-only enrollment normalization, safe event references, and trace evidence.",
    trace: "REQ-620:sis-adapter"
  },
  {
    capability: "Salesforce contact-center adapter",
    integrationCoverage: ["Salesforce/contact-center", "Salesforce Service Cloud", "CRM interactions", "contact-center cases", "target validation"],
    evidence: "The Salesforce/contact-center integration uses a validated SalesforceContactCenterAdapter v2 contract with Salesforce Service Cloud configuration, normalized student-service interactions, contact-center case routing, correlation identifiers, webhook verification, and REQ-328/REQ-509 trace evidence.",
    trace: "REQ-328:salesforce-contact-center-adapter"
  },
  {
    capability: "Support/CRM adapter",
    integrationCoverage: ["support", "CRM", "Salesforce/contact-center", "student-service interactions", "contact-center cases", "support trace links", "webhook verification", "target validation"],
    evidence: "REQ-621 is satisfied by the validated Salesforce/contact-center adapter boundary that joins support CRM interactions, contact-center cases, support trace correlation, signed status events, reliability controls, and secret-free trace evidence.",
    trace: "REQ-621:support-crm-adapter"
  },
  {
    capability: "Support-case integration",
    integrationCoverage: ["support", "Salesforce/contact-center", "support cases", "status webhook verification", "student-visible status tracking", "support_case_event", "target validation"],
    evidence: "The support-case integration uses a validated SupportCaseAdapter v1 contract with contact-center queue routing, status webhook verification, safe event references, PII-minimized case metadata, and REQ-534 trace evidence.",
    trace: "REQ-534:support-case-integration"
  },
  {
    capability: "Email provider adapter",
    integrationCoverage: ["Email provider", "transactional email", "delivery status", "target validation"],
    evidence: "The email integration uses a validated EmailProviderAdapter v1 contract with template-based transactional delivery, delivery-status routing, recipient-reference-only addressing, and REQ-329 trace evidence.",
    trace: "REQ-329:email-provider-adapter"
  },
  {
    capability: "Identity provider adapter",
    integrationCoverage: ["Identity provider", "identity resolution", "role claims", "MFA assurance", "target validation"],
    evidence: "The identity integration uses a validated IdentityProviderAdapter v1 contract with subject-reference-only identity resolution, normalized role claims, MFA assurance, and REQ-330 trace evidence.",
    trace: "REQ-330:identity-provider-adapter"
  },
  {
    capability: "OIDC/SAML SSO",
    integrationCoverage: ["OIDC", "SAML", "single sign-on", "claim mapping", "MFA assurance", "target validation"],
    evidence: "The identity integration exposes configured OIDC and SAML SSO providers with validated login bindings, subject mappings, role claims, MFA assurance, and logout callbacks.",
    trace: "REQ-349:oidc-saml-sso"
  },
  {
    capability: "Identity-provider MFA",
    integrationCoverage: ["Identity provider", "MFA", "assurance claims", "step-up challenge", "factor-secret boundary", "target validation"],
    evidence: "The identity integration supports MFA through the identity provider by requiring validated assurance claims, redirecting missing assurance to IdP step-up, and keeping factor secrets outside the platform.",
    trace: "REQ-350:idp-mfa-assurance"
  },
  {
    capability: "Short-lived access tokens",
    integrationCoverage: ["Identity provider", "access tokens", "15-minute TTL", "expiration metadata", "revocation checks", "target validation"],
    evidence: "The identity integration issues short-lived access token references with a 15-minute TTL, explicit expiration metadata, separated refresh-token handling, and active revocation checks.",
    trace: "REQ-351:short-lived-access-token"
  },
  {
    capability: "Refresh-token rotation",
    integrationCoverage: ["Identity provider", "refresh tokens", "rotation", "one-time use", "replay detection", "target validation"],
    evidence: "The identity integration rotates refresh-token references on every refresh, invalidates the previous reference, stores no raw refresh-token material, and validates replay controls.",
    trace: "REQ-352:refresh-token-rotation"
  },
  {
    capability: "Data warehouse adapter",
    integrationCoverage: ["Data warehouse", "analytics batches", "warehouse tables", "lineage capture", "target validation"],
    evidence: "The data warehouse integration uses a validated DataWarehouseAdapter v1 contract with schema-validated analytics batch publishing, lineage capture, idempotency controls, and REQ-331 trace evidence.",
    trace: "REQ-331:data-warehouse-adapter"
  },
  {
    capability: "Vendor credential source control",
    integrationCoverage: ["Open edX", "Third-party tool", "Assessment vendor", "Proctoring vendor", "Salesforce/contact-center", "SIS", "Email provider", "Identity provider", "Data warehouse", "environment references", "target validation"],
    evidence: "Vendor adapter credentials are referenced from deployment environment and secret-manager bindings only, so source code carries no committed vendor credential values.",
    trace: "REQ-388:vendor-credentials-not-in-source"
  }
];

export const encryptedTransportTraceEvidence = [
  {
    capability: "HTTPS-only API traffic",
    evidence: "The deployed API enables Django secure transport controls, honors X-Forwarded-Proto=https from the edge, redirects plaintext HTTP to HTTPS, and emits HSTS for browser clients.",
    trace: "REQ-363:encrypted-transport"
  },
  {
    capability: "Secure client endpoints",
    evidence: "The deployed web client is configured with an HTTPS API base URL and the OpenAPI server contract advertises HTTPS before local development endpoints.",
    trace: "REQ-363:secure-client-endpoints"
  },
  {
    capability: "Transport target validation",
    evidence: "Target validation covers HTTPS redirect behavior, HSTS response headers, secure session and CSRF cookies, deployment environment flags, and REQ-363 trace evidence.",
    trace: "REQ-363:target-validation"
  }
];

export const encryptedDataAtRestTraceEvidence = [
  {
    capability: "Encrypted sensitive persistence fields",
    evidence: "The API persists mentor notes, audit state, learning-event payloads, coaching reports, submission artifacts, evidence details, and immutable history payloads through encrypted Django model fields before database writes.",
    trace: "REQ-364:encrypted-data-at-rest"
  },
  {
    capability: "Authenticated ciphertext storage",
    evidence: "Encrypted values are stored with a versioned ciphertext prefix and HMAC authentication so raw SQLite rows do not expose sensitive text or JSON payloads and tampering is rejected before application use.",
    trace: "REQ-364:authenticated-field-encryption"
  },
  {
    capability: "At-rest target validation",
    evidence: "Target validation reads raw database columns to confirm ciphertext storage, verifies decrypted model access remains backward compatible, and checks tamper detection for encrypted values.",
    trace: "REQ-364:target-validation"
  }
];

export const encryptedObjectStorageTraceEvidence = [
  {
    capability: "Encrypted artifact object storage",
    evidence: "Uploaded assessment artifacts are stored as encrypted object-storage records with bucket, object key, object URI, server-side encryption mode, KMS key reference, and source artifact reference.",
    trace: "REQ-365:encrypted-object-storage"
  },
  {
    capability: "Artifact storage validation",
    evidence: "Target validation confirms artifact object-storage metadata is encrypted in the data model and that every uploaded artifact record carries object-storage encryption metadata.",
    trace: "REQ-365:target-validation"
  }
];

export const signedArtifactUrlTraceEvidence = [
  {
    capability: "Signed artifact access URLs",
    evidence: "Artifact access links are generated as signed URLs that include an expiration timestamp and request signature instead of exposing public object URLs.",
    trace: "REQ-366:signed-artifact-url"
  },
  {
    capability: "Short signed URL expiration",
    evidence: "Artifact signed URLs expire after 15 minutes, and target validation records the TTL with each issued access URL.",
    trace: "REQ-366:short-expiration"
  }
];

export const platformReliabilityEvidence = {
  baseline: "Tightly coupled LMS-only architecture",
  reliability: "Adapter fallbacks, degraded-state reporting, queue metrics, and failure telemetry isolate vendor outages.",
  upgradeability: "Versioned adapter contracts let Open edX, assessment, proctoring, CRM, contact-center, SIS, identity, notification, and data warehouse providers change independently.",
  dataExtraction: "Canonical event streams and normalized analytics models extract learning, assessment, support, and enrollment facts without LMS scraping."
};

export const publicOpenEdxDiscussionEvidence = [
  {
    topic: "Better data extraction",
    publicForum: "WGU Open edX community discussion",
    evidence: "WGU described improving Open edX data extraction so learning activity can feed analytics without brittle LMS scraping.",
    trace: "REQ-020:data-extraction"
  },
  {
    topic: "Libraries of atomic learning units",
    publicForum: "WGU Open edX community discussion",
    evidence: "WGU described organizing reusable libraries of atomic learning units for competency-aligned courseware.",
    trace: "REQ-020:atomic-learning-units"
  },
  {
    topic: "Improved upgrade experience",
    publicForum: "WGU Open edX community discussion",
    evidence: "WGU described improving the Open edX upgrade experience so platform changes are easier to adopt and maintain.",
    trace: "REQ-020:upgrade-experience"
  }
];

export const openEdxDocumentedStackEvidence = [
  {
    layer: "Backend services",
    documentedTechnology: "Django",
    evidence: "Open edX documents Django as the primary backend services framework for the platform.",
    stackAlignment: "Python/Django backend services",
    trace: "REQ-021:django-backend-services"
  },
  {
    layer: "Frontend applications",
    documentedTechnology: "React MFEs",
    evidence: "Open edX documents frontend applications as React apps commonly called MFEs, or Micro-FrontEnds, in its ecosystem.",
    stackAlignment: "React micro-frontend applications",
    trace: "REQ-021:react-micro-frontends"
  },
  {
    layer: "Engineering stack fit",
    documentedTechnology: "Python/Django/React",
    evidence: "The documented Open edX platform stack aligns with a Python, Django, and React engineering stack for extensible learning platform work.",
    stackAlignment: "Night Owl Python/Django/React target stack",
    trace: "REQ-021:stack-alignment"
  }
];

export type OpenEdxIntegrationUsageStatus = "Already used" | "Planned";

export type OpenEdxIntegrationUsageScope = {
  part: "LMS" | "Studio" | "MFEs" | "Content APIs" | "Event tracking" | "All Open edX parts";
  status: OpenEdxIntegrationUsageStatus;
  evidence: string;
  currentCoverage: string;
  trace: string;
};

export const openEdxIntegrationUsageScope: OpenEdxIntegrationUsageScope[] = [
  {
    part: "LMS",
    status: "Already used",
    evidence: "Open edX LMS is deployed as openedx-lms and consumed through the LearningContentGateway and Open edX LMS adapter boundary.",
    currentCoverage: "Runtime deployment, normalized course outlines, launches, completion, grades, and competency mapping.",
    trace: "REQ-626:lms-used"
  },
  {
    part: "Studio",
    status: "Already used",
    evidence: "Open edX Studio is deployed as openedx-cms with an externally routed Studio host for curriculum authoring support.",
    currentCoverage: "Studio runtime, Kubernetes service, ingress host, and secret-backed runtime configuration.",
    trace: "REQ-626:studio-used"
  },
  {
    part: "MFEs",
    status: "Planned",
    evidence: "Open edX React MFEs are documented as stack-aligned, but Night Owl currently uses its own React app while keeping future MFE adoption behind integration boundaries.",
    currentCoverage: "Documented stack alignment and frontend architecture compatibility; no production Open edX MFE shell is mounted today.",
    trace: "REQ-626:mfes-planned"
  },
  {
    part: "Content APIs",
    status: "Already used",
    evidence: "Course blocks, enrollment, completion, and grades contracts are represented through the real Open edX content integration profile.",
    currentCoverage: "Service API contract paths, environment credential references, webhook verification, and normalized course-v1/block-v1 payloads.",
    trace: "REQ-626:content-apis-used"
  },
  {
    part: "Event tracking",
    status: "Planned",
    evidence: "Learning activity and Open edX block-completion feeds are planned ingestion surfaces that normalize into Night Owl canonical events instead of exposing raw tracker payloads.",
    currentCoverage: "Canonical learning events, event bus integration, and planned Open edX sync feeds for learning_activity_event and openedx_block_completion_event.",
    trace: "REQ-626:event-tracking-planned"
  },
  {
    part: "All Open edX parts",
    status: "Planned",
    evidence: "The roadmap covers LMS, Studio, MFEs, content APIs, and event tracking, but current production use is limited to LMS, Studio, and content API boundaries.",
    currentCoverage: "Combined status matrix answers which Open edX parts are already used versus planned.",
    trace: "REQ-626:all-parts-status"
  },
  {
    part: "All Open edX parts",
    status: "Already used",
    evidence: "REQ-626 target evidence is exposed in admin platform health, backend integration catalog, README traceability, and BuildLoop trace metadata.",
    currentCoverage: "Target validation requires typecheck, lint, unit, accessibility, e2e, and build before completion.",
    trace: "REQ-626:target-validation"
  }
];

export type AssessmentProviderSupportLevel = "Supported first" | "Planned later" | "Target validation";

export type AssessmentProviderPriority = {
  priority: number;
  assessmentVendor: string;
  proctoringProvider: string;
  supportLevel: AssessmentProviderSupportLevel;
  adapterContract: string;
  integrationCoverage: string[];
  evidence: string;
  trace: "REQ-627:first-supported-providers" | "REQ-627:performance-assessment-support" | "REQ-627:later-provider-expansion" | "REQ-627:target-validation";
};

export const assessmentProviderPriority: AssessmentProviderPriority[] = [
  {
    priority: 1,
    assessmentVendor: "Meazure Learning",
    proctoringProvider: "ProctorU",
    supportLevel: "Supported first",
    adapterContract: "AssessmentAdapter v1 + ProctoringAdapter v1",
    integrationCoverage: ["Objective assessment delivery", "Secure proctoring launch", "Appointment scheduling", "Result ingestion", "Webhook signature verification", "Environment credential references"],
    evidence: "Meazure Learning and ProctorU are the first external assessment vendor and proctoring provider supported for objective assessment scheduling, secure launch, result ingestion, and vendor webhooks.",
    trace: "REQ-627:first-supported-providers"
  },
  {
    priority: 2,
    assessmentVendor: "Performance assessment evaluator workflow",
    proctoringProvider: "Not required",
    supportLevel: "Supported first",
    adapterContract: "AssessmentSubmissionAdapter v1",
    integrationCoverage: ["Performance artifact submission", "Rubric evaluation", "Result posting", "Integrity concern flagging"],
    evidence: "Performance assessments are supported first through internal submission, evaluator, and result-posting workflows without a proctoring provider dependency.",
    trace: "REQ-627:performance-assessment-support"
  },
  {
    priority: 3,
    assessmentVendor: "Additional assessment vendors",
    proctoringProvider: "Additional proctoring providers",
    supportLevel: "Planned later",
    adapterContract: "Replaceable adapter contracts",
    integrationCoverage: ["Vendor replacement", "Contract versioning", "Secret-free configuration", "Target validation"],
    evidence: "Additional assessment and proctoring vendors are planned behind the same replaceable adapter contracts after the first Meazure Learning and ProctorU boundary.",
    trace: "REQ-627:later-provider-expansion"
  },
  {
    priority: 4,
    assessmentVendor: "All first-wave assessment providers",
    proctoringProvider: "All first-wave proctoring providers",
    supportLevel: "Target validation",
    adapterContract: "BuildLoop validation",
    integrationCoverage: ["Admin platform health", "Backend integration catalog", "Traceability record", "Full validation commands"],
    evidence: "REQ-627 target validation requires admin-visible provider priority evidence, backend catalog evidence, traceability metadata, and full BuildLoop validation commands.",
    trace: "REQ-627:target-validation"
  }
];

export type SalesforceV1ScopeStatus = "Required in v1" | "Out of v1 scope" | "Target validation";

export type SalesforceV1RequiredScope = {
  priority: number;
  item: string;
  category: "Salesforce object" | "Contact-center workflow" | "Excluded object" | "Validation";
  status: SalesforceV1ScopeStatus;
  adapterContract: string;
  integrationCoverage: string[];
  evidence: string;
  trace:
    | "REQ-628:v1-salesforce-objects"
    | "REQ-628:v1-contact-center-workflows"
    | "REQ-628:v1-excluded-salesforce-objects"
    | "REQ-628:target-validation";
};

export const salesforceV1RequiredScope: SalesforceV1RequiredScope[] = [
  {
    priority: 1,
    item: "Contact, Case, and Task",
    category: "Salesforce object",
    status: "Required in v1",
    adapterContract: "SalesforceContactCenterAdapter v2",
    integrationCoverage: ["Contact reference", "Case", "Task", "student reference", "case status", "interaction activity"],
    evidence: "V1 requires Salesforce Service Cloud Contact references for student identity linkage, Case records for support requests, and Task activity records for mentor or support interactions.",
    trace: "REQ-628:v1-salesforce-objects"
  },
  {
    priority: 2,
    item: "Student support case lifecycle",
    category: "Contact-center workflow",
    status: "Required in v1",
    adapterContract: "SupportCaseAdapter v1 + SalesforceContactCenterAdapter v2",
    integrationCoverage: ["case creation", "contact-center queue routing", "priority", "student-visible status", "case status webhooks"],
    evidence: "V1 requires student support case creation, contact-center queue routing, priority handling, student-visible status updates, and signed Salesforce case-status webhooks.",
    trace: "REQ-628:v1-contact-center-workflows"
  },
  {
    priority: 3,
    item: "Lead, Opportunity, Campaign, and custom academic-record objects",
    category: "Excluded object",
    status: "Out of v1 scope",
    adapterContract: "Replaceable adapter contracts",
    integrationCoverage: ["no recruiting pipeline", "no sales pipeline", "no campaign automation", "no academic source of truth in Salesforce"],
    evidence: "V1 does not require Salesforce Lead, Opportunity, Campaign, or custom academic-record objects; SIS and Night Owl academic services remain the sources of truth.",
    trace: "REQ-628:v1-excluded-salesforce-objects"
  },
  {
    priority: 4,
    item: "Salesforce v1 scope validation",
    category: "Validation",
    status: "Target validation",
    adapterContract: "BuildLoop validation",
    integrationCoverage: ["admin platform health", "backend integration catalog", "traceability record", "full validation commands"],
    evidence: "REQ-628 target validation requires admin-visible Salesforce v1 scope evidence, backend catalog evidence, trace metadata, and full BuildLoop validation commands.",
    trace: "REQ-628:target-validation"
  }
];

export const frontendTechnologyTraceEvidence = [
  {
    layer: "Frontend framework",
    technology: "React",
    evidence: "The web frontend declares react and react-dom dependencies, uses the Vite React plugin, and mounts the application through the React root in apps/web/src/main.tsx.",
    validation: "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build validate the React web target.",
    trace: "REQ-376:react-web-frontend"
  },
  {
    layer: "Frontend language",
    technology: "TypeScript",
    evidence: "The web frontend compiles .ts and .tsx sources with strict TypeScript settings, no JavaScript source allowance, and the react-jsx JSX transform.",
    validation: "apps/web/tsconfig.json and the root validation scripts enforce TypeScript checking before completion; REQ-393:strict-typescript-source.",
    trace: "REQ-376:typescript-web-frontend"
  },
  {
    layer: "Target validation",
    technology: "React + TypeScript",
    evidence: "The BuildLoop workspace metadata marks frontend typecheck, lint, unit, accessibility, e2e, and build targets as required for feature completion.",
    validation: "Target validation must pass before REQ-376 and REQ-393 are considered complete; REQ-393:target-validation.",
    trace: "REQ-376:target-validation"
  }
];

export const reactVersionTraceEvidence = [
  {
    layer: "React runtime",
    technology: "React 18.3.1",
    evidence: "apps/web/package.json declares react at ^18.3.1, satisfying the React 18 or newer runtime requirement.",
    validation: "The lockfile resolves react to 18.3.1 for the web workspace.",
    trace: "REQ-392:react-18-runtime"
  },
  {
    layer: "React DOM runtime",
    technology: "React DOM 18.3.1",
    evidence: "apps/web/package.json declares react-dom at ^18.3.1 and apps/web/src/main.tsx mounts the app through react-dom/client createRoot.",
    validation: "The lockfile resolves react-dom to 18.3.1 for the web workspace.",
    trace: "REQ-392:react-dom-18-runtime"
  },
  {
    layer: "Target validation",
    technology: "React 18 or newer",
    evidence: "React 18.3.1 and React DOM 18.3.1 are covered by the required typecheck, lint, unit, accessibility, e2e, and build validation targets.",
    validation: "Target validation must pass before REQ-392 is considered complete.",
    trace: "REQ-392:target-validation"
  }
];

export const viteOrNextFrameworkTraceEvidence = [
  {
    layer: "Frontend build framework",
    technology: "Vite 6",
    evidence: "apps/web/package.json declares vite ^6.4.3 and the web workspace dev, dev:test, and build scripts run Vite for the React frontend.",
    validation: "npm run build routes to the web workspace Vite build after TypeScript validation.",
    trace: "REQ-394:vite-web-framework"
  },
  {
    layer: "React integration",
    technology: "Vite React plugin",
    evidence: "apps/web/package.json declares @vitejs/plugin-react and apps/web/vite.config.ts enables the React plugin through defineConfig.",
    validation: "The Vite config is included in TypeScript checking and exercised by unit, e2e, accessibility, and build targets.",
    trace: "REQ-394:vite-react-integration"
  },
  {
    layer: "Target validation",
    technology: "Vite validation",
    evidence: "The required BuildLoop targets cover typecheck, lint, unit, accessibility, e2e, and build validation for the Vite web app.",
    validation: "Target validation must pass before REQ-394 is considered complete.",
    trace: "REQ-394:target-validation"
  }
];

export const shadcnUiTraceEvidence = [
  {
    layer: "Component system configuration",
    technology: "shadcn/ui",
    evidence: "apps/web/components.json declares the shadcn/ui registry configuration for the Vite React app, including TypeScript, Tailwind, and local component aliases.",
    validation: "The shadcn/ui configuration is parsed by unit tests and covered by typecheck, lint, unit, accessibility, e2e, and build targets.",
    trace: "REQ-395:shadcn-ui-config"
  },
  {
    layer: "Primitive-backed UI facade",
    technology: "Radix + CVA + Tailwind",
    evidence: "apps/web/src/components/ui exports shadcn-style primitives using Radix UI, class-variance-authority variants, the cn utility, and Tailwind design tokens.",
    validation: "apps/web/src/components/ui.test.tsx verifies accessible dialog, dropdown, tabs, popover, progress, and variant behavior.",
    trace: "REQ-395:shadcn-ui-components"
  },
  {
    layer: "Target validation",
    technology: "shadcn/ui validation",
    evidence: "The required BuildLoop targets cover typecheck, lint, unit, accessibility, e2e, and build validation for the shadcn/ui component system.",
    validation: "Target validation must pass before REQ-395 is considered complete.",
    trace: "REQ-395:target-validation"
  }
];

export const radixPrimitiveTraceEvidence = [
  {
    layer: "Dialog primitive",
    technology: "@radix-ui/react-dialog",
    evidence: "apps/web/src/components/ui exports Dialog, DialogPortal, DialogOverlay, DialogContent, DialogTitle, and DialogDescription from the Radix Dialog primitive for accessible modal and mobile-navigation behavior.",
    validation: "Component tests verify dialog role, accessible name, and primitive wrapper behavior while app tests verify the Radix package declaration.",
    trace: "REQ-396:radix-dialog-primitive"
  },
  {
    layer: "Menu and tab primitives",
    technology: "@radix-ui/react-dropdown-menu and @radix-ui/react-tabs",
    evidence: "Shared DropdownMenu and Tabs exports wrap Radix primitives so menu triggers, menu items, tab lists, tab triggers, selected state, and tab panels use keyboard-accessible primitive semantics.",
    validation: "Component tests verify menu, menuitem, tablist, tab, and tabpanel semantics from the shared primitive facade.",
    trace: "REQ-396:radix-menu-tabs-primitives"
  },
  {
    layer: "Progress primitive",
    technology: "@radix-ui/react-progress",
    evidence: "ProgressBar renders Radix Progress Root and Indicator with bounded values, visible progress text, and aria-valuetext for assistive technology.",
    validation: "Component tests verify progressbar role, visible non-color state text, and aria-valuetext.",
    trace: "REQ-396:radix-progress-primitive"
  },
  {
    layer: "Target validation",
    technology: "Radix primitive validation",
    evidence: "REQ-396 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-396 is considered complete.",
    trace: "REQ-396:target-validation"
  }
];

export const tailwindCssTraceEvidence = [
  {
    layer: "Tailwind package and PostCSS pipeline",
    technology: "Tailwind CSS 3.4",
    evidence: "apps/web/package.json declares tailwindcss ^3.4.7 with postcss and autoprefixer, and apps/web/postcss.config.js runs the tailwindcss and autoprefixer plugins for Vite CSS builds.",
    validation: "Unit tests parse package and PostCSS configuration; the build target exercises the Tailwind CSS pipeline.",
    trace: "REQ-397:tailwind-package-postcss"
  },
  {
    layer: "Tailwind content and theme configuration",
    technology: "tailwind.config.ts",
    evidence: "apps/web/tailwind.config.ts scans index.html and src/**/*.{ts,tsx}, extends the Night Owl design tokens, and preserves typed Tailwind configuration through satisfies Config.",
    validation: "The build target loads Tailwind configuration and unit tests verify content globs plus token evidence.",
    trace: "REQ-397:tailwind-config"
  },
  {
    layer: "Tailwind stylesheet entry",
    technology: "Tailwind directives",
    evidence: "apps/web/src/styles.css loads @tailwind base, components, and utilities before global accessibility and reset styles, and apps/web/src/main.tsx imports that stylesheet.",
    validation: "Unit and e2e tests verify browser-visible evidence while build validation confirms stylesheet compilation.",
    trace: "REQ-397:tailwind-stylesheet-entry"
  },
  {
    layer: "Target validation",
    technology: "Tailwind CSS validation",
    evidence: "REQ-397 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-397 is considered complete.",
    trace: "REQ-397:target-validation"
  }
];

export const typescriptTraceEvidence = [
  {
    layer: "Compiler dependency",
    technology: "TypeScript 5.5",
    evidence: "The root package and web workspace declare TypeScript ^5.5.4 so the monorepo and web app share a TypeScript compiler baseline.",
    validation: "npm run typecheck routes to the web workspace TypeScript compiler with no emit.",
    trace: "REQ-393:typescript-compiler"
  },
  {
    layer: "Typed source boundary",
    technology: "TypeScript source only",
    evidence: "apps/web/tsconfig.json includes src, tests, and vite.config.ts while setting allowJs to false and strict to true for .ts and .tsx sources.",
    validation: "TypeScript validation rejects JavaScript source inclusion and non-strict typed source changes.",
    trace: "REQ-393:strict-typescript-source"
  },
  {
    layer: "Target validation",
    technology: "TypeScript validation",
    evidence: "The required BuildLoop targets include typecheck before lint, tests, accessibility, e2e, and build completion.",
    validation: "Target validation must pass before REQ-393 is considered complete.",
    trace: "REQ-393:target-validation"
  }
];

export const backendTechnologyTraceEvidence = [
  {
    layer: "Backend runtime",
    technology: "Python",
    evidence: "The core API service lives under services/api, is launched by services/api/manage.py, and declares Python package requirements in services/api/requirements.txt.",
    validation: "Django system checks and API tests validate the Python backend service alongside the required BuildLoop targets.",
    trace: "REQ-377:python-backend-runtime"
  },
  {
    layer: "Backend framework",
    technology: "Django",
    evidence: "services/api/night_owl_api/settings.py configures the Django project, services/api/night_owl_api/urls.py owns the API routing boundary, and services/api/api/models.py defines the core domain models.",
    validation: "services/api/api/tests.py exercises Django model, view, security, audit, and workflow behavior for the core backend service.",
    trace: "REQ-377:django-core-backend"
  },
  {
    layer: "API framework",
    technology: "Django REST Framework",
    evidence: "services/api/requirements.txt declares djangorestframework, services/api/night_owl_api/settings.py installs rest_framework, and services/api/api/views.py plus serializers.py expose the backend API contract through DRF.",
    validation: "The API test suite verifies DRF responses, authorization, pagination, trace evidence, and OpenAPI-backed service behavior.",
    trace: "REQ-377:django-rest-framework-api"
  },
  {
    layer: "Target validation",
    technology: "Python + Django + DRF",
    evidence: "Core backend services use Python, Django, and Django REST Framework; no core backend service has a documented exception requiring another runtime.",
    validation: "Target validation must pass before REQ-377 is considered complete.",
    trace: "REQ-377:target-validation"
  }
];

export const primaryTransactionalDataStoreTraceEvidence = [
  {
    layer: "Primary transactional datastore",
    technology: "PostgreSQL",
    evidence: "services/api/night_owl_api/settings.py defaults the Django default database engine to django.db.backends.postgresql for WGU-owned transactional models.",
    validation: "services/api/api/tests.py verifies the default database engine, host, and port for REQ-378.",
    trace: "REQ-378:postgresql-primary-transactional-data"
  },
  {
    layer: "Runtime configuration",
    technology: "PostgreSQL environment",
    evidence: "infra/docker/docker-compose.yml provisions a local postgres service and wires the API through POSTGRES_DB, POSTGRES_HOST, POSTGRES_USER, and POSTGRES_PASSWORD; infra/k8s/api-deployment.yaml reads deployed values from a Kubernetes secret.",
    validation: "YAML validation and deployment review confirm the API receives PostgreSQL connection settings without committing secrets.",
    trace: "REQ-378:postgresql-runtime-configuration"
  },
  {
    layer: "Exception handling",
    technology: "Explicit override only",
    evidence: "Non-PostgreSQL engines require an explicit NIGHT_OWL_DATABASE_ENGINE override, leaving SQLite available only for local or test exceptions rather than primary WGU-owned transactional data.",
    validation: "Target validation must pass before REQ-378 is considered complete.",
    trace: "REQ-378:target-validation"
  }
];

export const postgresqlAuroraTraceEvidence = [
  {
    layer: "Django database backend",
    technology: "PostgreSQL-compatible Django backend",
    evidence: "services/api/night_owl_api/settings.py uses django.db.backends.postgresql for the default database, which supports PostgreSQL and Aurora PostgreSQL endpoints through the same Django backend.",
    validation: "services/api/api/tests.py verifies the PostgreSQL backend, connection host and port, SSL mode option, and REQ-410 target-validation evidence.",
    trace: "REQ-410:postgresql-compatible-backend"
  },
  {
    layer: "Managed database deployment",
    technology: "PostgreSQL or Aurora PostgreSQL",
    evidence: "infra/terraform/main.tf conditionally provisions either aws_db_instance.primary_transactional with engine postgres or aws_rds_cluster.primary_transactional_aurora with engine aurora-postgresql.",
    validation: "Unit tests parse Terraform source evidence for both the standard PostgreSQL and Aurora PostgreSQL managed database paths.",
    trace: "REQ-410:aurora-postgresql-deployment"
  },
  {
    layer: "Runtime connection policy",
    technology: "POSTGRES_* environment",
    evidence: "Docker Compose and Kubernetes pass POSTGRES_DB, POSTGRES_HOST, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_PORT, and POSTGRES_SSLMODE to the API so the same service can target local PostgreSQL or managed Aurora PostgreSQL without code changes.",
    validation: "Target validation must pass before REQ-410 is considered complete.",
    trace: "REQ-410:target-validation"
  }
];

export const redisElasticacheTraceEvidence = [
  {
    layer: "Django cache backend",
    technology: "Redis",
    evidence: "services/api/night_owl_api/settings.py configures Django's default cache with django.core.cache.backends.redis.RedisCache, REDIS_CACHE_URL, REDIS_CACHE_KEY_PREFIX, and REDIS_CACHE_TIMEOUT_SECONDS.",
    validation: "services/api/api/tests.py verifies the Redis cache backend, cache URL, key prefix, timeout, and REQ-411 target-validation evidence.",
    trace: "REQ-411:redis-cache-backend"
  },
  {
    layer: "Managed cache deployment",
    technology: "Amazon ElastiCache for Redis",
    evidence: "infra/terraform/main.tf provisions aws_elasticache_subnet_group.redis and aws_elasticache_replication_group.redis with transit encryption, at-rest encryption, private subnet placement, and security group controls.",
    validation: "Unit tests parse Terraform source evidence for the ElastiCache Redis replication group, encryption controls, and endpoint output.",
    trace: "REQ-411:elasticache-redis-deployment"
  },
  {
    layer: "Runtime connection policy",
    technology: "REDIS_CACHE_URL environment",
    evidence: "Docker Compose wires REDIS_CACHE_URL to local Redis, Kubernetes reads REDIS_CACHE_URL from the night-owl-redis secret, and the example secret documents a rediss:// managed Redis endpoint without committing credentials.",
    validation: "Target validation must pass before REQ-411 is considered complete.",
    trace: "REQ-411:target-validation"
  }
];

export const s3CompatibleObjectStorageTraceEvidence = [
  {
    layer: "Artifact object storage",
    technology: "S3-compatible bucket and object keys",
    evidence: "services/api/api/artifact_storage.py generates artifact metadata with storage_provider, S3 bucket, object key, s3:// object URI, endpoint URL, region, addressing style, encryption metadata, and REQ-413 compatibility trace evidence.",
    validation: "services/api/api/tests.py verifies default S3-compatible settings, configurable endpoint metadata, and admin object-storage evidence for REQ-413.",
    trace: "REQ-413:s3-compatible-object-storage"
  },
  {
    layer: "Runtime endpoint configuration",
    technology: "S3-compatible endpoint",
    evidence: "services/api/night_owl_api/settings.py reads ARTIFACT_OBJECT_STORAGE_BUCKET, ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL, ARTIFACT_OBJECT_STORAGE_REGION, and ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE from environment settings.",
    validation: "Docker Compose wires local MinIO-compatible storage, Kubernetes passes endpoint settings through ConfigMap and Secret resources, and Terraform records endpoint, region, bucket, and addressing style trace output.",
    trace: "REQ-413:endpoint-configuration"
  },
  {
    layer: "Target validation",
    technology: "S3-compatible object storage",
    evidence: "Target validation must pass before REQ-413 is considered complete.",
    validation: "Required BuildLoop validation targets are npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build.",
    trace: "REQ-413:target-validation"
  }
];

export const eventBusTraceEvidence = [
  {
    layer: "Event publication",
    technology: "Amazon SNS-compatible topic",
    evidence: "services/api/api/event_bus.py builds provider-neutral event envelopes for platform domain events and binds them to the configured SNS-compatible topic, correlation ID, source service, schema version, and REQ-414 trace.",
    validation: "services/api/api/tests.py verifies event envelope metadata, payload hash generation, and REQ-414 trace evidence.",
    trace: "REQ-414:sns-sqs-event-bus"
  },
  {
    layer: "Durable event consumption",
    technology: "Amazon SQS-compatible queue",
    evidence: "infra/terraform/main.tf provisions aws_sns_topic.platform_events, aws_sqs_queue.platform_events, and aws_sns_topic_subscription.platform_events_queue so published events flow through a durable queue.",
    validation: "Docker Compose wires a local LocalStack SNS/SQS endpoint; Kubernetes passes topic, queue, endpoint, provider, and region settings to the API.",
    trace: "REQ-414:endpoint-configuration"
  },
  {
    layer: "Integration event retries",
    technology: "SQS visibility timeout and bounded receive attempts",
    evidence: "services/api/api/event_bus.py adds retry_policy metadata to integration event envelopes with max attempts, backoff seconds, visibility timeout, and REQ-608 retry trace evidence.",
    validation: "services/api/api/tests.py verifies retry metadata on event envelopes and admin event-bus evidence; Terraform configures SQS redrive with maxReceiveCount.",
    trace: "REQ-608:integration-event-retries"
  },
  {
    layer: "Dead-letter queue",
    technology: "Amazon SQS-compatible DLQ",
    evidence: "infra/terraform/main.tf provisions aws_sqs_queue.platform_events_dead_letter and attaches it through the platform event queue redrive policy for poison integration events.",
    validation: "Docker Compose and Kubernetes pass EVENT_BUS_DEAD_LETTER_QUEUE_NAME; backend tests verify the DLQ name and REQ-608 failure trace.",
    trace: "REQ-608:integration-event-dead-letter-queue"
  },
  {
    layer: "Target validation",
    technology: "SNS/SQS event bus",
    evidence: "Target validation must pass before REQ-414 and REQ-608 are complete; envelopes also carry REQ-600 correlation IDs.",
    validation: "Required BuildLoop validation targets are npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build. Tests verify headers, integration metadata, events, envelopes, retry policy, and DLQ evidence.",
    trace: "REQ-608:target-validation"
  }
];

export const opentelemetryTraceEvidence = [
  {
    layer: "Backend instrumentation",
    technology: "OpenTelemetry Python instrumentation",
    evidence: "services/api/requirements.txt declares OpenTelemetry API, SDK, OTLP exporter, and Django, requests, psycopg, Celery, and logging instrumentation packages for backend request, database, workflow, and log trace context.",
    validation: "services/api/api/tests.py verifies OpenTelemetry dependencies, Django settings, admin evidence, and REQ-415 target-validation trace evidence.",
    trace: "REQ-415:opentelemetry-instrumentation"
  },
  {
    layer: "OTLP exporter configuration",
    technology: "OpenTelemetry Protocol",
    evidence: "services/api/night_owl_api/settings.py reads OTEL_SERVICE_NAME, OTEL_EXPORTER_OTLP_ENDPOINT, OTEL_TRACES_EXPORTER, OTEL_METRICS_EXPORTER, and OTEL_PROPAGATORS from deployment environment settings.",
    validation: "Docker Compose wires a local OpenTelemetry Collector and Kubernetes passes the OTLP endpoint through the night-owl-observability secret without committing collector credentials.",
    trace: "REQ-415:otlp-exporter-configuration"
  },
  {
    layer: "Target validation",
    technology: "OpenTelemetry",
    evidence: "Target validation must pass before REQ-415 is considered complete.",
    validation: "Required BuildLoop validation targets are npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build.",
    trace: "REQ-415:target-validation"
  }
];

export const cloudWatchMonitoringTraceEvidence = [
  {
    layer: "CloudWatch logs",
    technology: "Amazon CloudWatch",
    evidence: "infra/terraform/main.tf provisions retained CloudWatch service log groups with REQ-424 tags for backend and frontend runtime evidence.",
    validation: "services/api/api/tests.py and frontend tests verify REQ-424 CloudWatch evidence, provider settings, and Terraform trace output.",
    trace: "REQ-424:cloudwatch-logs"
  },
  {
    layer: "Prometheus metrics",
    technology: "Prometheus-compatible OpenTelemetry Collector exporter",
    evidence: "infra/docker/otel-collector.yaml exposes a Prometheus exporter at 0.0.0.0:9464 so metrics can be scraped by Prometheus, Grafana, Datadog, or an equivalent backend.",
    validation: "Docker Compose exposes port 9464 and Kubernetes configuration carries OTEL_PROMETHEUS_EXPORTER_ENDPOINT for deployment traceability.",
    trace: "REQ-424:prometheus-metrics"
  },
  {
    layer: "Target validation",
    technology: "CloudWatch plus Prometheus equivalent",
    evidence: "Target validation must pass before REQ-424 is considered complete.",
    validation: "Required BuildLoop validation targets are npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build.",
    trace: "REQ-424:target-validation"
  }
];

export const awsCompatibleInfrastructureTraceEvidence = [
  {
    layer: "Infrastructure provider",
    technology: "AWS provider",
    evidence: "infra/terraform/main.tf pins the hashicorp/aws provider, configures an AWS region, and defines provider-backed resources instead of provider-neutral placeholders.",
    validation: "Terraform source review and required BuildLoop validation confirm the platform trace references AWS-compatible infrastructure.",
    trace: "REQ-379:aws-provider"
  },
  {
    layer: "Application runtime",
    technology: "Amazon ECS and ECR",
    evidence: "infra/terraform/main.tf declares an ECS cluster for service orchestration and immutable ECR repositories for the API and web container images.",
    validation: "The existing Dockerfiles and required npm targets validate the service build surfaces that feed the AWS-compatible container runtime.",
    trace: "REQ-379:container-runtime"
  },
  {
    layer: "Managed data and artifacts",
    technology: "Amazon RDS PostgreSQL and S3",
    evidence: "infra/terraform/main.tf declares an RDS PostgreSQL instance for primary transactional data and an encrypted, public-access-blocked S3 bucket for learning artifacts.",
    validation: "REQ-378 PostgreSQL validation plus REQ-379 trace evidence confirm the data tier remains AWS-compatible.",
    trace: "REQ-379:managed-data-services"
  },
  {
    layer: "Target validation",
    technology: "AWS-compatible infrastructure",
    evidence: "REQ-379 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-379 is considered complete.",
    trace: "REQ-379:target-validation"
  }
];

export const awsTraceEvidence = [
  {
    layer: "AWS provider and region",
    technology: "HashiCorp AWS provider",
    evidence: "infra/terraform/main.tf declares the hashicorp/aws provider, configures provider region from var.aws_region, and exports aws_trace with REQ-417 evidence.",
    validation: "Unit tests parse Terraform provider and output evidence so AWS usage stays traceable without exposing account credentials.",
    trace: "REQ-417:aws"
  },
  {
    layer: "AWS service footprint",
    technology: "ECS, ECR, RDS, ElastiCache, S3, SNS, SQS, and CloudWatch",
    evidence: "The AWS Terraform module provisions ECS compute, immutable ECR repositories, managed PostgreSQL or Aurora PostgreSQL, ElastiCache Redis, encrypted S3 artifacts, SNS/SQS event transport, and CloudWatch log groups.",
    validation: "REQ-417 source assertions verify the AWS provider-managed resources that support the platform runtime, data, events, and observability tiers.",
    trace: "REQ-417:aws-services"
  },
  {
    layer: "Target validation",
    technology: "AWS",
    evidence: "REQ-417 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-417 is considered complete.",
    trace: "REQ-417:target-validation"
  }
];

export const containerizedDeploymentTraceEvidence = [
  {
    layer: "Web container image",
    technology: "Docker multi-stage Node and Nginx",
    evidence: "infra/docker/web.Dockerfile installs the web workspace from the pnpm lockfile, builds the Vite React app, and serves the static dist output from an unprivileged Nginx runtime image.",
    validation: "npm run build validates the same production web artifact that is copied into the Docker runtime image.",
    trace: "REQ-380:web-container-image"
  },
  {
    layer: "API container image",
    technology: "Docker Python and Gunicorn",
    evidence: "infra/docker/api.Dockerfile installs services/api/requirements.txt, copies the Django API service, exposes port 8000, and starts night_owl_api.wsgi with Gunicorn for container runtime.",
    validation: "The API image uses the existing Django WSGI entrypoint and requirements file without adding a separate runtime stack.",
    trace: "REQ-380:api-container-image"
  },
  {
    layer: "Container orchestration",
    technology: "Docker Compose",
    evidence: "infra/docker/docker-compose.yml builds the web and API images with PostgreSQL, wires database environment variables through Compose, and publishes the web and API container ports for local deployment validation.",
    validation: "Compose source review confirms the containers can be built together without committing secrets or generated artifacts.",
    trace: "REQ-380:compose-deployment"
  },
  {
    layer: "Target validation",
    technology: "Docker deployment support",
    evidence: "REQ-380 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-380 is considered complete.",
    trace: "REQ-380:target-validation"
  }
];

export const dockerTraceEvidence = [
  {
    layer: "Web Dockerfile",
    technology: "Docker multi-stage Node and Nginx",
    evidence: "infra/docker/web.Dockerfile builds the Vite React workspace from the pnpm lockfile and copies the production dist artifact into an unprivileged Nginx runtime image.",
    validation: "npm run build validates the web artifact that feeds the Docker image, and source assertions verify the Dockerfile build and runtime stages.",
    trace: "REQ-418:web-dockerfile"
  },
  {
    layer: "API Dockerfile",
    technology: "Docker Python and Gunicorn",
    evidence: "infra/docker/api.Dockerfile installs services/api/requirements.txt, copies the Django service, switches to a non-root app user, exposes port 8000, and starts Gunicorn.",
    validation: "Source assertions verify the API Dockerfile uses the existing Django WSGI entrypoint without introducing another runtime or committed secrets.",
    trace: "REQ-418:api-dockerfile"
  },
  {
    layer: "Compose stack",
    technology: "Docker Compose",
    evidence: "infra/docker/docker-compose.yml builds the web, API, and Celery images and wires PostgreSQL, Redis, MinIO-compatible object storage, LocalStack event bus, and OpenTelemetry Collector services for local Docker validation.",
    validation: "Compose source assertions verify Docker service definitions, build contexts, ports, dependencies, and local-only development credentials.",
    trace: "REQ-418:compose-stack"
  },
  {
    layer: "Target validation",
    technology: "Docker",
    evidence: "REQ-418 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-418 is considered complete.",
    trace: "REQ-418:target-validation"
  }
];

export const dockerImageBuildTraceEvidence = [
  {
    layer: "Web image build",
    technology: "docker build -f infra/docker/web.Dockerfile .",
    evidence: "The web image build uses the repository root as context, installs the pnpm workspace from the lockfile, typechecks production source with apps/web/tsconfig.build.json, runs vite build, and copies apps/web/dist into the unprivileged Nginx runtime image.",
    validation: "REQ-580 validation builds the web Dockerfile from the repository root so the pnpm workspace files, production TypeScript config, web package, and generated Vite artifact are all available to the image build.",
    trace: "REQ-580:web-image-build"
  },
  {
    layer: "API image build",
    technology: "docker build -f infra/docker/api.Dockerfile services/api",
    evidence: "The API image build uses services/api as context, installs requirements.txt, copies the Django service files, switches to a non-root appuser, and starts night_owl_api.wsgi through Gunicorn.",
    validation: "REQ-580 validation builds the API Dockerfile against the same service-local context used by docker-compose so the runtime image does not depend on repository-root files.",
    trace: "REQ-580:api-image-build"
  },
  {
    layer: "Compose build targets",
    technology: "docker compose -f infra/docker/docker-compose.yml build web api celery-worker",
    evidence: "Docker Compose defines buildable web, API, and Celery worker targets with explicit contexts and Dockerfile paths, while dependent data and infrastructure services use upstream images.",
    validation: "REQ-580 source assertions verify the Compose build targets and contexts before target validation runs.",
    trace: "REQ-580:compose-image-builds"
  },
  {
    layer: "Target validation",
    technology: "Docker image builds",
    evidence: "REQ-580 target validation requires Docker image builds plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-580 is considered complete.",
    trace: "REQ-580:target-validation"
  }
];

export const securityScanTraceEvidence = [
  {
    layer: "Security scan command",
    technology: "npm run security:scan",
    evidence: "Root package.json exposes npm run security:scan and delegates to scripts/security_scan.py so local and CI validation use the same deterministic security and dependency vulnerability scan entrypoint.",
    validation: "REQ-581 validation runs npm run security:scan before completion.",
    trace: "REQ-581:security-scan-command"
  },
  {
    layer: "Static security checks",
    technology: "scripts/security_scan.py",
    evidence: "The security scan checks source files for committed credential patterns, unsafe frontend execution primitives, required Django transport and log-redaction controls, and non-root Docker runtime users.",
    validation: "The scanner exits non-zero when it finds a security finding and prints the affected source path.",
    trace: "REQ-581:static-security-checks"
  },
  {
    layer: "CI security gate",
    technology: ".github/workflows/ci.yml",
    evidence: "CI runs npm run security:scan as an explicit REQ-581 validation step before unit, accessibility, end-to-end, and build targets.",
    validation: "Source assertions verify the CI workflow contains the REQ-581 security scan step.",
    trace: "REQ-581:ci-security-gate"
  },
  {
    layer: "Target validation",
    technology: "Security scan",
    evidence: "REQ-581 target validation requires npm run security:scan plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-581 is considered complete.",
    trace: "REQ-581:target-validation"
  }
];

export const wafRateLimitingTraceEvidence = [
  {
    layer: "AWS WAF managed rules",
    technology: "AWS WAFv2 Web ACL",
    evidence: "infra/terraform/main.tf provisions an AWS WAFv2 regional web ACL with AWSManagedRulesCommonRuleSet and AWSManagedRulesKnownBadInputsRuleSet, and infra/k8s/ingress.yaml carries the ALB WAF ACL annotation.",
    validation: "Source assertions verify the web ACL, managed rule groups, ingress annotation, and REQ-425 trace tags.",
    trace: "REQ-425:waf-managed-rule-protection"
  },
  {
    layer: "Edge and API rate limiting",
    technology: "AWS WAF rate_based_statement and Django cache middleware",
    evidence: "The edge WAF applies an IP-based rate rule before traffic reaches workloads, while api.security.WafRateLimitMiddleware enforces a configurable per-client API request window and returns 429 with Retry-After.",
    validation: "Backend tests verify HTTP 429 rate-limit behavior and HTTP 403 application WAF blocking behavior.",
    trace: "REQ-425:api-rate-limiting"
  },
  {
    layer: "Target validation",
    technology: "WAF and rate limiting validation",
    evidence: "REQ-425 target validation requires backend WAF/rate-limit tests, Terraform and Kubernetes source assertions, browser-visible evidence, traceability coverage, npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-425 is considered complete.",
    trace: "REQ-425:target-validation"
  }
];

export const secretScanPassTraceEvidence = [
  {
    layer: "Secret pattern scan",
    technology: "scripts/security_scan.py",
    evidence: "The local security scan checks all scanned source files for committed API keys, secrets, tokens, passwords, AWS access key IDs, and private key material before validation can pass.",
    validation: "REQ-583 validation runs npm run security:scan and requires the secret pattern scan to complete without findings.",
    trace: "REQ-583:secret-pattern-scan"
  },
  {
    layer: "Shared scan entrypoint",
    technology: "npm run security:scan",
    evidence: "Root package.json exposes the secret scan through the same npm run security:scan command used locally and in CI, keeping REQ-583 validation aligned with the existing security gate.",
    validation: "Source assertions verify package script wiring and scanner secret-detection patterns.",
    trace: "REQ-583:secret-scan-command"
  },
  {
    layer: "Target validation",
    technology: "Secret scan",
    evidence: "REQ-583 target validation requires npm run security:scan plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-583 is considered complete.",
    trace: "REQ-583:target-validation"
  }
];

export const dependencyVulnerabilityScanTraceEvidence = [
  {
    layer: "Dependency audit command",
    technology: "pnpm audit --audit-level moderate --prod=false",
    evidence: "scripts/security_scan.py runs the pnpm audit gate against the workspace lockfile so moderate, high, and critical dependency advisories fail validation.",
    validation: "REQ-582 validation runs through npm run security:scan and the direct pnpm audit target.",
    trace: "REQ-582:dependency-audit-command"
  },
  {
    layer: "Patched dependency floor",
    technology: "Vite 6.4.3, Vitest 3.2.6, @vitejs/plugin-react 5.1.2",
    evidence: "apps/web/package.json and pnpm-lock.yaml pin the Vite test/build toolchain above the vulnerable advisory ranges reported by pnpm audit.",
    validation: "Source assertions verify the patched dependency declarations and lockfile versions used by the audit.",
    trace: "REQ-582:patched-dependency-floor"
  },
  {
    layer: "Target validation",
    technology: "Dependency vulnerability scan",
    evidence: "REQ-582 target validation requires pnpm audit --audit-level moderate --prod=false, npm run security:scan, npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-582 is considered complete.",
    trace: "REQ-582:target-validation"
  }
];

export const infrastructurePlanValidationTraceEvidence = [
  {
    layer: "Terraform plan source",
    technology: "infra/terraform/main.tf",
    evidence: "The infrastructure plan is defined as Terraform-managed AWS-compatible resources for compute, container repositories, EKS, PostgreSQL or Aurora PostgreSQL, Redis, S3, SNS, SQS, and CloudWatch.",
    validation: "Source assertions verify the Terraform plan has provider, resource, dependency, and trace output coverage before target validation runs.",
    trace: "REQ-584:terraform-plan-source"
  },
  {
    layer: "Plan variables",
    technology: "infra/terraform/variables.tf",
    evidence: "The plan keeps environment-specific inputs in typed Terraform variables for AWS region, EKS networking, database credentials, security groups, Redis subnets, object storage, event bus, and retention settings.",
    validation: "Variable review confirms sensitive values are inputs, not committed literals, and required network inputs remain explicit for deployment planning.",
    trace: "REQ-584:plan-variable-contract"
  },
  {
    layer: "Plan validation evidence",
    technology: ".buildloop/requirement-traceability.json",
    evidence: "Requirement traceability records REQ-584 coverage for Terraform plan source, variables, browser-visible evidence, unit assertions, e2e assertions, and required target validation commands.",
    validation: "Unit tests verify the traceability entry and browser-visible admin platform-health evidence for REQ-584.",
    trace: "REQ-584:trace-evidence"
  },
  {
    layer: "Target validation",
    technology: "Infrastructure plan validation",
    evidence: "REQ-584 target validation requires Terraform plan source assertions plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-584 is considered complete.",
    trace: "REQ-584:target-validation"
  }
];

export const kubernetesDeploymentTraceEvidence = [
  {
    layer: "Workload orchestration",
    technology: "Kubernetes Deployments",
    evidence: "infra/k8s/api-deployment.yaml and infra/k8s/web-deployment.yaml define replicated Kubernetes Deployments for the Django API and React web containers with labels, named ports, probes, and resource requests and limits.",
    validation: "Kubernetes manifest validation confirms both application workloads can be applied through the deployment bundle.",
    trace: "REQ-381:kubernetes-workloads"
  },
  {
    layer: "Service discovery",
    technology: "Kubernetes Services and Ingress",
    evidence: "infra/k8s/services.yaml exposes ClusterIP services for API and web pods, while infra/k8s/ingress.yaml routes HTTPS hosts to the correct services without publishing pod ports directly.",
    validation: "Service selectors match deployment pod labels, and ingress backends target the named service ports.",
    trace: "REQ-381:kubernetes-networking"
  },
  {
    layer: "Runtime configuration",
    technology: "ConfigMaps and Secrets",
    evidence: "infra/k8s/config.yaml keeps non-secret runtime settings in ConfigMaps, and infra/k8s/secrets.example.yaml documents the required PostgreSQL Secret keys without committing real credentials.",
    validation: "The API Deployment references the same PostgreSQL secret keys used by the deployment example, preserving secret-safe Kubernetes configuration.",
    trace: "REQ-381:kubernetes-configuration"
  },
  {
    layer: "Target validation",
    technology: "Kubernetes deployment support",
    evidence: "REQ-381 target validation requires Kubernetes YAML structure validation plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-381 is considered complete.",
    trace: "REQ-381:target-validation"
  }
];

export const kubernetesEksTraceEvidence = [
  {
    layer: "EKS control plane",
    technology: "Amazon EKS",
    evidence: "infra/terraform/main.tf provisions aws_eks_cluster.platform with a private API endpoint, configurable Kubernetes version, and subnet placement through eks_subnet_ids.",
    validation: "Source assertions verify the EKS cluster resource, IAM role attachment, private endpoint settings, and REQ-419 Terraform trace output.",
    trace: "REQ-419:kubernetes-eks"
  },
  {
    layer: "Managed worker nodes",
    technology: "EKS managed node group",
    evidence: "infra/terraform/main.tf provisions aws_eks_node_group.application with configurable instance types and scaling bounds for API and web workloads.",
    validation: "Source assertions verify node group scaling configuration, worker node IAM policies, and immutable ECR image pull access.",
    trace: "REQ-419:eks-managed-node-group"
  },
  {
    layer: "EKS deployment bundle",
    technology: "Kubernetes Kustomize on EKS",
    evidence: "infra/k8s/kustomization.yaml includes namespace, service accounts, ConfigMaps, Deployments, Services, and an ALB-backed Ingress for repeatable EKS deployment.",
    validation: "Kubernetes source assertions verify EKS service accounts, serviceAccountName bindings, AWS Load Balancer Controller annotations, and target validation evidence.",
    trace: "REQ-419:eks-kubernetes-manifests"
  },
  {
    layer: "Target validation",
    technology: "Kubernetes / EKS",
    evidence: "REQ-419 target validation requires Kubernetes/EKS source assertions plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-419 is considered complete.",
    trace: "REQ-419:target-validation"
  }
];

export const secretManagerTraceEvidence = [
  {
    layer: "AWS Secrets Manager records",
    technology: "AWS Secrets Manager",
    evidence: "infra/terraform/main.tf creates AWS Secrets Manager records for PostgreSQL, Redis, object storage, event bus, and observability runtime configuration without committing secret values.",
    validation: "Source assertions verify aws_secretsmanager_secret resources, least-privilege GetSecretValue policy coverage, and REQ-423 Terraform output evidence.",
    trace: "REQ-423:aws-secrets-manager"
  },
  {
    layer: "External Secrets sync",
    technology: "External Secrets Operator",
    evidence: "infra/k8s/external-secrets.yaml defines a ClusterSecretStore backed by AWS Secrets Manager and ExternalSecret resources that materialize the Kubernetes Secrets consumed by the API Deployment.",
    validation: "Kubernetes source assertions verify the ClusterSecretStore provider, remote secret paths, target Kubernetes Secret names, and service-account JWT authentication.",
    trace: "REQ-423:kubernetes-external-secrets"
  },
  {
    layer: "Runtime secret consumption",
    technology: "Kubernetes Secret references",
    evidence: "infra/k8s/api-deployment.yaml continues to consume only Kubernetes Secret keys, allowing AWS Secrets Manager to be the source of truth while preserving backward-compatible local secret examples.",
    validation: "Deployment assertions verify the API runtime references the same secret names produced by the ExternalSecret resources.",
    trace: "REQ-423:runtime-secret-consumption"
  },
  {
    layer: "Target validation",
    technology: "AWS Secrets Manager",
    evidence: "REQ-423 target validation requires secret-manager source assertions plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-423 is considered complete.",
    trace: "REQ-423:target-validation"
  }
];

export const openEdxDeploymentTraceEvidence = [
  {
    layer: "Open edX runtime",
    technology: "Open edX LMS and Studio containers",
    evidence: "infra/docker/docker-compose.yml defines openedx-lms and openedx-cms services with the overhangio/openedx runtime image, production Django settings modules, Gunicorn entrypoints, MySQL, MongoDB, and Redis dependencies.",
    validation: "Source assertions verify the local deployment stack runs real Open edX LMS and Studio containers instead of a mock LMS service.",
    trace: "REQ-511:openedx-runtime"
  },
  {
    layer: "Kubernetes deployment",
    technology: "Kubernetes Deployments and Services",
    evidence: "infra/k8s/openedx-deployment.yaml defines Open edX LMS and CMS Deployments with probes, resource limits, service variants, production settings modules, and secret-backed data service endpoints; infra/k8s/services.yaml exposes ClusterIP services for both workloads.",
    validation: "Kubernetes source assertions verify the Open edX workloads are included in the Kustomize bundle and reference deploy-time ConfigMap and Secret values.",
    trace: "REQ-511:kubernetes-openedx-deployment"
  },
  {
    layer: "Ingress and secret policy",
    technology: "ALB ingress and deployment-secret-only configuration",
    evidence: "infra/k8s/ingress.yaml routes openedx.night-owl-learning.example to the LMS service and studio.openedx.night-owl-learning.example to Studio, while infra/k8s/secrets.example.yaml documents required Open edX MySQL, MongoDB, and Redis secret keys without committing real credentials.",
    validation: "Ingress and secret source assertions verify externally routable Open edX hosts and secret-safe runtime configuration.",
    trace: "REQ-511:openedx-routing-and-secrets"
  },
  {
    layer: "Target validation",
    technology: "Real Open edX deployment",
    evidence: "REQ-511 target validation requires Open edX deployment source assertions plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-511 is considered complete.",
    trace: "REQ-511:target-validation"
  }
];

export const terraformTraceEvidence = [
  {
    layer: "Terraform configuration",
    technology: "HashiCorp Terraform",
    evidence: "infra/terraform/main.tf declares the Terraform block, pins required_version >= 1.8.0, requires the hashicorp/aws provider, and exports terraform_trace with REQ-420 evidence.",
    validation: "Source assertions verify Terraform configuration, provider requirements, and the REQ-420 trace output without committing backend state or credentials.",
    trace: "REQ-420:terraform"
  },
  {
    layer: "Variable-driven provisioning",
    technology: "Terraform variables",
    evidence: "infra/terraform/variables.tf captures environment-specific AWS region, network, database, Redis, object storage, event bus, and retention settings as typed variables.",
    validation: "Tests verify Terraform input variables keep account-specific values and secrets out of source while preserving repeatable provisioning.",
    trace: "REQ-420:variables"
  },
  {
    layer: "Target validation",
    technology: "Terraform",
    evidence: "REQ-420 target validation requires Terraform source assertions plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-420 is considered complete.",
    trace: "REQ-420:target-validation"
  }
];

export const argoCdGitOpsTraceEvidence = [
  {
    layer: "Argo CD project",
    technology: "Argo CD AppProject",
    evidence: "infra/gitops/argocd-application.yaml defines the night-owl AppProject with an explicit repository allow-list, night-owl namespace destination, and Kubernetes resource allow-list for the deployment bundle.",
    validation: "Source assertions verify the AppProject apiVersion, namespace, source repository, destination namespace, and resource allow-list before target validation runs.",
    trace: "REQ-421:argocd-project"
  },
  {
    layer: "Argo CD application",
    technology: "Argo CD Application",
    evidence: "infra/gitops/argocd-application.yaml defines the night-owl-platform Application that syncs the existing infra/k8s Kustomize path to the night-owl namespace.",
    validation: "Source assertions verify repoURL, targetRevision, Kustomize path, destination server and namespace, and sync policy without committing cluster credentials.",
    trace: "REQ-421:argocd-application"
  },
  {
    layer: "Automated sync policy",
    technology: "Argo CD automated sync",
    evidence: "The Application enables automated prune and self-heal with CreateNamespace and PruneLast sync options so cluster state is continuously reconciled from versioned manifests.",
    validation: "Tests verify automated sync, self-heal, prune, and validation trace annotations for the GitOps workflow.",
    trace: "REQ-421:argocd-sync-policy"
  },
  {
    layer: "Target validation",
    technology: "Argo CD GitOps",
    evidence: "REQ-421 target validation requires Argo CD source assertions plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-421 is considered complete.",
    trace: "REQ-421:target-validation"
  }
];

export const infrastructureAsCodeTraceEvidence = [
  {
    layer: "Provisioning source",
    technology: "Terraform",
    evidence: "infra/terraform/main.tf declares AWS-compatible ECS, ECR, RDS PostgreSQL, S3, and CloudWatch resources through provider-managed Terraform configuration instead of manual console setup.",
    validation: "Terraform source review confirms provisioned infrastructure is represented as versioned code with variables for environment-specific values and no committed secrets.",
    trace: "REQ-382:terraform-provisioning"
  },
  {
    layer: "Deployment manifests",
    technology: "Kubernetes Kustomize",
    evidence: "infra/k8s/kustomization.yaml composes namespace, ConfigMap, example Secret, Deployments, Services, and Ingress manifests for repeatable cluster application.",
    validation: "Kubernetes YAML structure validation and manifest review confirm deploy-time configuration is tracked as code.",
    trace: "REQ-382:kubernetes-manifests"
  },
  {
    layer: "Local deployment stack",
    technology: "Docker Compose",
    evidence: "infra/docker/docker-compose.yml defines the local web, API, and PostgreSQL deployment topology alongside versioned Dockerfiles for both application services.",
    validation: "Compose source review confirms local deployment infrastructure is reproducible from repository code without ad hoc host configuration.",
    trace: "REQ-382:compose-infrastructure"
  },
  {
    layer: "IaC target validation",
    technology: "Infrastructure as code",
    evidence: "REQ-382 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-382 is considered complete.",
    trace: "REQ-382:target-validation"
  }
];

export const ciCdAutomatedValidationTraceEvidence = [
  {
    layer: "CI trigger",
    technology: "GitHub Actions",
    evidence: ".github/workflows/ci.yml runs automated validation with GitHub Actions on pull requests and pushes to main before changes are accepted.",
    validation: "The workflow defines web and API validation jobs with no deploy, publish, push, merge, or rollback step.",
    trace: "REQ-383:ci-trigger"
  },
  {
    layer: "Repository workflow",
    technology: "GitHub Actions",
    evidence: ".github/workflows/ci.yml implements the required GitHub Actions workflow equivalent for REQ-422 with pull request and main-branch push triggers.",
    validation: "Workflow source review verifies GitHub Actions triggers, checkout, Node setup, Python setup, and validation-only jobs.",
    trace: "REQ-422:github-actions-workflow"
  },
  {
    layer: "Web validation",
    technology: "pnpm workspace scripts",
    evidence: "The web CI job installs the workspace and runs pnpm typecheck, pnpm lint, pnpm test, pnpm test:a11y, pnpm test:e2e, and pnpm build.",
    validation: "These commands map to the required BuildLoop target validation sequence for the React web target.",
    trace: "REQ-383:web-validation"
  },
  {
    layer: "API validation",
    technology: "Django and Python checks",
    evidence: "The API CI job installs services/api requirements and runs python manage.py check, python manage.py test, ruff check ., and mypy . from the API service directory.",
    validation: "Backend validation runs automatically alongside the required web targets in the same CI workflow.",
    trace: "REQ-383:api-validation"
  },
  {
    layer: "REQ-422 validation coverage",
    technology: "GitHub Actions validation gate",
    evidence: "REQ-422 is satisfied by the same GitHub Actions workflow that runs the required npm validation targets and backend checks without deploying or publishing.",
    validation: "Target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-422:target-validation"
  },
  {
    layer: "Accessibility validation",
    technology: "Playwright axe checks",
    evidence: "The GitHub Actions web job runs pnpm test:a11y so accessibility testing is part of CI validation.",
    validation: "The root test:a11y script routes to the web Playwright axe suite in apps/web/tests/a11y.spec.ts.",
    trace: "REQ-391:ci-accessibility-testing"
  },
  {
    layer: "Target validation",
    technology: "Automated validation gate",
    evidence: "REQ-383 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-383 is considered complete.",
    trace: "REQ-383:target-validation"
  },
  {
    layer: "Accessibility target validation",
    technology: "Automated accessibility gate",
    evidence: "REQ-391 target validation includes npm run test:a11y in the required validation sequence so CI accessibility support is verified before completion.",
    validation: "Target validation must pass before REQ-391 is considered complete.",
    trace: "REQ-391:target-validation"
  }
];

export const openApiSpecTraceEvidence = [
  {
    layer: "Backend API contract",
    technology: "OpenAPI 3.1",
    evidence: "packages/schemas/openapi/night-owl-api.yaml defines the backend API contract for the Django /api surface used by web, mobile, staff, and integration consumers.",
    validation: "The spec declares OpenAPI 3.1 metadata, HTTPS and local API servers, path operations for backend APIs, and REQ-384 requirement trace metadata.",
    trace: "REQ-384:backend-openapi-spec"
  },
  {
    layer: "Spec source traceability",
    technology: "Django route mapping",
    evidence: "The OpenAPI artifact references services/api/api/urls.py as the source API surface and documents route-owned student, staff, admin, core REST, and integration endpoints.",
    validation: "OpenAPI path entries are checked against backend route names during target validation review.",
    trace: "REQ-384:backend-route-coverage"
  },
  {
    layer: "Target validation",
    technology: "OpenAPI contract evidence",
    evidence: "REQ-384 target validation requires YAML structure validation plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-384 is considered complete.",
    trace: "REQ-384:target-validation"
  }
];

export const openApiTraceEvidence = [
  {
    layer: "OpenAPI contract",
    technology: "OpenAPI 3.1",
    evidence: "packages/schemas/openapi/night-owl-api.yaml declares the Night Owl backend API contract with versioned OpenAPI 3.1 metadata for web, mobile, staff, and integration clients.",
    validation: "services/api/api/tests.py verifies the OpenAPI evidence helper, admin evidence endpoint, and REQ-416 target-validation trace evidence.",
    trace: "REQ-416:openapi-contract"
  },
  {
    layer: "Route-owned API documentation",
    technology: "Django route mapping",
    evidence: "services/api/api/urls.py owns the Django /api route surface and packages/schemas/openapi/night-owl-api.yaml documents core REST, student, staff, admin, and integration paths.",
    validation: "The OpenAPI schema records REQ-416 trace metadata and documents the /admin/openapi evidence endpoint.",
    trace: "REQ-416:openapi-route-coverage"
  },
  {
    layer: "Target validation",
    technology: "OpenAPI evidence gate",
    evidence: "REQ-416 target validation requires YAML structure validation plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-416 is considered complete.",
    trace: "REQ-416:target-validation"
  }
];

export const openApiSchemaGenerationTraceEvidence = [
  {
    layer: "Schema generation dependencies",
    technology: "Django REST Framework OpenAPI generator",
    evidence: "services/api/requirements.txt declares inflection and uritemplate, the runtime dependencies DRF requires for OpenAPI schema generation.",
    validation: "The dependency boundary supports python manage.py generateschema --format openapi-json without adding an unrelated generator.",
    trace: "REQ-564:openapi-generation-dependencies"
  },
  {
    layer: "OpenAPI schema generation",
    technology: "python manage.py generateschema",
    evidence: "packages/schemas/openapi/night-owl-api.yaml records the REQ-564 schema generation command and trace metadata for the route-owned Django API surface.",
    validation: "OpenAPI schema generation is validated before completion alongside the required npm target sequence.",
    trace: "REQ-564:openapi-schema-generation"
  },
  {
    layer: "Target validation",
    technology: "OpenAPI generation gate",
    evidence: "REQ-564 target validation requires OpenAPI schema generation plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-564 is considered complete.",
    trace: "REQ-564:target-validation"
  }
];

export const databaseMigrationTraceEvidence = [
  {
    layer: "Migration graph",
    technology: "Django migrations",
    evidence: "services/api/api/migrations contains the ordered API migration graph from 0001_initial through 0026_normalized_analytics_models with a single current leaf.",
    validation: "services/api/api/tests.py exercises Django's MigrationExecutor against the API migration graph.",
    trace: "REQ-566:migration-graph"
  },
  {
    layer: "Clean migration apply",
    technology: "python manage.py migrate",
    evidence: "REQ-566 validation applies API migrations from an empty app state to the current leaf in the disposable Django test database.",
    validation: "Database migrations must apply cleanly before target validation is considered complete.",
    trace: "REQ-566:database-migrations-apply-cleanly"
  },
  {
    layer: "Target validation",
    technology: "Django migration gate",
    evidence: "REQ-566 target validation requires the migration executor test plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-566 is considered complete.",
    trace: "REQ-566:target-validation"
  }
];

export const databaseMigrationTestTraceEvidence = [
  {
    layer: "Migration test runner",
    technology: "Django TransactionTestCase",
    evidence: "services/api/api/tests.py includes DatabaseMigrationTests.test_database_migration_test_passes_for_req_579, which uses Django's MigrationExecutor against the API migration graph.",
    validation: "scripts/backend_test.py delegates to pytest or Django's test runner when dependencies are installed and requires migration-oriented test discovery in the dependency-free fallback.",
    trace: "REQ-579:database-migration-test-runner"
  },
  {
    layer: "Database migration test",
    technology: "Django MigrationExecutor",
    evidence: "REQ-579 validation migrates the API app from an empty app state to the current leaf and asserts 0026_normalized_analytics_models is applied in the disposable test database.",
    validation: "Database migration test coverage must pass before target validation is considered complete.",
    trace: "REQ-579:database-migration-test-passes"
  },
  {
    layer: "Target validation",
    technology: "BuildLoop validation gate",
    evidence: "REQ-579 target validation requires the database migration test plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-579 is considered complete.",
    trace: "REQ-579:target-validation"
  }
];

export const seedDataLoadTraceEvidence = [
  {
    layer: "Seed fixture",
    technology: "Django loaddata fixture",
    evidence: "services/api/api/fixtures/initial_seed.json defines a minimal connected program, course, competency, learning unit, and assessment seed set.",
    validation: "services/api/api/tests.py loads the fixture through Django's loaddata command in the disposable test database.",
    trace: "REQ-567:seed-fixture"
  },
  {
    layer: "Successful seed load",
    technology: "python manage.py loaddata initial_seed",
    evidence: "REQ-567 validation confirms seeded records load successfully and retain expected foreign-key and many-to-many relationships.",
    validation: "Seed data must load without fixture, model, or relationship errors before target validation is considered complete.",
    trace: "REQ-567:seed-data-loads-successfully"
  },
  {
    layer: "Target validation",
    technology: "Seed data gate",
    evidence: "REQ-567 target validation requires the seed load test plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-567 is considered complete.",
    trace: "REQ-567:target-validation"
  }
];

export const frontendTypecheckTraceEvidence = [
  {
    layer: "TypeScript project",
    technology: "tsc -p apps/web/tsconfig.json --noEmit",
    evidence: "apps/web/tsconfig.json defines the frontend TypeScript project used by the web package typecheck script.",
    validation: "npm run typecheck delegates to the web package and runs TypeScript with no emitted files.",
    trace: "REQ-568:typescript-project"
  },
  {
    layer: "Frontend typecheck",
    technology: "npm run typecheck",
    evidence: "REQ-568 validation requires the frontend TypeScript typecheck to pass before feature completion.",
    validation: "Frontend typecheck must pass before REQ-568 target validation is considered complete.",
    trace: "REQ-568:frontend-typecheck-passes"
  },
  {
    layer: "Target validation",
    technology: "Frontend validation gate",
    evidence: "REQ-568 target validation requires npm run typecheck plus npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-568 is considered complete.",
    trace: "REQ-568:target-validation"
  }
];

export const frontendLintTraceEvidence = [
  {
    layer: "ESLint configuration",
    technology: "apps/web/eslint.config.js",
    evidence: "apps/web/eslint.config.js defines the frontend lint rules used by the web package lint script.",
    validation: "npm run lint delegates to the web package and runs ESLint against source and browser test files with zero warnings allowed.",
    trace: "REQ-569:eslint-configuration"
  },
  {
    layer: "Frontend lint",
    technology: "npm run lint",
    evidence: "REQ-569 validation requires the frontend lint command to pass before feature completion.",
    validation: "Frontend lint must pass before REQ-569 target validation is considered complete.",
    trace: "REQ-569:frontend-lint-passes"
  },
  {
    layer: "Target validation",
    technology: "Frontend validation gate",
    evidence: "REQ-569 target validation requires npm run lint plus npm run typecheck, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-569 is considered complete.",
    trace: "REQ-569:target-validation"
  }
];

export const backendLintTraceEvidence = [
  {
    layer: "Backend lint dependency",
    technology: "ruff with stdlib fallback",
    evidence: "services/api/requirements.txt declares ruff>=0.5,<0.6 for backend Python lint validation, and scripts/backend_lint.py delegates to Ruff when it is installed.",
    validation: "The backend lint script uses Ruff from the repo .venv or PATH when available and otherwise runs dependency-free backend source checks.",
    trace: "REQ-573:ruff-backend-lint-dependency"
  },
  {
    layer: "Backend lint configuration",
    technology: "services/api/pyproject.toml",
    evidence: "services/api/pyproject.toml configures backend Ruff validation for Python 3.12 with E, F, I, UP, B, and SIM rule families.",
    validation: "Ruff validates backend source with the service-local configuration before REQ-573 is considered complete.",
    trace: "REQ-573:ruff-backend-lint-configuration"
  },
  {
    layer: "Backend lint target",
    technology: "npm run lint:backend",
    evidence: "package.json wires npm run lint to run the web lint target and then npm run lint:backend, which validates backend Python source through scripts/backend_lint.py.",
    validation: "Backend lint must pass through npm run lint before target validation is considered complete.",
    trace: "REQ-573:backend-lint-passes"
  },
  {
    layer: "Target validation",
    technology: "Backend lint gate",
    evidence: "REQ-573 target validation requires npm run lint to include backend Ruff validation plus npm run typecheck, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-573 is considered complete.",
    trace: "REQ-573:target-validation"
  }
];

export const backendTypecheckTraceEvidence = [
  {
    layer: "Backend typecheck dependency",
    technology: "mypy with stdlib fallback",
    evidence: "services/api/requirements.txt declares mypy>=1.10,<1.11 for backend Python type validation, and scripts/backend_typecheck.py delegates to mypy when it is installed.",
    validation: "The backend typecheck script uses mypy from the repo .venv or PATH when available and otherwise runs dependency-free backend source and compilation checks.",
    trace: "REQ-574:mypy-backend-typecheck-dependency"
  },
  {
    layer: "Backend typecheck configuration",
    technology: "services/api/pyproject.toml",
    evidence: "services/api/pyproject.toml configures backend mypy validation for Python 3.12 with strict checking and missing third-party imports ignored.",
    validation: "mypy validates backend source with the service-local configuration before REQ-574 is considered complete.",
    trace: "REQ-574:mypy-backend-typecheck-configuration"
  },
  {
    layer: "Backend typecheck target",
    technology: "npm run typecheck:backend",
    evidence: "package.json wires npm run typecheck to run the web TypeScript target and then npm run typecheck:backend, which validates backend Python source through scripts/backend_typecheck.py.",
    validation: "Backend typecheck must pass through npm run typecheck before target validation is considered complete.",
    trace: "REQ-574:backend-typecheck-passes"
  },
  {
    layer: "Target validation",
    technology: "Backend typecheck gate",
    evidence: "REQ-574 target validation requires npm run typecheck to include backend type validation plus npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-574 is considered complete.",
    trace: "REQ-574:target-validation"
  }
];

export const backendIntegrationTestTraceEvidence = [
  {
    layer: "Backend integration test runner",
    technology: "npm run test:backend",
    evidence: "package.json wires npm run test through npm run test:backend so backend integration tests execute as part of the shared validation target.",
    validation: "Backend integration validation uses pytest when available, Django's test runner when pytest is unavailable, and dependency-free integration test discovery only when local backend packages are absent.",
    trace: "REQ-576:backend-integration-test-runner"
  },
  {
    layer: "Backend integration coverage",
    technology: "services/api/api/tests.py",
    evidence: "Backend Django tests cover integration catalog boundaries, service-authenticated ingestion endpoints, adapter trace evidence, reliability controls, and admin integration health evidence.",
    validation: "scripts/backend_test.py verifies integration-oriented Django test methods are discoverable before fallback validation can pass.",
    trace: "REQ-576:backend-integration-tests-pass"
  },
  {
    layer: "Target validation",
    technology: "Backend integration validation gate",
    evidence: "REQ-576 target validation requires npm run test to include backend integration validation plus npm run typecheck, npm run lint, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-576 is considered complete.",
    trace: "REQ-576:target-validation"
  }
];

export const apiContractTestTraceEvidence = [
  {
    layer: "API contract test runner",
    technology: "npm run test:backend",
    evidence: "package.json wires npm run test through npm run test:backend so backend API contract tests execute as part of the shared validation target.",
    validation: "Backend API contract validation uses pytest when available, Django's test runner when pytest is unavailable, and dependency-free contract test discovery only when local backend packages are absent.",
    trace: "REQ-577:api-contract-test-runner"
  },
  {
    layer: "API contract coverage",
    technology: "OpenAPI 3.1 contract",
    evidence: "services/api/api/tests.py verifies OpenAPI contract metadata, documented consumers, route-owned evidence endpoints, mobile-ready API contract coverage, and REQ-577 trace evidence.",
    validation: "scripts/backend_test.py verifies contract-oriented Django test methods are discoverable before fallback validation can pass.",
    trace: "REQ-577:api-contract-tests-pass"
  },
  {
    layer: "Target validation",
    technology: "API contract validation gate",
    evidence: "REQ-577 target validation requires npm run test to include backend API contract validation plus npm run typecheck, npm run lint, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-577 is considered complete.",
    trace: "REQ-577:target-validation"
  }
];

export const eventContractTestTraceEvidence = [
  {
    layer: "Event contract test runner",
    technology: "npm run test",
    evidence: "package.json wires npm run test through the web Vitest suite and backend test runner so canonical event contract tests execute as part of the shared validation target.",
    validation: "Event contract validation covers the published canonical event JSON schema, seeded canonical events, required fields, schema versioning, event type/domain enumerations, and secret-free event fields.",
    trace: "REQ-578:event-contract-test-runner"
  },
  {
    layer: "Event contract coverage",
    technology: "Canonical event schema",
    evidence: "packages/schemas/events/canonical-event.schema.json, services/api/api/tests.py, and apps/web/src/App.test.tsx verify the canonical event contract and trace evidence for REQ-578.",
    validation: "scripts/backend_test.py verifies event-contract-oriented Django test methods are discoverable before fallback validation can pass.",
    trace: "REQ-578:event-contract-tests-pass"
  },
  {
    layer: "Target validation",
    technology: "Event contract validation gate",
    evidence: "REQ-578 target validation requires npm run test to include event contract validation plus npm run typecheck, npm run lint, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-578 is considered complete.",
    trace: "REQ-578:target-validation"
  }
];

export const frontendUnitTestTraceEvidence = [
  {
    layer: "Vitest runner",
    technology: "npm run test",
    evidence: "package.json delegates npm run test to the web package and apps/web/package.json runs vitest run for frontend unit tests.",
    validation: "npm run test must pass before REQ-570 target validation is considered complete.",
    trace: "REQ-570:vitest-runner"
  },
  {
    layer: "Frontend unit test coverage",
    technology: "apps/web/src/**/*.test.{ts,tsx}",
    evidence: "apps/web/vite.config.ts includes src/**/*.test.{ts,tsx} so component and application unit tests are included in frontend validation.",
    validation: "Frontend unit tests cover route-scoped UI evidence and reusable UI component behavior.",
    trace: "REQ-570:frontend-unit-tests-pass"
  },
  {
    layer: "Target validation",
    technology: "Frontend validation gate",
    evidence: "REQ-570 target validation requires npm run test plus npm run typecheck, npm run lint, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-570 is considered complete.",
    trace: "REQ-570:target-validation"
  }
];

export const firstReleaseObservabilityTraceEvidence = [
  {
    layer: "Runtime health",
    technology: "Django health endpoint and Kubernetes probes",
    evidence: "services/api/api/views.py returns /api/health/ status with REQ-386 observability metadata, and infra/k8s/api-deployment.yaml plus web-deployment.yaml wire liveness and readiness probes for first-release services.",
    validation: "API health tests verify the observability payload; Kubernetes deployment evidence verifies probe-backed runtime health.",
    trace: "REQ-386:runtime-health"
  },
  {
    layer: "Service logs",
    technology: "Django stdout logging and CloudWatch retention",
    evidence: "services/api/night_owl_api/settings.py configures console logging without secrets or PII fields, and infra/terraform/main.tf creates CloudWatch log groups for api and web with retention controlled by log_retention_days.",
    validation: "API tests verify console logging configuration and Terraform source evidence ties logs to first-release infrastructure.",
    trace: "REQ-386:first-release-logs"
  },
  {
    layer: "Metrics and dashboards",
    technology: "Admin platform-health telemetry",
    evidence: "The admin platform-health workspace exposes integration health, reliability controls, service degradation, target validation, and journey telemetry before release completion.",
    validation: "Unit and e2e tests verify browser-visible platform-health observability evidence alongside required target validation.",
    trace: "REQ-386:platform-health-metrics"
  },
  {
    layer: "Distributed traces",
    technology: "Canonical event correlation IDs",
    evidence: "Workflow requests propagate correlation IDs through queued work, canonical events, audit evidence, and admin trace reconstruction so first-release incidents can be followed across services.",
    validation: "REQ-340 distributed tracing tests verify correlation ID propagation and trace evidence in the admin platform-health workspace.",
    trace: "REQ-386:distributed-trace-correlation"
  },
  {
    layer: "Target validation",
    technology: "Observability release gate",
    evidence: "REQ-386 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    validation: "Target validation must pass before REQ-386 is considered complete.",
    trace: "REQ-386:target-validation"
  }
];

export const wguPlatformValueEvidence = [
  {
    platformArea: "Courseware",
    platformRole: "One replaceable learning-content component",
    evidence: "Open edX launches, learning resources, and atomic units stay behind the learning content gateway instead of owning the student lifecycle.",
    trace: "REQ-022:courseware-component"
  },
  {
    platformArea: "Degree planning",
    platformRole: "WGU-specific planning workflow",
    evidence: "Degree plans, term sequencing, acceleration requests, blockers, and mentor guidance remain first-class Night Owl workflows.",
    trace: "REQ-022:degree-planning"
  },
  {
    platformArea: "Competency tracking",
    platformRole: "WGU-specific mastery graph",
    evidence: "Competency states update from demonstrated mastery and drive progression independently from courseware completion alone.",
    trace: "REQ-022:competency-tracking"
  },
  {
    platformArea: "Assessment orchestration",
    platformRole: "WGU-specific assessment workflow",
    evidence: "Eligibility, scheduling, submissions, evaluator review, rubric evidence, and result ingestion are orchestrated outside the LMS boundary.",
    trace: "REQ-022:assessment-orchestration"
  },
  {
    platformArea: "Mentoring",
    platformRole: "WGU-specific student guidance",
    evidence: "Mentor rosters, outreach, term-plan coaching, and acceleration approvals coordinate the student's degree path.",
    trace: "REQ-022:mentoring"
  },
  {
    platformArea: "Analytics",
    platformRole: "WGU-specific operational intelligence",
    evidence: "Normalized progress, engagement, competency, assessment, and support models power staff workbenches across the platform.",
    trace: "REQ-022:analytics"
  },
  {
    platformArea: "Student support",
    platformRole: "WGU-specific support workflow",
    evidence: "Student support teams, case routing, accessibility resources, and contact-center handoffs operate as platform workflows, not course pages.",
    trace: "REQ-022:student-support"
  },
  {
    platformArea: "Target validation",
    platformRole: "REQ-022 delivery gate",
    evidence: "Target validation requires typecheck, lint, unit, accessibility, end-to-end, and build checks before the WGU platform value model is complete.",
    trace: "REQ-022:target-validation"
  }
];

export const apiFirstBackendApiEvidence = [
  {
    consumer: "Web app",
    apiSurface: "Student workspace API",
    endpoints: ["/api/me/student-context", "/api/me/dashboard", "/api/me/degree-plan", "/api/courses/{courseId}", "/api/assessments"],
    evidence: "Student dashboards, course workspaces, degree planning, and assessment reads are composed through backend API contracts.",
    trace: "REQ-034:web-api"
  },
  {
    consumer: "Mobile app",
    apiSurface: "Student workspace API",
    endpoints: ["/api/me/student-context", "/api/me/dashboard", "/api/me/degree-plan", "/api/courses/{courseId}", "/api/assessments"],
    evidence: "Mobile clients reuse the same student workspace contracts instead of receiving a separate mobile-only backend shape.",
    trace: "REQ-034:mobile-api"
  },
  {
    consumer: "Staff tools",
    apiSurface: "Staff workbench API",
    endpoints: ["/api/staff/{role}/workbench", "/api/evidence/review", "/api/admin/audit-events"],
    evidence: "Mentor, instructor, evaluator, support, author, and admin tools use role-scoped backend APIs with consistent authorization.",
    trace: "REQ-034:staff-api"
  },
  {
    consumer: "Integrations",
    apiSurface: "Integration operations API",
    endpoints: ["/api/admin/integrations", "/api/assessments", "/api/evidence/review"],
    evidence: "Vendor adapters, assessment orchestration, evidence review, and operational catalog data stay behind backend API boundaries.",
    trace: "REQ-034:integration-api"
  }
];

export const upgradeabilityGuardrails = [
  {
    guardrail: "Extension points over forks",
    extensionPoint: "LearningContentGateway, adapter contracts, canonical events",
    avoidedCustomization: "Forked Open edX courseware templates or direct LMS database coupling",
    evidence: "Courseware-specific behavior stays behind typed gateways and events, so LMS upgrades can land without rewriting degree planning or staff workflows.",
    trace: "REQ-038:extension-points"
  },
  {
    guardrail: "Platform workflows outside LMS core",
    extensionPoint: "Degree plan, competency, assessment, mentoring, analytics, and support APIs",
    avoidedCustomization: "Embedding WGU-specific workflows inside LMS page controllers or vendor plug-in internals",
    evidence: "Institution-specific workflows run as Night Owl platform capabilities that consume stable APIs instead of customizing LMS internals.",
    trace: "REQ-038:workflow-boundaries"
  },
  {
    guardrail: "Versioned contracts and migration notes",
    extensionPoint: "Adapter v1 contracts, OpenAPI surfaces, normalized extraction feeds",
    avoidedCustomization: "Unversioned vendor payload assumptions spread through UI or staff tooling",
    evidence: "Upgrade-sensitive vendor payloads are normalized at the boundary and traced through versioned contracts before reaching web, staff, or analytics consumers.",
    trace: "REQ-038:versioned-contracts"
  }
];

export const accessibilityInclusiveDesignTraceEvidence = [
  {
    capability: "Keyboard-first navigation",
    inclusiveDesignControl: "Skip link and visible focus order",
    evidence: "Student screens provide a skip-to-content target and visible focus treatment before dashboard content, navigation, search, role switching, and primary actions.",
    trace: "REQ-212:keyboard-navigation"
  },
  {
    capability: "Semantic screen structure",
    inclusiveDesignControl: "Landmarks, headings, labels, and accessible names",
    evidence: "The role-aware shell exposes primary navigation, main content, platform context, labeled dashboard regions, and icon-only controls with accessible names.",
    trace: "REQ-212:semantic-structure"
  },
  {
    capability: "Inclusive status communication",
    inclusiveDesignControl: "Text status, badge labels, and non-color cues",
    evidence: "Progress, blockers, assessment readiness, search telemetry, and service degradation use plain-language text, roles, and labels instead of relying on color alone.",
    trace: "REQ-212:non-color-status"
  },
  {
    capability: "Motion and vestibular safety",
    inclusiveDesignControl: "Reduced-motion preference",
    evidence: "Global styles disable smooth transitions and pulse animations when the learner requests reduced motion.",
    trace: "REQ-212:reduced-motion"
  },
  {
    capability: "Accommodation and support routing",
    inclusiveDesignControl: "Accessible materials and support escalation",
    evidence: "Student support surfaces accessibility resources, accommodation request steps, and support-team routing from the dashboard, search, and support directory.",
    trace: "REQ-212:inclusive-support"
  }
];

export const coreStudentFlowWcagTraceEvidence = [
  {
    flow: "Dashboard and next action",
    wcagTarget: "WCAG 2.2 AA",
    validation: "axe wcag2a, wcag2aa, wcag21a, wcag21aa, and wcag22aa browser scan",
    evidence: "The default student dashboard exposes landmarks, headings, skip navigation, text status, visible focus, reduced-motion handling, and non-color progress cues.",
    trace: "REQ-213:student-dashboard-wcag-aa"
  },
  {
    flow: "Degree plan and course workspace",
    wcagTarget: "WCAG 2.2 AA",
    validation: "axe wcag2a, wcag2aa, wcag21a, wcag21aa, and wcag22aa browser scan",
    evidence: "Degree-plan, blocker, course, learning-unit, and assessment-readiness flows use labeled regions, accessible buttons, semantic progress labels, and plain-language blocker guidance.",
    trace: "REQ-213:student-course-plan-wcag-aa"
  },
  {
    flow: "Assessment, coaching, and content discovery",
    wcagTarget: "WCAG 2.2 AA",
    validation: "axe wcag2a, wcag2aa, wcag21a, wcag21aa, and wcag22aa browser scan",
    evidence: "Assessment center, coaching reports, search, and content gateway flows provide accessible form labels, status regions, tab names, result messaging, and restricted-content explanations.",
    trace: "REQ-213:student-assessment-support-wcag-aa"
  }
];

export const manualAccessibilityTestingRequirements: ManualAccessibilityTestingRequirement[] = [
  {
    flow: "Assessment scheduling",
    requiredTesting: "Manual accessibility testing required",
    tester: "Accessibility reviewer plus assessment operations",
    checklist: "Keyboard-only scheduling, screen-reader appointment selection, focus order, confirmation messaging, and vendor handoff review",
    evidence: "Scheduling cannot be marked release-ready until a human reviewer completes assistive-technology and keyboard checks for the appointment flow.",
    trace: "REQ-221:manual-a11y-assessment-scheduling"
  },
  {
    flow: "Assessment submission",
    requiredTesting: "Manual accessibility testing required",
    tester: "Accessibility reviewer plus evaluator operations",
    checklist: "Artifact upload labels, error recovery, live-region announcements, resubmission controls, and completion confirmation review",
    evidence: "Submission and resubmission changes require manual accessibility sign-off beyond automated axe scans before learners can use the workflow.",
    trace: "REQ-221:manual-a11y-assessment-submission"
  },
  {
    flow: "Assessment results",
    requiredTesting: "Manual accessibility testing required",
    tester: "Accessibility reviewer plus assessment faculty",
    checklist: "Result state announcement, rubric feedback reading order, non-color outcome cues, coaching report navigation, and next-step clarity review",
    evidence: "Result delivery is treated as high risk and requires manual verification that assistive-technology users receive outcome, feedback, and next-step context.",
    trace: "REQ-221:manual-a11y-assessment-results"
  },
  {
    flow: "Assessment appeals",
    requiredTesting: "Manual accessibility testing required",
    tester: "Accessibility reviewer plus academic review lead",
    checklist: "Appeal action availability, policy explanation, independent-review status, decision notification, and escalation messaging review",
    evidence: "Appeal workflows require a documented manual accessibility pass because the decision path affects academic outcomes and escalation rights.",
    trace: "REQ-221:manual-a11y-assessment-appeals"
  },
  {
    flow: "Mentor communication",
    requiredTesting: "Manual accessibility testing required",
    tester: "Accessibility reviewer plus student success mentor",
    checklist: "Mentor message discovery, note visibility, follow-up task forms, validation errors, and communication history review",
    evidence: "Mentor communication releases require manual accessibility testing so learners can find, understand, and respond to mentor guidance without assistive barriers.",
    trace: "REQ-221:manual-a11y-mentor-communication"
  }
];

export const progressStateNonColorTraceEvidence = [
  {
    progressSurface: "Shared progress bar",
    nonColorCue: "Visible state text and percent",
    evidence: "Every shared progress indicator renders a percentage plus Not started, In progress, or Complete text next to the bar instead of depending on fill color alone.",
    trace: "REQ-218:visible-progress-state-text"
  },
  {
    progressSurface: "Assistive technology progress value",
    nonColorCue: "ARIA value text",
    evidence: "The shared progress primitive exposes aria-valuetext with the numeric percentage and plain-language progress state for screen-reader users.",
    trace: "REQ-218:progress-aria-valuetext"
  }
];

export const focusStateTraceEvidence = [
  {
    focusControl: "Global keyboard focus token",
    consistencyTarget: "3px amber outline with 3px offset and white separation halo",
    evidence: "Interactive controls share the same focus-visible outline, offset, and halo through the global stylesheet, even when component-level Tailwind focus utilities are present.",
    trace: "REQ-215:global-focus-token"
  },
  {
    focusControl: "Navigation, actions, and form controls",
    consistencyTarget: "Links, buttons, inputs, selects, textareas, tabs, and focusable regions",
    evidence: "The focus selector covers native controls, ARIA tabs, and explicitly focusable elements so keyboard users receive a visible and consistent focus state across the shell and workflows.",
    trace: "REQ-215:interactive-focus-coverage"
  },
  {
    focusControl: "Browser focus validation",
    consistencyTarget: "Computed focus-visible style check",
    evidence: "The a11y target validates representative dashboard controls for matching outline width, color, offset, and visible focus halo.",
    trace: "REQ-215:focus-state-validation"
  }
];

export const accessiblePrimitiveTraceEvidence = [
  {
    primitive: "Dialogs",
    implementation: "Radix Dialog",
    evidence: "Mobile navigation uses the shared dialog primitive so the overlay exposes dialog semantics, accessible title and description, focus management, and escape/outside close behavior.",
    trace: "REQ-216:dialog-primitive"
  },
  {
    primitive: "Dropdowns and menus",
    implementation: "Radix DropdownMenu",
    evidence: "Menu-style disclosure controls use the shared dropdown menu primitive with menu, menu item, trigger, keyboard navigation, and dismissal semantics.",
    trace: "REQ-216:dropdown-menu-primitive"
  },
  {
    primitive: "Tabs",
    implementation: "Radix Tabs",
    evidence: "Assessment queues use the shared tabs primitive so tab lists, tab triggers, selected state, and panels follow keyboard-accessible tab semantics.",
    trace: "REQ-216:tabs-primitive"
  },
  {
    primitive: "Popovers",
    implementation: "HTML popover primitive",
    evidence: "Non-menu contextual disclosures use the shared popover wrapper with native popover toggling, dialog semantics for content, and explicit trigger-to-content targeting.",
    trace: "REQ-216:popover-primitive"
  }
];

export const tabsTraceEvidence = [
  {
    capability: "Assessment queue tabs",
    tabSurface: "Assessment queue tabs",
    behavior: "Ready, submitted, and issue queues share one route-owned tab set",
    evidence: "The assessment center uses the shared Radix-backed Tabs, TabsList, TabsTrigger, and TabsContent wrappers so learners can switch between ready assessments, submitted work, and revision issues without leaving the assessment workflow.",
    trace: "REQ-454:assessment-queue-tabs"
  },
  {
    capability: "Accessible tab semantics",
    tabSurface: "Accessible tab semantics",
    behavior: "Named tablist, selected tab state, and tabpanel exposure",
    evidence: "Tabs render through the shared component facade, preserving Radix tab roles, aria-selected state, keyboard navigation, and panel ownership while keeping workflow content scoped to the active tab.",
    trace: "REQ-454:accessible-tabs"
  },
  {
    capability: "Target validation",
    tabSurface: "Target validation",
    behavior: "Unit, accessibility, e2e, and build validation",
    evidence: "REQ-454 tab behavior is covered by component tests, route-owned Playwright interaction checks, automated accessibility validation, and the BuildLoop validation target sequence.",
    trace: "REQ-454:target-validation"
  }
];

export const accessibleComponentDefaultTraceEvidence = [
  {
    componentDefault: "Action buttons",
    accessibilityControl: "Keyboard-focusable native button with safe default type",
    evidence: "The shared Button renders a native button, preserves accessible names from children or aria-label, and defaults to type=\"button\" so reusable actions do not accidentally submit forms.",
    trace: "REQ-427:button-defaults"
  },
  {
    componentDefault: "Status and error messaging",
    accessibilityControl: "Live-region roles and atomic announcements",
    evidence: "The shared Alert defaults to role=\"status\" with polite announcements and escalates danger alerts to role=\"alert\" with assertive announcements unless a caller explicitly overrides the role.",
    trace: "REQ-427:alert-defaults"
  },
  {
    componentDefault: "Progress indicators",
    accessibilityControl: "Named progressbar with visible non-color state",
    evidence: "The shared ProgressBar clamps values, exposes an accessible name and aria-valuetext, and renders visible percent plus plain-language state text by default.",
    trace: "REQ-427:progress-defaults"
  },
  {
    componentDefault: "Overlay and tab primitives",
    accessibilityControl: "Accessible primitive wrappers",
    evidence: "Shared Dialog, Sheet, DropdownMenu, Tabs, and Popover exports route teams through accessible primitives instead of requiring custom ARIA interaction code for each workflow.",
    trace: "REQ-427:primitive-defaults"
  },
  {
    componentDefault: "Target validation",
    accessibilityControl: "Unit, axe, and browser route checks",
    evidence: "Component defaults are covered by unit assertions, route-owned Playwright checks, automated axe scans, and the BuildLoop validation target sequence.",
    trace: "REQ-427:target-validation"
  }
];

export const componentStateTraceEvidence = [
  {
    componentState: "Loading",
    exposure: "Shared StatusState state=\"loading\" with polite status and aria-busy",
    evidence: "Reusable UI surfaces can render loading work with a typed loading state, visible title text, polite live-region semantics, data-state=\"loading\", and aria-busy=\"true\".",
    trace: "REQ-430:loading-state"
  },
  {
    componentState: "Empty",
    exposure: "Shared StatusState state=\"empty\" for no-content outcomes",
    evidence: "Reusable UI surfaces can render empty results with a typed empty state, visible title text, status semantics, and data-state=\"empty\" without treating absence of data as an error.",
    trace: "REQ-430:empty-state"
  },
  {
    componentState: "Error",
    exposure: "Shared StatusState state=\"error\" with alert semantics",
    evidence: "Reusable UI surfaces can render recoverable failures with a typed error state, visible title text, assertive alert semantics, and data-state=\"error\".",
    trace: "REQ-430:error-state"
  },
  {
    componentState: "Success",
    exposure: "Shared StatusState state=\"success\" for completed outcomes",
    evidence: "Reusable UI surfaces can render completed or confirmed outcomes with a typed success state, visible title text, status semantics, and data-state=\"success\".",
    trace: "REQ-430:success-state"
  },
  {
    componentState: "Target validation",
    exposure: "Unit, browser, accessibility, and build validation",
    evidence: "Status-state exposure is covered by shared component assertions, route-owned Playwright checks, automated axe scans, and the BuildLoop validation target sequence.",
    trace: "REQ-430:target-validation"
  }
];

export const componentQualityTraceEvidence = [
  {
    qualityTarget: "Spacing",
    implementation: "Shared component padding, gap, radius, and layout utilities",
    evidence: "Button, Card, Alert, Tabs, DropdownMenu, Popover, Sheet, ProgressBar, and StatusState definitions use Tailwind spacing tokens such as p-4, p-5, px-4, py-2, gap-2, gap-3, rounded-md, and rounded-lg instead of one-off CSS values.",
    trace: "REQ-431:spacing-tokens"
  },
  {
    qualityTarget: "Typography",
    implementation: "Theme font sizes and font-weight utilities",
    evidence: "Shared components apply the configured text-xs, text-sm, font-semibold, and font-bold utilities so reusable controls, badges, alerts, labels, and status copy keep consistent type scale and weight.",
    trace: "REQ-431:typography-tokens"
  },
  {
    qualityTarget: "Color",
    implementation: "Named theme tokens for surfaces, text, borders, and semantic states",
    evidence: "Component variants and app-level status surfaces use configured tokens such as bg-card, text-foreground, border-border, bg-muted, text-muted-foreground, bg-danger-muted, text-danger, bg-success-muted, text-success, bg-warning-muted, and text-warning.",
    trace: "REQ-431:color-tokens"
  },
  {
    qualityTarget: "Status semantics",
    implementation: "Typed Badge, Alert, ProgressBar, and StatusState variants",
    evidence: "Reusable status components expose neutral, success, warning, danger, and info tones plus loading, empty, error, and success states with visible labels, data-state attributes, aria-busy for loading, status roles for non-errors, and alert semantics for errors.",
    trace: "REQ-431:status-semantics"
  },
  {
    qualityTarget: "Target validation",
    implementation: "Unit, lint, browser, accessibility, and build validation",
    evidence: "Component quality is covered by shared UI assertions, rendered trace-evidence assertions, automated accessibility checks, end-to-end checks, and the BuildLoop validation target sequence.",
    trace: "REQ-431:target-validation"
  }
];

export const componentNonColorTraceEvidence = [
  {
    componentSurface: "Status badges",
    nonColorCue: "Visible status text plus semantic tone metadata",
    evidence: "The shared Badge requires child content and records data-tone so success, warning, danger, info, and neutral meaning is paired with text instead of being carried by color alone.",
    trace: "REQ-432:badge-non-color-cues"
  },
  {
    componentSurface: "Alerts and validation notices",
    nonColorCue: "Live-region role, severity cue, and message copy",
    evidence: "The shared Alert pairs semantic tone styling with status or alert roles, live-region behavior, data-tone metadata, and author-provided message text.",
    trace: "REQ-432:alert-non-color-cues"
  },
  {
    componentSurface: "Loading, empty, error, and success states",
    nonColorCue: "Visible state label, title, data-state, and ARIA state semantics",
    evidence: "The shared StatusState renders an explicit state label and title while exposing data-state, aria-busy for loading, status roles for non-errors, and alert semantics for errors.",
    trace: "REQ-432:status-state-non-color-cues"
  },
  {
    componentSurface: "Progress indicators",
    nonColorCue: "Percentage text, progress state text, and ARIA value text",
    evidence: "The shared ProgressBar pairs the filled visual meter with visible percentage, visible progress state text, and aria-valuetext so progress is understandable without the bar color.",
    trace: "REQ-432:progress-non-color-cues"
  },
  {
    componentSurface: "Target validation",
    nonColorCue: "Unit, browser, accessibility, and build validation",
    evidence: "Non-color communication is covered by shared UI assertions, rendered trace-evidence assertions, automated accessibility checks, end-to-end checks, and the BuildLoop validation target sequence.",
    trace: "REQ-432:target-validation"
  }
];

export const componentDarkModeTraceEvidence = [
  {
    componentSurface: "Shared component color contract",
    decision: "Dark mode deferred to v2",
    evidence: "Current product requirements do not include dark mode, so shared components use one light-mode token contract without dark: variants, data-theme branching, or prefers-color-scheme overrides.",
    trace: "REQ-433:dark-mode-deferred"
  },
  {
    componentSurface: "Theme switching controls",
    decision: "No production dark-mode toggle",
    evidence: "The production app shell does not expose a dark-mode switch or theme selector, preventing unsupported theme states from appearing before product requirements define them.",
    trace: "REQ-433:no-theme-toggle"
  },
  {
    componentSurface: "Target validation",
    decision: "Static and browser validation",
    evidence: "Unit and browser checks verify the REQ-433 evidence, and source assertions guard the shared UI, stylesheet, and Tailwind configuration against accidental dark-mode implementation before v2 requirements exist.",
    trace: "REQ-433:target-validation"
  }
];

export const uiQualityTraceEvidence = [
  {
    qualityTarget: "Accessible shell structure",
    implementation: "Skip link, landmarks, role-scoped navigation, headings, labels, and accessible names",
    evidence: "The production shell exposes a skip-to-content target, role-aware navigation, main and complementary landmarks, page headings, labeled regions, and accessible names for icon-only controls.",
    trace: "REQ-526:accessible-shell-structure"
  },
  {
    qualityTarget: "Consistent interaction states",
    implementation: "Shared focus token, native controls, accessible primitives, and typed status states",
    evidence: "Interactive UI uses a consistent visible focus treatment, native button and form semantics, Radix-backed overlay and tab primitives, and typed loading, empty, error, and success states.",
    trace: "REQ-526:consistent-interaction-states"
  },
  {
    qualityTarget: "Consistent visual language",
    implementation: "Shared spacing, typography, border, color, badge, alert, progress, and status tokens",
    evidence: "Reusable surfaces route layout, type scale, border radius, semantic color, status badges, alerts, progress indicators, and status panels through shared component and Tailwind tokens.",
    trace: "REQ-526:consistent-visual-language"
  },
  {
    qualityTarget: "Non-color and motion-safe communication",
    implementation: "Visible text cues, ARIA status semantics, reduced-motion handling, and progress value text",
    evidence: "Badges, alerts, progress indicators, blockers, validation messages, and service states pair semantic color with text, roles, live-region behavior, reduced-motion CSS, and explicit state labels.",
    trace: "REQ-526:non-color-motion-safe-communication"
  },
  {
    qualityTarget: "Target validation",
    implementation: "Typecheck, lint, unit, axe accessibility, end-to-end, and production build targets",
    evidence: "REQ-526 is validated through shared component assertions, rendered trace-evidence assertions, Playwright axe scans, role-scoped route checks, and the BuildLoop validation target sequence.",
    trace: "REQ-526:target-validation"
  }
];

export const designSystemFoundationTraceEvidence = [
  {
    foundationTarget: "Shared token source",
    implementation: "apps/web/src/design-system/tokens.ts",
    evidence: "REQ-610 defines color, typography, spacing, radius, shadow, and semantic-tone tokens in a shared TypeScript module used by Tailwind configuration and shared UI components.",
    trace: "REQ-610:shared-token-source"
  },
  {
    foundationTarget: "CSS variable contract",
    implementation: "Global CSS variables mapped to Tailwind theme colors",
    evidence: "styles.css exposes the design color contract as CSS variables, and tailwind.config.ts maps existing utility tokens such as bg-card, text-foreground, border-border, and semantic status colors to those variables.",
    trace: "REQ-610:css-variable-contract"
  },
  {
    foundationTarget: "Reusable component foundation",
    implementation: "Shared UI primitive tokens and semantic contrast metadata",
    evidence: "The UI primitive layer exports designSystemFoundation metadata and derives status badge and alert contrast pairs from semantic design tokens instead of duplicating status color literals.",
    trace: "REQ-610:component-foundation"
  },
  {
    foundationTarget: "Target validation",
    implementation: "Typecheck, lint, unit, accessibility, E2E, and build validation",
    evidence: "REQ-610 is covered by unit assertions for token families, rendered trace evidence, and the BuildLoop target validation sequence.",
    trace: "REQ-610:target-validation"
  }
];

export const frontendAccessibilityValidationTraceEvidence = [
  {
    validationTarget: "Frontend accessibility tests",
    coverage: "Playwright axe WCAG A and AA route scans",
    evidence: "The frontend accessibility target runs axe against core student, staff, admin, and support routes using wcag2a, wcag2aa, wcag21a, wcag21aa, and wcag22aa tags.",
    trace: "REQ-571:frontend-a11y-axe-suite"
  },
  {
    validationTarget: "Trace evidence assertions",
    coverage: "Requirement evidence rendered on route-owned surfaces",
    evidence: "Accessibility tests assert visible or screen-reader-accessible trace evidence for the frontend accessibility controls that support the automated route scans.",
    trace: "REQ-571:trace-evidence-assertions"
  },
  {
    validationTarget: "Target validation",
    coverage: "npm run test:a11y plus full frontend validation sequence",
    evidence: "REQ-571 target validation passes when the frontend accessibility suite and the BuildLoop validation commands complete without accessibility regressions.",
    trace: "REQ-571:target-validation"
  }
];

export const criticalAccessibilityReleaseGateTraceEvidence = [
  {
    validationTarget: "Critical and serious axe impacts",
    coverage: "Release route scans filter axe violations by critical and serious impact",
    evidence: "The Playwright accessibility target fails release validation if any scanned student, staff, admin, or support route returns a critical or serious axe violation.",
    trace: "REQ-592:critical-serious-a11y-gate"
  },
  {
    validationTarget: "Role-scoped release surfaces",
    coverage: "Student, mentor, instructor, author, evaluator, support, and admin routes",
    evidence: "Accessibility scans run against role-scoped production routes instead of a demo all-role shell, keeping release validation aligned to authenticated user surfaces.",
    trace: "REQ-592:role-scoped-release-route-coverage"
  },
  {
    validationTarget: "Target validation",
    coverage: "npm run test:a11y plus full BuildLoop validation sequence",
    evidence: "REQ-592 target validation passes when the severity-gated accessibility test, rendered trace evidence assertions, and required typecheck, lint, test, accessibility, E2E, and build commands complete without regressions.",
    trace: "REQ-592:target-validation"
  }
];

export const frontendE2eSmokeTraceEvidence = [
  {
    validationTarget: "Frontend E2E smoke tests",
    coverage: "Role-scoped navigation, route ownership, workflow actions, and trace evidence assertions",
    evidence: "The frontend E2E smoke target exercises representative student, staff, support, evaluator, and admin routes without exposing cross-role production navigation.",
    trace: "REQ-572:frontend-e2e-smoke-suite"
  },
  {
    validationTarget: "Trace evidence assertions",
    coverage: "Browser-visible requirement evidence on route-owned surfaces",
    evidence: "Smoke tests assert rendered requirement evidence for core workflows so target validation remains tied to user-visible behavior.",
    trace: "REQ-572:trace-evidence-assertions"
  },
  {
    validationTarget: "Target validation",
    coverage: "npm run test:e2e plus full frontend validation sequence",
    evidence: "REQ-572 target validation passes when the frontend E2E smoke suite and the BuildLoop validation commands complete without route or workflow regressions.",
    trace: "REQ-572:target-validation"
  }
];

export const studentPerformanceBudgetTraceEvidence = [
  {
    validationTarget: "Critical student page performance budget",
    coverage: "Dashboard, degree plan, learning, course workspace, assessment center, notifications, resources, support, coaching reports, and content gateway routes",
    evidence: "The Playwright E2E suite measures critical student pages with browser Navigation Timing, Resource Timing, DOM size, JavaScript error, and cumulative layout shift budgets.",
    trace: "REQ-585:student-page-performance-budget"
  },
  {
    validationTarget: "Equivalent Lighthouse signals",
    coverage: "Page load timing, transferred resource weight, DOM complexity, runtime stability, and layout stability",
    evidence: "The budget check is an equivalent automated performance gate for the local Vite target where the Lighthouse dependency is not installed.",
    trace: "REQ-585:lighthouse-equivalent-budget"
  },
  {
    validationTarget: "Target validation",
    coverage: "npm run test:e2e plus full BuildLoop validation sequence",
    evidence: "REQ-585 target validation passes when the performance budget assertions and required typecheck, lint, test, accessibility, E2E, and build commands complete without regressions.",
    trace: "REQ-585:target-validation"
  }
];

export const performanceHardeningTraceEvidence = [
  {
    hardeningTarget: "Bounded server-state refetching",
    implementation: "createNightOwlQueryClient disables window-focus refetch storms while preserving retry and stale-time defaults for fresh server state.",
    evidence: "Unit tests assert the TanStack Query defaults that reduce redundant network work during tab focus changes.",
    trace: "REQ-624:bounded-server-state-refetching"
  },
  {
    hardeningTarget: "Deterministic frontend chunks",
    implementation: "Vite build output isolates React and TanStack dependencies into named manual chunks so stable vendor code can be cached independently from app code.",
    evidence: "Unit tests inspect apps/web/vite.config.ts for explicit React and TanStack manual chunk groups.",
    trace: "REQ-624:deterministic-frontend-chunks"
  },
  {
    hardeningTarget: "Production asset delivery",
    implementation: "The nginx web container compresses text assets, marks hashed build assets immutable, and keeps SPA HTML uncached so deployments avoid stale shells.",
    evidence: "Unit tests inspect infra/docker/web.nginx.conf for gzip, immutable asset caching, and no-store HTML headers.",
    trace: "REQ-624:production-asset-delivery"
  },
  {
    hardeningTarget: "Target validation",
    implementation: "REQ-624 validation is tied to the full BuildLoop target command set.",
    evidence: "Target validation passes when npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build complete without regressions.",
    trace: "REQ-624:target-validation"
  }
];

export const breadcrumbTraceEvidence = [
  {
    capability: "Role-scoped route hierarchy",
    evidence: "Breadcrumbs are derived from the authenticated role navigation map so students, staff, and administrators only receive route hierarchy for their own workspace.",
    trace: "REQ-437:role-scoped-breadcrumbs"
  },
  {
    capability: "Current page semantics",
    evidence: "The active breadcrumb renders as text with aria-current=\"page\" while ancestor crumbs remain links to route-owned workspace pages.",
    trace: "REQ-437:current-page-breadcrumb"
  },
  {
    capability: "Target validation",
    evidence: "Unit, browser, accessibility, and build targets validate breadcrumb rendering, route hierarchy, role scope, current-page semantics, and trace evidence.",
    trace: "REQ-437:target-validation"
  }
];

export const keyboardNavigationTraceEvidence = [
  {
    componentSurface: "Native action and navigation controls",
    keyboardSupport: "Tab focus with Enter or Space activation",
    evidence: "Shared buttons, role-scoped navigation links, form controls, and skip navigation remain native interactive elements so keyboard users can reach and activate primary workflows without pointer input.",
    trace: "REQ-428:native-control-keyboard-support"
  },
  {
    componentSurface: "Overlay menus and dialogs",
    keyboardSupport: "Trigger focus, menu-item arrow navigation, Escape dismissal, and focus return",
    evidence: "Dropdown menus and mobile navigation dialogs use Radix primitives for keyboard opening, internal focus movement, dismissal, and returning focus to the invoking trigger.",
    trace: "REQ-428:overlay-keyboard-support"
  },
  {
    componentSurface: "Tabs and scrollable regions",
    keyboardSupport: "Tab-list arrow navigation and focusable overflow regions",
    evidence: "Shared tabs preserve keyboard tab semantics for queue switching, and horizontal overflow tables expose focusable regions so keyboard users can pan dense data without a mouse.",
    trace: "REQ-428:tab-and-region-keyboard-support"
  },
  {
    componentSurface: "Target validation",
    keyboardSupport: "Unit and browser keyboard interaction checks",
    evidence: "Component tests and Playwright accessibility coverage validate keyboard operation for representative buttons, links, dropdown menus, tabs, popovers, skip navigation, and assessment workflow actions.",
    trace: "REQ-428:target-validation"
  },
  {
    componentSurface: "Critical student flows",
    keyboardSupport: "Tab traversal with Enter activation across route-owned workflows",
    evidence: "Playwright keyboard-only coverage tabs to and activates dashboard, degree plan, learning, courses, assessments, notifications, resources, support, coaching report, and content gateway navigation without pointer input.",
    trace: "REQ-587:student-critical-flow-keyboard-navigation"
  },
  {
    componentSurface: "Critical staff and admin flows",
    keyboardSupport: "Role-scoped Tab traversal with Enter activation",
    evidence: "Representative mentor, instructor, author, support, evaluator, and admin workflows are opened through role-scoped keyboard navigation while unauthorized all-role navigation remains absent.",
    trace: "REQ-587:staff-admin-critical-flow-keyboard-navigation"
  },
  {
    componentSurface: "Overlay and action flows",
    keyboardSupport: "Enter, Space, and Escape operation without pointer input",
    evidence: "Keyboard-only browser coverage opens and dismisses notification overlays, activates dashboard action buttons, and verifies focus remains on operable controls for critical workflows.",
    trace: "REQ-587:keyboard-action-and-overlay-validation"
  },
  {
    componentSurface: "REQ-587 target validation",
    keyboardSupport: "npm run test:a11y and full BuildLoop validation sequence",
    evidence: "REQ-587 target validation passes when the keyboard-only critical-flow Playwright test, trace evidence assertions, and required typecheck, lint, test, accessibility, E2E, and build commands complete without regressions.",
    trace: "REQ-587:target-validation"
  }
];

export const focusTrapValidationTraceEvidence = [
  {
    overlaySurface: "Admin audit record dialog",
    validationCoverage: "Tab and Shift+Tab focus containment",
    evidence: "Playwright accessibility coverage opens the audit record Dialog and verifies keyboard focus remains inside the active modal when tabbing forward and backward from the close control.",
    trace: "REQ-589:dialog-focus-trap-validation"
  },
  {
    overlaySurface: "Admin audit workflow sheet",
    validationCoverage: "Tab and Shift+Tab focus containment",
    evidence: "Playwright accessibility coverage opens the audit workflow Sheet and verifies keyboard focus remains inside the drawer dialog when tabbing forward and backward from the close control.",
    trace: "REQ-589:sheet-focus-trap-validation"
  },
  {
    overlaySurface: "REQ-589 target validation",
    validationCoverage: "npm run test:a11y, npm run test:e2e, and full BuildLoop validation sequence",
    evidence: "REQ-589 target validation passes when dialog and sheet focus-trap checks, trace evidence assertions, and required typecheck, lint, test, accessibility, E2E, and build commands complete without regressions.",
    trace: "REQ-589:target-validation"
  }
];

export const statusContrastValidationTraceEvidence = [
  {
    componentSurface: "Status badges",
    validationCoverage: "WCAG AA 4.5:1 text contrast across neutral, success, warning, danger, and info tones",
    evidence: "Shared Badge tones expose machine-verifiable foreground and background token pairs, and unit coverage validates every status badge tone meets the WCAG AA contrast threshold.",
    trace: "REQ-590:status-badge-contrast-validation"
  },
  {
    componentSurface: "Alerts",
    validationCoverage: "WCAG AA 4.5:1 text contrast across neutral, success, warning, danger, and info tones",
    evidence: "Shared Alert tones use the same semantic contrast contract as badges, with role-aware alert and status semantics preserved while contrast validation runs for each tone.",
    trace: "REQ-590:alert-contrast-validation"
  },
  {
    componentSurface: "REQ-590 target validation",
    validationCoverage: "npm run test plus full BuildLoop validation sequence",
    evidence: "REQ-590 target validation passes when contrast unit assertions, rendered trace evidence assertions, and required typecheck, lint, test, accessibility, E2E, and build commands complete without regressions.",
    trace: "REQ-590:target-validation"
  }
];

export const formErrorAnnouncementTraceEvidence = [
  {
    formControl: "Mentor follow-up task form",
    announcementTarget: "Assertive validation alert linked from invalid fields",
    evidence: "Required title, due date, and detail validation errors render in an aria-live alert and are referenced by invalid form controls.",
    trace: "REQ-217:mentor-task-error-announcement"
  },
  {
    formControl: "Mentor interaction note form",
    announcementTarget: "Assertive privacy validation alert linked from invalid fields",
    evidence: "Missing note and restricted-content validation errors render in an aria-live alert and are referenced by the note field.",
    trace: "REQ-217:mentor-note-error-announcement"
  },
  {
    formControl: "Assessment artifact upload forms",
    announcementTarget: "Assertive upload validation alert linked from file inputs",
    evidence: "Unsupported type, file size, incomplete package, and missing artifact errors render in aria-live alerts associated to the affected upload inputs.",
    trace: "REQ-217:artifact-upload-error-announcement"
  }
];

export const formErrorAnnouncementValidationTraceEvidence = [
  {
    validationSurface: "Invalid form controls",
    validationCoverage: "Active invalid inputs reference the announced error message",
    evidence: "Mentor task, mentor note, support intake, and artifact upload controls set aria-invalid and aria-errormessage when validation fails so assistive technology can resolve the announced error text from the invalid field.",
    trace: "REQ-591:invalid-field-error-association"
  },
  {
    validationSurface: "Error message live regions",
    validationCoverage: "Assertive atomic alert announcements",
    evidence: "Form validation failures render through the shared FormErrorAnnouncement alert, which uses role alert with aria-live assertive and aria-atomic true for immediate screen-reader announcement.",
    trace: "REQ-591:assertive-error-message-announcement"
  },
  {
    validationSurface: "REQ-591 target validation",
    validationCoverage: "npm run test, npm run test:a11y, npm run test:e2e, and full BuildLoop validation sequence",
    evidence: "REQ-591 target validation passes when unit, accessibility, and E2E assertions verify announced error messages, field associations, trace evidence, and the required validation commands complete without regressions.",
    trace: "REQ-591:target-validation"
  }
];

export const canonicalWorkflowEventTraceEvidence = [
  {
    actionGroup: "Required canonical workflow events",
    eventTypes: [...requiredCanonicalWorkflowEventTypes],
    traceFields: [...canonicalEventRequiredFields, "event_domain", "previous_state", "new_state", "payload"],
    evidence: "REQ-194 emits canonical workflow events for login, course open, learning unit start and complete, resource view, assessment scheduling, submission, result receipt, competency state change, mentor interaction, and support case creation through the shared canonical event stream.",
    trace: "REQ-194:canonical-workflow-events"
  },
  {
    actionGroup: "Canonical workflow event target validation",
    eventTypes: [...requiredCanonicalWorkflowEventTypes],
    traceFields: [...canonicalEventRequiredFields, "event_domain", "previous_state", "new_state", "payload"],
    evidence: "Target validation covers seeded canonical event coverage plus runtime emissions from login, learning activity, assessment lifecycle, competency updates, mentor outreach, and support intake workflows.",
    trace: "REQ-194:target-validation"
  }
];

export const academicActionAuditEvidence = [
  {
    actionGroup: "Assessment submission and results",
    eventTypes: ["assessment.eligibility_checked", "assessment.submitted", "assessment.result_received", "assessment.coaching_report_available"],
    traceFields: [...canonicalEventRequiredFields, "previous_state", "new_state", "reason"],
    evidence: "Assessment eligibility, submissions, evaluator results, and coaching reports are written as canonical audit events with event ID, event type, actor, subject, timestamp, source service, correlation ID, and schema-version metadata.",
    trace: "REQ-036:assessment-actions"
  },
  {
    actionGroup: "Competency and degree-plan changes",
    eventTypes: ["competency.state_changed", "degree_plan.course_added", "degree_plan.course_completed", "degree_plan.acceleration_requested"],
    traceFields: [...canonicalEventRequiredFields, "previous_state", "new_state", "reason"],
    evidence: "Competency state transitions and degree-plan changes are traceable from the admin event stream back to the initiating actor and affected academic record.",
    trace: "REQ-036:progress-actions"
  },
  {
    actionGroup: "Learning and mentoring activity",
    eventTypes: ["course.opened", "learning_unit.started", "learning_unit.completed", "resource.viewed", "mentor.student_contacted"],
    traceFields: [...canonicalEventRequiredFields, "previous_state", "new_state", "reason"],
    evidence: "Learning-resource activity and mentor contact actions share the same canonical audit contract, so academic support decisions can be reconstructed during review.",
    trace: "REQ-036:learning-support-actions"
  },
  {
    actionGroup: "Canonical audit event contract",
    eventTypes: ["assessment.result_received", "competency.state_changed", "integration.request_failed"],
    traceFields: [...canonicalEventRequiredFields, "previous_state", "new_state", "reason"],
    evidence: "REQ-224 audit events include actor, subject, action, timestamp, source system, correlation ID, previous state, new state, and an optional reason when the event explains a governed decision.",
    trace: "REQ-224:audit-event-required-fields"
  },
  {
    actionGroup: "Audit log foundation",
    eventTypes: ["assessment.result_received", "competency.state_changed", "degree_plan.course_completed"],
    traceFields: [...canonicalEventRequiredFields, "previous_state", "new_state", "reason", "trace"],
    evidence: "REQ-502 audit log foundation is backed by the API AuditEvent model with actor, subject, action, timestamp, source system, correlation ID, previous state, new state, reason, and trace metadata.",
    trace: "REQ-502:audit-log-foundation"
  },
  {
    actionGroup: "Event model foundation",
    eventTypes: ["student.dashboard_viewed", "assessment.submitted", "competency.state_changed"],
    traceFields: canonicalEventModelFoundation.fields,
    evidence: "REQ-504 event model foundation defines canonical event identity, domain, actor, subject, timestamp, source service, correlation ID, schema version, state transition, and payload fields for workflow event records.",
    trace: canonicalEventModelFoundation.trace
  },
  {
    actionGroup: "Immutable academic audit records",
    eventTypes: ["assessment.result_received", "competency.state_changed", "degree_plan.course_completed"],
    traceFields: [...canonicalEventRequiredFields, "previous_state", "new_state", "reason", "trace"],
    evidence: "REQ-370 academic audit records are append-only: application writes create new audit entries with trace metadata, while update and delete paths reject changes after creation.",
    trace: "REQ-370:immutable-academic-audit-records"
  },
  {
    actionGroup: "Canonical event required fields",
    eventTypes: ["student.dashboard_viewed", "assessment.submitted", "integration.request_failed"],
    traceFields: canonicalEventRequiredFields,
    evidence: "REQ-343 canonical events require event ID, event type, actor ID, subject ID, timestamp, source service, correlation ID, and schema version on every event emitted by the shared factory and schema.",
    trace: "REQ-343:canonical-event-required-fields"
  },
  {
    actionGroup: "Versioned canonical event schemas",
    eventTypes: ["student.dashboard_viewed", "assessment.submitted", "integration.request_failed"],
    traceFields: [...canonicalEventRequiredFields, "schema_id", "version_pattern", "compatibility", "definition_root"],
    evidence: `REQ-347 canonical events use ${canonicalEventSchemaContract.schemaId} version ${canonicalEventSchemaContract.version} with semantic major.minor.patch schema versions, ${canonicalEventSchemaContract.definitionRoot}, and documented compatibility rules for future event migrations.`,
    trace: canonicalEventSchemaContract.trace
  },
  {
    actionGroup: "Canonical event schema definitions",
    eventTypes: ["student.dashboard_viewed", "assessment.submitted", "integration.request_failed"],
    traceFields: [...canonicalEventRequiredFields, "event_domain", "previous_state", "new_state", "reason", "payload", "schema_definitions"],
    evidence: `REQ-385 canonical event schema definitions are published as ${canonicalEventSchemaDefinitions.map((definition) => `${definition.name} at ${definition.schemaPath}`).join("; ")} and cover identity metadata, transition state, reason, and payload contracts.`,
    trace: "REQ-385:event-schema-definitions"
  },
  {
    actionGroup: "Event schema foundation",
    eventTypes: ["student.dashboard_viewed", "assessment.submitted", "integration.request_failed"],
    traceFields: [...canonicalEventRequiredFields, ...canonicalEventSchemaFoundation.fields],
    evidence: `REQ-612 event schema foundation records ${canonicalEventSchemaFoundation.schemaName} ${canonicalEventSchemaFoundation.schemaVersion} at ${canonicalEventSchemaFoundation.schemaId}, ${canonicalEventSchemaFoundation.definitionRoot}, required field catalogs, event type/domain catalogs, protected field policy, compatibility policy, owner, and active-state metadata.`,
    trace: canonicalEventSchemaFoundation.trace
  },
  {
    actionGroup: "Append-only canonical events",
    eventTypes: ["course.opened", "assessment.submitted", "integration.request_failed"],
    traceFields: [...canonicalEventRequiredFields, "previous_state", "new_state", "payload"],
    evidence: "REQ-344 canonical event records are frozen when created, and runtime workflow event writes add new records through the shared append-only helper without updating or deleting existing events.",
    trace: "REQ-344:append-only-events"
  },
  {
    actionGroup: "Secret-free canonical events",
    eventTypes: ["student.logged_in", "notification.sent", "integration.request_failed"],
    traceFields: [...canonicalEventRequiredFields, "previous_state", "new_state", "reason", "payload"],
    evidence: "REQ-345 canonical events redact secret-bearing fields, credential assignments, bearer tokens, contact identifiers, and SSNs at the shared event factory before records are frozen or appended.",
    trace: "REQ-345:secret-free-events"
  },
  {
    actionGroup: "PII-minimized canonical events",
    eventTypes: ["student.logged_in", "mentor.student_contacted", "notification.sent"],
    traceFields: [...canonicalEventRequiredFields, "previous_state", "new_state", "reason", "payload"],
    evidence: "REQ-371 canonical events preserve governed actor and subject references while redacting or omitting direct PII such as contact details, names, birth dates, IP addresses, and user agents at the shared event factory.",
    trace: canonicalEventPiiMinimizationControls.trace
  },
  {
    actionGroup: "Replay-safe canonical event consumers",
    eventTypes: ["course.opened", "assessment.submitted", "notification.sent"],
    traceFields: [...canonicalEventRequiredFields, "idempotency_key", "replay_order", "skipped_event_ids"],
    evidence: "REQ-348 canonical event consumers can plan replays with oldest-to-newest ordering, event_id idempotency, and duplicate skipping so previously processed events are not applied again.",
    trace: canonicalEventReplayControls.trace
  },
  {
    actionGroup: "Generated workflow events and audit logs",
    eventTypes: ["assessment.submitted", "competency.state_changed", "integration.data_resync_requested", "integration.async_workflow_queued"],
    traceFields: [...canonicalEventRequiredFields, "event_domain", "previous_state", "new_state", "payload", "audit_log"],
    evidence: "REQ-525 workflow mutations create canonical events through the shared event factory and immediately derive matching administrator-visible audit log records with the same event type, actor, subject, source service, timestamp, and correlation ID.",
    trace: "REQ-525:events-and-audit-logs-generated"
  },
  {
    actionGroup: "Generated event target validation",
    eventTypes: ["assessment.submitted", "competency.state_changed"],
    traceFields: [...canonicalEventRequiredFields, "audit_log"],
    evidence: "Target validation passes when a workflow action appends at least one canonical event and one audit log entry, and each generated audit record can be matched back to its canonical event correlation metadata.",
    trace: "REQ-525:target-validation"
  },
  {
    actionGroup: "Generated event trace evidence",
    eventTypes: ["integration.data_resync_requested", "integration.async_workflow_queued"],
    traceFields: [...canonicalEventRequiredFields, "event_domain", "audit_log"],
    evidence: "REQ-525 trace evidence is rendered in the platform health audit evidence section and covered by tests that exercise stateful workflow event and audit-log generation.",
    trace: "REQ-525:trace-evidence"
  }
];

export const workflowEventAuditGenerationTraceEvidence = academicActionAuditEvidence.filter((item) =>
  item.trace.startsWith("REQ-525:")
);

export const studentJourneyObservability = [
  {
    journey: "Dashboard to next best action",
    owner: "Learner experience reliability",
    studentImpact: "Students can see current-term status and the next action needed to keep learning moving.",
    signals: ["student.dashboard_viewed", "degree_plan.viewed", "analytics freshness", "dashboard load"],
    serviceMetricOnlyGap: "Server uptime alone cannot show whether the learner dashboard is usable or stale.",
    slo: "95% of dashboard journeys show a current next action within 2 seconds",
    status: "Healthy",
    trace: "REQ-037:dashboard-journey"
  },
  {
    journey: "Assessment submission to evaluator result",
    owner: "Assessment journey telemetry",
    studentImpact: "Students can move from submitted artifacts to evaluator feedback, competency evidence, and course completion.",
    signals: ["assessment.submitted", "assessment.result_received", "assessment.coaching_report_available", "competency.state_changed"],
    serviceMetricOnlyGap: "API latency does not prove that submissions, evaluator decisions, and coaching reports completed end to end.",
    slo: "90% of performance assessment journeys receive an observable result or coaching report in target window",
    status: "Watch",
    trace: "REQ-037:assessment-journey"
  },
  {
    journey: "Support case to resolved learning access",
    owner: "Support journey telemetry",
    studentImpact: "Students with access, accommodation, or lab issues can be monitored from case creation through resolution.",
    signals: ["support.case_created", "support.case_resolved", "mentor.student_contacted", "integration.request_failed"],
    serviceMetricOnlyGap: "Queue depth and vendor failures do not reveal whether affected students regained learning access.",
    slo: "95% of access-blocking support journeys have owner, escalation, and resolution state visible",
    status: "Healthy",
    trace: "REQ-037:support-journey"
  }
];

export const staffAuthorizationScopes = {
  mentor: ["Assigned roster", "Degree plan summary", "Assessment blockers", "Support case status"],
  instructor: ["Assigned courses", "Instructional domains", "Assessment faculty teams", "Competency readiness", "Assessment status", "Course engagement metrics"],
  author: ["Curriculum blueprints", "Competency maps", "Learning resources", "Assessment alignment", "Accessibility review"],
  evaluator: ["Assigned submissions", "Rubric evidence", "Competency state updates"],
  support: ["Support cases", "Knowledge base", "Student support teams", "Assessment operations teams", "Student service contacts"],
  admin: [
    "Role assignments",
    "Academic operations administrator assignments",
    "Engineering maintenance team assignments",
    "DevOps platform operation assignments",
    "Data platform stewardship assignments",
    "Platform integration team assignments",
    "Academic calendar controls",
    "Enrollment exception queues",
    "Student support team assignments",
    "Assessment team assignments",
    "Integration health",
    "Platform reliability evidence",
    "Audit log",
    "Analytics model registry"
  ]
};

export const evaluatorQueue = [
  { id: "SUB-1042", course: "Cloud Architecture", age: "2h", rubric: "Architecture design task", status: "Ready" },
  { id: "SUB-1041", course: "Data Management", age: "5h", rubric: "SQL performance task", status: "Quality review" }
];

export const evaluatorQueueWorkflowValidation: EvaluatorQueueWorkflowValidation = {
  queueId: "performance-evaluator-queue",
  route: "/evaluator",
  targetValidation: "Passed",
  assignedSubmissionCount: 1,
  workflowSteps: [
    "Filter assigned submissions",
    "Open assigned review",
    "Review artifacts and rubric",
    "Record decision or revision"
  ],
  evidence: "The evaluator queue route lists assigned submissions, exposes status and type filters, preserves queue assignment evidence, and provides an Open review action for each evaluator-owned submission.",
  trace: "REQ-500:evaluator-queue-basic-workflow",
  targetValidationTrace: "REQ-500:target-validation"
};

export const evaluatorQueueWorkflowTraceEvidence = [
  {
    capability: "Evaluator queue basic workflow",
    evidence: "Evaluator role opens the queue route with assigned submission count, filters, triage signals, queue assignment details, and review actions without exposing other role workflows.",
    trace: "REQ-500:evaluator-queue-basic-workflow"
  },
  {
    capability: "Evaluator queue target validation",
    evidence: "Target validation passes when the evaluator queue has an evaluator-scoped route, at least one assigned submission, queue assignment evidence, and an Open review action.",
    trace: "REQ-500:target-validation"
  },
  {
    capability: "Evaluator queue trace evidence",
    evidence: "The queue route renders REQ-500 workflow evidence alongside the existing assigned-submission and evaluator workbench trace records.",
    trace: "REQ-500:trace-evidence"
  }
];

export const evaluatorWorkbenchTraceEvidence = [
  {
    capability: "Evaluator workbench screen",
    evidence: "Evaluator role opens a dedicated workbench with assigned review counts, queue filters, active rubric review, and decision actions.",
    trace: "REQ-148:evaluator-workbench-screen"
  },
  {
    capability: "Evaluation triage",
    evidence: "Workbench summarizes ready queue, revision-needed work, rubric completion, and age of assigned performance assessment submissions.",
    trace: "REQ-148:evaluation-triage"
  },
  {
    capability: "Decision controls",
    evidence: "Evaluator can update structured rubric scores, inspect competency evidence and audit trails, then request revision or finalize the result.",
    trace: "REQ-148:rubric-decision-controls"
  },
  {
    capability: "Evaluator result outcomes",
    evidence: "Evaluator result ingestion accepts and records the allowed final outcomes: passed, revision needed, not passed, and escalated.",
    trace: "REQ-154:evaluator-result-outcomes"
  },
  {
    capability: "Required double or quality review",
    evidence: "Evaluator workflow blocks final result delivery when a submission requires double-review or quality review until the assigned independent reviewer records a completed decision.",
    trace: "REQ-155:required-quality-review"
  },
  {
    capability: "Evaluator timing, status, and outcome",
    evidence: "Evaluator review records assignment time, review start time, completion time, elapsed minutes, current review status, and final outcome for each submission decision.",
    trace: "REQ-156:evaluator-timing-status-outcome"
  }
];

export const evaluatorAssignedSubmissionQueueTraceEvidence = [
  {
    capability: "Assigned submission queue",
    evidence: "Evaluator workbench lists only evaluator-scoped assessment submissions with queue assignment, status, student, course, rubric, submitted time, and review action.",
    trace: "REQ-149:assigned-submission-queue"
  },
  {
    capability: "Assigned queue access enforcement",
    evidence: "Evaluator evidence review is authorized against the queue assignment ledger so evaluators can only open or flag submissions for students in their assigned review queue.",
    trace: "REQ-157:evaluator-assigned-queue-access"
  }
];

export const evaluatorArtifactAccessTraceEvidence = [
  {
    capability: "Secure evaluator artifact opening",
    evidence: "Evaluator workbench exposes submitted artifacts only as malware-scanned, encrypted records opened through short-lived signed URLs with evaluator role context and artifact-open audit event metadata.",
    trace: "REQ-150:secure-artifact-open"
  }
];

export const evaluatorFeedbackTraceEvidence = [
  {
    capability: "Structured evaluator feedback",
    evidence: "Evaluator review includes structured feedback fields for strengths, improvement areas, competency impact, and next steps before a result is finalized or revision is requested.",
    trace: "REQ-152:structured-feedback"
  },
  {
    capability: "Narrative evaluator feedback",
    evidence: "Evaluator review includes a narrative feedback field that can be updated independently from rubric scores and carried into student-facing evaluation guidance.",
    trace: "REQ-152:narrative-feedback"
  },
  {
    capability: "Evaluator feedback persistence",
    evidence: "Structured and narrative feedback updates are saved with evaluator identity, timestamp, audit trail evidence, and the REQ-152 feedback trace.",
    trace: "REQ-152:evaluator-feedback"
  }
];

export const evaluatorSubmissionIntegrityTraceEvidence = [
  {
    capability: "Submission integrity flag",
    evidence: "Evaluator review includes an action to flag authorship, artifact, proctoring, or policy concerns before a result is finalized.",
    trace: "REQ-153:submission-integrity-concern"
  },
  {
    capability: "Integrity review audit",
    evidence: "Flagging a concern stores evaluator, category, severity, reason, required action, status, timestamp, and assessment.integrity_concern_flagged audit evidence.",
    trace: "REQ-153:integrity-review-audit"
  }
];

export const rubricEvaluatorTraceEvidence = [
  {
    capability: "Rubric evaluator",
    evidence: "Evaluator workflow calculates rubric totals, completion, decision recommendation, validation status, blockers, and evidence from the current criterion scores.",
    trace: "REQ-459:rubric-evaluator"
  },
  {
    capability: "Rubric evaluator target validation",
    evidence: "Rubric evaluation passes only when every criterion has a score, feedback, competency mapping, and a complete quality-review gate when one is required.",
    trace: "REQ-459:target-validation"
  },
  {
    capability: "Rubric evaluator trace evidence",
    evidence: "The evaluator rubric route renders REQ-459 trace evidence alongside the active submission decision summary.",
    trace: "REQ-459:trace-evidence"
  }
];

export const evaluatorSubmissionScoringValidation = {
  submissionId: "SUB-1042",
  route: "/evaluator/rubrics",
  scoreAction: "Update rubric dimension score",
  targetValidation: "Passed",
  evidence: "Evaluator can score the active assigned submission by updating a rubric dimension score; the scoring action recalculates rubric status, analytics, review state, and audit evidence.",
  trace: "REQ-522:evaluator-score-submission",
  targetValidationTrace: "REQ-522:target-validation"
} as const;

export const evaluatorSubmissionScoringTraceEvidence = [
  {
    capability: "Evaluator scores submission",
    evidence: "The evaluator rubric route exposes score inputs for each criterion on the assigned submission and persists changed scores through the structured rubric scoring workflow.",
    trace: "REQ-522:evaluator-score-submission"
  },
  {
    capability: "Evaluator scoring target validation",
    evidence: "Target validation passes when an assigned evaluator can update a submission score, the review moves into In Review, rubric analytics are refreshed, and assessment.rubric_scored audit evidence is recorded.",
    trace: "REQ-522:target-validation"
  },
  {
    capability: "Evaluator scoring trace evidence",
    evidence: "The evaluator rubric screen renders REQ-522 evidence next to the active scoring controls so the scoring workflow is traceable from the product surface.",
    trace: "REQ-522:trace-evidence"
  }
];

function artifactSecurityRecord(submissionId: string, artifactName: string): ArtifactSecurityRecord {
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

function createRubricAnalyticsResults(input: {
  assessmentId: string;
  courseId: string;
  criteria: RubricCriterion[];
  resultState: AssessmentSubmissionStatus;
  rubric: string;
  scoredAt: string;
  sourceEvent: RubricAnalyticsResult["sourceEvent"];
  studentName: string;
  submissionId: string;
}): RubricAnalyticsResult[] {
  return input.criteria.map((criterion, index) => ({
    submissionId: input.submissionId,
    assessmentId: input.assessmentId,
    courseId: input.courseId,
    studentName: input.studentName,
    rubric: "Assessment rubric",
    criterionId: `criterion-${index + 1}`,
    criterionLabel: "Assessment criterion",
    competency: criterion.competency,
    score: criterion.score,
    maxScore: criterion.maxScore,
    status: criterion.status,
    resultState: input.resultState,
    scoredAt: input.scoredAt,
    sourceEvent: input.sourceEvent,
    trace: "REQ-158:rubric-results-analytics",
    privacyTrace: "REQ-375:assessment-item-details-redacted"
  }));
}

const architectureRubricCriteria: RubricCriterion[] = [
  {
    id: "resilient-workloads",
    label: "Design resilient workloads",
    competency: "cloud.resilience",
    score: 3,
    maxScore: 4,
    status: "Meets",
    feedback: "The design includes multi-zone redundancy and recovery targets."
  },
  {
    id: "managed-services",
    label: "Select managed services",
    competency: "cloud.managed-services",
    score: 3,
    maxScore: 4,
    status: "Meets",
    feedback: "Service choices align to operational needs and cost constraints."
  },
  {
    id: "tradeoffs",
    label: "Document tradeoffs",
    competency: "cloud.tradeoffs",
    score: 2,
    maxScore: 4,
    status: "Approaching",
    feedback: "Add clearer failure-mode reasoning for the data tier."
  }
];

export const assessmentSubmissions: AssessmentSubmission[] = [
  {
    id: "SUB-1042",
    assessmentId: "pa-cloud",
    studentName: student.name,
    courseId: "cloud-architecture",
    course: "Cloud Architecture",
    type: "Performance",
    status: "Ready for Evaluation",
    eligibility: "Eligible: all learning resources complete and artifacts uploaded",
    assignedEvaluator: "Priya Shah",
    evaluatorQueueAssignment: {
      queueId: "performance-evaluator-queue",
      queueName: "Performance evaluator queue",
      assignedAt: "2026-07-02 10:12 AM ET",
      assignedEvaluator: "Priya Shah",
      assignmentReason: "Complete performance artifact package passed validation and is ready for rubric review.",
      status: "Queued for evaluator review",
      trace: "REQ-112:evaluator-queue-assignment"
    },
    evaluatorReviewTracking: {
      assignedAt: "2026-07-02 10:12 AM ET",
      startedAt: "2026-07-02 11:05 AM ET",
      status: "Quality Review Required",
      outcome: "Pending",
      trace: "REQ-156:evaluator-timing-status-outcome"
    },
    submittedAt: "2026-07-02 10:12 AM ET",
    artifacts: ["architecture-diagram.pdf", "tradeoff-analysis.docx"],
    artifactSecurity: [
      artifactSecurityRecord("SUB-1042", "architecture-diagram.pdf"),
      artifactSecurityRecord("SUB-1042", "tradeoff-analysis.docx")
    ],
    submissionVersions: [
      {
        versionNumber: 1,
        submittedAt: "2026-07-02 10:12 AM ET",
        submittedBy: "student:Avery",
        status: "Ready for Evaluation",
        artifactRefs: ["architecture-diagram.pdf", "tradeoff-analysis.docx"],
        sourceRef: "SUB-1042",
        correlationId: "submission-1042-v1",
        changeReason: "Initial complete performance assessment artifact package submitted.",
        trace: "REQ-117:submission-version-history"
      }
    ],
    rubric: "Architecture design task",
    rubricCriteria: architectureRubricCriteria,
    rubricAnalyticsResults: createRubricAnalyticsResults({
      assessmentId: "pa-cloud",
      courseId: "cloud-architecture",
      criteria: architectureRubricCriteria,
      resultState: "Ready for Evaluation",
      rubric: "Architecture design task",
      scoredAt: "2026-07-02T15:05:00Z",
      sourceEvent: "assessment.rubric_scored",
      studentName: student.name,
      submissionId: "SUB-1042"
    }),
    evaluatorFeedback: {
      structured: [
        {
          id: "strengths",
          label: "Strengths",
          value: "Resilient architecture pattern is clearly justified; managed service selection aligns to constraints.",
          trace: "REQ-152:structured-feedback"
        },
        {
          id: "improvement_areas",
          label: "Improvement areas",
          value: "Clarify data-tier failure modes and connect each tradeoff to rubric evidence.",
          trace: "REQ-152:structured-feedback"
        },
        {
          id: "competency_impact",
          label: "Competency impact",
          value: "cloud.tradeoffs remains under review until failure-mode reasoning is strengthened.",
          trace: "REQ-152:structured-feedback"
        },
        {
          id: "next_steps",
          label: "Next steps",
          value: "Revise the tradeoff analysis, update the architecture diagram, and resubmit the artifact package.",
          trace: "REQ-152:structured-feedback"
        }
      ],
      narrative: "Your design shows strong resilience and service-selection reasoning. The remaining gap is the data-tier failure-mode explanation, especially how the selected recovery pattern behaves under partial regional degradation.",
      updatedBy: "Priya Shah",
      updatedAt: "2026-07-02 11:20 AM ET",
      trace: "REQ-152:evaluator-feedback"
    },
    studentFeedback: {
      acknowledgementStatus: "Needs acknowledgement",
      availableAt: "2026-07-02 11:20 AM ET",
      deliveryChannel: "Student portal",
      feedbackSource: "Evaluator review",
      nextAction: "Acknowledge the evaluator feedback, revise the tradeoff analysis, and resubmit the artifact package.",
      studentSummary: "Evaluator feedback is ready with strengths, improvement areas, competency impact, and revision guidance.",
      trace: "REQ-271:student-feedback",
      availabilityTrace: "REQ-277:available-feedback-visibility"
    },
    integrityConcerns: [],
    requiredReview: {
      id: "QR-1042",
      reviewType: "Quality review",
      required: true,
      status: "Required",
      trigger: "High-impact performance assessment sample selected by quality policy before final result delivery.",
      assignedReviewer: "Nadia Patel",
      reviewerRole: "Quality reviewer",
      independenceRule: "Reviewer must be separate from the assigned evaluator and cannot alter the original rubric scores.",
      evidence: [
        "Rubric score total and criterion feedback are complete",
        "Competency impact is documented",
        "No open integrity concern blocks quality review"
      ],
      auditEvents: ["assessment.quality_review_required"],
      trace: "REQ-155:required-quality-review"
    },
    coachingReport: {
      summary: "Evaluator feedback is available for the Cloud Architecture performance task.",
      strengths: ["Resilient architecture pattern is clearly justified", "Managed service selection is appropriate"],
      improvementAreas: ["Document tradeoffs"],
      nextSteps: ["Clarify data-tier failure modes", "Link each tradeoff to a rubric requirement"],
      recommendations: [
        {
          type: "learning_unit",
          title: "Cost, reliability, and operations tradeoffs",
          detail: "Revisit the Cloud Architecture unit before revising the data-tier failure-mode evidence."
        },
        {
          type: "resource",
          title: "Competency evidence review guide",
          detail: "Use the evidence guide to link each revision to the required competency evidence."
        },
        {
          type: "instructor_support",
          title: "Cloud architecture instructor review",
          detail: "Ask an instructor to review the revised evidence plan before resubmission."
        },
        {
          type: "study_action",
          title: "Focused revision block",
          detail: "Schedule a study block to update the diagram and tradeoff analysis before resubmitting."
        }
      ]
    },
    competencyEvidence: [
      { competency: "Design resilient workloads", state: "Under Review", source: "SUB-1042" },
      { competency: "Select managed services", state: "Under Review", source: "SUB-1042" },
      { competency: "Document tradeoffs", state: "Ready", source: "SUB-1042" }
    ],
    courseState: "Assessment in Progress",
    auditTrail: ["assessment.submitted", "assessment.evaluator_queue_assigned", "assessment.eligibility_checked", "competency.state_changed"]
  }
];

export const assessmentInProgressValidations: AssessmentInProgressValidation[] = assessmentSubmissions
  .filter((submission) => submission.courseState === "Assessment in Progress")
  .map((submission) => ({
    id: `assessment-in-progress-${submission.id}`,
    assessmentId: submission.assessmentId,
    submissionId: submission.id,
    course: submission.course,
    courseState: "Assessment in Progress" as const,
    assessmentStatus: submission.status,
    validationOutcome: "Assessment in Progress" as const,
    targetValidation: "Passed" as const,
    activeWorkflowSignals: submission.auditTrail,
    currentStudentAction: submission.studentFeedback?.nextAction ?? "Monitor evaluator review and respond to any requested action.",
    evidence: `${submission.course} has active submission ${submission.id}, ${submission.status.toLowerCase()} assessment status, evaluator workflow evidence, and audit trail signals showing assessment work is in progress.`,
    trace: "REQ-467:assessment-in-progress" as const
  }));

export const assessmentInProgressTraceEvidence = [
  {
    capability: "Assessment in Progress validation",
    evidence: "Assessment Center records Assessment in Progress only for assessment submissions with the canonical course state, active submission status, evaluator workflow context, and passed target validation.",
    trace: "REQ-467:assessment-in-progress"
  },
  {
    capability: "Assessment in Progress target validation",
    evidence: "Assessment in Progress evidence exposes submission ID, active workflow signals, current assessment status, and the student's current action while keeping the workflow on the student Assessment route.",
    trace: "REQ-467:target-validation"
  }
];

export const assessmentStatusBadgeRecords: AssessmentStatusBadgeRecord[] = assessments.map((assessment) => ({
  id: `assessment-status-badge-${assessment.id}`,
  assessmentId: assessment.id,
  course: assessment.course,
  assessmentType: assessment.type,
  status: assessment.status,
  badgeLabel: `${assessment.course} assessment status: ${assessment.status}`,
  studentMeaning: `${assessment.type} assessment status is ${assessment.status.toLowerCase()}.`,
  nextAction: assessment.action,
  targetValidation: "Passed",
  trace: "REQ-442:assessment-status-badge"
}));

export const assessmentStatusBadgeTraceEvidence = [
  {
    capability: "Assessment status badge",
    evidence: "Assessment Center renders a semantic status badge for every student-visible assessment record, using the canonical assessment status and learner-facing next action.",
    trace: "REQ-442:assessment-status-badge"
  },
  {
    capability: "Assessment status badge target validation",
    evidence: "Target validation passes when every visible assessment has a badge label, canonical status, assessment type, next action, and REQ-442 trace evidence.",
    trace: "REQ-442:target-validation"
  }
];

export const studentEligibleAssessmentActions: StudentEligibleAssessmentAction[] = [
  ...assessments
    .map((assessment) => ({
      assessment,
      schedulingEligibility: checkObjectiveAssessmentSchedulingEligibility(assessment)
    }))
    .filter(({ assessment, schedulingEligibility }) =>
      assessment.type === "Objective" &&
      schedulingEligibility?.schedulingPermitted === true
    )
    .map(({ assessment, schedulingEligibility }) => ({
      id: `eligible-action-${assessment.id}`,
      assessmentId: assessment.id,
      course: assessment.course,
      assessmentType: "Objective" as const,
      actionKind: "Schedule" as const,
      actionLabel: assessment.schedulingWorkflow ? `Schedule through ${assessment.schedulingWorkflow.vendor}` : "Schedule assessment",
      eligibilitySource: "Assessment eligibility" as const,
      immediateFeedback: "Scheduling request submitted. Appointment confirmation and proctoring instructions are shown immediately in this session.",
      immediateFeedbackTrace: "REQ-595:immediate-assessment-action-feedback" as const,
      targetValidation: "Passed" as const,
      validationBasis: schedulingEligibility?.reason ?? "Objective assessment scheduling is allowed.",
      workflowEvidence: "The student-facing scheduling button is enabled after objective scheduling eligibility passes.",
      trace: "REQ-276:eligible-assessment-action" as const
    })),
  ...assessmentSubmissions
    .filter((submission) => submission.type === "Performance" && submission.eligibility.startsWith("Eligible"))
    .map((submission) => ({
      id: `eligible-action-${submission.id}`,
      assessmentId: submission.assessmentId,
      course: submission.course,
      assessmentType: "Performance" as const,
      actionKind: "Submit" as const,
      actionLabel: "Submit performance artifacts",
      eligibilitySource: "Submission eligibility" as const,
      immediateFeedback: "Artifact submission started. The assessment action confirms receipt immediately and routes the package to evaluator review.",
      immediateFeedbackTrace: "REQ-595:immediate-assessment-action-feedback" as const,
      performanceSubmissionBudget: performanceSubmissionPerformanceEvidenceBySubmissionId.get(submission.id),
      targetValidation: "Passed" as const,
      validationBasis: submission.eligibility,
      workflowEvidence: "The student-facing artifact upload enables submission after a complete, validated performance artifact package is selected.",
      trace: "REQ-276:eligible-assessment-action" as const
    }))
];

export const studentEligibleAssessmentActionTraceEvidence = [
  {
    capability: "Eligible assessment action",
    evidence: "Assessment Center exposes schedule or submit actions only for student assessment records whose eligibility source has passed target validation.",
    trace: "REQ-276:eligible-assessment-action"
  },
  {
    capability: "Eligible schedule or submit workflow",
    evidence: "Eligible objective assessments route to vendor scheduling, while eligible performance submissions route to artifact validation and evaluator submission.",
    trace: "REQ-276:schedule-or-submit-when-eligible"
  }
];

export const assessmentActionImmediateFeedbackTraceEvidence = [
  {
    capability: "Immediate assessment action feedback",
    evidence: "Assessment Center action submissions update an in-session status message immediately after the student schedules an objective assessment or starts a performance artifact submission.",
    trace: "REQ-595:immediate-assessment-action-feedback"
  },
  {
    capability: "Immediate assessment action target validation",
    evidence: "Target validation passes when every eligible assessment action has learner-facing feedback metadata and the student route renders the feedback through an aria-live status after submission.",
    trace: "REQ-595:target-validation"
  }
];

export const performanceAssessmentSubmissionPerformanceTraceEvidence = [
  {
    capability: "Performance assessment submission budget",
    evidence: "The student performance assessment submission path records a target budget, observed p95, instrumentation basis, and passed target validation for artifact validation through evaluator-ready state update.",
    trace: "REQ-605:performance-assessment-submission"
  },
  {
    capability: "Performance submission target validation",
    evidence: "Target validation passes when the Assessment Center renders the submission budget evidence on the eligible performance action and the performance workflow submission step.",
    trace: "REQ-605:target-validation"
  },
  {
    capability: "Performance submission trace evidence",
    evidence: "REQ-605 coverage is recorded in BuildLoop requirement traceability with unit, browser, README, and Assessment Center evidence.",
    trace: "REQ-605:trace-evidence"
  }
];

export const facultyEvidenceTraceEvidence = [
  {
    capability: "Detailed evidence",
    evidence: "Faculty evidence review shows source references, artifacts, competencies, and current competency states for assigned learners.",
    trace: "REQ-066:detailed-evidence"
  },
  {
    capability: "Attempts and rubric results",
    evidence: "Faculty can inspect assessment attempts alongside rubric criteria, scores, statuses, and criterion-level feedback.",
    trace: "REQ-066:attempts-rubric-results"
  },
  {
    capability: "Attempt history",
    evidence: "Faculty review exposes a chronological attempt history with attempt number, outcome, evidence reference, reviewer action, decision timestamp, and remediation context.",
    trace: "REQ-274:attempt-history"
  },
  {
    capability: "Historical state changes",
    evidence: "Faculty review includes the actor, timestamp, action, previous state, new state, and reason for historical evidence state changes.",
    trace: "REQ-066:historical-state-changes"
  }
];

export const facultyEvidenceDetails: FacultyEvidenceDetail[] = assessmentSubmissions.map((submission) => ({
  id: submission.id,
  studentName: submission.studentName,
  course: submission.course,
  assessment: submission.rubric,
  evidence: {
    sourceRef: submission.id,
    artifacts: submission.artifacts,
    competencies: submission.competencyEvidence.map((evidence) => evidence.competency),
    currentStates: submission.competencyEvidence.map((evidence) => evidence.state)
  },
  attempts: [
    {
      attemptNumber: 1,
      status: submission.status,
      submittedAt: submission.submittedAt,
      resultSource: submission.type === "Performance" ? "assessment-vendor-rubric" : "objective-assessment-vendor"
    }
  ],
  attemptHistory:
    submission.id === "SUB-1042"
      ? [
          {
            attemptNumber: 1,
            outcome: "Revision Needed",
            submittedAt: "2026-06-24 8:05 PM ET",
            decidedAt: "2026-06-25 11:40 AM ET",
            evidenceRef: "SUB-0988",
            reviewer: "evaluator:Mina Chen",
            action: "Revision requested",
            remediation: "Add managed-service tradeoff evidence and diagram recovery targets."
          },
          {
            attemptNumber: 2,
            outcome: submission.status,
            submittedAt: submission.submittedAt,
            decidedAt: "Pending evaluator finalization",
            evidenceRef: submission.id,
            reviewer: "assessment-faculty:Cloud team",
            action: "Revision submitted",
            remediation: "Updated artifacts attached to the second attempt for rubric review."
          }
        ]
      : [
          {
            attemptNumber: 1,
            outcome: submission.status,
            submittedAt: submission.submittedAt,
            decidedAt: "Pending evaluator finalization",
            evidenceRef: submission.id,
            reviewer: submission.type === "Performance" ? "assessment-faculty:Security team" : "objective-assessment-vendor",
            action: "Initial submission",
            remediation: "No prior remediation recorded for this assessment."
          }
        ],
  rubricResults: submission.rubricCriteria.map((criterion) => ({
    criterion: criterion.label,
    competency: criterion.competency,
    score: criterion.score,
    maxScore: criterion.maxScore,
    status: criterion.status,
    feedback: criterion.feedback
  })),
  stateChanges: [
    {
      timestamp: "2026-07-02 10:12 AM ET",
      actor: "student:Avery",
      action: "assessment.submitted",
      previousState: "Ready for Assessment",
      newState: "Assessment in Progress",
      reason: "Student submitted required assessment artifacts."
    },
    {
      timestamp: "2026-07-02 10:13 AM ET",
      actor: "system:assessment",
      action: "assessment.eligibility_checked",
      previousState: "Eligible",
      newState: "Ready for Evaluation",
      reason: "Eligibility, artifact, and course-state checks passed."
    },
    {
      timestamp: "2026-07-02 10:14 AM ET",
      actor: "system:competency",
      action: "competency.state_changed",
      previousState: "Ready",
      newState: "Under Review",
      reason: "Submitted evidence requires evaluator rubric review."
    }
  ]
}));

export const canonicalEvents: CanonicalEvent[] = [
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000001",
    eventType: "student.logged_in",
    actorId: "student:Avery",
    subjectId: "session:current",
    timestamp: "2026-07-02T13:48:00Z",
    sourceService: "night-owl-web",
    correlationId: "seed-session-001"
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000002",
    eventType: "student.dashboard_viewed",
    actorId: "student:Avery",
    subjectId: "dashboard:student",
    timestamp: "2026-07-02T13:49:00Z",
    sourceService: "night-owl-web",
    correlationId: "seed-session-001"
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000003",
    eventType: "course.opened",
    actorId: "student:Avery",
    subjectId: "course:cloud-architecture",
    timestamp: "2026-07-02T14:00:00Z",
    sourceService: "night-owl-web",
    correlationId: "seed-learning-001",
    payload: { course_code: "D338", progress_percent: 82 }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000004",
    eventType: "learning_unit.started",
    actorId: "student:Avery",
    subjectId: "unit:cloud-resilience",
    timestamp: "2026-07-02T14:02:00Z",
    sourceService: "open-edx-adapter",
    correlationId: "seed-learning-001"
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000005",
    eventType: "learning_unit.completed",
    actorId: "student:Avery",
    subjectId: "unit:cloud-resilience",
    timestamp: "2026-07-02T14:10:00Z",
    sourceService: "open-edx-adapter",
    correlationId: "seed-learning-001",
    payload: { completion_percent: 100 }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000006",
    eventType: "resource.viewed",
    actorId: "student:Avery",
    subjectId: "resource:architecture-rubric",
    timestamp: "2026-07-02T14:11:00Z",
    sourceService: "open-edx-adapter",
    correlationId: "seed-learning-001"
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000020",
    eventType: "practice_activity.attempted",
    actorId: "student:Avery",
    subjectId: "resource:shell-practice",
    timestamp: "2026-07-02T14:11:15Z",
    sourceService: "open-edx-adapter",
    correlationId: "seed-learning-002",
    payload: { course_id: "linux-foundations", unit_id: "users-services", attempt_number: 1 }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000007",
    eventType: "assessment.scheduled",
    actorId: "student:Avery",
    subjectId: "assessment:oa-linux",
    timestamp: "2026-07-02T14:11:30Z",
    sourceService: "assessment-vendor-adapter",
    correlationId: "seed-assessment-001"
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000021",
    eventType: "notification.sent",
    actorId: "system",
    subjectId: "student:Avery",
    timestamp: "2026-07-02T14:11:31Z",
    sourceService: "notification-service",
    correlationId: "seed-assessment-001",
    payload: { assessment_id: "oa-linux", channel: "student_portal", notification_kind: "assessment_confirmation" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000018",
    eventType: "assessment.eligibility_checked",
    actorId: "assessment-ops:Jordan",
    subjectId: "assessment:pa-cloud",
    timestamp: "2026-07-02T14:11:45Z",
    sourceService: "assessment-vendor-adapter",
    correlationId: "seed-assessment-002",
    payload: { eligible: true, policy_gate: "artifacts_uploaded" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000008",
    eventType: "assessment.submitted",
    actorId: "student:Avery",
    subjectId: "SUB-1042",
    timestamp: "2026-07-02T14:12:00Z",
    sourceService: "assessment-vendor-adapter",
    correlationId: "seed-assessment-002",
    payload: { assessment_id: "pa-cloud", attempt_number: 1 }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000009",
    eventType: "assessment.result_received",
    actorId: "evaluator:Priya",
    subjectId: "assessment:oa-linux",
    timestamp: "2026-07-02T14:12:30Z",
    sourceService: "assessment-vendor-adapter",
    correlationId: "seed-assessment-003",
    payload: { normalized_score: 88, passed: true, signal_kind: "official_result" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000019",
    eventType: "assessment.coaching_report_available",
    actorId: "system",
    subjectId: "SUB-1042",
    timestamp: "2026-07-02T14:12:45Z",
    sourceService: "night-owl-api",
    correlationId: "seed-assessment-003",
    payload: { report_type: "rubric_feedback", evaluator_visible: true }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000010",
    eventType: "competency.state_changed",
    actorId: "system",
    subjectId: "cloud.resilience",
    timestamp: "2026-07-02T14:13:00Z",
    sourceService: "night-owl-api",
    correlationId: "seed-progress-001",
    previousState: { competency: "cloud.resilience", status: "Under Review" },
    newState: { competency: "cloud.resilience", status: "Demonstrated" },
    payload: { from_state: "under_review", to_state: "demonstrated" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000011",
    eventType: "mentor.student_contacted",
    actorId: "mentor:Morgan",
    subjectId: "student:Avery",
    timestamp: "2026-07-01T18:30:00Z",
    sourceService: "mentor-workbench",
    correlationId: "seed-mentor-001",
    payload: { response_required: false }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000012",
    eventType: "support.case_created",
    actorId: "student:Avery",
    subjectId: "case:assessment-access",
    timestamp: "2026-07-01T19:04:00Z",
    sourceService: "support-workbench",
    correlationId: "seed-support-001"
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000013",
    eventType: "integration.request_failed",
    actorId: "system",
    subjectId: "integration:proctoring",
    timestamp: "2026-07-02T14:14:00Z",
    sourceService: "platform-health",
    correlationId: "seed-integration-001",
    payload: { status_code: 503, retryable: true }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000014",
    eventType: "degree_plan.course_added",
    actorId: "mentor:Morgan",
    subjectId: "course:linux-foundations",
    timestamp: "2026-06-01T14:00:00Z",
    sourceService: "night-owl-api",
    correlationId: "seed-progress-002",
    previousState: { courseId: "linux-foundations", course: "Linux Foundations", status: "Planned", term: "Next term" },
    newState: { courseId: "linux-foundations", course: "Linux Foundations", status: "Active", term: "Current term" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000015",
    eventType: "degree_plan.course_completed",
    actorId: "system",
    subjectId: "course:network-security",
    timestamp: "2026-05-28T20:30:00Z",
    sourceService: "night-owl-api",
    correlationId: "seed-progress-003",
    previousState: { courseId: "network-security", course: "Network and Security Foundations", status: "Active", term: "Completed" },
    newState: { courseId: "network-security", course: "Network and Security Foundations", status: "Completed", term: "Completed" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000016",
    eventType: "degree_plan.viewed",
    actorId: "student:Avery",
    subjectId: "student:Avery",
    timestamp: "2026-06-20T17:10:00Z",
    sourceService: "night-owl-web",
    correlationId: "seed-progress-004"
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000017",
    eventType: "degree_plan.acceleration_requested",
    actorId: "student:Avery",
    subjectId: "course:cloud-operations",
    timestamp: "2026-07-02T15:00:00Z",
    sourceService: "night-owl-web",
    correlationId: "seed-progress-005",
    previousState: { courseId: "cloud-operations", course: "Cloud Operations", status: "Planned", term: "Next term" },
    newState: { courseId: "cloud-operations", course: "Cloud Operations", status: "Planned", term: "Current term acceleration", requestStatus: "Pending" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000022",
    eventType: "notification.sent",
    actorId: "system",
    subjectId: "student:Avery",
    timestamp: "2026-07-02T14:12:31Z",
    sourceService: "notification-service",
    correlationId: "seed-assessment-003",
    payload: { assessment_id: "oa-linux", channel: "student_portal", notification_kind: "result_availability" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000023",
    eventType: "notification.sent",
    actorId: "system",
    subjectId: "student:Avery",
    timestamp: "2026-07-02T14:12:46Z",
    sourceService: "notification-service",
    correlationId: "seed-assessment-003",
    payload: { submission_id: "SUB-1042", channel: "student_portal", notification_kind: "evaluator_feedback" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000024",
    eventType: "notification.sent",
    actorId: "system",
    subjectId: "student:Avery",
    timestamp: "2026-07-01T18:30:05Z",
    sourceService: "notification-service",
    correlationId: "seed-mentor-001",
    payload: { channel: "email", mentor_id: "mentor:Morgan", notification_kind: "mentor_message" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000025",
    eventType: "notification.sent",
    actorId: "system",
    subjectId: "student:Avery",
    timestamp: "2026-07-02T16:05:00Z",
    sourceService: "notification-service",
    correlationId: "seed-support-001",
    payload: { case_id: "case:assessment-access", channel: "student_portal", notification_kind: "support_case_update" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000026",
    eventType: "notification.sent",
    actorId: "system",
    subjectId: "student:Avery",
    timestamp: "2026-07-03T12:00:00Z",
    sourceService: "notification-service",
    correlationId: "seed-deadline-001",
    payload: {
      assessment_id: "pa-cloud",
      channel: "sms",
      delivery_status: "failed",
      due_at: "2026-07-03T23:59:00Z",
      failure_reason: "SMS provider rejected the destination number.",
      notification_kind: "approaching_deadline"
    }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000027",
    eventType: "notification.sent",
    actorId: "system",
    subjectId: "student:Avery",
    timestamp: "2026-07-03T12:05:00Z",
    sourceService: "notification-service",
    correlationId: "seed-blocker-001",
    payload: { blocker_id: "assessment-access", channel: "push", deep_link: "/student/degree-plan", notification_kind: "blocker_alert" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000028",
    eventType: "mentor.approval_recorded",
    actorId: "mentor:Morgan",
    subjectId: "course:cloud-operations",
    timestamp: "2026-07-02T15:10:00Z",
    sourceService: "mentor-workbench",
    correlationId: "seed-approval-001",
    previousState: { approvalStatus: "Pending", workflow: "degree_plan.acceleration_requested" },
    newState: { approvalStatus: "Approved", workflow: "degree_plan.acceleration_approved" },
    reason: "Mentor approved acceleration after readiness evidence review.",
    payload: { approval_type: "degree_plan_acceleration", policy: "mentor-approval-required" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000029",
    eventType: "assessment.retake_approved",
    actorId: "assessment-ops:Jordan",
    subjectId: "assessment:oa-security",
    timestamp: "2026-07-02T15:20:00Z",
    sourceService: "assessment-policy-service",
    correlationId: "seed-retake-approval-001",
    previousState: { approvalStatus: "Pending", resultState: "Not Passed" },
    newState: { approvalStatus: "Approved", resultState: "Retake Authorized" },
    reason: "Retake approved after remediation evidence and wait-period checks passed.",
    payload: { approval_type: "retake", attempt_number: 3 }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000030",
    eventType: "assessment.appeal_decided",
    actorId: "appeals:Casey",
    subjectId: "assessment:pa-cloud",
    timestamp: "2026-07-02T15:30:00Z",
    sourceService: "appeal-review-service",
    correlationId: "seed-appeal-decision-001",
    previousState: { appealStatus: "Under Review", resultState: "Revision Needed" },
    newState: { appealStatus: "Upheld", resultState: "Revision Needed" },
    reason: "Independent appeal review upheld the evaluator result.",
    payload: { appeal_id: "appeal-request-cloud-pa", decision_code: "upheld" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000031",
    eventType: "role.changed",
    actorId: "admin:Jordan",
    subjectId: "user:mentor-morgan",
    timestamp: "2026-07-02T15:40:00Z",
    sourceService: "identity-access-service",
    correlationId: "seed-role-change-001",
    previousState: { role: "mentor", accessScope: "assigned_students" },
    newState: { role: "mentor_lead", accessScope: "assigned_students_and_mentor_queue" },
    reason: "Approved role change for mentor queue coverage.",
    payload: { approval_ticket: "access-review-2026-07" }
  }),
  createCanonicalEvent({
    eventId: "00000000-0000-4000-8000-000000000032",
    eventType: "admin.action_recorded",
    actorId: "admin:Jordan",
    subjectId: "integration:proctoring",
    timestamp: "2026-07-02T15:50:00Z",
    sourceService: "admin-console",
    correlationId: "seed-admin-action-001",
    previousState: { actionStatus: "Not Started", elevatedPermission: "Requested" },
    newState: { actionStatus: "Queued", elevatedPermission: "Accepted" },
    reason: "Administrator queued a governed data re-sync after elevated permission validation.",
    payload: { action_type: "integration.data_resync_requested", reason_code: "operational_recovery" }
  })
];

export const auditEvents = canonicalEvents.slice(0, 15).map(canonicalEventToAuditLog);

export const platformEvents = canonicalEvents.slice(15).map(canonicalEventToAuditLog);

function isStudentNotificationKind(kind: unknown): kind is StudentNotificationKind {
  return typeof kind === "string" && kind in notificationCopyByKind;
}

export function getStudentNotificationDeliveries(events: CanonicalEvent[] = canonicalEvents): StudentNotificationDelivery[] {
  return events.flatMap((event) => {
    const notificationKind = event.payload?.notification_kind;

    if (event.event_type !== "notification.sent" || event.subject_id !== "student:Avery" || !isStudentNotificationKind(notificationKind)) {
      return [];
    }

    const notificationCopy = notificationCopyByKind[notificationKind];
    const requestedChannel = notificationChannelForEvent(event, notificationCopy.channel);
    const preferenceDecision = resolveNotificationDeliveryPreference(notificationKind, requestedChannel);
    const channel = preferenceDecision.channel;
    const deliveryStatus = notificationDeliveryStatusForEvent(event);
    const assessmentPayload = sanitizeAssessmentNotificationPayload(event.payload, channel);

    return [
      {
        id: `student-notification-${event.event_id}`,
        kind: notificationKind,
        recipient: event.subject_id,
        deliveryStatus,
        failureReason: notificationFailureReasonForEvent(event, deliveryStatus),
        sentAt: event.timestamp,
        sourceService: event.source_service,
        ...notificationCopy,
        requestedChannel,
        channel,
        preferencePolicy: preferenceDecision.preferencePolicy,
        preferenceApplied: preferenceDecision.preferenceApplied,
        deliveryPayload: assessmentPayload.deliveryPayload,
        blockedSensitiveFields: assessmentPayload.blockedSensitiveFields,
        preferenceTrace: "REQ-315:delivery-preferences",
        smsPushTrace: "REQ-517:sms-push-notifications"
      }
    ];
  });
}

export const studentNotificationDeliveries = getStudentNotificationDeliveries();

const notificationCenterPriorityByKind: Record<StudentNotificationKind, StudentNotificationCenterItem["priority"]> = {
  assessment_confirmation: "Medium",
  result_availability: "High",
  evaluator_feedback: "High",
  mentor_message: "Medium",
  support_case_update: "Medium",
  approaching_deadline: "High",
  blocker_alert: "High"
};

const notificationCenterActionByKind: Record<StudentNotificationKind, Pick<StudentNotificationCenterItem, "actionLabel" | "actionRoute">> = {
  assessment_confirmation: { actionLabel: "Open assessments", actionRoute: "/student/assessments" },
  result_availability: { actionLabel: "Review result", actionRoute: "/student/assessments" },
  evaluator_feedback: { actionLabel: "Open coaching reports", actionRoute: "/student/coaching-reports" },
  mentor_message: { actionLabel: "Open support", actionRoute: "/student/support" },
  support_case_update: { actionLabel: "Track case", actionRoute: "/student/support" },
  approaching_deadline: { actionLabel: "Open course", actionRoute: "/student/courses/cloud-architecture" },
  blocker_alert: { actionLabel: "Resolve blocker", actionRoute: "/student/degree-plan" }
};

export function getStudentNotificationCenterItems(
  deliveries: StudentNotificationDelivery[] = studentNotificationDeliveries
): StudentNotificationCenterItem[] {
  return deliveries.map((delivery) => ({
    id: `center-${delivery.id}`,
    kind: delivery.kind,
    label: delivery.label,
    subject: delivery.subject,
    message: delivery.message,
    channel: delivery.channel,
    deliveryStatus: delivery.deliveryStatus,
    failureReason: delivery.failureReason,
    sentAt: delivery.sentAt,
    priority: notificationCenterPriorityByKind[delivery.kind],
    readState: delivery.deliveryStatus === "Sent" ? "Read" : "Unread",
    targetValidation: "Passed",
    trace: "REQ-501:notification-center",
    legacyTrace: "REQ-460:notification-center",
    ...notificationCenterActionByKind[delivery.kind]
  }));
}

export const studentNotificationCenterItems = getStudentNotificationCenterItems();

export const notificationCenterTraceEvidence = [
  {
    capability: "Notification center",
    evidence: "The student notification center consolidates student-visible notification deliveries into a route-owned inbox with unread status, priority, delivery outcome, failure reason, and contextual next actions.",
    trace: "REQ-501:notification-center"
  },
  {
    capability: "Notification center target validation",
    evidence: "Every notification-center item validates to an allowed student-owned action route and preserves sanitized delivery metadata from the notification service.",
    trace: "REQ-501:target-validation"
  },
  {
    capability: "Notification center legacy trace continuity",
    evidence: "REQ-501 supersedes the earlier notification-center trace while retaining the prior marker for existing reporting continuity.",
    trace: "REQ-460:notification-center"
  }
];

export const studentNotificationDeliveryTraceEvidence = [
  {
    capability: "Student notification delivery",
    evidence: "Canonical notification.sent events deliver assessment confirmations, result availability, evaluator feedback, mentor messages, support-case updates, approaching deadlines, and blocker alerts to student-facing channels.",
    trace: "REQ-183:student-notification-delivery"
  }
];

export const assessmentNotificationSecurityTraceEvidence = [
  {
    capability: "Sensitive assessment notification guard",
    evidence: "Student notification delivery sanitizes outbound event payloads before delivery and removes assessment scores, rubric feedback, artifact references, restricted prompts, secure test items, and answer keys from Email and SMS payloads.",
    trace: "REQ-184:sensitive-assessment-notification-guard"
  }
];

export const notificationDeliveryStatusTraceEvidence = [
  {
    capability: "Delivery status and failure reason",
    evidence: "Student notification records persist delivery status for every delivery attempt and retain the failure reason when a delivery provider rejects or cannot complete the attempt.",
    trace: "REQ-185:delivery-status-failure-reason"
  }
];

export const studentDeliveryPreferenceTraceEvidence = [
  {
    capability: "Delivery preferences",
    evidence: "Student notification delivery resolves each outbound notification against the learner delivery preference profile, keeps allowed requested channels, and falls back to the configured channel when a requested channel is not permitted.",
    trace: "REQ-315:delivery-preferences"
  }
];

export const smsPushNotificationTraceEvidence = [
  {
    capability: "SMS and push notification routing",
    evidence: "Canonical notification.sent events support SMS and push channels for student-facing deadline and blocker alerts while preserving recipient scope, delivery status, failure reason, preference policy, and source-service metadata.",
    trace: "REQ-517:sms-push-notifications"
  },
  {
    capability: "SMS and push target validation",
    evidence: "Target validation passes when student notification deliveries include both SMS and push channels, route all notification-center actions to student-owned pages, and retain sanitized delivery payloads without secrets or sensitive academic details.",
    trace: "REQ-517:target-validation"
  }
];

export const nativeMobileAppTraceEvidence = [
  {
    capability: "Native mobile student shell",
    platform: "iOS and Android",
    evidence: "The student workspace exposes thumb-reachable bottom navigation, safe-area spacing, and role-scoped mobile routes for Home, Courses, Assessments, Notifications, and Support.",
    validation: "App, accessibility, and e2e tests verify browser-visible REQ-542 evidence and mobile route ownership.",
    trace: "REQ-542:native-mobile-student-shell"
  },
  {
    capability: "Shared authenticated API contract",
    platform: "Mobile API client",
    evidence: "The native mobile app reuses the same authenticated student context, degree plan, course, assessment, notification, and support API surfaces as the web app.",
    validation: "Existing REQ-034 and REQ-293 coverage verifies shared web and mobile contracts; REQ-542 renders the mobile client contract evidence in the student shell.",
    trace: "REQ-542:shared-mobile-api-contract"
  },
  {
    capability: "Mobile-ready APIs",
    platform: "Mobile API client",
    evidence: "The API contract exposes current-user student context, dashboard, degree-plan, mastery, course, assessment, notification, and support endpoints with mobile consumer metadata, cursor pagination, normalized errors, push deep-link routes, and offline resume fields.",
    validation: "REQ-541 is backed by /api/admin/mobile-ready-apis, the OpenAPI mobile-ready metadata block, and the BuildLoop validation target sequence.",
    trace: "REQ-541:mobile-ready-api-contract"
  },
  {
    capability: "Native mobile release readiness",
    platform: "Mobile distribution",
    evidence: "The release checklist covers biometric SSO handoff, push-notification deep links, offline resume metadata, secure local storage policy, and app-store submission readiness.",
    validation: "REQ-542 target validation requires npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build before completion.",
    trace: "REQ-542:target-validation"
  }
];
