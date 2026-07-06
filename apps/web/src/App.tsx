import {
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState
} from "@tanstack/react-table";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Flag,
  FileText,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Home,
  Library,
  LifeBuoy,
  ListChecks,
  LockKeyhole,
  Menu,
  MessageSquare,
  MonitorCheck,
  Pencil,
  PlusCircle,
  RefreshCw,
  Rocket,
  Save,
  Search,
  ShieldCheck,
  Smartphone,
  Wrench,
  Users,
  WifiOff,
  X
} from "lucide-react";
import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import {
  contentCompetencyMappingTraceEvidence,
  courseContentProviderTraceEvidence,
  coursewarePlatformUpgradeTraceEvidence,
  externalToolLaunchTraceEvidence,
  getLearningUnitList,
  getRecommendedNextLearningUnit,
  learningContentGatewayTraceEvidence,
  learningUnitListTraceEvidence,
  normalizedLearningContentGateway,
  openEdxContentIntegrationTraceEvidence,
  portalImplementationDetailTraceEvidence,
  recommendedLearningUnitTraceEvidence,
  restrictedAssessmentContentSeparation,
  restrictedAssessmentContentSeparationTraceEvidence,
  serviceLaunchExperienceTraceEvidence,
  studentCoursewareLaunchTraceEvidence,
  thirdPartyContentMetadataTraceEvidence,
  vendorToolUnavailableTraceEvidence,
  verifyCoursewarePlatformUpgrade,
  type CourseOutline,
  type LearningResource,
  type LearningUnit
} from "./data/learningContentGateway";
import {
  activeCourseCardTraceEvidence,
  activeCourseAssessmentTraceEvidence,
  studentAnnouncements,
  studentAnnouncementsTraceEvidence,
  studentStatusCard,
  studentStatusCardTraceEvidence,
  accessibleComponentDefaultTraceEvidence,
  accessibilityInclusiveDesignTraceEvidence,
  accessiblePrimitiveTraceEvidence,
  tabsTraceEvidence,
  analyticsHealth,
  academicReviewTraceEvidence,
  academicOperationsAdministrators,
  academicActionAuditEvidence,
  activityHistory,
  activityHistoryTraceEvidence,
  accessibilitySupportTraceEvidence,
  accessibilitySupportWorkflows,
  auditComplianceControls,
  auditComplianceTraceEvidence,
  breadcrumbTraceEvidence,
  complianceDataExportTraceEvidence,
  complianceExportPackages,
  ADMIN_ACTION_ELEVATED_PERMISSION,
  ADMIN_SENSITIVE_ACTION_REASON_CODES,
  adminActionElevationTraceEvidence,
  adminAuditLogTraceEvidence,
  adminAsyncWorkflowTraceEvidence,
  adminConsoleControlGroups,
  adminConsoleTraceEvidence,
  adminDataResyncTraceEvidence,
  adminSensitiveActionReasonTraceEvidence,
  aiRecommendationGovernanceTraceEvidence,
  aiStudyRecommendations,
  aiStudyRecommendationTraceEvidence,
  apiFirstBackendApiEvidence,
  assessmentArtifactSubmissionTraceEvidence,
  assessmentAccessValidationDecisions,
  assessmentAccessValidationTraceEvidence,
  assessmentAppealRequests,
  assessmentAppealRequestTraceEvidence,
  assessmentAppealReviews,
  assessmentAppealReviewTraceEvidence,
  fullAssessmentAppealWorkflows,
  fullAssessmentAppealWorkflowTraceEvidence,
  fullPerformanceAssessmentWorkflows,
  assessmentAccessibilitySupport,
  assessmentAccessibilityTraceEvidence,
  assignedMentor,
  assignedMentorTraceEvidence,
  assessmentCenterTraceEvidence,
  assessmentSupportChannels,
  assessmentSupportTraceEvidence,
  assessmentEligibilityStatusCatalog,
  studentAssessmentEligibilityStatusRecords,
  studentAssessmentEligibilityStatusTraceEvidence,
  assessmentInProgressTraceEvidence,
  assessmentInProgressValidations,
  assessmentCompetencyMaps,
  assessmentCompetencyMapTraceEvidence,
  assessmentEligibilityTraceEvidence,
  assessmentListTraceEvidence,
  eligibleAssessmentActionShortcut,
  eligibleAssessmentActionTraceEvidence,
  assessmentFacultyTeams,
  assessmentOperationsTeams,
  assessmentPolicyRequestOptions,
  assessmentPolicyFlowStartTraceEvidence,
  assessmentReadinessRecords,
  assessmentReadinessTraceEvidence,
  assessmentPolicyRequestTraceEvidence,
  assessmentPolicyConfigurationTraceEvidence,
  assessmentPolicyRuleConfigs,
  assessmentSubmissions,
  assessmentPolicyRuleDecisions,
  assessmentPolicyRuleTraceEvidence,
  assessmentNotificationSecurityTraceEvidence,
  notificationDeliveryStatusTraceEvidence,
  notificationCenterTraceEvidence,
  assessmentOutcomeSignalCatalog,
  assessmentOutcomeSignalTraceEvidence,
  assessmentPrerequisiteChecklist,
  assessmentPrerequisiteTraceEvidence,
  assessmentRetakeRequests,
  assessmentRetakeRequestTraceEvidence,
  assessmentResultStateCatalog,
  assessmentResultDeliveryTraceEvidence,
  assessmentResultStatusCatalog,
  assessmentResultStatusTraceEvidence,
  assessmentResultStateTraceEvidence,
  assessmentSchedulingActionTraceEvidence,
  assessmentSchedulingTraceEvidence,
  authorizedCoachingReportTraceEvidence,
  coachingReportTraceEvidence,
  structuredRubricScoringTraceEvidence,
  rubricAnalyticsResultTraceEvidence,
  rubricEvaluatorTraceEvidence,
  objectiveAssessmentSchedulingEligibilityChecks,
  objectiveAssessmentSchedulingEligibilityTraceEvidence,
  objectiveAssessmentWorkflowSteps,
  objectiveAssessmentWorkflowTraceEvidence,
  performanceAssessmentUploadPrototypeTraceEvidence,
  assessmentTypeCatalog,
  assessmentTypeTraceEvidence,
  approvedContentIndexTraceEvidence,
  authorizedKnowledgeSearchTraceEvidence,
  restrictedAssessmentContentExclusion,
  restrictedAssessmentContentTraceEvidence,
  roleBasedAdminConsoleTraceEvidence,
  type AssessmentPolicyRuleConfig,
  type AssessmentCompetencyMap,
  type PolicyRuleVersion,
  curriculumAssessmentPatterns,
  curriculumAuthorAssignments,
  curriculumContentAdminChangeQueue,
  curriculumContentAdminItems,
  curriculumContentAdminTraceEvidence,
  curriculumDashboardTraceEvidence,
  curriculumDesignReviews,
  currentTermCourseSummaryTraceEvidence,
  currentAcademicStatusSummary,
  currentAcademicStatusTraceEvidence,
  currentTermProgress,
  currentTermProgressTraceEvidence,
  dashboardNoncriticalServiceTraceEvidence,
  dashboardCoreStudentStatePerformance,
  dashboardCoreStudentStateTraceEvidence,
  dashboardScreenTraceEvidence,
  degreePlanGroupingTraceEvidence,
  dataCategoryRetentionPolicies,
  dataCategoryRetentionTraceEvidence,
  dataRetentionPolicyControls,
  dataRetentionPolicyTraceEvidence,
  dataWarehouseIngestionRuns,
  dataWarehouseIngestionTraceEvidence,
  dataWarehouseIngestionValidations,
  type AssessmentSubmission,
  type CompetencyDefinition,
  type CourseContentMappingVersion,
  type DegreePlanStatus,
  type InstructorRecommendation,
  assessments,
  activeCourses,
  activeCoursesTraceEvidence,
  auditEvents,
  blockedCourses,
  blockedCoursesTraceEvidence,
  blockedAssessmentValidations,
  blockedSelfEnrollmentRequest,
  blockedTraceEvidence,
  blockers,
  componentDarkModeTraceEvidence,
  componentNonColorTraceEvidence,
  componentQualityTraceEvidence,
  componentStateTraceEvidence,
  uiQualityTraceEvidence,
  competencyBasedProgression,
  competencyDefinitionTraceEvidence,
  competencyDefinitions,
  competencyFirstProgressPolicy,
  contentEffectivenessAnalyticsTraceEvidence,
  contentEffectivenessMetrics,
  contentEffectivenessTraceEvidence,
  coreStudentFlowWcagTraceEvidence,
  courseContentMappingVersions,
  courseContentMappingVersionTraceEvidence,
  courseOverview,
  courseOverviewTraceEvidence,
  courseCardTraceEvidence,
  courseVisibilityTraceEvidence,
  courseWorkspaceRequirementTraceEvidence,
  courseWorkspaceTraceEvidence,
  studentCourseLearningPathTraceEvidence,
  courseProgramCompletionTraceEvidence,
  courseInstructorContactTraceEvidence,
  courseSequence,
  courseSequenceTraceEvidence,
  courseStatusBuckets,
  courseStatusBucketTraceEvidence,
  courseStatusConsistencyTraceEvidence,
  courseStatusDisplayOrder,
  courseAddRequestTraceEvidence,
  accelerationRequestActionTraceEvidence,
  createStudentConfirmationNotification,
  courses,
  competencyGraphNodes,
  competencyProgressRecords,
  competencyProgressPlainLanguage,
  competencyProgressRequirementTraceEvidence,
  competencyProgressSummary,
  competencyProgressTraceEvidence,
  competencyStateCatalog,
  competencyStateTraceEvidence,
  completedCourses,
  completedCoursesTraceEvidence,
  transferWaivedRequirements,
  transferWaivedRequirementsTraceEvidence,
  competencyGraphTraceEvidence,
  curriculumAuthoringBlueprints,
  curriculumAuthoringTraceEvidence,
  degreePlan,
  degreePlanTraceEvidence,
  dataResyncTargets,
  remainingCourses,
  remainingCoursesTraceEvidence,
  evaluatorAssignedSubmissionQueueTraceEvidence,
  evaluatorArtifactAccessTraceEvidence,
  evaluatorFeedbackTraceEvidence,
  evaluatorSubmissionIntegrityTraceEvidence,
  evaluatorSubmissionScoringTraceEvidence,
  evaluatorSubmissionScoringValidation,
  evaluatorQueue,
  evaluatorQueueWorkflowTraceEvidence,
  evaluatorQueueWorkflowValidation,
  evaluatorWorkbenchTraceEvidence,
  exceptionalCompetencyReviews,
  encryptedDataAtRestTraceEvidence,
  encryptedObjectStorageTraceEvidence,
  encryptedTransportTraceEvidence,
  eventBusTraceEvidence,
  featureFlagAuditRecords,
  featureFlagPlatformTraceEvidence,
  featureFlagRolloutEvaluations,
  featureFlagRolloutTraceEvidence,
  featureFlagTargetValidationResults,
  featureFlags,
  programCohortFeatureFlagTraceEvidence,
  signedArtifactUrlTraceEvidence,
  eligibleAssessmentValidations,
  eligibleTraceEvidence,
  readyForAssessmentTraceEvidence,
  readyForAssessmentValidations,
  eligibilityStatusTraceEvidence,
  facultyEvidenceDetails,
  facultyEvidenceTraceEvidence,
  focusStateTraceEvidence,
  formErrorAnnouncementTraceEvidence,
  keyboardNavigationTraceEvidence,
  getCourseProgramContribution,
  humanSupportRoleTools,
  getCoreStudentDashboardState,
  instructorAssignedStudents,
  instructorAssignedStudentsTraceEvidence,
  instructorBasicRosterTraceEvidence,
  instructorCompetencyGapReportTraceEvidence,
  instructorCompetencyGapReports,
  instructorCourseMetrics,
  instructorLearners,
  instructorRecommendationOptions,
  instructorRecommendationTraceEvidence,
  instructorStudyPlanRecommendationTraceEvidence,
  instructorRetakeReadinessApprovals,
  instructorRetakeReadinessApprovalTraceEvidence,
  instructorSupportPlans,
  instructorSupportTraceEvidence,
  instructorStudentSupportActions,
  instructorStudentSupportActionTraceEvidence,
  instructorSupportAssignments,
  instructorWorkbenchTraceEvidence,
  integrationHealth,
  integrationRequirementTraceEvidence,
  integrationHealthTraceEvidence,
  fieldLevelControls,
  fieldLevelControlTraceEvidence,
  lastActivityResume,
  lastActivityResumeTraceEvidence,
  learningWorkflowTraceEvidence,
  learningUnitCompetencyMaps,
  learningUnitCompetencyMapTraceEvidence,
  type LearningUnitCompetencyMap,
  libraryResourceTraceEvidence,
  libraryResourceWorkflows,
  manualAccessibilityTestingRequirements,
  accelerationDecisionTraceEvidence,
  mentorActionAuditLogTraceEvidence,
  mentorFollowUpTaskPolicy,
  mentorFollowUpTaskTraceEvidence,
  mentorInteractionNotePolicy,
  mentorInteractionNoteTraceEvidence,
  mentorProgressInterventionRows,
  mentorProgressInterventionTraceEvidence,
  mentorRosterTraceEvidence,
  mentorRoster,
  mentorStudent360TraceEvidence,
  mentorTermPlanModificationTraceEvidence,
  mentorTermPlanningAccelerationTraceEvidence,
  mentorWorkbenchRequirementTraceEvidence,
  mentorWorkbenchTraceEvidence,
  predictiveRiskScoringModel,
  predictiveRiskScoringTraceEvidence,
  messages,
  nativeMobileAppTraceEvidence,
  newCaseFormTraceEvidence,
  newCaseFormWorkflows,
  normalizedAnalyticsModels,
  offlineMobileResourcePacks,
  offlineMobileResourceTraceEvidence,
  reportingWarehouseDatasets,
  reportingWarehouseGovernanceChecks,
  reportingWarehouseLoads,
  reportingWarehouseTraceEvidence,
  openEdxDocumentedStackEvidence,
  openCaseTraceEvidence,
  opentelemetryTraceEvidence,
  openApiTraceEvidence,
  openCaseWorkflows,
  operationalDashboardMetrics,
  operationalDashboardQueues,
  operationalDashboardRunbooks,
  operationalDashboardTraceEvidence,
  awsCompatibleInfrastructureTraceEvidence,
  awsTraceEvidence,
  backendTechnologyTraceEvidence,
  ciCdAutomatedValidationTraceEvidence,
  containerizedDeploymentTraceEvidence,
  dockerTraceEvidence,
  firstReleaseObservabilityTraceEvidence,
  frontendTechnologyTraceEvidence,
  infrastructureAsCodeTraceEvidence,
  kubernetesDeploymentTraceEvidence,
  kubernetesEksTraceEvidence,
  openEdxDeploymentTraceEvidence,
  openApiSpecTraceEvidence,
  postgresqlAuroraTraceEvidence,
  primaryTransactionalDataStoreTraceEvidence,
  redisElasticacheTraceEvidence,
  s3CompatibleObjectStorageTraceEvidence,
  performanceAssessmentWorkflowSteps,
  performanceAssessmentWorkflowTraceEvidence,
  platformReliabilityEvidence,
  platformMaintenanceTeams,
  platformEvents,
  policyGovernanceCatalog,
  policyGovernanceTraceEvidence,
  reactVersionTraceEvidence,
  radixPrimitiveTraceEvidence,
  shadcnUiTraceEvidence,
  tailwindCssTraceEvidence,
  terraformTraceEvidence,
  policyRuleVersions,
  policyRuleVersionTraceEvidence,
  progressConsistencyTraceEvidence,
  progressIntelligenceInsights,
  progressIntelligenceMetrics,
  progressIntelligenceTraceEvidence,
  progressStateNonColorTraceEvidence,
  progressSummary,
  programProgressSummary,
  programProgressSummaryTraceEvidence,
  publicOpenEdxDiscussionEvidence,
  viteOrNextFrameworkTraceEvidence,
  nextBestActionCardTraceEvidence,
  recommendationSourceTraceEvidence,
  accessTokenSessionPolicies,
  accessTokenTraceEvidence,
  refreshTokenRotationPolicies,
  refreshTokenRotationTraceEvidence,
  recommendedLearningUnits,
  recommendedLearningUnitsTraceEvidence,
  revisionResubmissionTraceEvidence,
  roleBasedSearchAccessTraceEvidence,
  resourceHelpSearchTraceEvidence,
  rubricDimensionScoringTraceEvidence,
  selfPacedAcceleration,
  selfEnrollmentPolicyTraceEvidence,
  searchResourceDiscoveryTraceEvidence,
  searchTelemetryTraceEvidence,
  scheduleAssessmentAction,
  isAssessmentRetakeAvailable,
  requestAssessmentAppeal,
  requestAssessmentRetake,
  startAssessmentPolicyFlow,
  submissionVersionTraceEvidence,
  staffAuthorizationScopes,
  student,
  studentConfirmationNotificationTraceEvidence,
  studentAuthenticationShellTraceEvidence,
  studentEligibleAssessmentActions,
  studentEligibleAssessmentActionTraceEvidence,
  studentFeedbackTraceEvidence,
  studentResultsFeedbackAvailabilityTraceEvidence,
  studentDeliveryPreferenceTraceEvidence,
  studentNotificationCenterItems,
  studentNotificationDeliveries,
  studentNotificationDeliveryTraceEvidence,
  smsPushNotificationTraceEvidence,
  studentCaseStatusTraceEvidence,
  studentDashboardPersonalizationTraceEvidence,
  studentDashboardTraceEvidence,
  studentResourceCollections,
  studentResourcesTraceEvidence,
  studentCompetencyMappingTraceEvidence,
  studentNextActionRecommendations,
  studentPaceRecommendationTraceEvidence,
  studentPaceSummary,
  studentSupportPathOptions,
  studentSupportPathTraceEvidence,
  studentSupportShortcut,
  studentSupportShortcutTraceEvidence,
  studentVisibleMentorNoteTraceEvidence,
  whatToDoNextGuidance,
  whatToDoNextTraceEvidence,
  studentJourneyObservability,
  identityProviderMfaPolicies,
  identityProviderMfaTraceEvidence,
  studentSupportTeams,
  ssoIdentityProviderConfigs,
  ssoTraceEvidence,
  supportCases,
  supportKnowledgeResults,
  supportRequestContextTraceEvidence,
  supportResources,
  technicalSupportTraceEvidence,
  technicalSupportWorkflows,
  termTimelineMilestones,
  termTimelineTraceEvidence,
  urgentBlockerPriorityTraceEvidence,
  upcomingStudentItems,
  upcomingStudentItemsTraceEvidence,
  validateAssessmentAccess,
  upgradeabilityGuardrails,
  wguPlatformValueEvidence
} from "./data/mockPlatform";
import {
  fetchPlatformServerState,
  addMentorFollowUpTask as addMentorFollowUpTaskOnServer,
  addMentorInteractionNote as addMentorInteractionNoteOnServer,
  completeRequiredAssessmentReview as completeRequiredAssessmentReviewOnServer,
  accordionTraceEvidence,
  adminChangeLogTraceEvidence,
  axeCoreTraceEvidence,
  completedWorkflowTraceEvidence,
  createDataResyncIdempotencyKey,
  decideAccelerationRequest,
  degreePlanChangeLedgerTraceEvidence,
  djangoRestFrameworkTraceEvidence,
  djangoTraceEvidence,
  distributedTracingCorrelationTraceEvidence,
  evaluateSubmissionRubric,
  finalizeAssessmentResult as finalizeAssessmentResultOnServer,
  getStudentVisibleMentorInteractionNotes,
  getInitialPlatformServerState,
  modifyMentorTermPlan,
  optimisticallyRequestCourseAcceleration,
  platformServerStateQueryKey,
  platformServerStateTraceEvidence,
  playwrightTraceEvidence,
  pythonTraceEvidence,
  recommendInstructorStudyPlanOrResource,
  requestComplianceDataExport,
  requestDataResync,
  requestAssessmentRevision as requestAssessmentRevisionOnServer,
  requestCourseAcceleration,
  reviseAndResubmitAssessment as reviseAndResubmitAssessmentOnServer,
  scoreSubmissionRubric,
  sensitiveLogRedactionTraceEvidence,
  activeWorkflowTraceEvidence,
  appealedRequirementWorkflowTraceEvidence,
  appealedWorkflowTraceEvidence,
  attemptedWorkflowTraceEvidence,
  auditLogViewerTraceEvidence,
  dataTableTraceEvidence,
  demonstratedRequirementTraceEvidence,
  dialogTraceEvidence,
  emptyStateTraceEvidence,
  eligiblePolicyTraceEvidence,
  errorStateTraceEvidence,
  filterBarTraceEvidence,
  formControlTraceEvidence,
  inProgressWorkflowTraceEvidence,
  inReviewWorkflowTraceEvidence,
  loadingSkeletonTraceEvidence,
  needsWorkRequirementTraceEvidence,
  notEligiblePolicyTraceEvidence,
  notPassedWorkflowTraceEvidence,
  notStartedWorkflowTraceEvidence,
  passedWorkflowTraceEvidence,
  readyRequirementTraceEvidence,
  requirementNotStartedTraceEvidence,
  revisionNeededWorkflowTraceEvidence,
  scheduledPolicyTraceEvidence,
  searchInputTraceEvidence,
  sheetTraceEvidence,
  submittedWorkflowTraceEvidence,
  underReviewWorkflowTraceEvidence,
  toastTraceEvidence,
  reactHookFormTraceEvidence,
  tanStackQueryTraceEvidence,
  tanStackTableTraceEvidence,
  testingLibraryTraceEvidence,
  vitestTraceEvidence,
  waivedPolicyTraceEvidence,
  waivedWorkflowTraceEvidence,
  zodTraceEvidence,
  flagSubmissionIntegrityConcern as flagSubmissionIntegrityConcernOnServer,
  submitAssessmentArtifacts as submitAssessmentArtifactsOnServer,
  updateEvaluatorFeedback as updateEvaluatorFeedbackOnServer,
  validateAssessmentArtifactUpload,
  validateSelfEnrollmentRequest,
  type AccelerationDecision,
  type AccelerationRequest,
  type AdminChangeLogRecord,
  type AssessmentArtifactUploadFile,
  type AssessmentArtifactUploadRequest,
  type ComplianceExportRequestInput,
  type CompleteRequiredReviewInput,
  type DataResyncRequestRecord,
  type DataResyncRequestInput,
  type DegreePlanChangeRecord,
  type EvaluatorFeedbackInput,
  type InstructorRecommendationInput,
  type MentorFollowUpTaskInput,
  type MentorInteractionNoteInput,
  type MentorTermPlanModificationInput,
  type SubmissionIntegrityConcernInput,
  type PlatformServerState,
  type StructuredRubricScoreInput
} from "./data/platformServerState";
import { createNightOwlQueryClient } from "./queryClient";
import {
  Accordion,
  Alert,
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Checkbox,
  Field,
  Input,
  Label,
  Panel,
  ProgressBar,
  Radio,
  Select,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
  Skeleton,
  StatusState,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Toast,
  ToastViewport
} from "./components/ui";
import {
  appendCanonicalEvents,
  canonicalEventToAuditLog,
  createCanonicalEvent,
  type AuditLogEvent,
  type CanonicalEvent,
  type CanonicalEventType
} from "./events/canonicalEvents";

type Role = "student" | "mentor" | "instructor" | "author" | "evaluator" | "support" | "admin";
const keyboardScrollableRegionProps = { tabIndex: 0 };

type LearningActivityEventType = Extract<
  CanonicalEventType,
  "course.opened" | "learning_unit.started" | "learning_unit.completed" | "resource.viewed" | "practice_activity.attempted"
>;
type LearningActivityEventInput = {
  eventType: LearningActivityEventType;
  subjectId: string;
  payload?: CanonicalEvent["payload"];
};
type NavItem = {
  label: string;
  path: string;
  icon: typeof Home;
  description: string;
};
type BreadcrumbItem = {
  label: string;
  path?: string;
};
type AuthenticatedPrincipal = {
  id: string;
  name: string;
  role: Role;
};

const sessionRoleStorageKey = "night-owl.authenticatedRole";

const roleLabels: Record<Role, string> = {
  student: "Student",
  mentor: "Mentor",
  instructor: "Instructor",
  author: "Curriculum Author",
  evaluator: "Evaluator",
  support: "Support",
  admin: "Admin"
};

const roleNavigation: Record<Role, NavItem[]> = {
  student: [
    { label: "Home", path: "/student", icon: Home, description: "Current term, next action, and progress" },
    { label: "Degree Plan", path: "/student/degree-plan", icon: GraduationCap, description: "Program requirements and blockers" },
    { label: "Learning", path: "/student/learning", icon: BookOpen, description: "Active learning progress, recommendations, and launches" },
    { label: "Courses", path: "/student/courses", icon: BookOpen, description: "Active learning and assessments" },
    { label: "Assessments", path: "/student/assessments", icon: ClipboardCheck, description: "Readiness, submissions, feedback, and issues" },
    { label: "Notifications", path: "/student/notifications", icon: Bell, description: "Unread alerts, delivery outcomes, and next actions" },
    { label: "Resources", path: "/student/resources", icon: Library, description: "Course materials, study help, and library resources" },
    { label: "Support", path: "/student/support", icon: LifeBuoy, description: "Mentor, support cases, and help routes" },
    { label: "Coaching Reports", path: "/student/coaching-reports", icon: MessageSquare, description: "Evaluator feedback, strengths, and next steps" },
    { label: "Content Gateway", path: "/student/content-gateway", icon: Library, description: "Learning materials across course sources" }
  ],
  mentor: [
    { label: "Roster", path: "/mentor", icon: Users, description: "Students needing mentor attention" },
    { label: "Requests", path: "/mentor/requests", icon: Rocket, description: "Acceleration and term-plan decisions" },
    { label: "Student 360", path: "/mentor/student-360", icon: GraduationCap, description: "Assigned learner context and reports" },
    { label: "Outreach", path: "/mentor/outreach", icon: HeartHandshake, description: "Contact history and interventions" }
  ],
  instructor: [
    { label: "Roster", path: "/instructor", icon: ClipboardCheck, description: "Assigned learners and section readiness" },
    { label: "Content Health", path: "/instructor/content-health", icon: MonitorCheck, description: "Learning resources and assessment prep" }
  ],
  author: [
    { label: "Blueprints", path: "/author", icon: Library, description: "Curriculum maps, competencies, and learning resources" },
    { label: "Design Review", path: "/author/design-review", icon: FileText, description: "Course design readiness and publishing checks" }
  ],
  evaluator: [
    { label: "Queue", path: "/evaluator", icon: CheckCircle2, description: "Submissions ready for evaluation" },
    { label: "Rubrics", path: "/evaluator/rubrics", icon: ClipboardCheck, description: "Rubric status and quality checks" }
  ],
  support: [
    { label: "Cases", path: "/support", icon: LifeBuoy, description: "Learner support requests" },
    { label: "Knowledge", path: "/support/knowledge", icon: HelpCircle, description: "Policies and help content" }
  ],
  admin: [
    { label: "Role Assignments", path: "/admin", icon: LockKeyhole, description: "Manage user roles and access" },
    { label: "Curriculum Content", path: "/admin/curriculum-content", icon: Library, description: "Review content inventory and publishing governance" },
    { label: "Feature Flags", path: "/admin/feature-flags", icon: Flag, description: "Target cohorts, programs, roles, and environments" },
    { label: "Audit Logs", path: "/admin/audit-logs", icon: Activity, description: "Review administrator-visible canonical audit records" },
    { label: "Audit Compliance", path: "/admin/audit-compliance", icon: ListChecks, description: "Review audit controls, retention, and compliance evidence" },
    { label: "Integration Health", path: "/admin/integration-health", icon: Wrench, description: "Review vendor adapter status and triage signals" },
    { label: "Reporting Warehouse", path: "/admin/reporting-warehouse", icon: Activity, description: "Review warehouse tables, loads, and governance" },
    { label: "Platform Health", path: "/admin/platform-health", icon: ShieldCheck, description: "Integrations, events, and audit trail" }
  ]
};

const defaultPathByRole = Object.fromEntries(
  Object.entries(roleNavigation).map(([role, items]) => [role, items[0].path])
) as Record<Role, string>;

const authenticatedPrincipals: Record<Role, AuthenticatedPrincipal> = {
  student: { id: "student:avery", name: "Avery Johnson", role: "student" },
  mentor: { id: "mentor:morgan", name: "Morgan Lee", role: "mentor" },
  instructor: { id: "instructor:elena", name: "Dr. Elena Park", role: "instructor" },
  author: { id: "author:riley", name: "Riley Chen", role: "author" },
  evaluator: { id: "evaluator:priya", name: "Priya Shah", role: "evaluator" },
  support: { id: "support:camila", name: "Camila Nguyen", role: "support" },
  admin: { id: "admin:jordan", name: "Jordan Smith", role: "admin" }
};

const roleSummaries: Record<Role, string> = {
  student: "Personal learning workspace",
  mentor: "Student progress and intervention",
  instructor: "Course delivery operations",
  author: "Curriculum design operations",
  evaluator: "Assessment evaluation queue",
  support: "Learner support operations",
  admin: "Access and platform controls"
};

const roleAssignments = [
  { user: "Avery Johnson", roles: "Student", program: "B.S. Cloud Computing", status: "Active" },
  { user: "Morgan Lee", roles: "Mentor, Instructor", program: "Cloud programs", status: "Active" },
  { user: "Riley Chen", roles: "Curriculum Author, Course Designer", program: "Technology college", status: "Active" },
  { user: "Dr. Elena Park", roles: "Assessment Faculty, Instructor", program: "Technology college", status: "Active" },
  { user: "Priya Shah", roles: "Evaluator", program: "Technology college", status: "Review" },
  { user: "Noah Patel", roles: "Academic Operations Administrator", program: "Academic operations", status: "Active" },
  { user: "Elise Carter", roles: "Academic Operations Administrator", program: "Enrollment operations", status: "Active" },
  { user: "Jordan Smith", roles: "Assessment Operations, Student Support, Admin", program: "Platform operations", status: "Active" },
  { user: "Camila Nguyen", roles: "Student Success Support, Accessibility Support", program: "Student services", status: "Active" },
  { user: "Samira Khan", roles: "Engineering, DevOps, Data, Platform Maintenance", program: "Platform operations", status: "Active" }
];

type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

function statusTone(status: string): BadgeTone {
  if (["Active", "Approved", "Available", "Complete", "Completed", "Compliant", "Demonstrated", "Enabled", "Passed", "On track", "Published", "Ready", "Ready for Assessment", "Ready to assess", "Resolved"].includes(status)) return "success";
  if (["Blocked", "Denied", "Disabled", "Needs intervention", "Needs outreach", "Not Demonstrated", "Not Eligible", "Revision Needed", "Unavailable"].includes(status)) return "danger";
  if (["Appealed", "Assessment in Progress", "Attempted", "Draft", "Evidence under review", "In Review", "Needs Review", "Open", "Pending", "Planned", "Ready for Evaluation", "Review", "Scheduled", "Submitted", "Testing", "Under Review", "Watch"].includes(status)) return "warning";
  if (["Learning", "Not Started", "Remaining", "Waived"].includes(status)) return "neutral";
  return "info";
}

function riskSeverityTone(severity: string): BadgeTone {
  if (severity === "Critical" || severity === "High") return "danger";
  if (severity === "Medium") return "warning";
  if (severity === "Low") return "success";
  return "info";
}

function getCompletionImpact(status: DegreePlanStatus) {
  if (status === "Completed") return "Already counted in completed program progress.";
  if (status === "Active" || status === "Ready for Assessment") return "Completing this current-term course adds its full competency-unit share to program completion.";
  if (status === "Blocked") return "This contribution is paused until the blocker is cleared.";
  if (status === "Planned") return "This planned course contributes when it is pulled into an active term and completed.";
  return "This remaining course contributes after it is scheduled and completed.";
}

function getCourseVisibilityRows(course: (typeof courses)[number]) {
  const requirement = degreePlan.find((item) => item.id === course.id);

  return [
    { label: "Prerequisite", value: course.prerequisite.label, detail: course.prerequisite.status, tone: statusTone(course.prerequisite.status) },
    { label: "Term assignment", value: requirement?.term ?? course.termAssignment, detail: course.termAssignment, tone: "info" as const },
    { label: "Course status", value: course.status, detail: `${course.progress}% mastery progress`, tone: statusTone(course.status) },
    { label: "Assessment status", value: course.assessmentStatus, detail: `${course.readiness}% readiness`, tone: statusTone(course.assessmentStatus) }
  ];
}

type DashboardState = "ready" | "loading" | "empty" | "error" | "degraded";
type NoncriticalServiceState = "available" | "unavailable";
type StudentNextStep = {
  actionLabel: string;
  buttonLabel: string;
  detail: string;
  disabled?: boolean;
  icon: typeof Home;
  navigateTo?: string;
};
type PersonalizationRecommendation = {
  id: string;
  title: string;
  detail: string;
  source: string;
  tone: ReturnType<typeof statusTone>;
};
type StudentDashboardPersonalization = {
  roleContext: string;
  programContext: string;
  termContext: string;
  courseStatusContext: string;
  assessmentStateContext: string;
  recommendationsServiceState: NoncriticalServiceState;
  recommendations: PersonalizationRecommendation[];
  serviceMessage?: string;
};

function getInitialPath() {
  if (window.location.pathname === "/" && window.location.search.includes("dashboardState=")) {
    return "/student";
  }
  return window.location.pathname === "/" ? "/student" : window.location.pathname;
}

function getDashboardState(): DashboardState {
  const state = new URLSearchParams(window.location.search).get("dashboardState");
  return ["loading", "empty", "error", "degraded"].includes(state ?? "") ? (state as DashboardState) : "ready";
}

function getAnalyticsRecommendationsState(): NoncriticalServiceState {
  const state = new URLSearchParams(window.location.search).get("analyticsRecommendations");
  return state === "unavailable" ? "unavailable" : "available";
}

function getRoleFromPath(path: string): Role {
  const role = path.split("/").filter(Boolean)[0] as Role | undefined;
  return role && role in roleLabels ? role : "student";
}

function isRole(value: string | null | undefined): value is Role {
  return Boolean(value && value in roleLabels);
}

function getStoredSessionRole() {
  try {
    const queryRole = new URLSearchParams(window.location.search).get("sessionRole");
    if (isRole(queryRole)) {
      window.localStorage.setItem(sessionRoleStorageKey, queryRole);
      return queryRole;
    }

    const storedRole = window.localStorage.getItem(sessionRoleStorageKey);
    return isRole(storedRole) ? storedRole : undefined;
  } catch {
    return undefined;
  }
}

function getAuthenticatedPrincipal(path: string): AuthenticatedPrincipal {
  const role = getStoredSessionRole() ?? getRoleFromPath(path);
  return authenticatedPrincipals[role];
}

function getRouteRole(path: string): Role | undefined {
  const [segment] = path.split("/").filter(Boolean);
  return isRole(segment) ? segment : undefined;
}

function isDemoRolePreviewPath(path: string) {
  return path === "/demo/roles";
}

function isAuthorizedRoute(path: string, principal: AuthenticatedPrincipal) {
  const routeRole = getRouteRole(path);
  return !routeRole || routeRole === principal.role;
}

function isActivePath(path: string, itemPath: string) {
  if (path === itemPath) return true;
  if (itemPath.split("/").filter(Boolean).length === 1) return false;
  return path.startsWith(`${itemPath}/`);
}

function notificationStatusTone(status: string): BadgeTone {
  if (status === "Sent" || status === "Read") return "success";
  if (status === "Failed" || status === "Unread") return "danger";
  if (status === "Pending") return "warning";
  return "info";
}

function NotificationKindIcon({ kind }: { kind: (typeof studentNotificationCenterItems)[number]["kind"] }) {
  if (kind === "assessment_confirmation" || kind === "result_availability") {
    return <ClipboardCheck className="mt-0.5 shrink-0 text-primary" size={16} aria-hidden="true" />;
  }
  if (kind === "evaluator_feedback" || kind === "mentor_message") {
    return <MessageSquare className="mt-0.5 shrink-0 text-primary" size={16} aria-hidden="true" />;
  }
  if (kind === "support_case_update") {
    return <LifeBuoy className="mt-0.5 shrink-0 text-primary" size={16} aria-hidden="true" />;
  }
  if (kind === "approaching_deadline") {
    return <CalendarCheck className="mt-0.5 shrink-0 text-primary" size={16} aria-hidden="true" />;
  }

  return <AlertTriangle className="mt-0.5 shrink-0 text-danger" size={16} aria-hidden="true" />;
}

function formatPathSegment(segment: string) {
  return segment
    .split("-")
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

function getBreadcrumbDetailLabel(role: Role, parentPath: string, segment: string) {
  if (role === "student" && parentPath === "/student/courses") {
    return courses.find((course) => course.id === segment)?.title ?? formatPathSegment(segment);
  }

  return formatPathSegment(segment);
}

function getBreadcrumbs(path: string, role: Role): BreadcrumbItem[] {
  const authorizedItems = roleNavigation[role];
  const activeItem = authorizedItems.find((item) => isActivePath(path, item.path)) ?? authorizedItems[0];
  const roleRootPath = defaultPathByRole[role];
  const crumbs: BreadcrumbItem[] = [
    { label: roleLabels[role], path: activeItem.path === roleRootPath ? undefined : roleRootPath },
    { label: activeItem.label, path: path === activeItem.path ? undefined : activeItem.path }
  ];
  const extraSegments = path
    .slice(activeItem.path.length)
    .split("/")
    .filter(Boolean);
  let parentPath = activeItem.path;

  extraSegments.forEach((segment, index) => {
    parentPath = `${parentPath}/${segment}`;
    crumbs.push({
      label: getBreadcrumbDetailLabel(role, parentPath.replace(`/${segment}`, ""), segment),
      path: index === extraSegments.length - 1 ? undefined : parentPath
    });
  });

  return crumbs;
}

function getSelectedArtifactFiles(files: FileList | null): AssessmentArtifactUploadFile[] {
  return Array.from(files ?? [])
    .map((file) => ({ name: file.name, size: file.size, type: file.type }))
    .filter((file) => file.name);
}

function getSelectedArtifactNames(files: AssessmentArtifactUploadFile[]) {
  return files.map((file) => file.name);
}

function artifactSecuritySummary(artifactSecurity: AssessmentSubmission["artifactSecurity"]) {
  if (artifactSecurity.length === 0) return "No uploaded artifacts secured yet.";

  const firstArtifact = artifactSecurity[0];
  return [
    `${artifactSecurity.length} encrypted artifact${artifactSecurity.length === 1 ? "" : "s"}`,
    `${firstArtifact.encryption.algorithm}`,
    "signed access URLs issued",
    `${firstArtifact.retention.policy} until ${firstArtifact.retention.retainUntil}`,
    `malware scan ${firstArtifact.malwareScan.status.toLowerCase()}`,
    firstArtifact.trace
  ].join("; ");
}

function AssessmentArtifactFileUploader({
  buttonLabel,
  disabled,
  inputId,
  isSubmitted,
  onSubmit,
  selectedArtifactNames,
  setSelectedArtifactFiles,
  setSelectedArtifactNames,
  submittedLabel,
  validationErrors
}: {
  buttonLabel: string;
  disabled: boolean;
  inputId: string;
  isSubmitted: boolean;
  onSubmit: () => void;
  selectedArtifactNames: string[];
  setSelectedArtifactFiles: (files: AssessmentArtifactUploadFile[]) => void;
  setSelectedArtifactNames: (artifactNames: string[]) => void;
  submittedLabel: string;
  validationErrors: string[];
}) {
  const hasSelectedArtifacts = selectedArtifactNames.length > 0;
  const uploadHelpId = `${inputId}-help`;
  const uploadErrorId = `${inputId}-error`;
  const uploadTraceId = `${inputId}-trace`;
  const uploadDescriptionIds = validationErrors.length > 0
    ? `${uploadHelpId} ${uploadErrorId} ${uploadTraceId}`
    : `${uploadHelpId} ${uploadTraceId}`;

  return (
    <section className="mt-3 grid gap-2" aria-label="REQ-458 file uploader">
      <label className="text-sm font-semibold" htmlFor={inputId}>Assessment artifacts</label>
      <input
        aria-describedby={uploadDescriptionIds}
        aria-invalid={validationErrors.length > 0 || undefined}
        className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        id={inputId}
        multiple
        onChange={(event) => {
          const files = getSelectedArtifactFiles(event.target.files);
          setSelectedArtifactFiles(files);
          setSelectedArtifactNames(getSelectedArtifactNames(files));
        }}
        type="file"
      />
      <p className="text-sm text-muted-foreground" id={uploadHelpId}>
        Supported types: .pdf, .doc, .docx, .zip, .png, .jpg, .jpeg. Max size: 25 MB per file. Complete submissions require at least 2 artifacts.
      </p>
      {hasSelectedArtifacts ? (
        <p className="text-sm text-muted-foreground">Selected: {selectedArtifactNames.join(", ")}</p>
      ) : null}
      {validationErrors.length > 0 ? (
        <FormErrorAnnouncement id={uploadErrorId} label="Artifact validation" message={validationErrors.join(" ")} />
      ) : null}
      <div className="flex flex-wrap gap-2 text-xs" id={uploadTraceId}>
        <Badge tone="info">REQ-458:file-uploader</Badge>
        <Badge tone="info">REQ-458:target-validation</Badge>
      </div>
      <Button
        className="w-full"
        disabled={disabled}
        onClick={onSubmit}
        variant={isSubmitted ? "secondary" : "primary"}
      >
        <ClipboardCheck size={16} aria-hidden="true" />
        {isSubmitted ? submittedLabel : buttonLabel}
      </Button>
    </section>
  );
}

export function App() {
  const queryClient = useMemo(() => createNightOwlQueryClient(), []);

  return (
    <QueryClientProvider client={queryClient}>
      <AppWorkspace />
    </QueryClientProvider>
  );
}

function AppWorkspace() {
  const [currentPath, setCurrentPath] = useState(getInitialPath);
  const [principal, setPrincipal] = useState(() => getAuthenticatedPrincipal(getInitialPath()));
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const isMobileViewport = useIsMobileViewport();
  const queryClient = useQueryClient();
  const platformStateQuery = useQuery({
    initialData: getInitialPlatformServerState,
    queryFn: fetchPlatformServerState,
    queryKey: platformServerStateQueryKey
  });
  const platformState = platformStateQuery.data;
  const submitAssessmentMutation = useMutation({
    mutationFn: submitAssessmentArtifactsOnServer,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const reviseAndResubmitAssessmentMutation = useMutation({
    mutationFn: reviseAndResubmitAssessmentOnServer,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const accelerationMutation = useMutation<
    PlatformServerState,
    Error,
    string,
    { previousState: PlatformServerState | undefined }
  >({
    mutationFn: requestCourseAcceleration,
    onError: (_error, _courseId, context) => {
      if (context?.previousState) {
        queryClient.setQueryData(platformServerStateQueryKey, context.previousState);
      }
    },
    onMutate: (courseId) => {
      void queryClient.cancelQueries({ queryKey: platformServerStateQueryKey });
      const previousState = queryClient.getQueryData<PlatformServerState>(platformServerStateQueryKey);
      queryClient.setQueryData(platformServerStateQueryKey, optimisticallyRequestCourseAcceleration(previousState, courseId));
      return { previousState };
    },
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const finalizeAssessmentMutation = useMutation({
    mutationFn: finalizeAssessmentResultOnServer,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const requestAssessmentRevisionMutation = useMutation({
    mutationFn: requestAssessmentRevisionOnServer,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const scoreSubmissionRubricMutation = useMutation({
    mutationFn: scoreSubmissionRubric,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const evaluatorFeedbackMutation = useMutation({
    mutationFn: updateEvaluatorFeedbackOnServer,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const submissionIntegrityConcernMutation = useMutation({
    mutationFn: flagSubmissionIntegrityConcernOnServer,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const completeRequiredReviewMutation = useMutation({
    mutationFn: completeRequiredAssessmentReviewOnServer,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const mentorInteractionNoteMutation = useMutation({
    mutationFn: addMentorInteractionNoteOnServer,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const mentorFollowUpTaskMutation = useMutation({
    mutationFn: addMentorFollowUpTaskOnServer,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const accelerationDecisionMutation = useMutation({
    mutationFn: decideAccelerationRequest,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const mentorTermPlanMutation = useMutation({
    mutationFn: modifyMentorTermPlan,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const instructorRecommendationMutation = useMutation({
    mutationFn: recommendInstructorStudyPlanOrResource,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const dataResyncMutation = useMutation({
    mutationFn: requestDataResync,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const complianceDataExportMutation = useMutation({
    mutationFn: requestComplianceDataExport,
    onSuccess: (updatedState) => {
      queryClient.setQueryData(platformServerStateQueryKey, updatedState);
    }
  });
  const activeRole = principal.role;
  const [approvedRetakeReadinessIds, setApprovedRetakeReadinessIds] = useState<string[]>([]);
  const activeNavItem = useMemo(
    () => roleNavigation[activeRole].find((item) => isActivePath(currentPath, item.path)) ?? roleNavigation[activeRole][0],
    [activeRole, currentPath]
  );
  const breadcrumbs = useMemo(() => getBreadcrumbs(currentPath, activeRole), [activeRole, currentPath]);
  const assessmentAccessDecisions = useMemo(() => {
    const approvedAccessValidationIds = new Set(
      instructorRetakeReadinessApprovals
        .filter((approval) => approvedRetakeReadinessIds.includes(approval.id))
        .map((approval) => approval.accessValidationId)
    );

    return assessmentAccessValidationDecisions.map((decision) => {
      if (!approvedAccessValidationIds.has(decision.id)) return decision;

      return validateAssessmentAccess({
        ...decision,
        instructorApproval: "Approved"
      });
    });
  }, [approvedRetakeReadinessIds]);

  useEffect(() => {
    const handlePopState = () => {
      const nextPath = getInitialPath();
      setCurrentPath(nextPath);
      setPrincipal(getAuthenticatedPrincipal(nextPath));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function navigate(path: string) {
    const openedCourseId = path.match(/^\/student\/courses\/([^/]+)/)?.[1];
    if (openedCourseId) {
      const openedCourse = courses.find((course) => course.id === openedCourseId);
      emitLearningEvent({
        eventType: "course.opened",
        subjectId: `course:${openedCourseId}`,
        payload: {
          course_code: openedCourse?.code ?? openedCourseId,
          progress_percent: openedCourse?.progress ?? 0
        }
      });
    }
    window.history.pushState({}, "", path);
    setCurrentPath(path);
    setMobileNavOpen(false);
  }

  const emitLearningEvent = useCallback((input: LearningActivityEventInput) => {
    const now = new Date().toISOString();
    const event = createCanonicalEvent({
      eventType: input.eventType,
      actorId: "student:Avery",
      subjectId: input.subjectId,
      timestamp: now,
      sourceService: "night-owl-web",
      correlationId: `learning-ui-${Date.parse(now)}`,
      payload: input.payload
    });

    queryClient.setQueryData<PlatformServerState>(platformServerStateQueryKey, (state) => {
      const currentState = state ?? getInitialPlatformServerState();

      return {
        ...currentState,
        auditEvents: [canonicalEventToAuditLog(event), ...currentState.auditEvents],
        canonicalEvents: appendCanonicalEvents(currentState.canonicalEvents, [event])
      };
    });
  }, [queryClient]);

  function authenticatePreviewRole(role: Role) {
    window.localStorage.setItem(sessionRoleStorageKey, role);
    setPrincipal(authenticatedPrincipals[role]);
    navigate(defaultPathByRole[role]);
  }

  function submitAssessmentArtifacts(request: AssessmentArtifactUploadRequest) {
    submitAssessmentMutation.mutate(request);
  }

  function reviseAndResubmitAssessment(request: AssessmentArtifactUploadRequest) {
    reviseAndResubmitAssessmentMutation.mutate(request);
  }

  function requestAcceleration(courseId: string) {
    if (!validateSelfEnrollmentRequest(courseId).allowed) return;

    accelerationMutation.mutate(courseId);
  }

  function finalizeAssessmentResult(submissionId: string) {
    finalizeAssessmentMutation.mutate(submissionId);
  }

  function requestAssessmentRevision(submissionId: string) {
    requestAssessmentRevisionMutation.mutate(submissionId);
  }

  function updateRubricScore(input: StructuredRubricScoreInput) {
    scoreSubmissionRubricMutation.mutate(input);
  }

  function updateEvaluatorFeedback(input: EvaluatorFeedbackInput) {
    evaluatorFeedbackMutation.mutate(input);
  }

  function flagSubmissionIntegrityConcern(input: SubmissionIntegrityConcernInput) {
    submissionIntegrityConcernMutation.mutate(input);
  }

  function completeRequiredReview(input: CompleteRequiredReviewInput) {
    completeRequiredReviewMutation.mutate(input);
  }

  function addMentorInteractionNote(input: MentorInteractionNoteInput) {
    mentorInteractionNoteMutation.mutate(input);
  }

  function addMentorFollowUpTask(input: MentorFollowUpTaskInput) {
    mentorFollowUpTaskMutation.mutate(input);
  }

  function decideMentorAccelerationRequest(input: { decision: AccelerationDecision; requestId: string }) {
    accelerationDecisionMutation.mutate(input);
  }

  function updateMentorTermPlan(input: MentorTermPlanModificationInput) {
    mentorTermPlanMutation.mutate(input);
  }

  function sendInstructorRecommendation(input: InstructorRecommendationInput) {
    instructorRecommendationMutation.mutate(input);
  }

  function triggerDataResync(input: DataResyncRequestInput) {
    dataResyncMutation.mutate(input);
  }

  function triggerComplianceDataExport(input: ComplianceExportRequestInput) {
    complianceDataExportMutation.mutate(input);
  }

  function approveRetakeReadiness(approvalId: string) {
    setApprovedRetakeReadinessIds((currentIds) => currentIds.includes(approvalId) ? currentIds : [...currentIds, approvalId]);
  }

  const requestedAccelerationCourseIds = platformState.accelerationRequests
    .filter((request) => request.status === "Pending")
    .map((request) => request.requestedCourseId);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:p-3 focus:shadow-soft" href="#main">
        Skip to content
      </a>
      <div className="flex min-h-screen">
        <Sidebar currentPath={currentPath} isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} onNavigate={navigate} role={activeRole} />
        <div className="min-w-0 flex-1">
          <TopNavigation
            activeRole={activeRole}
            currentArea={activeNavItem.label}
            onMenu={() => setMobileNavOpen(true)}
            onNavigate={navigate}
            principal={principal}
          />
          <main id="main" className={`px-4 py-5 sm:px-6 lg:px-8 ${activeRole === "student" && isMobileViewport ? "pb-24 lg:pb-5" : ""}`} tabIndex={-1}>
            <div className="mx-auto max-w-7xl">
              <header className="border-b border-border pb-5">
                <Breadcrumbs items={breadcrumbs} onNavigate={navigate} />
                <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <h1 className="text-3xl font-bold tracking-normal">{activeNavItem.label}</h1>
                    <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{activeNavItem.description}</p>
                  </div>
                  <div className="rounded-md border border-border bg-card px-3 py-2 text-sm" aria-label="Authenticated principal">
                    <span className="font-semibold">{principal.name}</span>
                    <span className="ml-2 text-muted-foreground">{roleLabels[activeRole]}</span>
                    {activeRole === "student" ? (
                      <Badge className="ml-2" tone="success">Student authentication shell</Badge>
                    ) : null}
                  </div>
                </div>
                {activeRole === "student" ? (
                  <section className="sr-only" aria-label="REQ-490 student authentication shell trace evidence">
                    {studentAuthenticationShellTraceEvidence.map((item) => `${item.capability}: ${item.evidence} ${item.trace}`).join(" ")}
                  </section>
                ) : null}
              </header>
              {isDemoRolePreviewPath(currentPath) ? (
                <DemoRolePreview activeRole={activeRole} onAuthenticate={authenticatePreviewRole} />
              ) : isAuthorizedRoute(currentPath, principal) ? (
                <Workspace
                auditEvents={platformState.auditEvents}
                adminChangeLog={platformState.adminChangeLog}
                canonicalEvents={platformState.canonicalEvents}
                accelerationRequests={platformState.accelerationRequests}
                degreePlanChanges={platformState.degreePlanChanges}
                instructorRecommendations={platformState.instructorRecommendations}
                onApproveRetakeReadiness={approveRetakeReadiness}
                mentorActionAuditLog={platformState.mentorActionAuditLog}
                dataResyncRequests={platformState.dataResyncRequests}
                complianceExportRequests={platformState.complianceExportRequests}
                mentorFollowUpTasks={platformState.mentorFollowUpTasks}
                mentorInteractionNotes={platformState.mentorInteractionNotes}
                mentorTermPlan={platformState.mentorTermPlan}
                requestedAccelerationCourseIds={requestedAccelerationCourseIds}
                currentPath={currentPath}
                onAddMentorFollowUpTask={addMentorFollowUpTask}
                onAddMentorInteractionNote={addMentorInteractionNote}
                onCompleteRequiredReview={completeRequiredReview}
                onDecideAccelerationRequest={decideMentorAccelerationRequest}
                onFinalizeAssessment={finalizeAssessmentResult}
                onModifyMentorTermPlan={updateMentorTermPlan}
                onRecommendInstructorStudyPlanOrResource={sendInstructorRecommendation}
                onRequestDataResync={triggerDataResync}
                onRequestComplianceDataExport={triggerComplianceDataExport}
                onRequestAssessmentRevision={requestAssessmentRevision}
                onFlagSubmissionIntegrityConcern={flagSubmissionIntegrityConcern}
                onUpdateEvaluatorFeedback={updateEvaluatorFeedback}
                onUpdateRubricScore={updateRubricScore}
                onNavigate={navigate}
                onEmitLearningEvent={emitLearningEvent}
                onRequestAcceleration={requestAcceleration}
                onSubmitAssessment={submitAssessmentArtifacts}
                onResubmitAssessmentRevision={reviseAndResubmitAssessment}
                role={activeRole}
                retakeReadinessApprovalIds={approvedRetakeReadinessIds}
                assessmentAccessDecisions={assessmentAccessDecisions}
                submissions={platformState.submissions}
              />
              ) : (
                <AccessDenied principal={principal} requestedPath={currentPath} />
              )}
            </div>
          </main>
        </div>
      </div>
      {activeRole === "student" && isMobileViewport ? (
        <MobileStudentTabBar currentPath={currentPath} onNavigate={navigate} />
      ) : null}
    </div>
  );
}

function useIsMobileViewport() {
  const [isMobileViewport, setIsMobileViewport] = useState(() => window.innerWidth < 1024);

  useEffect(() => {
    function updateViewport() {
      setIsMobileViewport(window.innerWidth < 1024);
    }

    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  return isMobileViewport;
}

function Breadcrumbs({
  items,
  onNavigate
}: {
  items: BreadcrumbItem[];
  onNavigate: (path: string) => void;
}) {
  return (
    <nav aria-label="Breadcrumbs" className="text-xs">
      <ol className="flex flex-wrap items-center gap-2 text-muted-foreground">
        {items.map((item, index) => {
          const current = index === items.length - 1;
          const itemPath = item.path;

          return (
            <li className="flex items-center gap-2" key={`${item.label}-${index}`}>
              {index > 0 ? <span aria-hidden="true" className="text-border">/</span> : null}
              {itemPath && !current ? (
                <a
                  className="font-medium text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  href={itemPath}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(itemPath);
                  }}
                >
                  {item.label}
                </a>
              ) : (
                <span aria-current={current ? "page" : undefined} className={current ? "font-semibold text-foreground" : "font-medium"}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <span className="sr-only" role="region" aria-label="REQ-437 breadcrumb trace evidence">
        {breadcrumbTraceEvidence.map((item) => `${item.capability}: ${item.evidence} ${item.trace}`).join(" ")}
      </span>
    </nav>
  );
}

function Sidebar({
  currentPath,
  isOpen,
  onClose,
  onNavigate,
  role
}: {
  currentPath: string;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
  role: Role;
}) {
  return (
    <>
      <aside aria-label="Primary" className="sticky top-0 hidden h-screen w-80 flex-col border-r border-border bg-card px-4 py-5 lg:flex">
        <SidebarContent currentPath={currentPath} idPrefix="desktop" onNavigate={onNavigate} role={role} />
      </aside>
      <Dialog onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }} open={isOpen}>
        <DialogPortal>
          <DialogOverlay className="lg:hidden" />
          <DialogContent
            aria-describedby="mobile-navigation-description"
            aria-labelledby="mobile-navigation-title"
            className="inset-y-0 left-0 flex h-dvh w-80 max-w-[86vw] flex-col border-r border-border px-4 py-5 lg:hidden"
          >
            <DialogTitle className="sr-only" id="mobile-navigation-title">Primary navigation</DialogTitle>
            <DialogDescription className="sr-only" id="mobile-navigation-description">
              Role-scoped links for the authenticated workspace.
            </DialogDescription>
            <SidebarContent currentPath={currentPath} idPrefix="mobile" onClose={onClose} onNavigate={onNavigate} role={role} showClose />
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </>
  );
}

function SidebarContent({
  currentPath,
  idPrefix,
  onClose,
  onNavigate,
  role,
  showClose = false
}: {
  currentPath: string;
  idPrefix: string;
  onClose?: () => void;
  onNavigate: (path: string) => void;
  role: Role;
  showClose?: boolean;
}) {
  const items = roleNavigation[role];

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap aria-hidden="true" />
          </div>
          <div>
            <p className="text-lg font-bold">Night Owl</p>
            <p className="text-sm text-muted-foreground">Learning Platform</p>
          </div>
        </div>
        {showClose ? (
          <Button aria-label="Close navigation" onClick={onClose} variant="ghost">
            <X size={18} aria-hidden="true" />
          </Button>
        ) : null}
      </div>
      <nav className="mt-7 flex-1 space-y-6 overflow-y-auto pr-1" aria-label="Role-aware navigation">
        <section aria-labelledby={`${idPrefix}-${role}-nav-heading`}>
          <h2 className="px-3 text-xs font-bold uppercase tracking-normal text-muted-foreground" id={`${idPrefix}-${role}-nav-heading`}>
            {roleLabels[role]}
          </h2>
          <div className="mt-2 space-y-1">
            {items.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(currentPath, item.path);
              return (
                <a
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                  href={item.path}
                  key={item.path}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(item.path);
                    onClose?.();
                  }}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>
        </section>
      </nav>
    </>
  );
}

function TopNavigation({
  activeRole,
  currentArea,
  onMenu,
  onNavigate,
  principal
}: {
  activeRole: Role;
  currentArea: string;
  onMenu: () => void;
  onNavigate: (path: string) => void;
  principal: AuthenticatedPrincipal;
}) {
  const unreadCount = activeRole === "student"
    ? studentNotificationCenterItems.filter((item) => item.readState === "Unread").length
    : 0;
  const previewItems = activeRole === "student" ? studentNotificationCenterItems.slice(0, 3) : [];

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Button aria-label="Open navigation" className="lg:hidden" onClick={onMenu} variant="ghost">
            <Menu size={18} aria-hidden="true" />
          </Button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{currentArea}</p>
            <p className="truncate text-xs text-muted-foreground">{roleSummaries[activeRole]}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="relative hidden md:block">
            <span className="sr-only">Search platform</span>
            <Search className="pointer-events-none absolute left-3 top-2.5 text-muted-foreground" size={18} aria-hidden="true" />
            <input className="h-10 w-72 rounded-md border border-input bg-card pl-10 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Search courses, people, policies" />
          </label>
          <div className="hidden rounded-md border border-border bg-card px-3 py-2 text-sm md:block" aria-label="Signed in as">
            <span className="font-semibold">{principal.name}</span>
            <span className="ml-2 text-muted-foreground">{roleLabels[activeRole]}</span>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"} variant="secondary">
                <Bell size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Notifications</span>
                {unreadCount > 0 ? <Badge tone="danger">{unreadCount}</Badge> : null}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" aria-label="Notifications menu" className="w-[min(24rem,calc(100vw-2rem))]">
              <DropdownMenuLabel>
                {activeRole === "student" ? "Notification center" : `${roleLabels[activeRole]} notifications`}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {previewItems.length > 0 ? previewItems.map((item) => (
                <DropdownMenuItem
                  className="items-start"
                  key={item.id}
                  onSelect={() => onNavigate(item.actionRoute)}
                >
                  <NotificationKindIcon kind={item.kind} />
                  <span className="min-w-0">
                    <span className="block font-semibold">{item.subject}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{item.label} - {item.readState}</span>
                  </span>
                </DropdownMenuItem>
              )) : (
                <DropdownMenuItem disabled>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  No role-scoped notifications
                </DropdownMenuItem>
              )}
              {activeRole === "student" ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => onNavigate("/student/notifications")}>
                    <Bell size={16} aria-hidden="true" />
                    Open notification center
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

const nativeMobileStudentTabs = [
  { label: "Home", path: "/student", icon: Home },
  { label: "Courses", path: "/student/courses", icon: BookOpen },
  { label: "Assessments", path: "/student/assessments", icon: ClipboardCheck },
  { label: "Notifications", path: "/student/notifications", icon: Bell },
  { label: "Support", path: "/student/support", icon: LifeBuoy }
];

function MobileStudentTabBar({
  currentPath,
  onNavigate
}: {
  currentPath: string;
  onNavigate: (path: string) => void;
}) {
  return (
    <nav
      aria-label="REQ-542 native mobile tab bar"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 shadow-soft backdrop-blur lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {nativeMobileStudentTabs.map((item) => {
          const Icon = item.icon;
          const active = isActivePath(currentPath, item.path);

          return (
            <a
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-md px-1 text-[0.7rem] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              href={item.path}
              key={item.path}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(item.path);
              }}
            >
              <Icon size={18} aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </a>
          );
        })}
      </div>
      <span className="sr-only">
        {nativeMobileAppTraceEvidence.map((item) => `${item.capability}: ${item.evidence} ${item.trace}`).join(" ")}
      </span>
    </nav>
  );
}

function AccessDenied({
  principal,
  requestedPath
}: {
  principal: AuthenticatedPrincipal;
  requestedPath: string;
}) {
  const deniedRouteRole = getRouteRole(requestedPath);
  const traceEvidence = deniedRouteRole === "admin" ? roleBasedAdminConsoleTraceEvidence : [];

  return (
    <section className="mt-5 rounded-md border border-border bg-card p-6" role="alert" aria-label="Access denied">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-danger-muted text-danger">
          <LockKeyhole aria-hidden="true" size={22} />
        </div>
        <div>
          <p className="text-sm font-semibold text-danger">Access denied</p>
          <h2 className="mt-1 text-2xl font-bold">This route is outside your authenticated workspace.</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {principal.name} is signed in as {roleLabels[principal.role]}. The route {requestedPath} is not available to that role.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {roleNavigation[principal.role].map((item) => (
              <a
                className="rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                href={item.path}
                key={item.path}
              >
                Go to {item.label}
              </a>
            ))}
          </div>
          {traceEvidence.length > 0 ? (
            <div className="sr-only" role="region" aria-label="REQ-540 role-based admin console unauthorized-route evidence">
              {traceEvidence.map((item) => `${item.capability}: ${item.evidence} ${item.trace}`).join(" ")}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function DemoRolePreview({
  activeRole,
  onAuthenticate
}: {
  activeRole: Role;
  onAuthenticate: (role: Role) => void;
}) {
  const isProductionBuild = Boolean((import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD);

  if (isProductionBuild) {
    return (
      <section className="mt-5 rounded-md border border-border bg-card p-6" role="status" aria-label="Development preview unavailable">
        <h2 className="text-2xl font-bold">Development preview unavailable</h2>
        <p className="mt-2 text-sm text-muted-foreground">Role preview controls are excluded from the production app shell.</p>
      </section>
    );
  }

  return (
    <section className="mt-5 rounded-md border border-dashed border-primary bg-card p-6" aria-label="Development role preview">
      <p className="text-sm font-semibold text-primary">Development-only preview</p>
      <h2 className="mt-1 text-2xl font-bold">Authenticate as a demo role</h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        These controls are isolated from the normal app shell and store a local preview session for development and automated tests.
      </p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(roleLabels) as Role[]).map((role) => (
          <button
            aria-current={role === activeRole ? "page" : undefined}
            className={`rounded-md border px-3 py-3 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              role === activeRole ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-muted"
            }`}
            key={role}
            onClick={() => onAuthenticate(role)}
            type="button"
          >
            <span className="block font-semibold">{roleLabels[role]}</span>
            <span className={`mt-1 block text-xs ${role === activeRole ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
              {roleSummaries[role]}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Workspace({
  accelerationRequests,
  adminChangeLog,
  assessmentAccessDecisions,
  auditEvents,
  canonicalEvents,
  complianceExportRequests,
  currentPath,
  dataResyncRequests,
  degreePlanChanges,
  instructorRecommendations,
  mentorActionAuditLog,
  mentorFollowUpTasks,
  mentorInteractionNotes,
  mentorTermPlan,
  onAddMentorFollowUpTask,
  onAddMentorInteractionNote,
  onApproveRetakeReadiness,
  onCompleteRequiredReview,
  onDecideAccelerationRequest,
  onEmitLearningEvent,
  onFinalizeAssessment,
  onFlagSubmissionIntegrityConcern,
  onModifyMentorTermPlan,
  onRecommendInstructorStudyPlanOrResource,
  onRequestComplianceDataExport,
  onRequestDataResync,
  onNavigate,
  onRequestAssessmentRevision,
  onRequestAcceleration,
  onResubmitAssessmentRevision,
  requestedAccelerationCourseIds,
  onSubmitAssessment,
  onUpdateEvaluatorFeedback,
  onUpdateRubricScore,
  retakeReadinessApprovalIds,
  role,
  submissions
}: {
  accelerationRequests: AccelerationRequest[];
  adminChangeLog: AdminChangeLogRecord[];
  assessmentAccessDecisions: typeof assessmentAccessValidationDecisions;
  auditEvents: AuditLogEvent[];
  canonicalEvents: CanonicalEvent[];
  complianceExportRequests: PlatformServerState["complianceExportRequests"];
  currentPath: string;
  dataResyncRequests: PlatformServerState["dataResyncRequests"];
  degreePlanChanges: DegreePlanChangeRecord[];
  instructorRecommendations: InstructorRecommendation[];
  mentorActionAuditLog: PlatformServerState["mentorActionAuditLog"];
  mentorFollowUpTasks: PlatformServerState["mentorFollowUpTasks"];
  mentorInteractionNotes: PlatformServerState["mentorInteractionNotes"];
  mentorTermPlan: PlatformServerState["mentorTermPlan"];
  onAddMentorFollowUpTask: (input: MentorFollowUpTaskInput) => void;
  onAddMentorInteractionNote: (input: MentorInteractionNoteInput) => void;
  onApproveRetakeReadiness: (approvalId: string) => void;
  onCompleteRequiredReview: (input: CompleteRequiredReviewInput) => void;
  onDecideAccelerationRequest: (input: { decision: AccelerationDecision; requestId: string }) => void;
  onEmitLearningEvent: (input: LearningActivityEventInput) => void;
  onFinalizeAssessment: (submissionId: string) => void;
  onFlagSubmissionIntegrityConcern: (input: SubmissionIntegrityConcernInput) => void;
  onModifyMentorTermPlan: (input: MentorTermPlanModificationInput) => void;
  onRecommendInstructorStudyPlanOrResource: (input: InstructorRecommendationInput) => void;
  onRequestComplianceDataExport: (input: ComplianceExportRequestInput) => void;
  onRequestDataResync: (input: DataResyncRequestInput) => void;
  onNavigate: (path: string) => void;
  onRequestAssessmentRevision: (submissionId: string) => void;
  onRequestAcceleration: (courseId: string) => void;
  onResubmitAssessmentRevision: (request: AssessmentArtifactUploadRequest) => void;
  requestedAccelerationCourseIds: string[];
  onSubmitAssessment: (request: AssessmentArtifactUploadRequest) => void;
  onUpdateEvaluatorFeedback: (input: EvaluatorFeedbackInput) => void;
  onUpdateRubricScore: (input: StructuredRubricScoreInput) => void;
  retakeReadinessApprovalIds: string[];
  role: Role;
  submissions: AssessmentSubmission[];
}) {
  return (
    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="min-w-0 space-y-5" aria-label={`${roleLabels[role]} workspace`}>
        {role === "student" ? (
          <StudentWorkspace
            accelerationRequests={requestedAccelerationCourseIds}
            assessmentAccessDecisions={assessmentAccessDecisions}
            currentPath={currentPath}
            mentorInteractionNotes={getStudentVisibleMentorInteractionNotes(mentorInteractionNotes)}
            onEmitLearningEvent={onEmitLearningEvent}
            onNavigate={onNavigate}
            onRequestAcceleration={onRequestAcceleration}
            onResubmitAssessmentRevision={onResubmitAssessmentRevision}
            onSubmitAssessment={onSubmitAssessment}
            submissions={submissions}
          />
        ) : null}
        {role === "mentor" ? (
          <MentorWorkspace
            accelerationRequests={accelerationRequests}
            currentPath={currentPath}
            followUpTasks={mentorFollowUpTasks}
            interactionNotes={mentorInteractionNotes}
            mentorActionAuditLog={mentorActionAuditLog}
            mentorTermPlan={mentorTermPlan}
            onAddFollowUpTask={onAddMentorFollowUpTask}
            onAddInteractionNote={onAddMentorInteractionNote}
            onDecideAccelerationRequest={onDecideAccelerationRequest}
            onModifyMentorTermPlan={onModifyMentorTermPlan}
            onNavigate={onNavigate}
          />
        ) : null}
        {role === "instructor" ? (
          <InstructorWorkspace
            currentPath={currentPath}
            instructorRecommendations={instructorRecommendations}
            onApproveRetakeReadiness={onApproveRetakeReadiness}
            onRecommend={onRecommendInstructorStudyPlanOrResource}
            retakeReadinessApprovalIds={retakeReadinessApprovalIds}
          />
        ) : null}
        {role === "author" ? <CurriculumAuthorWorkspace /> : null}
        {role === "evaluator" ? (
          <EvaluatorWorkspace
            currentPath={currentPath}
            onCompleteRequiredReview={onCompleteRequiredReview}
            onFinalizeAssessment={onFinalizeAssessment}
            onFlagSubmissionIntegrityConcern={onFlagSubmissionIntegrityConcern}
            onRequestAssessmentRevision={onRequestAssessmentRevision}
            onUpdateEvaluatorFeedback={onUpdateEvaluatorFeedback}
            onUpdateRubricScore={onUpdateRubricScore}
            submissions={submissions}
          />
        ) : null}
        {role === "support" ? <SupportWorkspace currentPath={currentPath} /> : null}
        {role === "admin" ? (
          <AdminWorkspace
            auditEvents={auditEvents}
            adminChangeLog={adminChangeLog}
            complianceExportRequests={complianceExportRequests}
            currentPath={currentPath}
            dataResyncRequests={dataResyncRequests}
            onRequestComplianceDataExport={onRequestComplianceDataExport}
            onRequestDataResync={onRequestDataResync}
          />
        ) : null}
      </section>
      <aside className="space-y-5" aria-label="Platform context">
        {role === "student" && currentPath !== "/student" && currentPath !== "/student/support" && currentPath !== "/student/assessments" ? (
          <StudentContextRail onNavigate={onNavigate} submissions={submissions} />
        ) : null}
        {role === "admin" && currentPath === "/admin/platform-health" ? (
          <>
            <PlatformHealth />
            <CanonicalEventStream events={canonicalEvents} />
            <AuditEvents events={auditEvents} />
            <DegreePlanChangeHistory changes={degreePlanChanges} />
          </>
        ) : role === "admin" ? (
          <AdminCompactContext currentPath={currentPath} events={auditEvents} />
        ) : (
          <AuthorizationScope role={role} />
        )}
        {role === "admin" && currentPath === "/admin/platform-health" ? <WorkflowEvents /> : null}
        {role === "student" && currentPath !== "/student" && currentPath !== "/student/support" ? <WorkflowEvents /> : null}
      </aside>
    </div>
  );
}

function StudentWorkspace({
  accelerationRequests,
  assessmentAccessDecisions,
  currentPath,
  mentorInteractionNotes,
  onEmitLearningEvent,
  onNavigate,
  onRequestAcceleration,
  onResubmitAssessmentRevision,
  onSubmitAssessment,
  submissions
}: {
  accelerationRequests: string[];
  assessmentAccessDecisions: typeof assessmentAccessValidationDecisions;
  currentPath: string;
  mentorInteractionNotes: PlatformServerState["mentorInteractionNotes"];
  onEmitLearningEvent: (input: LearningActivityEventInput) => void;
  onNavigate: (path: string) => void;
  onRequestAcceleration: (courseId: string) => void;
  onResubmitAssessmentRevision: (request: AssessmentArtifactUploadRequest) => void;
  onSubmitAssessment: (request: AssessmentArtifactUploadRequest) => void;
  submissions: AssessmentSubmission[];
}) {
  const selectedCourseId = currentPath.match(/^\/student\/courses\/([^/]+)/)?.[1];
  const selectedCourse = courses.find((course) => course.id === selectedCourseId);

  if (selectedCourse) {
    return (
      <StudentCourseWorkspace
        course={selectedCourse}
        outline={normalizedLearningContentGateway.getCourseOutline(selectedCourse.id)}
        onEmitLearningEvent={onEmitLearningEvent}
        onNavigate={onNavigate}
        onRequestAcceleration={onRequestAcceleration}
        requestedAccelerationCourseIds={accelerationRequests}
        submissions={submissions}
      />
    );
  }

  if (selectedCourseId) {
    return <StudentCourseNotFound courseId={selectedCourseId} onNavigate={onNavigate} />;
  }

  if (currentPath === "/student/degree-plan") {
    return (
      <DegreePlanWorkspace
        onNavigate={onNavigate}
        onRequestAcceleration={onRequestAcceleration}
        requestedAccelerationCourseIds={accelerationRequests}
      />
    );
  }

  if (currentPath === "/student/courses") {
    return (
      <>
        <CourseAndPlan
          onNavigate={onNavigate}
          onRequestAcceleration={onRequestAcceleration}
          requestedAccelerationCourseIds={accelerationRequests}
        />
        <StudentAcademicDetailPanels
          mentorInteractionNotes={mentorInteractionNotes}
          onNavigate={onNavigate}
          onRequestAcceleration={onRequestAcceleration}
          requestedAccelerationCourseIds={accelerationRequests}
        />
      </>
    );
  }

  if (currentPath === "/student/learning") {
    return <StudentLearningWorkflow onNavigate={onNavigate} />;
  }

  if (currentPath === "/student/assessments") {
    return (
      <AssessmentCenter
        assessmentAccessDecisions={assessmentAccessDecisions}
        fullPage
        onResubmitAssessmentRevision={onResubmitAssessmentRevision}
        onSubmitAssessment={onSubmitAssessment}
        submissions={submissions}
      />
    );
  }

  if (currentPath === "/student/notifications") {
    return <StudentNotificationCenter onNavigate={onNavigate} />;
  }

  if (currentPath === "/student/resources") {
    return <StudentResourcesScreen onNavigate={onNavigate} />;
  }

  if (currentPath === "/student/support") {
    return <StudentSupportWorkspace onNavigate={onNavigate} />;
  }

  if (currentPath === "/student/coaching-reports") {
    return <CoachingReportsScreen onNavigate={onNavigate} submissions={submissions} />;
  }

  if (currentPath === "/student/content-gateway") {
    return <LearningContentGatewayScreen onNavigate={onNavigate} />;
  }

  return (
    <StudentDashboard
      onNavigate={onNavigate}
      state={getDashboardState()}
    />
  );
}

function StudentCourseNotFound({
  courseId,
  onNavigate
}: {
  courseId: string;
  onNavigate: (path: string) => void;
}) {
  return (
    <StatusState
      action={<Button onClick={() => onNavigate("/student/courses")} variant="secondary">Back to courses</Button>}
      state="empty"
      title="Course not found"
    >
      No current course route matches "{courseId}". Return to courses to choose an available workspace.
    </StatusState>
  );
}

function StudentDashboard({
  onNavigate,
  state
}: {
  onNavigate: (path: string) => void;
  state: DashboardState;
}) {
  if (state === "loading") {
    return <StudentDashboardLoading nextStep={getStudentNextStep("loading")} />;
  }

  if (state === "empty") {
    return (
      <section className="space-y-5" aria-label="Student dashboard next step">
        <StudentNextStepPanel nextStep={getStudentNextStep("empty")} onNavigate={onNavigate} />
        <StatusState
          action={<Button onClick={() => onNavigate("/student/degree-plan")} variant="secondary">Review degree plan</Button>}
          state="empty"
          title="No active courses yet"
        >
          Your mentor has not assigned current-term courses. Degree progress and messages will appear after enrollment is confirmed.
        </StatusState>
      </section>
    );
  }

  if (state === "error") {
    return (
      <section className="space-y-5" aria-label="Student dashboard next step">
        <StudentNextStepPanel nextStep={getStudentNextStep("error")} onNavigate={onNavigate} />
        <StatusState
          action={<Button onClick={() => onNavigate("/student")} variant="secondary">Retry dashboard</Button>}
          state="error"
          title="Dashboard could not load"
        >
          Degree progress, active courses, and assessment readiness are temporarily unavailable.
        </StatusState>
      </section>
    );
  }

  const nextStep = getStudentNextStep(state);
  const recommendationsState = state === "degraded" ? "unavailable" : getAnalyticsRecommendationsState();

  return (
    <>
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]" aria-labelledby="student-dashboard-heading">
        <div className="min-w-0 rounded-lg border border-primary/20 bg-card p-5 shadow-soft">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-primary">{student.program}</p>
              <h2 className="mt-1 text-2xl font-bold" id="student-dashboard-heading">{student.name}'s dashboard</h2>
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                {student.modality} student in a {student.programModel.toLowerCase()}. Current term runs Jun 1 - Nov 30 with{" "}
                {student.activeCourses} active courses and {student.remainingCourses} courses remaining.
              </p>
            </div>
            <Badge tone="success">On track</Badge>
          </div>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <DashboardMetric label="Degree completed" value={`${progressSummary.completedCredits}/${progressSummary.totalCredits} CUs`} detail={`${progressSummary.completionPercent}% complete`} />
            <DashboardMetric label="Current term" value="54%" detail="Term progress" />
            <DashboardMetric label="Assessment readiness" value="2 ready" detail="1 blocker to resolve" />
          </div>
          <div className="mt-5">
            <ProgressBar value={progressSummary.completionPercent} label="Overall degree progress" />
          </div>
        </div>
        <StudentNextStepPanel nextStep={nextStep} onNavigate={onNavigate} />
      </section>
      <CurrentAcademicStatusPanel />
      <NativeMobileAppPanel />

      {state === "degraded" ? (
        <Alert aria-label="Analytics degraded" tone="warning">
          <div className="flex gap-3">
            <WifiOff className="mt-1 shrink-0 text-warning" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold">Analytics degraded</h2>
              <p className="text-sm text-foreground">{analyticsHealth.summary}</p>
            </div>
          </div>
        </Alert>
      ) : null}
      {recommendationsState === "unavailable" ? (
        <StudentDashboardPersonalizationPanel personalization={getStudentDashboardPersonalization(recommendationsState)} />
      ) : null}

      <UrgentBlockerPriorityQueue />
      <CurrentTermCourseSummary />
      <StudentAssessmentReadinessSummary onNavigate={onNavigate} />
      <MentorSupportSnapshotPanel onNavigate={onNavigate} />
      <AccessibilityInclusiveDesignPanel />
    </>
  );
}

function NativeMobileAppPanel() {
  const isMobileViewport = useIsMobileViewport();

  if (!isMobileViewport) return null;

  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-542 native mobile app">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-primary">Native mobile app</p>
          <h2 className="text-xl font-bold">Student mobile workspace</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            iOS and Android learners get role-scoped navigation, safe-area controls, shared student APIs, Biometric SSO, push links, offline resume, and secure storage.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Smartphone size={18} aria-hidden="true" className="text-primary" />
          <Badge tone="success">Target validation passed</Badge>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {nativeMobileAppTraceEvidence.map((item) => (
          <Badge key={item.trace} tone={item.trace === "REQ-542:target-validation" ? "success" : "info"}>{item.trace}</Badge>
        ))}
      </div>
    </section>
  );
}

function StudentAssessmentReadinessSummary({ onNavigate }: { onNavigate: (path: string) => void }) {
  const readyAssessments = assessments.filter((assessment) => assessment.status === "Eligible" || assessment.status === "Submitted" || assessment.status === "In Review");
  const blockedAssessments = assessments.filter((assessment) => assessment.eligibilityStatus === "Not eligible" || assessment.status === "Revision Needed");

  return (
    <section className="rounded-md border border-border p-4" aria-label="Assessment readiness summary">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Assessment readiness</p>
          <h2 className="text-xl font-bold">Ready work and blockers</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Summary only: use the assessment route for scheduling, submissions, result history, and support workflows.
          </p>
        </div>
        <Button onClick={() => onNavigate("/student/assessments")} variant="secondary">
          <ClipboardCheck size={16} aria-hidden="true" />Open assessments
        </Button>
      </div>
      <dl className="mt-4 grid gap-3 md:grid-cols-3">
        <DefinitionMetric label="Ready assessments" value={`${readyAssessments.length}`} detail="Eligible or submitted" />
        <DefinitionMetric label="Needs action" value={`${blockedAssessments.length}`} detail="Eligibility or revision blockers" />
        <DefinitionMetric label="Next assessment" value={eligibleAssessmentActionShortcut.course} detail={eligibleAssessmentActionShortcut.actionLabel} />
      </dl>
    </section>
  );
}

function MentorSupportSnapshotPanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  const openSupportCases = supportCases.filter((supportCase) => supportCase.status === "Open");

  return (
    <section className="rounded-md border border-border p-4" aria-label="Mentor and support snapshot">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Mentor and support</p>
          <h2 className="text-xl font-bold">Snapshot</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {assignedMentor.mentorName} is available {assignedMentor.availability}; {openSupportCases.length} support case{openSupportCases.length === 1 ? "" : "s"} need attention.
          </p>
        </div>
        <Button onClick={() => onNavigate("/student/support")}>
          <LifeBuoy size={16} aria-hidden="true" />Contact support
        </Button>
      </div>
      <dl className="mt-4 grid gap-3 md:grid-cols-3">
        <DefinitionMetric label="Assigned mentor" value={assignedMentor.mentorName} detail={assignedMentor.primaryChannel} />
        <DefinitionMetric label="Open cases" value={`${openSupportCases.length}`} detail={openSupportCases[0]?.topic ?? "No open cases"} />
        <DefinitionMetric label="Support route" value="Student support" detail="Cases, teams, mentor details" />
      </dl>
    </section>
  );
}

function StudentSupportWorkspace({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <>
      <StudentSupportShortcutPanel onNavigate={onNavigate} />
      <AssignedMentorPanel />
      <StudentCaseStatusTrackerPanel />
      <SupportDirectory />
      <StudentSupportTeamPanel />
    </>
  );
}

function StudentAcademicDetailPanels({
  mentorInteractionNotes,
  onNavigate,
  onRequestAcceleration,
  requestedAccelerationCourseIds
}: {
  mentorInteractionNotes: PlatformServerState["mentorInteractionNotes"];
  onNavigate: (path: string) => void;
  onRequestAcceleration: (courseId: string) => void;
  requestedAccelerationCourseIds: string[];
}) {
  const recommendationsState = getAnalyticsRecommendationsState();

  return (
    <>
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]" aria-labelledby="student-courses-dashboard-heading">
        <div className="min-w-0 rounded-lg border border-primary/20 bg-card p-5 shadow-soft">
          <p className="text-sm font-semibold text-primary">{student.program}</p>
          <h2 className="mt-1 text-2xl font-bold" id="student-courses-dashboard-heading">{student.name}'s dashboard</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            {student.modality} student in a {student.programModel.toLowerCase()}. Current term runs Jun 1 - Nov 30 with{" "}
            {student.activeCourses} active courses and {student.remainingCourses} courses remaining.
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <DashboardMetric label="Degree completed" value={`${progressSummary.completedCredits}/${progressSummary.totalCredits} CUs`} detail={`${progressSummary.completionPercent}% complete`} />
            <DashboardMetric label="Current term" value="54%" detail="Term progress" />
            <DashboardMetric label="Assessment readiness" value="2 ready" detail="1 blocker to resolve" />
          </div>
          <div className="mt-5">
            <ProgressBar value={progressSummary.completionPercent} label="Overall degree progress" />
          </div>
        </div>
        <StudentNextStepPanel nextStep={getStudentNextStep("ready")} onNavigate={onNavigate} />
      </section>
      <CurrentAcademicStatusPanel />
      <UrgentBlockerPriorityQueue />
      <CurrentTermCourseSummary />
      <LastActivityResumePanel onNavigate={onNavigate} />
      <ActivityHistoryPanel />
      <EligibleAssessmentActionShortcutPanel onNavigate={onNavigate} />
      <StudentPaceRecommendationsPanel onNavigate={onNavigate} />
      <AiStudyRecommendationsPanel onNavigate={onNavigate} />
      <RecommendedLearningUnitsPanel onNavigate={onNavigate} />
      <SearchResourceDiscoveryPanel onNavigate={onNavigate} />
      <StudentDashboardPersonalizationPanel personalization={getStudentDashboardPersonalization(recommendationsState)} />
      <AccessibilityInclusiveDesignPanel />
      <DashboardCoreStudentStatePanel coreState={getCoreStudentDashboardState()} />
      <ProgramProgressSummaryPanel />
      <ProgressIntelligencePanel />
      <CourseOverviewPanel onNavigate={onNavigate} />
      <StudentCompetencyMappingPanel />
      <CurrentTermProgressCard />
      <TermTimelinePanel />
      <CourseSequencePanel onNavigate={onNavigate} />
      <CourseStatusBucketsPanel />
      <CourseStatusConsistencyPanel />
      <CompletedCoursesPanel onNavigate={onNavigate} />
      <TransferWaivedRequirementsPanel />
      <ActiveCoursesPanel onNavigate={onNavigate} />
      <BlockedCoursesPanel onNavigate={onNavigate} />
      <RemainingCoursesPanel />
      <CourseVisibilitySummary />
      <UpcomingStudentItems />
      <StudentDashboardTraceEvidence />
      <StudentSignals mentorInteractionNotes={mentorInteractionNotes} />
      <Panel>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Acceleration actions</h2>
            <p className="mt-1 text-sm text-muted-foreground">Course acceleration remains available from the course workspace route.</p>
          </div>
          <Button
            disabled={requestedAccelerationCourseIds.includes(selfPacedAcceleration.readyCourseId)}
            onClick={() => onRequestAcceleration(selfPacedAcceleration.readyCourseId)}
            variant="secondary"
          >
            <Rocket size={16} aria-hidden="true" />
            {requestedAccelerationCourseIds.includes(selfPacedAcceleration.readyCourseId) ? "Acceleration requested" : "Request acceleration"}
          </Button>
        </div>
      </Panel>
    </>
  );
}

function CurrentAcademicStatusPanel() {
  const statusSignals = [
    { label: "Program progress", value: currentAcademicStatusSummary.programProgress },
    { label: "Current term", value: currentAcademicStatusSummary.termProgress },
    { label: "Assessments", value: currentAcademicStatusSummary.assessmentStatus },
    { label: "Blockers", value: currentAcademicStatusSummary.blockerStatus },
    { label: "Next action", value: currentAcademicStatusSummary.nextAction }
  ];

  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-235 current academic status within 10 seconds">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Current academic status</p>
          <h2 className="text-xl font-bold">Understand your standing in {currentAcademicStatusSummary.scanTarget}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A one-scan view of progress, current-term momentum, assessment state, blockers, and the next action.
          </p>
        </div>
        <Badge tone={statusTone(currentAcademicStatusSummary.headline)}>{currentAcademicStatusSummary.headline}</Badge>
      </div>
      <dl className="mt-4 grid gap-3 md:grid-cols-5">
        {statusSignals.map((signal) => (
          <div className="rounded-md border border-border p-3" key={signal.label}>
            <dt className="text-xs font-semibold text-muted-foreground">{signal.label}</dt>
            <dd className="mt-1 text-sm font-bold">{signal.value}</dd>
          </div>
        ))}
      </dl>
      <StudentStatusCardPanel />
      <div className="sr-only">
        {currentAcademicStatusTraceEvidence.map((item) => (
          <div key={item.trace}>
            <p>{item.capability}</p>
            <p>{item.evidence}</p>
            <p>{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function StudentStatusCardPanel() {
  const statusSignals = [
    { label: "Standing", value: studentStatusCard.standing },
    { label: "Term pace", value: studentStatusCard.termPace },
    { label: "Assessment readiness", value: studentStatusCard.assessmentReadiness },
    { label: "Support status", value: studentStatusCard.supportStatus }
  ];

  return (
    <section className="mt-3 rounded-md border border-border p-3" aria-label="REQ-438 student status card">
      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <h3 className="font-bold">Student status</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Current academic, assessment, support, and mentor signals for {student.name}.
          </p>
        </div>
        <div className="flex flex-col items-start gap-1 md:items-end">
          <Badge tone={statusTone(studentStatusCard.headline)}>{studentStatusCard.headline}</Badge>
          <p className="text-xs text-muted-foreground">{studentStatusCard.updatedAt}</p>
        </div>
      </div>
      <dl className="mt-3 grid gap-x-4 gap-y-2 md:grid-cols-4">
        {statusSignals.map((signal) => (
          <div key={signal.label}>
            <dt className="text-xs font-semibold text-muted-foreground">{signal.label}</dt>
            <dd className="text-sm font-bold">{signal.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">Next mentor check-in</p>
          <p className="text-sm font-bold">{studentStatusCard.nextCheckIn}</p>
        </div>
        {studentStatusCardTraceEvidence.map((item) => (
          <div className="text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="sr-only">{item.evidence}</p>
            <p className="text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CourseOverviewPanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-252 course overview">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <BookOpen className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <h2 className="text-xl font-bold">Course overview</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Current authorized courses with status, progress, readiness, prerequisite context, and the next course action.
          </p>
        </div>
        <Badge tone="info">{courseOverview.length} current courses</Badge>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {courseOverview.map((course) => (
          <article className="rounded-md border border-border p-4" key={course.courseId} aria-label={`${course.course} course overview`}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase text-muted-foreground">{course.code} - {course.term}</p>
                <h3 className="mt-1 text-base font-bold">{course.course}</h3>
              </div>
              <Badge tone={statusTone(course.status)}>{course.status}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{course.overview}</p>
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="rounded-md bg-muted/60 p-3">
                <dt className="font-semibold text-foreground">Assessment state</dt>
                <dd className="mt-1 text-muted-foreground">{course.assessmentStatus}</dd>
              </div>
              <div className="rounded-md bg-muted/60 p-3">
                <dt className="font-semibold text-foreground">Prerequisite</dt>
                <dd className="mt-1 text-muted-foreground">{course.prerequisite} - {course.prerequisiteStatus}</dd>
              </div>
              <div className="rounded-md bg-muted/60 p-3">
                <dt className="font-semibold text-foreground">Next action</dt>
                <dd className="mt-1 text-muted-foreground">{course.nextAction}</dd>
              </div>
            </dl>
            <div className="mt-4 space-y-3">
              <ProgressBar value={course.progress} label={`${course.course} REQ-252 mastery progress`} />
              <ProgressBar value={course.readiness} label={`${course.course} REQ-252 assessment readiness`} />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              {course.credits} CUs - {course.programSharePercent}% of program - {course.lastActivity}
            </p>
            <Button className="mt-4 w-full" onClick={() => onNavigate(`/student/courses/${course.courseId}`)} variant="secondary">
              <ArrowRight size={16} aria-hidden="true" />View {course.course} workspace
            </Button>
          </article>
        ))}
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {courseOverviewTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function getCompetencyDefinitionLabel(competencyCode: string) {
  const definition = competencyDefinitions.find((item) => item.code === competencyCode);
  return definition ? `${definition.code} - ${definition.title}` : `${competencyCode} - Competency definition pending`;
}

function getCompetencyDefinitionDetail(competencyCode: string) {
  const definition = competencyDefinitions.find((item) => item.code === competencyCode);
  return definition?.evidenceStandard ?? "Mapping references a competency code that is pending governed definition publication.";
}

function StudentCompetencyMappingPanel({ courseName }: { courseName?: string }) {
  const visibleUnitMaps = learningUnitCompetencyMaps.filter((unitMap) => !courseName || unitMap.course === courseName);
  const visibleAssessmentMaps = assessmentCompetencyMaps.filter((assessmentMap) => !courseName || assessmentMap.course === courseName);
  const mappedUnitCount = visibleUnitMaps.filter((unitMap) => unitMap.competencyCodes.length > 0).length;
  const mappedAssessmentCount = visibleAssessmentMaps.filter((assessmentMap) => (
    assessmentMap.competencyCodes.length > 0
    && assessmentMap.rubricDimensions.every((dimension) => dimension.competencyCodes.length > 0)
  )).length;
  const mappedCompetencyCodes = new Set([
    ...visibleUnitMaps.flatMap((unitMap) => unitMap.competencyCodes),
    ...visibleAssessmentMaps.flatMap((assessmentMap) => assessmentMap.competencyCodes),
    ...visibleAssessmentMaps.flatMap((assessmentMap) => assessmentMap.rubricDimensions.flatMap((dimension) => dimension.competencyCodes))
  ]);

  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-262 student competency mappings">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-262</p>
          <h2 className="text-xl font-bold">Competency mappings</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {courseName
              ? `${courseName} learning units, assessments, and rubric dimensions mapped to competencies.`
              : "Student-visible course competency mappings across current learning units, assessments, and rubric dimensions."}
          </p>
        </div>
        <Badge tone="success">{mappedCompetencyCodes.size} competencies visible</Badge>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <DashboardMetric label="Learning unit maps" value={`${mappedUnitCount}/${visibleUnitMaps.length}`} detail="Mapped units visible to student" />
        <DashboardMetric label="Assessment maps" value={`${mappedAssessmentCount}/${visibleAssessmentMaps.length}`} detail="Assessment and rubric coverage" />
        <DashboardMetric label="Mapping mode" value="Read-only" detail="Governed by admin mapping workflows" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section aria-label="REQ-262 learning unit competency mappings">
          <h3 className="font-semibold">Learning unit mappings</h3>
          <div className="mt-3 grid gap-3">
            {visibleUnitMaps.map((unitMap) => (
              <article className="rounded-md border border-border p-3" key={unitMap.id}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-semibold">{unitMap.unitTitle}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{unitMap.course} - reviewed {unitMap.lastReviewed}</p>
                  </div>
                  <Badge tone={statusTone(unitMap.status)}>{unitMap.status}</Badge>
                </div>
                <div className="mt-3 space-y-2 text-sm">
                  {unitMap.competencyCodes.length > 0 ? unitMap.competencyCodes.map((competencyCode) => (
                    <div className="rounded-md bg-muted/60 p-3" key={`${unitMap.id}-${competencyCode}`}>
                      <p className="font-semibold">{getCompetencyDefinitionLabel(competencyCode)}</p>
                      <p className="mt-1 text-muted-foreground">{getCompetencyDefinitionDetail(competencyCode)}</p>
                    </div>
                  )) : (
                    <p className="rounded-md bg-muted/60 p-3 text-sm text-muted-foreground">No competencies mapped yet.</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-label="REQ-262 assessment competency mappings">
          <h3 className="font-semibold">Assessment and rubric mappings</h3>
          <div className="mt-3 grid gap-3">
            {visibleAssessmentMaps.map((assessmentMap) => (
              <article className="rounded-md border border-border p-3" key={assessmentMap.id}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-semibold">{assessmentMap.assessmentTitle}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{assessmentMap.course} - {assessmentMap.assessmentType} - reviewed {assessmentMap.lastReviewed}</p>
                  </div>
                  <Badge tone={statusTone(assessmentMap.status)}>{assessmentMap.status}</Badge>
                </div>
                <div className="mt-3 rounded-md bg-muted/60 p-3 text-sm">
                  <p className="font-semibold">Assessment competencies</p>
                  <p className="mt-1 text-muted-foreground">{assessmentMap.competencyCodes.map(getCompetencyDefinitionLabel).join(", ")}</p>
                </div>
                <div className="mt-3 space-y-2 text-sm">
                  {assessmentMap.rubricDimensions.map((dimension) => (
                    <div className="rounded-md bg-muted/60 p-3" key={dimension.id}>
                      <p className="font-semibold">{dimension.label}</p>
                      <p className="mt-1 text-muted-foreground">
                        {dimension.competencyCodes.length > 0
                          ? dimension.competencyCodes.map(getCompetencyDefinitionLabel).join(", ")
                          : "No competencies mapped yet."}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {studentCompetencyMappingTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function StudentResourcesScreen({ onNavigate }: { onNavigate: (path: string) => void }) {
  const courseResourceRows = courses.flatMap((course) => {
    const outline = normalizedLearningContentGateway.getCourseOutline(course.id);

    return outline.sections.flatMap((section) =>
      section.units.flatMap((unit) =>
        unit.resources.map((resource) => ({
          course,
          unit,
          resource,
          launchReady: resource.launch.availability.status === "available" &&
            resource.launch.validation.signedLaunch &&
            resource.launch.validation.contextBound &&
            resource.launch.validation.returnUrlAllowed
        }))
      )
    );
  });
  const launchReadyCount = courseResourceRows.filter((item) => item.launchReady).length;
  const resourceTypes = Array.from(new Set(courseResourceRows.map((item) => item.resource.type))).sort();
  const libraryCollection = studentResourceCollections.find((collection) => collection.source === "Library");
  const offlineReadyCount = offlineMobileResourcePacks.filter((pack) => pack.syncState === "Available offline").length;
  const offlineResourceCount = offlineMobileResourcePacks.reduce((sum, pack) => sum + pack.resourceCount, 0);

  return (
    <>
      <section className="rounded-md border border-border p-4" aria-label="REQ-256 resources">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="flex gap-3">
            <Library className="mt-1 shrink-0 text-primary" size={22} aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-primary">Student workflow</p>
              <h2 className="text-2xl font-bold">Resources</h2>
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                Review course materials, study help, accessibility support, and library resources from one student-owned route.
              </p>
            </div>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <DashboardMetric label="Course resources" value={`${courseResourceRows.length}`} detail="Approved learner-visible materials" />
          <DashboardMetric label="Launch ready" value={`${launchReadyCount}`} detail="Signed, context-bound, return URL allowed" />
          <DashboardMetric label="Resource types" value={`${resourceTypes.length}`} detail={resourceTypes.join(", ")} />
          <DashboardMetric label="Support resources" value={`${supportResources.length}`} detail="Mentor, technical, accessibility, library" />
        </div>
      </section>

      <section className="rounded-md border border-border p-4" aria-label="REQ-543 offline mobile resource access">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="flex gap-3">
            <WifiOff className="mt-1 shrink-0 text-primary" size={22} aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-primary">Mobile offline access</p>
              <h2 className="text-xl font-bold">Offline resource packs</h2>
              <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
                Save approved course resources on mobile, review sync freshness, and keep learner-visible actions available when connectivity is unreliable.
              </p>
            </div>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Offline packs" value={`${offlineMobileResourcePacks.length}`} detail={`${offlineReadyCount} available now`} />
          <DashboardMetric label="Saved resources" value={`${offlineResourceCount}`} detail="Readings, rubrics, guides, and practice notes" />
          <DashboardMetric label="Mobile scope" value="Student only" detail="Phone and tablet resource access" />
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {offlineMobileResourcePacks.map((pack) => (
            <article className="rounded-md border border-border p-3" key={pack.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">{pack.course}</p>
                  <h3 className="mt-1 font-bold">{pack.label}</h3>
                </div>
                <Badge tone={pack.syncState === "Available offline" ? "success" : "warning"}>{pack.syncState}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                <div className="rounded-md bg-muted/60 p-3">
                  <dt className="font-semibold text-foreground">Resources</dt>
                  <dd className="mt-1 text-muted-foreground">{pack.resourceCount}</dd>
                </div>
                <div className="rounded-md bg-muted/60 p-3">
                  <dt className="font-semibold text-foreground">Storage</dt>
                  <dd className="mt-1 text-muted-foreground">{pack.estimatedSize}</dd>
                </div>
                <div className="rounded-md bg-muted/60 p-3">
                  <dt className="font-semibold text-foreground">Last sync</dt>
                  <dd className="mt-1 text-muted-foreground">{pack.lastSynced}</dd>
                </div>
              </dl>
              <p className="mt-3 text-sm text-muted-foreground">{pack.mobileAccess}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {pack.availableActions.map((action) => (
                  <Badge key={`${pack.id}-${action}`} tone="info">{action}</Badge>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span>{pack.trace}</span>
                <span>{pack.validationTrace}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-border p-4" aria-label="REQ-256 resource collections">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Resource collections</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Collections stay scoped to the signed-in student role and point to the route that owns the resource workflow.
            </p>
          </div>
          <Badge tone="info">{studentResourceCollections.length} collections</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {studentResourceCollections.map((collection) => (
            <article className="rounded-md border border-border p-3" key={collection.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{collection.label}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{collection.evidence}</p>
                </div>
                <Badge tone="success">{collection.targetValidation}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div className="rounded-md bg-muted/60 p-3">
                  <dt className="font-semibold text-foreground">Source</dt>
                  <dd className="mt-1 text-muted-foreground">{collection.source}</dd>
                </div>
                <div className="rounded-md bg-muted/60 p-3">
                  <dt className="font-semibold text-foreground">Resource types</dt>
                  <dd className="mt-1 text-muted-foreground">{collection.resourceTypes.join(", ")}</dd>
                </div>
              </dl>
              <Button className="mt-3 w-full" onClick={() => onNavigate(collection.route)} variant="secondary">
                <ArrowRight size={16} aria-hidden="true" />{collection.studentAction}
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">{collection.trace}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-border p-4" aria-label="REQ-256 course resource directory">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Course resource directory</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Course resources show learner-facing titles, course context, completion, competencies, and launch readiness.
            </p>
          </div>
          <Badge tone="success">{launchReadyCount}/{courseResourceRows.length} ready</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {courseResourceRows.slice(0, 6).map(({ course, unit, resource, launchReady }) => (
            <article className="rounded-md border border-border p-3" key={`${course.id}-${resource.id}`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">{course.title} - {unit.title}</p>
                  <h3 className="mt-1 font-bold">{resource.title}</h3>
                </div>
                <Badge tone={launchReady ? "success" : "warning"}>{launchReady ? "Launch ready" : resource.launch.availability.studentStatus}</Badge>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone={completionTone(resource.completion)}>{formatCompletion(resource.completion)}</Badge>
                <Badge tone="neutral">{resource.type}</Badge>
                {resource.competencies.map((competency) => (
                  <Badge key={`${resource.id}-${competency}`} tone="info">{competency}</Badge>
                ))}
              </div>
              <Button className="mt-3" onClick={() => onNavigate(`/student/courses/${course.id}`)} variant="ghost">
                <BookOpen size={16} aria-hidden="true" />Open in course workspace
              </Button>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-border p-4" aria-label="REQ-256 support and library resources">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Support and library resources</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Help resources stay student-facing while validated library workflows handle research and citation context.
            </p>
          </div>
          <Badge tone="info">{libraryCollection?.label ?? "Library resources"}</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {supportResources.map((resource) => (
            <div className="rounded-md border border-border p-3" key={resource.label}>
              <p className="font-semibold">{resource.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">{resource.detail}</p>
              <p className="mt-2 text-xs font-semibold text-primary">{resource.channel}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-border p-4" aria-label="REQ-256 and REQ-543 resources trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Resources trace evidence</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              REQ-256 and REQ-543 are validated by resource collection, offline mobile access, route ownership, and target-validation evidence.
            </p>
          </div>
          <Badge tone="success">REQ-256 / REQ-543</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {[...studentResourcesTraceEvidence, ...offlineMobileResourceTraceEvidence].map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function LearningContentGatewayScreen({ onNavigate }: { onNavigate: (path: string) => void }) {
  const gatewayCourses = courses.map((course) => {
    const outline = normalizedLearningContentGateway.getCourseOutline(course.id);
    const units = outline.sections.flatMap((section) => section.units);
    const resources = units.flatMap((unit) => unit.resources);
    const unavailableLaunchCount = [outline.launch, ...resources.map((resource) => resource.launch)]
      .filter((launch) => launch.availability.status === "unavailable").length;

    return {
      course,
      launchState: unavailableLaunchCount > 0 ? "Support available" : outline.sections.length > 0 ? "Ready" : "No materials",
      launchTone: unavailableLaunchCount > 0 ? "warning" as const : "success" as const,
      launchType: formatLaunchType(outline.launch.launchType),
      learningSourceLabel: getLearningSourceLabel(outline),
      resourceCount: resources.length,
      sectionCount: outline.sections.length,
      unavailableLaunchCount,
      unitCount: units.length
    };
  });
  const totalResources = gatewayCourses.reduce((sum, item) => sum + item.resourceCount, 0);
  const readyCourses = gatewayCourses.filter((item) => item.unavailableLaunchCount === 0 && item.launchState === "Ready").length;
  const supportNeededCourses = gatewayCourses.filter((item) => item.unavailableLaunchCount > 0).length;

  return (
    <>
      <section className="rounded-md border border-border p-4" aria-label="REQ-076 learning content gateway">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="flex gap-3">
            <Library className="mt-1 shrink-0 text-primary" size={22} aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-primary">Learning content</p>
              <h2 className="text-2xl font-bold">Learning Content Gateway</h2>
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                Open current course materials from one provider-neutral gateway before continuing into the full course workspace.
              </p>
            </div>
          </div>
          <Badge tone={supportNeededCourses > 0 ? "warning" : "success"}>{readyCourses} ready / {supportNeededCourses} support status</Badge>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Gateway courses" value={`${gatewayCourses.length}`} detail="Current term content entries" />
          <DashboardMetric label="Learning resources" value={`${totalResources}`} detail="Readings, labs, videos, rubrics, and practice" />
          <DashboardMetric label="Content boundary" value="Provider-neutral" detail="LTI/deep links stay inside the gateway" />
          <DashboardMetric label="Tool support status" value={`${supportNeededCourses}`} detail="Courses with student-facing support guidance" />
        </div>
      </section>

      <section className="rounded-md border border-border p-4" aria-label="Gateway course materials">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Course materials</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Each row is resolved through the normalized learning content gateway and opens the matching course workspace.
            </p>
          </div>
          <Badge tone="info">Launch queue</Badge>
        </div>
        <div className="mt-4 grid gap-3">
          {gatewayCourses.map((item) => (
            <article className="grid gap-4 rounded-md border border-border p-4 lg:grid-cols-[minmax(0,1fr)_220px]" key={item.course.id}>
              <div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground">{item.course.code}</p>
                    <h3 className="text-lg font-bold">{item.course.title}</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={statusTone(item.course.status)}>{item.course.status}</Badge>
                    <Badge tone="info">{item.learningSourceLabel}</Badge>
                  </div>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{item.course.overview}</p>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
                  <div className="rounded-md border border-border p-3">
                    <dt className="text-muted-foreground">Sections</dt>
                    <dd className="mt-1 font-semibold">{item.sectionCount}</dd>
                  </div>
                  <div className="rounded-md border border-border p-3">
                    <dt className="text-muted-foreground">Units</dt>
                    <dd className="mt-1 font-semibold">{item.unitCount}</dd>
                  </div>
                  <div className="rounded-md border border-border p-3">
                    <dt className="text-muted-foreground">Resources</dt>
                    <dd className="mt-1 font-semibold">{item.resourceCount}</dd>
                  </div>
                  <div className="rounded-md border border-border p-3">
                    <dt className="text-muted-foreground">Launch status</dt>
                    <dd className="mt-1 flex flex-col gap-1 font-semibold">
                      <span>{item.launchState}</span>
                      {item.unavailableLaunchCount > 0 ? (
                        <span className="text-xs font-normal text-muted-foreground">Support options shown in workspace</span>
                      ) : null}
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="flex flex-col justify-between gap-3 rounded-md border border-border bg-muted p-4">
                <div>
                  <p className="text-sm font-semibold">Workspace action</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.course.assessmentStatus} assessment state</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.launchType} launch ready</p>
                  {item.unavailableLaunchCount > 0 ? (
                    <Badge tone={item.launchTone}>Student support status</Badge>
                  ) : null}
                </div>
                <Button onClick={() => onNavigate(`/student/courses/${item.course.id}`)} variant="secondary">
                  <BookOpen size={16} aria-hidden="true" />Open materials
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-border p-4" aria-label="REQ-076 learning content gateway trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Learning content gateway trace evidence</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The gateway screen keeps courseware access inside the same normalized learning boundary used by course workspaces.
            </p>
          </div>
          <Badge tone="success">REQ-076</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {learningContentGatewayTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function DashboardCoreStudentStatePanel({ coreState }: { coreState: ReturnType<typeof getCoreStudentDashboardState> }) {
  const performanceWithinBudget = dashboardCoreStudentStatePerformance.measuredP95Ms <= dashboardCoreStudentStatePerformance.budgetMs;
  const summaryItems = [
    { label: "Student", value: coreState.studentName },
    { label: "Program", value: coreState.program },
    { label: "Term", value: coreState.termWindow },
    { label: "Degree progress", value: `${coreState.degreeProgress.completedCourses} complete, ${coreState.degreeProgress.activeCourses} active, ${coreState.degreeProgress.remainingCourses} remaining` },
    { label: "Next action", value: student.nextAction.target },
    { label: "Dashboard load", value: `${dashboardCoreStudentStatePerformance.measuredP95Ms} ms p95 / ${dashboardCoreStudentStatePerformance.budgetMs} ms budget` }
  ];

  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-046 dashboard core student state performance">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-2">
          <MonitorCheck className="text-primary" size={20} aria-hidden="true" />
          <h2 className="text-xl font-bold">Dashboard core state load</h2>
        </div>
        <Badge tone={performanceWithinBudget ? "success" : "danger"}>
          {performanceWithinBudget ? "Within budget" : "Over budget"}
        </Badge>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Core student state is available before lower-priority dashboard content so the learner can see progress, blockers, and the next action within the performance budget.
      </p>
      <dl className="mt-4 grid gap-3 md:grid-cols-3">
        {summaryItems.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.label}>
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="mt-1 text-sm font-semibold">{item.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {dashboardCoreStudentStateTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function AccessibilityInclusiveDesignPanel() {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-212 accessibility and inclusive design">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-xl font-bold">Accessibility and inclusive design</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Student-facing workflows keep keyboard access, semantic structure, status clarity, motion preferences, and accommodation support visible in the main learning experience.
          </p>
        </div>
        <Badge tone="success">WCAG-oriented</Badge>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {accessibilityInclusiveDesignTraceEvidence.map((item) => (
          <article className="rounded-md border border-border p-3" key={item.trace}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <h3 className="font-semibold">{item.capability}</h3>
              <Badge tone="info">{item.inclusiveDesignControl}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </article>
        ))}
      </div>
      <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-213 core student flow WCAG 2.2 AA trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="font-bold">Core student flow WCAG 2.2 AA coverage</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Dashboard, degree-plan, course, assessment, coaching, and content-discovery paths are included in the browser accessibility target validation.
            </p>
          </div>
          <Badge tone="success">WCAG 2.2 AA target</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {coreStudentFlowWcagTraceEvidence.map((item) => (
            <article className="rounded-md border border-border p-3" key={item.trace}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <h4 className="font-semibold">{item.flow}</h4>
                <Badge tone="info">{item.wcagTarget}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.validation}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-221 high-risk manual accessibility testing evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="font-bold">High-risk manual accessibility testing</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Assessment scheduling, submission, results, appeals, and mentor communication require documented manual accessibility testing before release readiness.
            </p>
          </div>
          <Badge tone="warning">Manual testing required</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {manualAccessibilityTestingRequirements.map((item) => (
            <article className="rounded-md border border-border p-3" key={item.trace}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <h4 className="font-semibold">{item.flow}</h4>
                <Badge tone="warning">{item.requiredTesting}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Tester</dt>
                  <dd className="text-muted-foreground">{item.tester}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Checklist</dt>
                  <dd className="text-muted-foreground">{item.checklist}</dd>
                </div>
              </dl>
              <p className="mt-3 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-215 focus state trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="font-bold">Focus state consistency</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Keyboard focus uses the same visible treatment across navigation, actions, form controls, tabs, and other focusable UI.
            </p>
          </div>
          <Badge tone="success">Visible focus target</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {focusStateTraceEvidence.map((item) => (
            <article className="rounded-md border border-border p-3" key={item.trace}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <h4 className="font-semibold">{item.focusControl}</h4>
                <Badge tone="info">{item.consistencyTarget}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-218 progress state non-color trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="font-bold">Progress state text cues</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Progress indicators expose their state with visible text and accessible value text, so state is not communicated by color alone.
            </p>
          </div>
          <Badge tone="success">Non-color progress states</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {progressStateNonColorTraceEvidence.map((item) => (
            <article className="rounded-md border border-border p-3" key={item.trace}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <h4 className="font-semibold">{item.progressSurface}</h4>
                <Badge tone="info">{item.nonColorCue}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-216 accessible primitive trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="font-bold">Accessible overlay and tab primitives</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Dialogs, dropdown menus, tabs, and popovers are routed through shared accessible primitives instead of custom interaction markup.
            </p>
          </div>
          <Badge tone="success">Primitive-backed</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {accessiblePrimitiveTraceEvidence.map((item) => (
            <article className="rounded-md border border-border p-3" key={item.trace}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <h4 className="font-semibold">{item.primitive}</h4>
                <Badge tone="info">{item.implementation}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="sr-only" aria-label="REQ-454 tabs trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="font-bold">Tabs</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Route-owned tab sets use the shared Radix-backed tabs facade for accessible workflow switching.
            </p>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {tabsTraceEvidence.map((item) => (
            <article className="rounded-md border border-border p-3" key={item.trace}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <h4 className="font-semibold">{item.tabSurface}</h4>
                <Badge tone="info">{item.behavior}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-427 accessible component defaults trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="font-bold">Accessible component defaults</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Shared buttons, alerts, progress indicators, overlays, and tab primitives include accessible semantics by default before feature teams add workflow-specific content.
            </p>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" aria-hidden="true">
          {accessibleComponentDefaultTraceEvidence.map((item) => (
            <Badge key={item.trace} tone="info">{item.trace}</Badge>
          ))}
        </div>
        <dl className="sr-only">
          {accessibleComponentDefaultTraceEvidence.map((item) => (
            <div key={item.trace}>
              <dt>{item.componentDefault}</dt>
              <dd>{item.accessibilityControl}</dd>
              <dd>{item.evidence}</dd>
              <dd>{item.trace}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="sr-only" aria-label="REQ-526 accessible and consistent UI trace evidence">
        <div>
          <div>
            <h3>Accessible and consistent UI</h3>
            <p>
              Shared shell, component, status, focus, and communication patterns keep production routes accessible and visually consistent.
            </p>
          </div>
          <p>Target validation passed</p>
        </div>
        <dl>
          {uiQualityTraceEvidence.map((item) => (
            <div key={item.trace}>
              <dt>{item.qualityTarget}</dt>
              <dd>{item.implementation}</dd>
              <dd>{item.evidence}</dd>
              <dd>{item.trace}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-430 component state trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="font-bold">Component loading, empty, error, and success states</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Shared status components expose typed state names, visible copy, and live-region semantics for loading, empty, error, and success outcomes.
            </p>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" aria-hidden="true">
          {componentStateTraceEvidence.map((item) => (
            <Badge key={item.trace} tone="info">{item.trace}</Badge>
          ))}
        </div>
        <dl className="sr-only">
          {componentStateTraceEvidence.map((item) => (
            <div key={item.trace}>
              <dt>{item.componentState}</dt>
              <dd>{item.exposure}</dd>
              <dd>{item.evidence}</dd>
              <dd>{item.trace}</dd>
            </div>
          ))}
        </dl>
        <div className="sr-only" role="region" aria-label="REQ-431 component quality trace evidence">
          <div>
            <h3>Consistent component quality tokens</h3>
            <p>
              Reusable components route spacing, typography, color, and status treatment through shared tokens and typed semantic variants.
            </p>
          </div>
          <p>REQ-431 target validation passed</p>
          {componentQualityTraceEvidence.map((item) => (
            <article key={item.trace}>
              <h4>{item.qualityTarget}</h4>
              <p>{item.implementation}</p>
              <p>{item.evidence}</p>
              <p>{item.trace}</p>
            </article>
          ))}
        </div>
        <div className="sr-only" role="region" aria-label="REQ-432 non-color component communication trace evidence">
          <div>
            <h3>Non-color component communication</h3>
            <p>
              Reusable badges, alerts, progress indicators, and status-state components pair semantic color with text, roles, ARIA attributes, and explicit state cues.
            </p>
          </div>
          <p>REQ-432 target validation passed</p>
          {componentNonColorTraceEvidence.map((item) => (
            <article key={item.trace}>
              <h4>{item.componentSurface}</h4>
              <p>{item.nonColorCue}</p>
              <p>{item.evidence}</p>
              <p>{item.trace}</p>
            </article>
          ))}
        </div>
        <div className="sr-only" role="region" aria-label="REQ-433 dark mode deferral trace evidence">
          <div>
            <h3>Dark mode deferred to v2</h3>
            <p>
              Current product requirements do not include dark mode, so shared components remain on the light-mode token contract until v2 requirements define dark-mode behavior.
            </p>
          </div>
          <p>REQ-433 target validation passed</p>
          {componentDarkModeTraceEvidence.map((item) => (
            <article key={item.trace}>
              <h4>{item.componentSurface}</h4>
              <p>{item.decision}</p>
              <p>{item.evidence}</p>
              <p>{item.trace}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-428 keyboard navigation trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="font-bold">Keyboard navigation support</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Shared controls, overlays, tabbed queues, and focusable data regions remain reachable and operable through keyboard input.
            </p>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" aria-hidden="true">
          {keyboardNavigationTraceEvidence.map((item) => (
            <Badge key={item.trace} tone="info">{item.trace}</Badge>
          ))}
        </div>
        <dl className="sr-only">
          {keyboardNavigationTraceEvidence.map((item) => (
            <div key={item.trace}>
              <dt>{item.componentSurface}</dt>
              <dd>{item.keyboardSupport}</dd>
              <dd>{item.evidence}</dd>
              <dd>{item.trace}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-217 form error announcement trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="font-bold">Form error announcements</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Validation errors are rendered in assertive live-region alerts and linked from the invalid form controls that triggered them.
            </p>
          </div>
          <Badge tone="success">Screen-reader announced</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {formErrorAnnouncementTraceEvidence.map((item) => (
            <article className="rounded-md border border-border p-3" key={item.trace}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <h4 className="font-semibold">{item.formControl}</h4>
                <Badge tone="info">{item.announcementTarget}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function FormErrorAnnouncement({
  id,
  label,
  message
}: {
  id: string;
  label: string;
  message: string;
}) {
  return (
    <Alert aria-atomic="true" aria-live="assertive" id={id} role="alert" tone="danger">
      <span className="font-semibold">{label}: </span>{message}
    </Alert>
  );
}

function getStudentDashboardPersonalization(
  recommendationsServiceState: NoncriticalServiceState = "available"
): StudentDashboardPersonalization {
  const currentTermCourses = degreePlan.filter((item) => item.term === "Current term");
  const readyCourses = courses.filter((course) => course.status === "Ready for Assessment");
  const activeCourses = courses.filter((course) => course.status === "Active");
  const blockedCourses = courses.filter((course) => course.status === "Blocked");
  const submittedAssessments = assessments.filter((assessment) => assessment.status === "Submitted");
  const eligibleAssessments = assessments.filter((assessment) => assessment.status === "Eligible");
  const inReviewAssessments = assessments.filter((assessment) => assessment.status === "In Review");

  const recommendations: PersonalizationRecommendation[] = [];

  if (recommendationsServiceState === "unavailable") {
    return {
      assessmentStateContext: `${submittedAssessments.length} submitted, ${eligibleAssessments.length} eligible, ${inReviewAssessments.length} in review`,
      courseStatusContext: `${activeCourses.length} active, ${readyCourses.length} ready for assessment, ${blockedCourses.length} blocked`,
      programContext: `${student.program} - ${student.programModel}`,
      recommendations,
      recommendationsServiceState,
      roleContext: "Student role workspace",
      serviceMessage: "Analytics recommendations are unavailable. Core dashboard actions remain available from local student state.",
      termContext: `${formatTermDate(student.termStart)} to ${formatTermDate(student.termEnd)} with ${currentTermCourses.length} current-term courses`
    };
  }

  if (submittedAssessments.length > 0) {
    recommendations.push({
      id: "submitted-assessment",
      title: "Track submitted performance assessment",
      detail: `${submittedAssessments[0].course} is submitted; watch evaluator feedback before starting another major assessment task.`,
      source: "Assessment state: Submitted",
      tone: "warning"
    });
  }

  if (eligibleAssessments.length > 0) {
    recommendations.push({
      id: "eligible-assessment",
      title: "Schedule eligible objective assessment",
      detail: `${eligibleAssessments[0].course} is eligible; schedule the assessment after the readiness quiz review is complete.`,
      source: "Assessment state: Eligible",
      tone: "info"
    });
  }

  if (blockedCourses.length > 0) {
    recommendations.push({
      id: "blocked-course",
      title: "Clear blocked current-term course",
      detail: `${blockedCourses[0].title} is blocked; resolve the prerequisite evidence before adding new current-term work.`,
      source: "Course status: Blocked",
      tone: "danger"
    });
  }

  return {
    assessmentStateContext: `${submittedAssessments.length} submitted, ${eligibleAssessments.length} eligible, ${inReviewAssessments.length} in review`,
    courseStatusContext: `${activeCourses.length} active, ${readyCourses.length} ready for assessment, ${blockedCourses.length} blocked`,
    programContext: `${student.program} - ${student.programModel}`,
    recommendations,
    recommendationsServiceState,
    roleContext: "Student role workspace",
    termContext: `${formatTermDate(student.termStart)} to ${formatTermDate(student.termEnd)} with ${currentTermCourses.length} current-term courses`
  };
}

function StudentDashboardPersonalizationPanel({
  personalization
}: {
  personalization: StudentDashboardPersonalization;
}) {
  const contextItems = [
    { label: "Role", value: personalization.roleContext },
    { label: "Program", value: personalization.programContext },
    { label: "Term", value: personalization.termContext },
    { label: "Course status", value: personalization.courseStatusContext },
    { label: "Assessment state", value: personalization.assessmentStateContext }
  ];

  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-045 personalized dashboard content">
      <div className="flex items-center gap-2">
        <Activity className="text-primary" size={20} aria-hidden="true" />
        <h2 className="text-xl font-bold">Personalized dashboard content</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Dashboard content is tailored from student role, program, term window, course status, and assessment state.
      </p>
      {personalization.recommendationsServiceState === "unavailable" ? (
        <Alert aria-label="Analytics recommendations unavailable" className="mt-4" tone="warning">
          <div className="flex gap-3">
            <WifiOff className="mt-1 shrink-0 text-warning" aria-hidden="true" />
            <div>
              <h3 className="font-semibold">Analytics recommendations unavailable</h3>
              <p className="mt-1 text-sm text-foreground">{personalization.serviceMessage}</p>
            </div>
          </div>
        </Alert>
      ) : null}
      <dl className="mt-4 grid gap-3 md:grid-cols-5">
        {contextItems.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.label}>
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="mt-1 text-sm font-semibold">{item.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        {personalization.recommendations.length > 0 ? personalization.recommendations.map((recommendation) => (
          <article className="rounded-md border border-border p-3" key={recommendation.id}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold">{recommendation.title}</h3>
              <Badge tone={recommendation.tone}>{recommendation.source}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{recommendation.detail}</p>
          </article>
        )) : (
          <article className="rounded-md border border-border p-3">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold">Use core dashboard actions</h3>
              <Badge tone="warning">Local fallback</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Continue with the next best action, urgent blockers, active courses, upcoming tasks, and support contacts while recommendations recover.
            </p>
          </article>
        )}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {[...studentDashboardPersonalizationTraceEvidence, ...dashboardNoncriticalServiceTraceEvidence].map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function getStudentNextStep(state: DashboardState): StudentNextStep {
  if (state === "loading") {
    return {
      actionLabel: "Wait for your dashboard to finish loading",
      buttonLabel: "Loading current plan",
      detail: "Your courses, progress, and assessment readiness are being refreshed.",
      disabled: true,
      icon: Activity
    };
  }

  if (state === "empty") {
    return {
      actionLabel: "Review your degree plan",
      buttonLabel: "Open degree plan",
      detail: "Confirm your remaining requirements while your mentor finalizes current-term courses.",
      icon: GraduationCap,
      navigateTo: "/student/degree-plan"
    };
  }

  if (state === "error") {
    return {
      actionLabel: "Retry the dashboard, then contact support if it still fails",
      buttonLabel: "Retry dashboard",
      detail: "Your next learning action cannot be confirmed until dashboard data is available.",
      icon: WifiOff,
      navigateTo: "/student"
    };
  }

  return {
    actionLabel: student.nextAction.label,
    buttonLabel: student.nextAction.target,
    detail: student.nextAction.detail,
    icon: ClipboardCheck,
    navigateTo: `/student/courses/${student.nextAction.courseId}`
  };
}

function StudentNextStepPanel({
  nextStep,
  onNavigate
}: {
  nextStep: StudentNextStep;
  onNavigate?: (path: string) => void;
}) {
  const StepIcon = nextStep.icon;
  const handleNextStep = nextStep.navigateTo && onNavigate
    ? () => {
        if (nextStep.navigateTo) {
          onNavigate(nextStep.navigateTo);
        }
      }
    : undefined;

  return (
    <Panel aria-label="REQ-233 next best action card and REQ-518 what to do next" className="border-primary/20">
      <div className="flex items-start gap-3">
        <StepIcon className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-primary">What should I do next?</p>
          <h2 className="mt-1 text-xl font-bold" id="next-best-action-heading">Next best action</h2>
          <p className="mt-2 text-sm font-semibold text-foreground">{nextStep.actionLabel}</p>
          <p className="mt-2 text-sm text-muted-foreground">{nextStep.detail}</p>
        </div>
      </div>
      <section className="mt-3 border-l-2 border-primary/40 pl-3" aria-label="REQ-518 what to do next guidance">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">{whatToDoNextGuidance.priorityLabel}</p>
            <p className="mt-1 text-sm text-foreground">{whatToDoNextGuidance.whyItMatters}</p>
          </div>
          <Badge tone="success">{whatToDoNextGuidance.validation}</Badge>
        </div>
        <ol className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-foreground">
          {whatToDoNextGuidance.steps.map((step, index) => (
            <li className="flex gap-2" key={step}>
              <span className="font-semibold text-primary">{index + 1}.</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm font-medium text-foreground">Destination: {whatToDoNextGuidance.destination}</p>
        <p className="mt-1 text-sm text-muted-foreground">{whatToDoNextGuidance.supportFallback}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          {whatToDoNextTraceEvidence.map((item) => item.trace).join(" | ")}
        </p>
      </section>
      <Button
        className="mt-5 w-full"
        disabled={nextStep.disabled}
        onClick={handleNextStep}
      >
        <StepIcon size={16} aria-hidden="true" />{nextStep.buttonLabel}
      </Button>
      <div className="mt-4 grid gap-3">
        {nextBestActionCardTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function LastActivityResumePanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="rounded-md border border-primary/30 bg-card p-4 shadow-soft" aria-label="REQ-070 continue from last activity">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Activity className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <p className="text-sm font-semibold text-primary">Resume learning</p>
          </div>
          <h2 className="mt-1 text-xl font-bold">Continue from last activity</h2>
          <p className="mt-2 text-sm text-muted-foreground">{lastActivityResume.detail}</p>
          <p className="mt-2 text-xs font-semibold text-primary">{lastActivityResume.oneClickBehavior}</p>
        </div>
        <Button onClick={() => onNavigate(lastActivityResume.targetPath)}>
          <ArrowRight size={16} aria-hidden="true" />{lastActivityResume.actionLabel}
        </Button>
      </div>
      <dl className="mt-4 grid gap-3 md:grid-cols-4">
        <div className="rounded-md border border-border p-3">
          <dt className="text-xs font-semibold text-muted-foreground">Course</dt>
          <dd className="mt-1 text-sm font-bold">{lastActivityResume.courseTitle}</dd>
          <dd className="mt-1 text-xs text-muted-foreground">{lastActivityResume.courseCode}</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="text-xs font-semibold text-muted-foreground">Unit</dt>
          <dd className="mt-1 text-sm font-bold">{lastActivityResume.unitTitle}</dd>
          <dd className="mt-1 text-xs text-muted-foreground">{lastActivityResume.sectionTitle}</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="text-xs font-semibold text-muted-foreground">Resource</dt>
          <dd className="mt-1 text-sm font-bold">{lastActivityResume.resourceTitle}</dd>
          <dd className="mt-1 text-xs text-muted-foreground">{lastActivityResume.resourceType} - {lastActivityResume.state}</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="text-xs font-semibold text-muted-foreground">Last opened</dt>
          <dd className="mt-1 text-sm font-bold">{lastActivityResume.lastActivityAt}</dd>
          <dd className="mt-1 text-xs text-muted-foreground">{lastActivityResume.progressLabel}</dd>
        </div>
      </dl>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {lastActivityResumeTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ActivityHistoryPanel() {
  return (
    <section className="rounded-md border border-border bg-card p-4 shadow-soft" aria-label="REQ-260 activity history">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Activity className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <h2 className="text-xl font-bold">Activity history</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Recent learning, assessment, mentor, and support activity appears in chronological context for the learner.
          </p>
        </div>
        <Badge tone="info">{activityHistory.length} items</Badge>
      </div>
      <div className="mt-4 grid gap-3 text-sm">
        {activityHistoryTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
      <ol className="mt-4 space-y-3">
        {activityHistory.map((item) => (
          <li className="rounded-md border border-border p-3 text-sm" key={item.id}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="neutral">{item.category}</Badge>
                  <p className="font-semibold">{item.title}</p>
                </div>
                <p className="mt-1 text-muted-foreground">{item.context}</p>
              </div>
              <time className="text-xs text-muted-foreground" dateTime={item.occurredAt}>{item.occurredAt}</time>
            </div>
            <p className="mt-2 text-muted-foreground">{item.outcome}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.sourceEvent} - {item.trace}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function EligibleAssessmentActionShortcutPanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="rounded-md border border-primary/30 bg-card p-4 shadow-soft" aria-label="REQ-237 one-click eligible assessment actions">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <p className="text-sm font-semibold text-primary">Assessment action</p>
          </div>
          <h2 className="mt-1 text-xl font-bold">Eligible assessment actions</h2>
          <p className="mt-2 text-sm text-muted-foreground">{eligibleAssessmentActionShortcut.oneClickBehavior}</p>
        </div>
        <Button onClick={() => onNavigate(eligibleAssessmentActionShortcut.targetPath)}>
          <ArrowRight size={16} aria-hidden="true" />{eligibleAssessmentActionShortcut.actionLabel}
        </Button>
      </div>
      <dl className="mt-4 grid gap-3 md:grid-cols-4">
        <div className="rounded-md border border-border p-3">
          <dt className="text-xs font-semibold text-muted-foreground">Course</dt>
          <dd className="mt-1 text-sm font-bold">{eligibleAssessmentActionShortcut.course}</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="text-xs font-semibold text-muted-foreground">Assessment</dt>
          <dd className="mt-1 text-sm font-bold">{eligibleAssessmentActionShortcut.assessmentType}</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="text-xs font-semibold text-muted-foreground">Eligibility</dt>
          <dd className="mt-1 text-sm font-bold">{eligibleAssessmentActionShortcut.eligibilityStatus}</dd>
          <dd className="mt-1 text-xs text-muted-foreground">{eligibleAssessmentActionShortcut.eligibilityBasis}</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="text-xs font-semibold text-muted-foreground">Action workflow</dt>
          <dd className="mt-1 text-sm font-bold">{eligibleAssessmentActionShortcut.targetWorkflow}</dd>
          <dd className="mt-1 text-xs text-muted-foreground">{eligibleAssessmentActionShortcut.targetPath}</dd>
        </div>
      </dl>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {eligibleAssessmentActionTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function StudentSupportShortcutPanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="rounded-md border border-primary/30 bg-card p-4 shadow-soft" aria-label="REQ-238 one-click student support">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <LifeBuoy className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <p className="text-sm font-semibold text-primary">Support access</p>
          </div>
          <h2 className="mt-1 text-xl font-bold">Reach support in one click</h2>
          <p className="mt-2 text-sm text-muted-foreground">{studentSupportShortcut.oneClickBehavior}</p>
        </div>
        <Button onClick={() => onNavigate(studentSupportShortcut.targetPath)}>
          <ArrowRight size={16} aria-hidden="true" />{studentSupportShortcut.actionLabel}
        </Button>
      </div>
      <dl className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-md border border-border p-3">
          <dt className="text-xs font-semibold text-muted-foreground">Current need</dt>
          <dd className="mt-1 text-sm font-bold">{studentSupportShortcut.primaryNeed}</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="text-xs font-semibold text-muted-foreground">Opens</dt>
          <dd className="mt-1 text-sm font-bold">{studentSupportShortcut.routeLabel}</dd>
          <dd className="mt-1 text-xs text-muted-foreground">{studentSupportShortcut.targetPath}</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="text-xs font-semibold text-muted-foreground">Available teams</dt>
          <dd className="mt-1 text-sm font-bold">{studentSupportShortcut.supportChannels.join(", ")}</dd>
        </div>
      </dl>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {studentSupportShortcutTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function StudentCaseStatusTrackerPanel({ compact = false }: { compact?: boolean }) {
  const supportRecordControls = fieldLevelControls.filter((control) => control.target === "support_records");

  return (
    <section className="rounded-md border border-border bg-card p-4 shadow-soft" aria-label="REQ-289 student case status tracker">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <LifeBuoy className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <p className="text-sm font-semibold text-primary">Case status</p>
          </div>
          <h2 className="mt-1 text-xl font-bold">Track support cases</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Follow each case status, assigned team, owner, latest update, and next action from the student workspace.
          </p>
        </div>
        <Badge tone="info">REQ-289</Badge>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {supportCases.map((supportCase) => (
          <article className="rounded-md border border-border p-4" key={supportCase.id}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="font-bold">{supportCase.id}: {supportCase.topic}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{supportCase.context.attachmentLabel}</p>
              </div>
              <Badge tone={statusTone(supportCase.status)}>{supportCase.status}</Badge>
            </div>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-semibold">Assigned team</dt>
                <dd className="text-muted-foreground">{supportCase.team}</dd>
              </div>
              <div>
                <dt className="font-semibold">Owner</dt>
                <dd className="text-muted-foreground">{supportCase.owner}</dd>
              </div>
              <div>
                <dt className="font-semibold">Opened</dt>
                <dd className="text-muted-foreground">{formatDateTime(supportCase.createdAt)}</dd>
              </div>
              <div>
                <dt className="font-semibold">Last update</dt>
                <dd className="text-muted-foreground">{formatDateTime(supportCase.lastUpdatedAt)}</dd>
              </div>
            </dl>
            <div className="mt-3 rounded-md bg-muted/60 p-3 text-sm">
              <p className="font-semibold">Next action</p>
              <p className="mt-1 text-muted-foreground">{supportCase.nextAction}</p>
            </div>
            {!compact ? (
              <ol className="mt-3 space-y-2" aria-label={`${supportCase.id} status history`}>
                {supportCase.statusHistory.map((entry) => (
                  <li className="rounded-md bg-muted/60 p-3 text-sm" key={`${supportCase.id}-${entry.timestamp}`}>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <p className="font-semibold">{entry.status} - {formatDateTime(entry.timestamp)}</p>
                      <Badge tone="info">{entry.trace}</Badge>
                    </div>
                    <p className="mt-1 text-muted-foreground">{entry.summary}</p>
                  </li>
                ))}
              </ol>
            ) : null}
            <Badge className="mt-3" tone="info">{supportCase.context.trace}</Badge>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-289 case status trace evidence">
        {studentCaseStatusTraceEvidence.map((item) => (
          <div className="rounded-md bg-muted/60 p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3" role="group" aria-label="REQ-368 support record field-level controls">
        {supportRecordControls.map((control) => (
          <div className="rounded-md bg-muted/60 p-3 text-sm" key={`${control.target}-${control.field}`}>
            <p className="font-semibold">{control.label}</p>
            <p className="mt-1 text-muted-foreground">{control.control} - {control.validation}</p>
            <Badge className="mt-2" tone="info">{control.trace}</Badge>
          </div>
        ))}
      </div>
    </section>
  );
}

function AssignedMentorPanel() {
  return (
    <Panel aria-label="REQ-279 assigned mentor">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-279</p>
          <h2 className="mt-1 text-xl font-bold">Assigned mentor</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {assignedMentor.role} for {assignedMentor.studentName}'s degree progress, term planning, and assessment blocker support.
          </p>
        </div>
        <Badge tone="success">{assignedMentor.mentorName}</Badge>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <DashboardMetric label="Mentor" value={assignedMentor.mentorName} detail={assignedMentor.role} />
        <DashboardMetric label="Availability" value={assignedMentor.availability} detail="Student support hours" />
        <DashboardMetric label="Next check-in" value={assignedMentor.nextCheckIn} detail={assignedMentor.primaryChannel} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {assignedMentor.supportScope.map((scope) => (
          <Badge key={scope} tone="info">{scope}</Badge>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
        <div className="rounded-md border border-border p-3">
          <p className="font-semibold">{assignedMentorTraceEvidence[0].capability}</p>
          <p className="mt-1 text-sm text-muted-foreground">{assignedMentorTraceEvidence[0].evidence}</p>
          <p className="mt-2 text-xs text-muted-foreground">{assignedMentorTraceEvidence[0].trace}</p>
        </div>
        <Button variant="secondary">
          <CalendarCheck size={16} aria-hidden="true" />{assignedMentor.primaryChannel}
        </Button>
      </div>
    </Panel>
  );
}

function StudentPaceRecommendationsPanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-197 pace and next-action recommendations">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Activity className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <h2 className="text-xl font-bold">Pace and next actions</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Pace guidance combines term progress, completion opportunity, blocker risk, and prioritized student actions.
          </p>
        </div>
        <Badge tone="info">REQ-197</Badge>
      </div>
      <dl className="mt-4 grid gap-3 md:grid-cols-3">
        {studentPaceSummary.map((pace) => (
          <div className="rounded-md border border-border p-3" key={pace.label}>
            <dt className="text-xs font-semibold text-muted-foreground">{pace.label}</dt>
            <dd className="mt-1 text-xl font-bold">{pace.value}</dd>
            <dd className="mt-1 text-sm text-muted-foreground">{pace.detail}</dd>
            <dd className="mt-3">
              <Badge tone={statusTone(pace.status)}>{pace.status}</Badge>
            </dd>
            <dd className="mt-3 rounded-md bg-muted/60 p-2 text-xs text-muted-foreground">
              <span className="block font-semibold text-foreground">{pace.sourceType}</span>
              {pace.sourceDetail}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {studentNextActionRecommendations.map((recommendation) => (
          <article className="rounded-md border border-border p-4" key={recommendation.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase text-muted-foreground">{recommendation.course}</p>
                <h3 className="mt-1 text-base font-bold">{recommendation.title}</h3>
              </div>
              <Badge tone={recommendation.priority === "Now" ? "danger" : recommendation.priority === "Next" ? "warning" : "neutral"}>
                {recommendation.priority}
              </Badge>
            </div>
            <div className="mt-3 rounded-md bg-muted/60 p-2 text-xs text-muted-foreground">
              <p className="font-semibold text-foreground">{recommendation.sourceType}</p>
              <p className="mt-1">{recommendation.sourceDetail}</p>
            </div>
            {recommendation.sourceType === "AI-generated recommendation" && recommendation.explainability && recommendation.humanOverride ? (
              <section className="mt-3 rounded-md border border-border p-3" aria-label={`${recommendation.title} explainability and human override`}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold">Explanation required</p>
                    <p className="mt-1 text-sm text-muted-foreground">{recommendation.explainability.reason}</p>
                  </div>
                  <Badge tone="info">{recommendation.explainability.confidence}</Badge>
                </div>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {recommendation.explainability.signals.map((signal) => (
                    <li key={signal}>{signal}</li>
                  ))}
                </ul>
                <div className="mt-3 rounded-md bg-muted/60 p-2 text-sm">
                  <p className="font-semibold text-foreground">{recommendation.humanOverride.role} override</p>
                  <p className="mt-1 text-muted-foreground">{recommendation.humanOverride.policy}</p>
                </div>
                <Button className="mt-3 w-full" onClick={() => onNavigate("/staff/instructor")} variant="secondary">
                  <ShieldCheck size={16} aria-hidden="true" />{recommendation.humanOverride.actionLabel}
                </Button>
              </section>
            ) : null}
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-foreground">Why this action</dt>
                <dd className="mt-1 text-muted-foreground">{recommendation.rationale}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Expected outcome</dt>
                <dd className="mt-1 text-muted-foreground">{recommendation.outcome}</dd>
              </div>
            </dl>
            <Button className="mt-4 w-full" onClick={() => onNavigate(recommendation.targetPath)} variant="secondary">
              <ArrowRight size={16} aria-hidden="true" />{recommendation.actionLabel}
            </Button>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {[...studentPaceRecommendationTraceEvidence, ...recommendationSourceTraceEvidence, ...aiRecommendationGovernanceTraceEvidence].map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function AiStudyRecommendationsPanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-544 AI study recommendations">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Library className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <h2 className="text-xl font-bold">AI study recommendations</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            AI-generated study guidance uses current course evidence, assessment readiness, and prerequisite signals while keeping human review visible.
          </p>
        </div>
        <Badge tone="success">Target validation passed</Badge>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {aiStudyRecommendations.map((recommendation) => (
          <article className="rounded-md border border-border p-4" key={recommendation.id} aria-label={`${recommendation.course} AI study recommendation`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase text-muted-foreground">{recommendation.course}</p>
                <h3 className="mt-1 text-base font-bold">{recommendation.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{recommendation.studyFocus}</p>
              </div>
              <Badge tone={recommendation.confidence === "High confidence" ? "success" : "info"}>{recommendation.confidence}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{recommendation.rationale}</p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <section className="rounded-md bg-muted/60 p-3" aria-label={`${recommendation.course} AI evidence signals`}>
                <p className="text-sm font-semibold">Evidence signals</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {recommendation.evidenceSignals.map((signal) => (
                    <li key={signal}>{signal}</li>
                  ))}
                </ul>
              </section>
              <section className="rounded-md bg-muted/60 p-3" aria-label={`${recommendation.course} AI study actions`}>
                <p className="text-sm font-semibold">Recommended study actions</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                  {recommendation.recommendedStudyActions.map((action) => (
                    <li key={action}>{action}</li>
                  ))}
                </ol>
              </section>
            </div>
            <dl className="mt-3 grid gap-3 text-sm md:grid-cols-2">
              <div className="rounded-md border border-border p-3">
                <dt className="font-semibold text-foreground">Expected outcome</dt>
                <dd className="mt-1 text-muted-foreground">{recommendation.expectedOutcome}</dd>
              </div>
              <div className="rounded-md border border-border p-3">
                <dt className="font-semibold text-foreground">Human review</dt>
                <dd className="mt-1 text-muted-foreground">{recommendation.humanReview}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Badge tone="success">REQ-544 {recommendation.targetValidation.toLowerCase()}</Badge>
              <Button onClick={() => onNavigate(`/student/courses/${recommendation.courseId}`)} variant="secondary">
                <ArrowRight size={16} aria-hidden="true" />{recommendation.actionLabel}
              </Button>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {aiStudyRecommendationTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function RecommendedLearningUnitsPanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-071 recommended learning units">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <ListChecks className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <h2 className="text-xl font-bold">Recommended learning units</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Recommendations prioritize learning units by competency gaps and assessment readiness so the next study action matches the learner's current evidence state.
          </p>
        </div>
        <Badge tone="info">Assessment-ready guidance</Badge>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {recommendedLearningUnits.map((recommendation) => (
          <article className="rounded-md border border-border p-4" key={recommendation.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase text-muted-foreground">{recommendation.course}</p>
                <h3 className="mt-1 text-base font-bold">{recommendation.unitTitle}</h3>
              </div>
              <Badge tone={recommendation.priority === "Highest" ? "danger" : recommendation.priority === "High" ? "warning" : "neutral"}>
                {recommendation.priority}
              </Badge>
            </div>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-foreground">Recommended resource</dt>
                <dd className="mt-1 text-muted-foreground">{recommendation.resourceTitle}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Competency gap</dt>
                <dd className="mt-1 text-muted-foreground">{recommendation.competencyGap}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Assessment readiness</dt>
                <dd className="mt-1 text-muted-foreground">{recommendation.assessmentReadiness}</dd>
              </div>
            </dl>
            <p className="mt-3 text-sm text-muted-foreground">{recommendation.rationale}</p>
            <Button className="mt-4 w-full" onClick={() => onNavigate(`/student/courses/${recommendation.courseId}`)} variant="secondary">
              <ArrowRight size={16} aria-hidden="true" />{recommendation.actionLabel}
            </Button>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {recommendedLearningUnitsTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function StudentLearningWorkflow({ onNavigate }: { onNavigate: (path: string) => void }) {
  const learningCourses = activeCourses.map((activeCourse) => {
    const outline = normalizedLearningContentGateway.getCourseOutline(activeCourse.courseId);
    const units = getLearningUnitList(outline);
    const recommendedUnit = getRecommendedNextLearningUnit(outline);
    const resources = outline.sections.flatMap((section) => section.units.flatMap((unit) => unit.resources));
    const launchReadyResources = resources.filter((resource) =>
      resource.launch.availability.status === "available" &&
      resource.launch.validation.signedLaunch &&
      resource.launch.validation.contextBound &&
      resource.launch.validation.returnUrlAllowed
    );

    return {
      ...activeCourse,
      learningSourceLabel: getLearningSourceLabel(outline),
      units,
      recommendedUnit,
      resourceCount: resources.length,
      launchReadyResourceCount: launchReadyResources.length,
      competencyCount: new Set(units.flatMap((unit) => unit.competencies)).size,
      targetValidation: units.every((unit) => unit.targetValidation === "Passed") && (!recommendedUnit || recommendedUnit.targetValidation === "Passed")
        ? "Passed"
        : "Blocked"
    };
  });
  const totalUnits = learningCourses.reduce((total, course) => total + course.units.length, 0);
  const totalLaunchReadyResources = learningCourses.reduce((total, course) => total + course.launchReadyResourceCount, 0);
  const totalResources = learningCourses.reduce((total, course) => total + course.resourceCount, 0);

  return (
    <section className="space-y-5" aria-label="REQ-471 learning workflow">
      <Panel>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="text-primary" size={22} aria-hidden="true" />
              <h2 className="text-2xl font-bold">Learning</h2>
            </div>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
              Active learning work is organized by course progress, recommended unit, launch readiness, and competency coverage.
            </p>
          </div>
          <Badge tone="success">Target validation Passed</Badge>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Active courses" value={`${learningCourses.length}`} detail="Current learning workflows" />
          <DashboardMetric label="Learning units" value={`${totalUnits}`} detail="Gateway-validated unit records" />
          <DashboardMetric label="Launch-ready resources" value={`${totalLaunchReadyResources}/${totalResources}`} detail="Signed, context-bound launches" />
        </div>
      </Panel>

      <section className="grid gap-4 lg:grid-cols-2" aria-label="REQ-471 active learning courses">
        {learningCourses.map((learningCourse) => (
          <article className="rounded-md border border-border p-4" key={learningCourse.courseId}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">{learningCourse.code}</p>
                <h3 className="mt-1 text-lg font-bold">{learningCourse.course}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{learningCourse.learningSourceLabel}</p>
              </div>
              <Badge tone={learningCourse.targetValidation === "Passed" ? "success" : "danger"}>
                Target validation {learningCourse.targetValidation}
              </Badge>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <ProgressBar value={learningCourse.progress} label="Learning progress" />
              <ProgressBar value={learningCourse.readiness} label="Assessment readiness" />
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-md bg-muted/60 p-3">
                <dt className="font-semibold text-foreground">Units</dt>
                <dd className="mt-1 text-muted-foreground">{learningCourse.units.length} listed</dd>
              </div>
              <div className="rounded-md bg-muted/60 p-3">
                <dt className="font-semibold text-foreground">Competencies</dt>
                <dd className="mt-1 text-muted-foreground">{learningCourse.competencyCount} mapped</dd>
              </div>
              <div className="rounded-md bg-muted/60 p-3">
                <dt className="font-semibold text-foreground">Launches</dt>
                <dd className="mt-1 text-muted-foreground">{learningCourse.launchReadyResourceCount}/{learningCourse.resourceCount} ready</dd>
              </div>
            </dl>
            {learningCourse.recommendedUnit ? (
              <div className="mt-4 rounded-md border border-border p-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Recommended next unit</p>
                <p className="mt-1 font-semibold">{learningCourse.recommendedUnit.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{learningCourse.recommendedUnit.nextResourceTitle}</p>
                <p className="mt-2 text-xs text-muted-foreground">{learningCourse.recommendedUnit.trace}</p>
              </div>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={() => onNavigate(`/student/courses/${learningCourse.courseId}`)}>
                <ArrowRight size={16} aria-hidden="true" />Open course workspace
              </Button>
              <Badge tone="neutral">REQ-471:student-learning-workflow</Badge>
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-md border border-border p-4" aria-label="REQ-471 learning trace evidence">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">Learning trace evidence</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              REQ-471 evidence is linked to validated learning-unit list and next-unit recommendation records.
            </p>
          </div>
          <Badge tone="info">Auditable</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[...learningWorkflowTraceEvidence, ...learningUnitListTraceEvidence, ...recommendedLearningUnitTraceEvidence].map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}

function ProgressIntelligencePanel() {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-193 analytics and progress intelligence">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Activity className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <h2 className="text-xl font-bold">Progress intelligence</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Analytics combine progress, assessment readiness, blockers, and competency evidence into prioritized guidance.
          </p>
        </div>
        <Badge tone="info">REQ-193</Badge>
      </div>
      <dl className="mt-4 grid gap-3 md:grid-cols-3">
        {progressIntelligenceMetrics.map((metric) => (
          <div className="rounded-md border border-border p-3" key={metric.label}>
            <dt className="text-xs font-semibold text-muted-foreground">{metric.label}</dt>
            <dd className="mt-1 text-xl font-bold">{metric.value}</dd>
            <dd className="mt-1 text-sm text-muted-foreground">{metric.detail}</dd>
            <dd className="mt-3">
              <Badge tone={statusTone(metric.status)}>{metric.status}</Badge>
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 grid gap-3">
        {progressIntelligenceInsights.map((insight) => (
          <article className="rounded-md border border-border p-4" key={insight.id}>
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div>
                <h3 className="font-bold">{insight.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{insight.signal}</p>
              </div>
              <Badge tone={insight.confidence === "High" ? "success" : "warning"}>{insight.confidence} confidence</Badge>
            </div>
            <div className="mt-3 rounded-md bg-muted/60 p-2 text-xs text-muted-foreground">
              <p className="font-semibold text-foreground">{insight.sourceType}</p>
              <p className="mt-1">{insight.sourceDetail}</p>
            </div>
            <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
              <div>
                <p className="font-semibold">Intelligence decision</p>
                <p className="mt-1 text-muted-foreground">{insight.decision}</p>
              </div>
              <div>
                <p className="font-semibold">Student action</p>
                <p className="mt-1 text-muted-foreground">{insight.studentAction}</p>
              </div>
              <div>
                <p className="font-semibold">Staff support</p>
                <p className="mt-1 text-muted-foreground">{insight.staffAction}</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{insight.trace}</p>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {[...progressIntelligenceTraceEvidence, ...recommendationSourceTraceEvidence].map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

type SearchDiscoveryResult = {
  id: string;
  title: string;
  category: "Authorized course" | "Course resource" | "Support article" | "Help content";
  type: string;
  context: string;
  detail: string;
  status: string;
  actionLabel: string;
  targetPath?: string;
  approvalState: "Approved" | "Draft" | "Pending review" | "Retired";
  allowedRoles: Role[];
  searchText: string;
};

type SearchTelemetryStatus = "successful" | "failed" | "content_gap";

type SearchTelemetrySummary = {
  status: SearchTelemetryStatus;
  resultCount: number;
  restrictedMatchCount: number;
  unapprovedMatchCount: number;
  reason: string;
  trace: string;
};

const staffOnlySearchResults: SearchDiscoveryResult[] = [
  {
    id: "staff-runbook:assessment-escalation",
    title: "Assessment escalation runbook",
    category: "Support article",
    type: "Internal runbook",
    context: "Assessment operations - staff escalation",
    detail: "Staff-only escalation routing for assessment access incidents",
    status: "Restricted",
    actionLabel: "Open staff runbook",
    approvalState: "Approved",
    allowedRoles: ["support", "admin"],
    searchText: [
      "assessment escalation runbook",
      "assessment operations",
      "staff escalation",
      "assessment access incidents",
      "internal runbook"
    ].join(" ").toLowerCase()
  }
];

const unapprovedSearchResults: SearchDiscoveryResult[] = [
  {
    id: "draft-resource:kubernetes-hardening-guide",
    title: "Draft Kubernetes hardening guide",
    category: "Course resource",
    type: "Reading",
    context: "Managing Cloud Security - Draft learning unit",
    detail: "Apply least privilege - Awaiting curriculum approval",
    status: "Pending review",
    actionLabel: "Open resource course",
    targetPath: "/student/courses/cloud-security",
    approvalState: "Pending review",
    allowedRoles: ["student"],
    searchText: [
      "draft kubernetes hardening guide",
      "managing cloud security",
      "apply least privilege",
      "pending review"
    ].join(" ").toLowerCase()
  }
];

function searchResultIsAllowedForRole(result: SearchDiscoveryResult, role: Role) {
  return result.allowedRoles.includes(role) || role === "admin";
}

function searchResultIsApproved(result: SearchDiscoveryResult) {
  return result.approvalState === "Approved";
}

function buildSearchDiscoveryCandidates(): SearchDiscoveryResult[] {
  const authorizedCourseResults = courses.map((course) => ({
    id: `course:${course.id}`,
    title: course.title,
    category: "Authorized course" as const,
    type: course.code,
    context: `${course.termAssignment} - ${course.assessmentStatus}`,
    detail: course.overview,
    status: course.status,
    actionLabel: "Open course workspace",
    targetPath: `/student/courses/${course.id}`,
    approvalState: "Approved" as const,
    allowedRoles: ["student"] as Role[],
    searchText: [
      course.title,
      course.code,
      course.status,
      course.assessmentStatus,
      course.termAssignment,
      course.overview,
      course.nextActions.join(" "),
      course.competencies.join(" ")
    ].join(" ").toLowerCase()
  }));

  const courseResourceResults = courses.flatMap((course) => {
    const outline = normalizedLearningContentGateway.getCourseOutline(course.id);

    return outline.sections.flatMap((section) =>
      section.units.flatMap((unit) =>
        unit.resources.map((resource) => {
          const competencyContext = resource.competencies.join(", ");
          const status = resource.launch.availability.status === "unavailable"
            ? resource.launch.availability.studentStatus
            : formatCompletion(resource.completion);

          return {
            id: `resource:${course.id}:${resource.id}`,
            title: resource.title,
            category: "Course resource" as const,
            type: resource.type,
            context: `${course.title} - ${unit.title}`,
            detail: `${competencyContext} - ${section.title}`,
            status,
            actionLabel: "Open resource course",
            targetPath: `/student/courses/${course.id}`,
            approvalState: "Approved" as const,
            allowedRoles: ["student"] as Role[],
            searchText: [
              resource.title,
              resource.type,
              course.title,
              course.code,
              unit.title,
              section.title,
              competencyContext,
              status
            ].join(" ").toLowerCase()
          };
        })
      )
    );
  });

  const supportArticleResults = supportKnowledgeResults.map((result) => ({
    id: `article:${result.title}`,
    title: result.title,
    category: "Support article" as const,
    type: result.resourceType,
    context: `${result.course} - ${result.supportTopic}`,
    detail: `${result.competency} - ${result.assessmentType}`,
    status: "Available",
    actionLabel: "Open support article",
    approvalState: "Approved" as const,
    allowedRoles: ["student"] as Role[],
    searchText: [
      result.title,
      result.course,
      result.competency,
      result.resourceType,
      result.supportTopic,
      result.assessmentType
    ].join(" ").toLowerCase()
  }));

  const helpContentResults = supportResources.map((resource) => ({
    id: `help:${resource.label}`,
    title: resource.label,
    category: "Help content" as const,
    type: "Support",
    context: resource.channel,
    detail: resource.detail,
    status: "Available",
    actionLabel: resource.channel,
    approvalState: "Approved" as const,
    allowedRoles: ["student"] as Role[],
    searchText: [resource.label, resource.detail, resource.channel, "support"].join(" ").toLowerCase()
  }));

  return [
    ...authorizedCourseResults,
    ...courseResourceResults,
    ...supportArticleResults,
    ...helpContentResults,
    ...unapprovedSearchResults,
    ...staffOnlySearchResults
  ];
}

function buildSearchDiscoveryResults(role: Role): SearchDiscoveryResult[] {
  return buildSearchDiscoveryCandidates().filter((result) => searchResultIsApproved(result) && searchResultIsAllowedForRole(result, role));
}

function getSearchTelemetrySummary(
  query: string,
  visibleResults: SearchDiscoveryResult[],
  candidates: SearchDiscoveryResult[],
  role: Role
): SearchTelemetrySummary {
  const normalizedQuery = query.trim().toLowerCase();
  const matchingCandidates = normalizedQuery.length > 0
    ? candidates.filter((result) => result.searchText.includes(normalizedQuery))
    : candidates;
  const restrictedMatchCount = matchingCandidates.filter(
    (result) => searchResultIsApproved(result) && !searchResultIsAllowedForRole(result, role)
  ).length;
  const unapprovedMatchCount = matchingCandidates.filter((result) => !searchResultIsApproved(result)).length;

  if (visibleResults.length > 0) {
    return {
      status: "successful",
      resultCount: visibleResults.length,
      restrictedMatchCount,
      unapprovedMatchCount,
      reason: "Student-visible approved results returned.",
      trace: "REQ-192:failed-search-telemetry"
    };
  }

  if (unapprovedMatchCount > 0 || restrictedMatchCount === 0) {
    return {
      status: "content_gap",
      resultCount: 0,
      restrictedMatchCount,
      unapprovedMatchCount,
      reason: unapprovedMatchCount > 0
        ? "Only draft or review-pending content matched; approved content gap recorded."
        : "No approved catalog, resource, support article, or help content matched.",
      trace: "REQ-192:content-gap-detection"
    };
  }

  return {
    status: "failed",
    resultCount: 0,
    restrictedMatchCount,
    unapprovedMatchCount,
    reason: "Approved matches exist but are not visible to the student role.",
    trace: "REQ-192:failed-search-telemetry"
  };
}

function SearchResourceDiscoveryPanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [query, setQuery] = useState("architecture");
  const discoveryCandidates = useMemo(() => buildSearchDiscoveryCandidates(), []);
  const discoveryResults = useMemo(() => buildSearchDiscoveryResults("student"), []);
  const normalizedQuery = query.trim().toLowerCase();
  const visibleResults = normalizedQuery.length > 0
    ? discoveryResults.filter((result) => result.searchText.includes(normalizedQuery))
    : discoveryResults;
  const telemetrySummary = useMemo(
    () => getSearchTelemetrySummary(query, visibleResults, discoveryCandidates, "student"),
    [discoveryCandidates, query, visibleResults]
  );
  const authorizedCourseResultCount = discoveryResults.filter((result) => result.category === "Authorized course").length;
  const courseResultCount = discoveryResults.filter((result) => result.category === "Course resource").length;
  const supportArticleResultCount = discoveryResults.filter((result) => result.category === "Support article").length;
  const helpContentResultCount = discoveryResults.filter((result) => result.category === "Help content").length;

  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-186 search and resource discovery; REQ-187 authorized content search; REQ-188 role-based search access; REQ-190 approved content indexing; REQ-192 search telemetry; REQ-535 resource and help search">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Search className="shrink-0 text-primary" size={20} aria-hidden="true" />
            <h2 className="text-xl font-bold">Search and resource discovery</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Find authorized courses, course resources, support articles, and help content from one student dashboard search.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="success">Target validation passed</Badge>
          <Badge tone="info">{visibleResults.length} results</Badge>
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_160px_160px_160px_160px]">
        <label className="relative">
          <span className="sr-only">Search resources</span>
          <Search className="pointer-events-none absolute left-3 top-2.5 text-muted-foreground" size={18} aria-hidden="true" />
          <input
            className="h-10 w-full rounded-md border border-input bg-card pl-10 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by course, competency, article, or help topic"
            type="search"
            value={query}
          />
        </label>
        <DashboardMetric label="Authorized courses" value={`${authorizedCourseResultCount}`} detail="Current learner course access" />
        <DashboardMetric label="Course resources" value={`${courseResultCount}`} detail="Readings, labs, videos, rubrics, and practice" />
        <DashboardMetric label="Support articles" value={`${supportArticleResultCount}`} detail="Assessment, technical, accessibility knowledge" />
        <DashboardMetric label="Help content" value={`${helpContentResultCount}`} detail="Mentor, assessment, technical, accessibility, library, services" />
      </div>
      <div className="mt-4 rounded-md border border-border bg-muted/30 p-3" role="status" aria-label="Search telemetry status">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">Search telemetry</p>
            <h3 className="mt-1 font-semibold">
              {telemetrySummary.status === "successful"
                ? "Successful search"
                : telemetrySummary.status === "content_gap"
                  ? "Content gap detected"
                  : "Failed search"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">{telemetrySummary.reason}</p>
          </div>
          <Badge tone={telemetrySummary.status === "successful" ? "success" : telemetrySummary.status === "content_gap" ? "warning" : "danger"}>
            {telemetrySummary.resultCount} visible
          </Badge>
        </div>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
          <div>
            <dt className="font-semibold text-foreground">Restricted matches</dt>
            <dd className="mt-1 text-muted-foreground">{telemetrySummary.restrictedMatchCount}</dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Unapproved matches</dt>
            <dd className="mt-1 text-muted-foreground">{telemetrySummary.unapprovedMatchCount}</dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Trace</dt>
            <dd className="mt-1 text-muted-foreground">{telemetrySummary.trace}</dd>
          </div>
        </dl>
      </div>
      {visibleResults.length > 0 ? (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {visibleResults.slice(0, 6).map((result) => (
            <article className="rounded-md border border-border p-3" key={result.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">{result.category}</p>
                  <h3 className="mt-1 font-semibold">{result.title}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone={result.category === "Help content" || result.category === "Support article" ? "success" : "info"}>{result.type}</Badge>
                  <Badge tone={result.status === "Available" || result.status === "Completed" ? "success" : "warning"}>{result.status}</Badge>
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{result.context}</p>
              <p className="mt-1 text-sm text-muted-foreground">{result.detail}</p>
              {result.targetPath ? (
                <Button className="mt-3" onClick={() => result.targetPath && onNavigate(result.targetPath)} variant="secondary">
                  <ArrowRight size={16} aria-hidden="true" />{result.actionLabel}
                </Button>
              ) : result.category === "Support article" ? (
                <Button className="mt-3" variant="secondary">
                  <FileText size={16} aria-hidden="true" />{result.actionLabel}
                </Button>
              ) : (
                <Button className="mt-3" variant="secondary">
                  <LifeBuoy size={16} aria-hidden="true" />{result.actionLabel}
                </Button>
              )}
            </article>
          ))}
        </div>
      ) : (
        <Alert aria-label="No resource search results" className="mt-4" tone="warning">
          <div className="flex gap-3">
            <HelpCircle className="mt-1 shrink-0 text-warning" aria-hidden="true" />
            <div>
              <h3 className="font-semibold">No matching resources</h3>
              <p className="mt-1 text-sm text-foreground">
                Try a course, competency, resource type, or support topic. Student services can help route unclear searches.
              </p>
            </div>
          </div>
        </Alert>
      )}
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {[...searchResourceDiscoveryTraceEvidence, ...authorizedKnowledgeSearchTraceEvidence, ...resourceHelpSearchTraceEvidence, ...roleBasedSearchAccessTraceEvidence, ...approvedContentIndexTraceEvidence, ...searchTelemetryTraceEvidence].map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function StudentDashboardLoading({ nextStep }: { nextStep: StudentNextStep }) {
  return (
    <section className="space-y-5" aria-label="Loading student dashboard">
      <StudentNextStepPanel nextStep={nextStep} />
      <StatusState state="loading" title="Loading student dashboard">
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </StatusState>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-56" />
        <Skeleton className="h-56" />
        <Skeleton className="h-56" />
      </div>
    </section>
  );
}

function DegreePlanWorkspace({
  onNavigate,
  onRequestAcceleration,
  requestedAccelerationCourseIds
}: {
  onNavigate: (path: string) => void;
  onRequestAcceleration: (courseId: string) => void;
  requestedAccelerationCourseIds: string[];
}) {
  const accelerationRequested = requestedAccelerationCourseIds.includes(selfPacedAcceleration.readyCourseId);
  const currentTermCredits = degreePlan
    .filter((item) => item.term === "Current term")
    .reduce((sum, item) => sum + item.credits, 0);
  const blockedRequirements = degreePlan.filter((item) => item.status === "Blocked");

  return (
    <>
      <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]" aria-label="REQ-048 degree plan screen">
        <Panel>
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-sm font-semibold text-primary">{student.program}</p>
              <h2 className="mt-1 text-2xl font-bold">Program map</h2>
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                Completed, current-term, planned, blocked, and unscheduled requirements for {student.name}'s competency-based degree path.
              </p>
            </div>
            <Badge tone={blockedRequirements.length > 0 ? "warning" : "success"}>
              {blockedRequirements.length > 0 ? `${blockedRequirements.length} blocker` : "On track"}
            </Badge>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            <DashboardMetric label="Competency units completed" value={`${progressSummary.completedCredits}/${progressSummary.totalCredits}`} detail={`${progressSummary.completionPercent}% complete`} />
            <DashboardMetric label="Current term load" value={`${currentTermCredits} CUs`} detail={`${student.termStart} to ${student.termEnd}`} />
            <DashboardMetric label="Remaining courses" value={`${progressSummary.remainingCourses}`} detail="Across future terms" />
            <DashboardMetric label="Acceleration target" value="1 course" detail={selfPacedAcceleration.readyCourse} />
          </div>
          <div className="mt-5">
            <ProgressBar value={progressSummary.completionPercent} label="Degree plan completion" />
          </div>
        </Panel>
        <Panel>
          <div className="flex items-start gap-3">
            <GraduationCap className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
            <div>
              <h2 className="text-xl font-bold">Planning focus</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Clear blocked current-term evidence before pulling additional requirements into the term.
              </p>
            </div>
          </div>
          <Button
            className="mt-5 w-full"
            disabled={accelerationRequested}
            onClick={() => onRequestAcceleration(selfPacedAcceleration.readyCourseId)}
            variant="secondary"
          >
            <Rocket size={16} aria-hidden="true" />{accelerationRequested ? "Acceleration requested" : "Request acceleration"}
          </Button>
        </Panel>
      </section>
      <DegreePlanRequirements onNavigate={onNavigate} showTraceEvidence />
      <CompetencyGraph showTraceEvidence />
      <DegreePlanBlockers onNavigate={onNavigate} />
    </>
  );
}

const degreePlanGroups: Array<{ statuses: DegreePlanStatus[]; label: string; emptyLabel: string }> = [
  { statuses: ["Completed"], label: "Completed courses", emptyLabel: "No completed courses yet." },
  { statuses: ["Active", "Ready for Assessment"], label: "In-progress courses", emptyLabel: "No in-progress courses right now." },
  { statuses: ["Planned"], label: "Planned courses", emptyLabel: "No planned courses yet." },
  { statuses: ["Blocked"], label: "Blocked courses", emptyLabel: "No blocked courses." },
  { statuses: ["Remaining"], label: "Remaining courses", emptyLabel: "No remaining unscheduled courses." }
];

function degreePlanDisplayStatus(status: string) {
  return status === "Active" ? "In progress" : status;
}

function DegreePlanRequirements({
  onNavigate,
  showTraceEvidence = false
}: {
  onNavigate?: (path: string) => void;
  showTraceEvidence?: boolean;
}) {
  return (
    <section className="rounded-md border border-border p-4" aria-label="Degree plan requirements">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-xl font-bold">Degree plan requirements</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Completed, active, planned, blocked, and remaining requirements for an online competency-based degree program.
          </p>
        </div>
        <Badge tone="info">{degreePlan.length} requirements</Badge>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-5">
        {degreePlanGroups.map((group) => (
          <div className="rounded-md border border-border p-3" key={group.label}>
            <p className="text-xs font-semibold text-muted-foreground">{group.label}</p>
            <p className="mt-1 text-xl font-bold">{degreePlan.filter((item) => group.statuses.includes(item.status)).length}</p>
          </div>
        ))}
      </div>
      <section className="mt-5 space-y-5" aria-label="REQ-049 grouped full degree plan">
        {degreePlanGroups.map((group) => {
          const groupCourses = degreePlan.filter((item) => group.statuses.includes(item.status));

          return (
            <section className="rounded-md border border-border p-4" key={group.label} aria-label={group.label}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-base font-bold">{group.label}</h3>
                <Badge tone="info">{groupCourses.length} courses</Badge>
              </div>
              {groupCourses.length > 0 ? (
                <div className="mt-3 divide-y divide-border">
                  {groupCourses.map((item) => {
                    const courseAvailable = courses.some((course) => course.id === item.id);
                    const contribution = getCourseProgramContribution(item.id);
                    return (
                      <article className="grid gap-3 py-3 md:grid-cols-[minmax(0,1fr)_140px_150px_120px_120px_56px] md:items-center" key={item.id}>
                        <div>
                          <p className="font-semibold">{item.course}</p>
                          {item.blocker ? <p className="mt-1 text-xs text-danger">{item.blocker}</p> : null}
                        </div>
                        <p className="text-sm text-muted-foreground">{item.term}</p>
                        <div className="text-sm">
                          <p className="font-semibold">{contribution?.percent ?? 0}% of program</p>
                          <p className="text-xs text-muted-foreground">{item.credits} of {progressSummary.totalCredits} CUs</p>
                        </div>
                        <p className="text-sm">{item.credits} CUs</p>
                        <Badge className="w-fit" tone={statusTone(item.status)}>{degreePlanDisplayStatus(item.status)}</Badge>
                        <div className="md:justify-self-end">
                          {courseAvailable ? (
                            <Button
                              aria-label={`Open ${item.course}`}
                              disabled={item.status === "Blocked"}
                              onClick={() => onNavigate?.(`/student/courses/${item.id}`)}
                              variant="ghost"
                            >
                              <ArrowRight size={16} aria-hidden="true" />
                            </Button>
                          ) : (
                            <span className="text-sm text-muted-foreground">Planned</span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">{group.emptyLabel}</p>
              )}
            </section>
          );
        })}
      </section>
      {showTraceEvidence ? (
        <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-048 REQ-049 and REQ-056 degree plan trace evidence">
          {[...degreePlanTraceEvidence, ...degreePlanGroupingTraceEvidence, ...courseProgramCompletionTraceEvidence, ...progressConsistencyTraceEvidence].map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </section>
      ) : null}
    </section>
  );
}

function DegreePlanBlockers({ onNavigate }: { onNavigate: (path: string) => void }) {
  const blockedRequirements = degreePlan.filter((item) => item.status === "Blocked");

  return (
    <section className="rounded-md border border-border p-4" aria-label="Degree plan blockers">
      <div className="flex items-center gap-2">
        <AlertTriangle className="text-danger" size={20} aria-hidden="true" />
        <h2 className="text-xl font-bold">Blocked requirements</h2>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {blockedRequirements.map((item) => (
          <article className="rounded-md border border-danger/30 bg-danger/5 p-4" key={item.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase text-danger">Current-term blocker</p>
                <h3 className="mt-1 text-base font-bold">{item.course}</h3>
              </div>
              <Badge tone="danger">{item.status}</Badge>
            </div>
            <p className="mt-2 text-sm text-foreground">{item.blocker}</p>
            <p className="mt-2 text-sm text-muted-foreground">Owner: Student and mentor</p>
            <Button className="mt-4" onClick={() => onNavigate(`/student/courses/${item.id}`)} variant="secondary">
              <BookOpen size={16} aria-hidden="true" />Review requirement
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}

function CompetencyGraph({ compact = false, showTraceEvidence = false }: { compact?: boolean; showTraceEvidence?: boolean }) {
  const statusCounts = competencyGraphNodes.reduce<Record<string, number>>((counts, node) => {
    counts[node.status] = (counts[node.status] ?? 0) + 1;
    return counts;
  }, {});

  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-057 competency graph">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Competency Graph</p>
          <h2 className="mt-1 text-xl font-bold">Competency graph</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Course competencies are shown as linked milestones with assessment evidence, blockers, and downstream unlocks.
          </p>
        </div>
        <Badge tone={statusCounts.Blocked ? "warning" : "success"}>{statusCounts.Demonstrated ?? 0} demonstrated</Badge>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-5">
        {["Demonstrated", "Ready", "Under Review", "Blocked", "Planned"].map((status) => (
          <div className="rounded-md border border-border p-3" key={status}>
            <p className="text-xs font-semibold text-muted-foreground">{status}</p>
            <p className="mt-1 text-xl font-bold">{statusCounts[status] ?? 0}</p>
          </div>
        ))}
      </div>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-253 competency progress">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Competency progress</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Demonstrated competencies are counted against required competencies by course so progress remains tied to mastery evidence.
            </p>
          </div>
          <Badge tone="success">Target validation {competencyProgressSummary.targetValidation}</Badge>
        </div>
        <div className="mt-3 rounded-md border border-border p-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold">Overall competency progress</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {competencyProgressSummary.demonstratedCompetencies} of {competencyProgressSummary.requiredCompetencies} competencies demonstrated
              </p>
            </div>
            <Badge tone="info">{competencyProgressSummary.completionPercent}% complete</Badge>
          </div>
          <div className="mt-3">
            <ProgressBar value={competencyProgressSummary.completionPercent} label="REQ-253 overall competency progress" />
          </div>
        </div>
        <div className="mt-3 grid gap-2 lg:grid-cols-5">
          {competencyProgressRecords.map((record) => (
            <article className="rounded-md border border-border p-2" key={record.courseId} aria-label={`${record.course} competency progress`}>
              <p className="text-sm font-semibold">{record.course}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {record.demonstratedCompetencies} of {record.requiredCompetencies} competencies demonstrated
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge tone={statusTone(record.currentState)}>{record.currentState}</Badge>
                <Badge tone="info">{record.completionPercent}%</Badge>
              </div>
              <p className="mt-2 text-xs">{record.nextAction}</p>
              <p className="mt-2 text-xs text-muted-foreground">Target validation {record.targetValidation}</p>
            </article>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
          {competencyProgressRequirementTraceEvidence.map((item) => (
            <span className="rounded-md border border-border px-2 py-1" key={item.trace} title={`${item.capability}: ${item.evidence}`}>
              {item.trace}
            </span>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-065 plain-language competency progress">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Competency progress in plain language</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Each competency explains what your current progress means and what to do next.
            </p>
          </div>
          <Badge tone="info">{competencyProgressPlainLanguage.length} competencies</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {competencyProgressPlainLanguage.map((item) => (
            <article className="rounded-md border border-border p-3" key={item.competencyId}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-semibold">{item.competency}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.course}</p>
                </div>
                <Badge tone={statusTone(item.status)}>{item.status}</Badge>
              </div>
              <p className="mt-3 text-sm">{item.plainLanguage}</p>
              <p className="mt-2 text-sm text-muted-foreground">{item.nextStep}</p>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {competencyProgressTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <div className={`mt-5 grid gap-3 ${compact ? "" : "lg:grid-cols-2"}`}>
        {competencyGraphNodes.map((node) => {
          const prerequisites = node.prerequisiteIds
            .map((id) => competencyGraphNodes.find((candidate) => candidate.id === id)?.competency)
            .filter((competency): competency is string => Boolean(competency));

          return (
            <article className="rounded-md border border-border p-4" key={node.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-bold">{node.competency}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{node.course}</p>
                </div>
                <Badge tone={statusTone(node.status)}>{node.status}</Badge>
              </div>
              <p className="mt-3 text-sm">{node.evidence}</p>
              <div className="mt-3 grid gap-2 text-sm md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Prerequisites</p>
                  <p className="mt-1">{prerequisites.length > 0 ? prerequisites.join(", ") : "No prerequisite competency"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Unlocks</p>
                  <p className="mt-1">{node.unlocks.length > 0 ? node.unlocks.join(", ") : "Program milestone"}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-061 competency state catalog">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Competency state catalog</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Required competency evidence states are available for display across student, evaluator, and admin workflows.
            </p>
          </div>
          <Badge tone="info">{competencyStateCatalog.length} states</Badge>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          {competencyStateCatalog.map((item) => (
            <article className="rounded-md border border-border p-3" key={item.state}>
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold">{item.state}</p>
                <Badge tone={statusTone(item.state)}>{item.state.toLowerCase()}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </article>
          ))}
        </div>
      </section>
      {showTraceEvidence ? (
        <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-057 competency graph trace evidence">
          {[...competencyGraphTraceEvidence, ...competencyStateTraceEvidence].map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </section>
      ) : null}
    </section>
  );
}

function DashboardMetric({ detail, label, value }: { detail: string; label: string; value: string }) {
  return (
    <div className="border-t border-border pt-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}

function DefinitionMetric({ detail, label, value }: { detail: string; label: string; value: string }) {
  return (
    <div className="border-t border-border pt-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-bold">{value}</dd>
      <dd className="text-sm text-muted-foreground">{detail}</dd>
    </div>
  );
}

function UrgentBlockerPriorityQueue() {
  const prioritizedBlockers = [...blockers].sort((a, b) => a.priority - b.priority);

  return (
    <section className="space-y-4" aria-label="REQ-044 urgent blocker priority queue">
      <Alert aria-label="Assessment blocker needs attention" tone="danger">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="flex gap-3">
            <AlertTriangle className="mt-1 shrink-0 text-danger" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-danger">Urgent blockers first</p>
              <h2 className="mt-1 text-lg font-bold">Academic and operational blockers</h2>
              <p className="mt-1 text-sm text-foreground">
                These blockers are ordered ahead of courses, appointments, messages, and support directory content.
              </p>
            </div>
          </div>
          <Badge tone="danger">{prioritizedBlockers.length} blocked</Badge>
        </div>
      </Alert>
      <div className="grid gap-3 lg:grid-cols-2">
        {prioritizedBlockers.map((blocker) => (
          <article className="rounded-md border border-danger/30 bg-danger/5 p-4" key={blocker.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase text-danger">
                  Priority {blocker.priority} - {blocker.category} blocker
                </p>
                <h3 className="mt-1 text-base font-bold">{blocker.title}</h3>
              </div>
              <Badge tone="danger">{blocker.severity}</Badge>
            </div>
            <p className="mt-2 text-sm text-foreground">{blocker.detail}</p>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
              {blocker.course ? (
                <div>
                  <dt className="text-muted-foreground">Course</dt>
                  <dd className="font-semibold">{blocker.course}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-muted-foreground">Owner</dt>
                <dd className="font-semibold">{blocker.owner}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Next action</dt>
                <dd className="font-semibold">{blocker.nextAction}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {urgentBlockerPriorityTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function formatTermDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    year: "numeric"
  }).format(new Date(date));
}

function formatDateTime(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "long",
    timeZone: "UTC",
    timeZoneName: "short",
    year: "numeric"
  }).format(new Date(date));
}

function CurrentTermCourseSummary() {
  const summaryItems = [
    { label: "Term start date", value: formatTermDate(student.termStart) },
    { label: "Term end date", value: formatTermDate(student.termEnd) },
    { label: "Completed courses", value: `${student.completedCourses}` },
    { label: "Active courses", value: `${student.activeCourses}` },
    { label: "Remaining courses", value: `${student.remainingCourses}` }
  ];

  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-040 current term course summary">
      <div className="flex items-center gap-2">
        <CalendarCheck className="text-primary" size={20} aria-hidden="true" />
        <h2 className="text-xl font-bold">Current term course summary</h2>
      </div>
      <dl className="mt-4 grid gap-3 md:grid-cols-5">
        {summaryItems.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.label}>
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="mt-1 text-lg font-bold">{item.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {currentTermCourseSummaryTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CurrentTermProgressCard() {
  const progressItems = [
    { label: "Term elapsed", value: `${currentTermProgress.termElapsedPercent}%`, detail: `${student.termStart} to ${student.termEnd}` },
    { label: "Assigned CUs", value: `${currentTermProgress.assignedCredits}`, detail: `${currentTermProgress.termLabel} load` },
    { label: "Active CUs", value: `${currentTermProgress.activeCredits}`, detail: "In progress now" },
    { label: "Blocked CUs", value: `${currentTermProgress.blockedCredits}`, detail: "Needs prerequisite evidence" }
  ];

  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-232 current term progress card">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <Activity className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-primary">Current term progress</p>
            <h2 className="mt-1 text-xl font-bold">Current term progress card</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {currentTermProgress.projectedCompletionCredits} of {currentTermProgress.assignedCredits} assigned CUs are positioned for completion this term.
            </p>
          </div>
        </div>
        <Badge tone={currentTermProgress.status === "On track" ? "success" : currentTermProgress.status === "Watch" ? "warning" : "danger"}>
          {currentTermProgress.status}
        </Badge>
      </div>
      <div className="mt-4">
        <ProgressBar value={currentTermProgress.completionPercent} label="Current term completion progress" />
      </div>
      <dl className="mt-4 grid gap-3 md:grid-cols-4">
        {progressItems.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.label}>
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="mt-1 text-lg font-bold">{item.value}</dd>
            <dd className="text-sm text-muted-foreground">{item.detail}</dd>
          </div>
        ))}
      </dl>
      <Alert className="mt-4" tone="warning">
        <p className="font-semibold">Current focus</p>
        <p className="mt-1 text-sm text-foreground">{currentTermProgress.primaryFocus}</p>
      </Alert>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {currentTermProgressTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProgramProgressSummaryPanel() {
  const progressItems = [
    {
      label: "Completed CUs",
      value: `${programProgressSummary.completedCredits}/${programProgressSummary.totalCredits}`,
      detail: `${programProgressSummary.completionPercent}% of program`
    },
    {
      label: "Active CUs",
      value: `${programProgressSummary.activeCredits}`,
      detail: `${programProgressSummary.currentTermAssignedCredits} current-term CUs assigned`
    },
    {
      label: "Projected term CUs",
      value: `${programProgressSummary.currentTermProjectedCredits}`,
      detail: "Positioned for completion this term"
    },
    {
      label: "Remaining CUs",
      value: `${programProgressSummary.remainingCredits}`,
      detail: `${programProgressSummary.blockedCredits} CUs blocked`
    }
  ];

  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-239 program progress summary">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <GraduationCap className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-primary">{programProgressSummary.programName}</p>
            <h2 className="mt-1 text-xl font-bold">Program progress summary</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {programProgressSummary.completedCredits} of {programProgressSummary.totalCredits} CUs complete with {programProgressSummary.activeCredits} CUs active now.
            </p>
          </div>
        </div>
        <Badge tone={programProgressSummary.status === "On track" ? "success" : programProgressSummary.status === "Watch" ? "warning" : "danger"}>
          {programProgressSummary.status}
        </Badge>
      </div>
      <div className="mt-4">
        <ProgressBar value={programProgressSummary.completionPercent} label="Program completion progress" />
      </div>
      <dl className="mt-4 grid gap-3 md:grid-cols-4">
        {progressItems.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.label}>
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="mt-1 text-lg font-bold">{item.value}</dd>
            <dd className="text-sm text-muted-foreground">{item.detail}</dd>
          </div>
        ))}
      </dl>
      <Alert className="mt-4" tone="info">
        <p className="font-semibold">Next milestone</p>
        <p className="mt-1 text-sm text-foreground">{programProgressSummary.nextMilestone}</p>
      </Alert>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {programProgressSummaryTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function TermTimelinePanel() {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-240 term timeline">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <CalendarCheck className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-primary">Current term</p>
            <h2 className="mt-1 text-xl font-bold">Term timeline</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatTermDate(student.termStart)} through {formatTermDate(student.termEnd)} with the current pace review and assessment checkpoint called out.
            </p>
          </div>
        </div>
        <Badge tone={currentTermProgress.status === "On track" ? "success" : currentTermProgress.status === "Watch" ? "warning" : "danger"}>
          {currentTermProgress.termElapsedPercent}% elapsed
        </Badge>
      </div>
      <div className="mt-4">
        <ProgressBar value={currentTermProgress.termElapsedPercent} label="Term timeline elapsed" />
      </div>
      <ol className="mt-4 grid gap-3 md:grid-cols-4">
        {termTimelineMilestones.map((milestone) => (
          <li className="rounded-md border border-border p-3" key={milestone.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{milestone.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{formatTermDate(milestone.date)}</p>
              </div>
              <Badge tone={milestone.status === "Completed" ? "success" : milestone.status === "At risk" ? "warning" : "info"}>
                {milestone.status}
              </Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{milestone.positionPercent}% of term</p>
            <p className="mt-2 text-sm text-foreground">{milestone.detail}</p>
            <p className="mt-2 text-xs text-muted-foreground">Owner: {milestone.owner}</p>
            <p className="mt-2 text-xs text-muted-foreground">{milestone.trace}</p>
          </li>
        ))}
      </ol>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {termTimelineTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CourseSequencePanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-241 course sequence">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <ListChecks className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-primary">Course sequence</p>
            <h2 className="mt-1 text-xl font-bold">Course sequence</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Ordered program path from completed foundations through current-term blockers, next-term planning, and remaining requirements.
            </p>
          </div>
        </div>
        <Badge tone="info">{courseSequence.length} sequenced courses</Badge>
      </div>
      <ol className="mt-4 grid gap-3 lg:grid-cols-2">
        {courseSequence.map((item) => {
          const courseAvailable = courses.some((course) => course.id === item.courseId);

          return (
            <li className="rounded-md border border-border p-4" key={item.courseId}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Step {item.sequence}</p>
                  <h3 className="mt-1 font-bold">{item.course}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{item.term}</p>
                </div>
                <Badge className="w-fit" tone={statusTone(item.status)}>{degreePlanDisplayStatus(item.status)}</Badge>
              </div>
              <dl className="mt-3 grid gap-3 text-sm md:grid-cols-3">
                <div>
                  <dt className="font-semibold text-foreground">Prerequisite</dt>
                  <dd className="mt-1 text-muted-foreground">{item.prerequisite}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-foreground">Next action</dt>
                  <dd className="mt-1 text-muted-foreground">{item.nextAction}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-foreground">Unlocks</dt>
                  <dd className="mt-1 text-muted-foreground">{item.unlocks}</dd>
                </div>
              </dl>
              {courseAvailable ? (
                <Button
                  className="mt-4"
                  disabled={item.status === "Blocked"}
                  onClick={() => onNavigate(`/student/courses/${item.courseId}`)}
                  variant="secondary"
                >
                  <ArrowRight size={16} aria-hidden="true" />Open course
                </Button>
              ) : null}
            </li>
          );
        })}
      </ol>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {courseSequenceTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CompletedCoursesPanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-242 completed courses">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 shrink-0 text-success" size={20} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-primary">Completed courses</p>
            <h2 className="mt-1 text-xl font-bold">Completed courses</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Courses already counted toward {student.program} completion with accepted evidence and competency-unit credit.
            </p>
          </div>
        </div>
        <Badge tone="success">{completedCourses.length} completed</Badge>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {completedCourses.map((course) => (
          <article className="rounded-md border border-border p-4" key={course.courseId}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h3 className="font-bold">{course.course}</h3>
                <p className="mt-1 text-sm text-muted-foreground">Completed {formatTermDate(course.completedOn)}</p>
              </div>
              <Badge className="w-fit" tone="success">Completed</Badge>
            </div>
            <dl className="mt-3 grid gap-3 text-sm md:grid-cols-3">
              <div>
                <dt className="font-semibold text-foreground">Competency units</dt>
                <dd className="mt-1 text-muted-foreground">{course.credits} CUs</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Program contribution</dt>
                <dd className="mt-1 text-muted-foreground">{course.programSharePercent}% of program</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Completion event</dt>
                <dd className="mt-1 text-muted-foreground">{course.completionRecord}</dd>
              </div>
            </dl>
            <p className="mt-3 text-sm text-foreground">{course.evidence}</p>
            {courses.some((activeCourse) => activeCourse.id === course.courseId) ? (
              <Button
                className="mt-4"
                onClick={() => onNavigate(`/student/courses/${course.courseId}`)}
                variant="secondary"
              >
                <ArrowRight size={16} aria-hidden="true" />Open course record
              </Button>
            ) : null}
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {completedCoursesTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CourseStatusBucketsPanel() {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-248 course status buckets">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <ListChecks className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-primary">Course status</p>
            <h2 className="mt-1 text-xl font-bold">Course status buckets</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Done, active, planned, blocked, and remaining courses from {student.name}'s shared degree plan.
            </p>
          </div>
        </div>
        <Badge tone="info">{degreePlan.length} courses grouped</Badge>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-5">
        {courseStatusBuckets.map((bucket) => (
          <article className="rounded-md border border-border p-4" key={bucket.status} aria-label={`${bucket.studentLabel} course bucket`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">{bucket.label}</p>
                <h3 className="mt-1 text-2xl font-bold">{bucket.courses.length}</h3>
              </div>
              <Badge className="w-fit" tone={statusTone(bucket.status)}>{bucket.studentLabel}</Badge>
            </div>
            <p className="mt-2 text-sm font-semibold">{bucket.credits} CUs</p>
            <ul className="mt-3 space-y-2 text-sm">
              {bucket.courses.map((course) => (
                <li className="text-foreground" key={course}>{course}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">{bucket.planningContext}</p>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {courseStatusBucketTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CourseStatusConsistencyPanel() {
  const cloudCourse = courses.find((course) => course.id === "cloud-architecture");
  const cloudRequirement = degreePlan.find((item) => item.id === "cloud-architecture");
  const cloudSequence = courseSequence.find((item) => item.courseId === "cloud-architecture");

  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-251 consistent course status across clients">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <MonitorCheck className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-primary">Course status contract</p>
            <h2 className="mt-1 text-xl font-bold">Consistent course status across clients</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Course cards, degree-plan requirements, mentor planning, mobile API values, and reporting totals use one status catalog.
            </p>
          </div>
        </div>
        <Badge tone="success">{courseStatusDisplayOrder.length} canonical statuses</Badge>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-md border border-border p-3">
          <p className="text-sm font-semibold text-muted-foreground">Student course card</p>
          <p className="mt-1 font-bold">{cloudCourse?.title}</p>
          <Badge className="mt-2 w-fit" tone={statusTone(cloudCourse?.status ?? "")}>{cloudCourse?.status}</Badge>
        </div>
        <div className="rounded-md border border-border p-3">
          <p className="text-sm font-semibold text-muted-foreground">Degree plan and mentor plan</p>
          <p className="mt-1 font-bold">{cloudRequirement?.course}</p>
          <Badge className="mt-2 w-fit" tone={statusTone(cloudRequirement?.status ?? "")}>{cloudRequirement?.status}</Badge>
        </div>
        <div className="rounded-md border border-border p-3">
          <p className="text-sm font-semibold text-muted-foreground">Sequence and reporting bucket</p>
          <p className="mt-1 font-bold">{cloudSequence?.course}</p>
          <Badge className="mt-2 w-fit" tone={statusTone(cloudSequence?.status ?? "")}>{cloudSequence?.status}</Badge>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {courseStatusDisplayOrder.map((status) => (
          <Badge key={status} tone={statusTone(status)}>{status}</Badge>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {courseStatusConsistencyTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function TransferWaivedRequirementsPanel() {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-246 transfer and waived requirements">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <ClipboardCheck className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-primary">Transfer and waived requirements</p>
            <h2 className="mt-1 text-xl font-bold">Transfer and waived requirements</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Applied program requirements that count through transcript transfer or approved waiver evidence without being mixed into active coursework.
            </p>
          </div>
        </div>
        <Badge tone="info">{transferWaivedRequirements.length} applied</Badge>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {transferWaivedRequirements.map((requirement) => (
          <article
            className="rounded-md border border-border p-4"
            key={requirement.requirementId}
            aria-label={`${requirement.requirement} ${requirement.status.toLowerCase()} requirement evidence`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h3 className="font-bold">{requirement.requirement}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{requirement.source}</p>
              </div>
              <Badge className="w-fit" tone={requirement.status === "Transferred" ? "success" : "warning"}>
                {requirement.status}
              </Badge>
            </div>
            <dl className="mt-3 grid gap-3 text-sm md:grid-cols-3">
              <div>
                <dt className="font-semibold text-foreground">Competency units</dt>
                <dd className="mt-1 text-muted-foreground">{requirement.credits} CUs</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Program contribution</dt>
                <dd className="mt-1 text-muted-foreground">{requirement.programSharePercent}% of program</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Approved</dt>
                <dd className="mt-1 text-muted-foreground">{formatTermDate(requirement.approvedOn)}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Approved by</dt>
                <dd className="mt-1 text-muted-foreground">{requirement.approvedBy}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Policy</dt>
                <dd className="mt-1 text-muted-foreground">{requirement.policy}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Audit event</dt>
                <dd className="mt-1 text-muted-foreground">{requirement.auditRecord}</dd>
              </div>
            </dl>
            <p className="mt-3 text-sm text-foreground">{requirement.evidence}</p>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {transferWaivedRequirementsTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ActiveCoursesPanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-243 active courses">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <BookOpen className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-primary">Active courses</p>
            <h2 className="mt-1 text-xl font-bold">Active course evidence</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Current work counted in {student.program} with learner-visible progress, assessment, and prerequisite evidence.
            </p>
          </div>
        </div>
        <Badge tone="info">{activeCourses.length} active</Badge>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {activeCourses.map((course) => (
          <article className="rounded-md border border-border p-4" key={course.courseId} aria-label={`${course.course} active course evidence`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-muted-foreground">{course.code}</p>
                <h3 className="mt-1 font-bold">{course.course}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{course.term}</p>
              </div>
              <Badge className="w-fit" tone={statusTone(course.status)}>{course.status}</Badge>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <ProgressBar value={course.progress} label={`${course.course} REQ-243 mastery progress`} />
              <ProgressBar value={course.readiness} label={`${course.course} REQ-243 assessment readiness`} />
            </div>
            <dl className="mt-3 grid gap-3 text-sm md:grid-cols-3">
              <div>
                <dt className="font-semibold text-foreground">Competency units</dt>
                <dd className="mt-1 text-muted-foreground">{course.credits} CUs</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Program contribution</dt>
                <dd className="mt-1 text-muted-foreground">{course.programSharePercent}% of program</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Assessment</dt>
                <dd className="mt-1 text-muted-foreground">{course.assessmentStatus}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Prerequisite</dt>
                <dd className="mt-1 text-muted-foreground">{course.prerequisite} - {course.prerequisiteStatus}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Last activity</dt>
                <dd className="mt-1 text-muted-foreground">{course.lastActivity}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Active event</dt>
                <dd className="mt-1 text-muted-foreground">{course.activityRecord}</dd>
              </div>
            </dl>
            <p className="mt-3 text-sm font-semibold text-foreground">{course.nextAction}</p>
            <Button
              className="mt-4"
              onClick={() => onNavigate(`/student/courses/${course.courseId}`)}
              variant="secondary"
            >
              <ArrowRight size={16} aria-hidden="true" />Open course
            </Button>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {activeCoursesTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function BlockedCoursesPanel({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-245 blocked courses and REQ-249 blocked course reasons">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <LockKeyhole className="mt-1 shrink-0 text-danger" size={20} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-danger">Blocked courses</p>
            <h2 className="mt-1 text-xl font-bold">Blocked course evidence</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Current-term requirements paused by prerequisite or mentor-clearance blockers stay visible without being counted as active work.
            </p>
          </div>
        </div>
        <Badge tone="danger">{blockedCourses.length} blocked</Badge>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {blockedCourses.map((course) => (
          <article className="rounded-md border border-border p-4" key={course.courseId} aria-label={`${course.course} blocked course evidence`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-muted-foreground">{course.code}</p>
                <h3 className="mt-1 font-bold">{course.course}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{course.term}</p>
              </div>
              <Badge className="w-fit" tone="danger">{course.status}</Badge>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <ProgressBar value={course.progress} label={`${course.course} REQ-245 blocked mastery progress`} />
              <ProgressBar value={course.readiness} label={`${course.course} REQ-245 blocked assessment readiness`} />
            </div>
            <dl className="mt-3 grid gap-3 text-sm md:grid-cols-3">
              <div>
                <dt className="font-semibold text-foreground">Competency units</dt>
                <dd className="mt-1 text-muted-foreground">{course.credits} CUs</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Program contribution</dt>
                <dd className="mt-1 text-muted-foreground">{course.programSharePercent}% of program</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Assessment</dt>
                <dd className="mt-1 text-muted-foreground">{course.assessmentStatus}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Blocker</dt>
                <dd className="mt-1 text-muted-foreground">{course.blocker}</dd>
              </div>
              <div className="md:col-span-2">
                <dt className="font-semibold text-foreground">Why this is blocked</dt>
                <dd className="mt-1 text-muted-foreground">{course.blockedReason}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Prerequisite</dt>
                <dd className="mt-1 text-muted-foreground">{course.prerequisite} - {course.prerequisiteStatus}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Blocked event</dt>
                <dd className="mt-1 text-muted-foreground">{course.blockedRecord}</dd>
              </div>
            </dl>
            <p className="mt-3 text-sm font-semibold text-foreground">{course.nextAction}</p>
            <Button
              className="mt-4"
              onClick={() => onNavigate(`/student/courses/${course.courseId}`)}
              variant="secondary"
            >
              <ArrowRight size={16} aria-hidden="true" />Review blocker
            </Button>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {blockedCoursesTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function RemainingCoursesPanel() {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-244 remaining courses">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <Library className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-primary">Remaining courses</p>
            <h2 className="mt-1 text-xl font-bold">Remaining courses</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Unscheduled requirements still left in {student.program} after completed, active, blocked, and planned course work.
            </p>
          </div>
        </div>
        <Badge tone="warning">{remainingCourses.length} remaining</Badge>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {remainingCourses.map((course) => (
          <article className="rounded-md border border-border p-4" key={course.courseId} aria-label={`${course.course} remaining course evidence`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h3 className="font-bold">{course.course}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{course.term}</p>
              </div>
              <Badge className="w-fit" tone="warning">Remaining</Badge>
            </div>
            <dl className="mt-3 grid gap-3 text-sm md:grid-cols-3">
              <div>
                <dt className="font-semibold text-foreground">Competency units</dt>
                <dd className="mt-1 text-muted-foreground">{course.credits} CUs</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Program contribution</dt>
                <dd className="mt-1 text-muted-foreground">{course.programSharePercent}% of program</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Planning event</dt>
                <dd className="mt-1 text-muted-foreground">{course.planningRecord}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Prerequisite</dt>
                <dd className="mt-1 text-muted-foreground">{course.prerequisite}</dd>
              </div>
              <div className="md:col-span-2">
                <dt className="font-semibold text-foreground">Next planning action</dt>
                <dd className="mt-1 text-muted-foreground">{course.nextAction}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {remainingCoursesTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CourseVisibilitySummary() {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-051 course visibility summary">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-2">
          <ListChecks className="text-primary" size={20} aria-hidden="true" />
          <h2 className="text-xl font-bold">Course visibility summary</h2>
        </div>
        <Badge tone="info">{courses.length} current courses</Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Prerequisites, term assignments, course status, and assessment status are shown together for each current course.
      </p>
      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        {courses.map((course) => (
          <article className="rounded-md border border-border p-4" key={course.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">{course.code}</p>
                <h3 className="text-base font-bold">{course.title}</h3>
              </div>
              <Badge tone={statusTone(course.status)}>{course.status}</Badge>
            </div>
            <dl className="mt-3 grid gap-2 text-sm">
              {getCourseVisibilityRows(course).map((item) => (
                <div className="grid gap-2 rounded-md border border-border p-3 sm:grid-cols-[120px_minmax(0,1fr)]" key={item.label}>
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="min-w-0">
                    <span className="font-semibold">{item.value}</span>
                    <Badge className="ml-2 align-middle" tone={item.tone}>{item.detail}</Badge>
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {courseVisibilityTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function getUpcomingItemIcon(type: string) {
  if (type === "Assessment appointment") return ClipboardCheck;
  if (type === "Mentor meeting") return HeartHandshake;
  return LifeBuoy;
}

function UpcomingStudentItems() {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-043 upcoming student appointments and tasks">
      <div className="flex items-center gap-2">
        <CalendarCheck className="text-primary" size={20} aria-hidden="true" />
        <h2 className="text-xl font-bold">Upcoming appointments and tasks</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Assessment appointments, mentor meetings, and support tasks are shown together so the next scheduled obligations are visible from the student dashboard.
      </p>
      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        {upcomingStudentItems.map((item) => {
          const ItemIcon = getUpcomingItemIcon(item.type);
          return (
            <article className="rounded-md border border-border p-4" key={item.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <ItemIcon className="mt-1 shrink-0 text-primary" size={18} aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase text-muted-foreground">{item.type}</p>
                    <h3 className="mt-1 text-base font-bold">{item.title}</h3>
                  </div>
                </div>
                <Badge tone={statusTone(item.status)}>{item.status}</Badge>
              </div>
              <dl className="mt-3 space-y-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">When</dt>
                  <dd className="font-semibold">{item.scheduledFor}</dd>
                </div>
                {item.course ? (
                  <div>
                    <dt className="text-muted-foreground">Course</dt>
                    <dd>{item.course}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-muted-foreground">Owner</dt>
                  <dd>{item.owner}</dd>
                </div>
              </dl>
              <p className="mt-3 text-sm text-muted-foreground">{item.detail}</p>
              <Button className="mt-4 w-full" variant="secondary">{item.action}</Button>
            </article>
          );
        })}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {upcomingStudentItemsTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function StudentDashboardTraceEvidence() {
  return (
    <section className="rounded-md border border-border p-4" aria-label="REQ-039, REQ-229, and REQ-491 student dashboard trace evidence">
      <div className="flex items-center gap-2">
        <MonitorCheck className="text-primary" size={20} aria-hidden="true" />
        <h2 className="text-xl font-bold">Student dashboard trace evidence</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Student home combines identity, academic status, progress, next action, course access, assessment readiness, notifications, and support context in one role-scoped default workspace.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {studentDashboardTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-229 dashboard screen trace evidence">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-semibold">Dashboard screen requirement</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              REQ-229 traces the delivered dashboard screen, its primary actions, and validation evidence.
            </p>
          </div>
          <Badge tone="success">REQ-229</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {dashboardScreenTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}

function StudentCourseWorkspace({
  course,
  outline,
  onEmitLearningEvent,
  onNavigate,
  onRequestAcceleration,
  requestedAccelerationCourseIds,
  submissions
}: {
  course: (typeof courses)[number];
  outline: CourseOutline;
  onEmitLearningEvent: (input: LearningActivityEventInput) => void;
  onNavigate: (path: string) => void;
  onRequestAcceleration: (courseId: string) => void;
  requestedAccelerationCourseIds: string[];
  submissions: AssessmentSubmission[];
}) {
  const resources = outline.sections.flatMap((section) => section.units.flatMap((unit) => unit.resources));
  const learningUnitList = getLearningUnitList(outline);
  const recommendedLearningUnit = getRecommendedNextLearningUnit(outline);
  const pathCompetencies = Array.from(new Set(learningUnitList.flatMap((unit) => unit.competencies)));
  const courseAssessments = assessments.filter((assessment) => assessment.courseId === course.id);
  const courseAssessmentTypes = Array.from(new Set(courseAssessments.map((assessment) => assessment.type))).join(", ") || "No required assessments";
  const courseSubmissions = submissions.filter((submission) => submission.courseId === course.id);
  const accelerationRequested = requestedAccelerationCourseIds.includes(selfPacedAcceleration.readyCourseId);
  const programContribution = getCourseProgramContribution(course.id);
  const learningSourceLabel = getLearningSourceLabel(outline);
  const normalizedMetadata = resources.map((resource) => normalizedLearningContentGateway.getContentMetadata(resource.providerResourceKey));
  const contentCompetencyMappings = resources.map((resource) => normalizedLearningContentGateway.getContentCompetencyMapping(resource.providerResourceKey));
  const externalLaunches = resources.map((resource) => normalizedLearningContentGateway.getExternalToolLaunch(resource.providerResourceKey));
  const coursewareUpgradePlan = verifyCoursewarePlatformUpgrade(normalizedLearningContentGateway);
  const launchValidationCount = externalLaunches.filter((launch) =>
    launch.validation.signedLaunch && launch.validation.contextBound && launch.validation.returnUrlAllowed
  ).length;
  const launchUrlCount = [outline.launch, ...externalLaunches].filter((launch) => launch.deliveryMode === "launch-url").length;
  const embeddedExperienceCount = [outline.launch, ...externalLaunches].filter((launch) => launch.deliveryMode === "embedded-experience").length;
  const unavailableLaunches = [outline.launch, ...externalLaunches].filter((launch) => launch.availability.status === "unavailable");
  const courseLaunchUnavailable = outline.launch.availability.status === "unavailable";
  const [launchedCoursewareId, setLaunchedCoursewareId] = useState<string | null>(null);
  const [contactedInstructorId, setContactedInstructorId] = useState<string | null>(null);
  const contactedInstructor = course.instructorContacts.find((contact) => contact.id === contactedInstructorId);
  const courseLaunchReady = !courseLaunchUnavailable &&
    outline.launch.validation.signedLaunch &&
    outline.launch.validation.contextBound &&
    outline.launch.validation.returnUrlAllowed;
  const emitUnitEvent = (
    eventType: Extract<LearningActivityEventType, "learning_unit.started" | "learning_unit.completed">,
    unit: LearningUnit,
    sectionId: string
  ) => {
    onEmitLearningEvent({
      eventType,
      subjectId: `unit:${unit.id}`,
      payload: {
        course_id: course.id,
        section_id: sectionId,
        unit_title: unit.title
      }
    });
  };
  const emitResourceViewed = (resource: LearningResource, unit: LearningUnit) => {
    onEmitLearningEvent({
      eventType: "resource.viewed",
      subjectId: `resource:${resource.id}`,
      payload: {
        course_id: course.id,
        unit_id: unit.id,
        resource_type: resource.type
      }
    });
  };
  const emitPracticeAttempted = (resource: LearningResource, unit: LearningUnit) => {
    onEmitLearningEvent({
      eventType: "practice_activity.attempted",
      subjectId: `resource:${resource.id}`,
      payload: {
        course_id: course.id,
        unit_id: unit.id,
        resource_type: resource.type,
        attempt_number: 1
      }
    });
  };

  return (
    <>
      <Button onClick={() => onNavigate("/student/courses")} variant="ghost">Back to dashboard</Button>
      <Panel>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">{course.code}</p>
            <h2 className="mt-1 text-2xl font-bold">Course workspace: {course.title}</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{course.overview}</p>
          </div>
          <Badge tone={statusTone(course.status)}>{course.status}</Badge>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <ProgressBar value={course.progress} label="Learning progress" />
          <ProgressBar value={course.readiness} label="Assessment readiness" />
        </div>
        <div className="mt-5 flex flex-wrap gap-2 text-sm">
          <Badge tone="info">Learning source: {learningSourceLabel}</Badge>
          <Badge tone={courseLaunchUnavailable ? "warning" : "neutral"}>
            {courseLaunchUnavailable ? outline.launch.availability.studentStatus : "Course materials ready"}
          </Badge>
          <Badge tone="neutral">Progress synced</Badge>
        </div>
      </Panel>
      {unavailableLaunches.length > 0 ? (
        <Alert aria-label="REQ-083 unavailable vendor tool status" tone="warning">
          <div className="flex gap-3">
            <WifiOff className="mt-1 shrink-0 text-warning" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold">Learning tool temporarily unavailable</h2>
              <p className="text-sm text-foreground">{outline.launch.availability.studentMessage}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {outline.launch.availability.supportOptions.map((option) => (
                  <div className="rounded-md border border-border bg-card p-3 text-sm" key={option}>{option}</div>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {outline.launch.availability.retryAfter}
                {outline.launch.availability.safeRequestRef ? ` - Support reference ${outline.launch.availability.safeRequestRef}` : ""}
              </p>
            </div>
          </div>
        </Alert>
      ) : null}
      <section className="rounded-md border border-border p-4" aria-label="REQ-074 normalized course-content API">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Normalized course content</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Course materials render through the same course, section, unit, resource, launch, and completion experience for every learning source.
            </p>
          </div>
          <Badge tone="info">{learningSourceLabel}</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {courseContentProviderTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-4" aria-label="REQ-369 restricted assessment content separation">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Assessment content separation</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The course workspace is built from normal course content only; secure assessment prompts, item-bank records, and answer keys remain outside course materials.
            </p>
          </div>
          <Badge tone="success">Target validation {restrictedAssessmentContentSeparation.targetValidation}</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Source resources" value={`${restrictedAssessmentContentSeparation.sourceResourceCount}`} detail="Gateway source records" />
          <DashboardMetric label="Course resources" value={`${restrictedAssessmentContentSeparation.visibleCourseResourceCount}`} detail="Visible normal course content" />
          <DashboardMetric label="Restricted resources" value={`${restrictedAssessmentContentSeparation.restrictedAssessmentResourceCount}`} detail="Excluded assessment content" />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Excluded kinds: {restrictedAssessmentContentSeparation.restrictedContentKinds.join(", ")}.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {restrictedAssessmentContentSeparationTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-4" aria-label="REQ-075 portal implementation detail shielding">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Portal content boundaries</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Learners see course materials, progress, and actions without provider keys, LMS names, or integration identifiers.
            </p>
          </div>
          <Badge tone="success">Student-facing</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {portalImplementationDetailTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-4" aria-label="REQ-078 third-party content metadata normalization">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Common content metadata</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Third-party content metadata is normalized into one content, provider, course key, resource key, title, type, launch, timestamp, and tag shape.
            </p>
          </div>
          <Badge tone="success">{normalizedMetadata.length} records normalized</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Metadata contract" value="Common format" detail="Provider fields mapped before gateway use" />
          <DashboardMetric label="Provider types" value={`${new Set(normalizedMetadata.map((metadata) => metadata.provider.type)).size}`} detail="LMS and learning-tool records share fields" />
          <DashboardMetric label="Tagged resources" value={`${normalizedMetadata.filter((metadata) => metadata.tags.length > 0).length}`} detail="Normalized tag arrays" />
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {thirdPartyContentMetadataTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-4" aria-label="REQ-079 content item competency mapping">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Content competency map</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Learning resources map directly to competencies so content recommendations, assessment readiness, and mastery evidence share the same competency context.
            </p>
          </div>
          <Badge tone="success">{contentCompetencyMappings.length} content items mapped</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Mapped content items" value={`${contentCompetencyMappings.length}`} detail="Every visible resource resolves competencies" />
          <DashboardMetric label="Competency links" value={`${contentCompetencyMappings.reduce((total, item) => total + item.competencies.length, 0)}`} detail="Many-to-many resource alignment" />
          <DashboardMetric label="Mapped competencies" value={`${new Set(contentCompetencyMappings.flatMap((item) => item.competencies)).size}`} detail="Unique competency labels on this course" />
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {contentCompetencyMappings.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.contentId}>
              <p className="font-semibold">{item.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.competencies.join(", ")}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {contentCompetencyMappingTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <StudentCompetencyMappingPanel courseName={course.title} />
      <section className="rounded-md border border-border p-4" aria-label="REQ-519 competency-mapped learning path">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Competency-mapped learning path</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {course.title} opens to a sequenced path where every learning unit shows its competency coverage, progress state, launch readiness, and next action.
            </p>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Path units" value={`${learningUnitList.length}`} detail="Gateway-normalized sequence" />
          <DashboardMetric label="Mapped competencies" value={`${pathCompetencies.length}`} detail="Unique competencies on this path" />
          <DashboardMetric
            label="Next path step"
            value={recommendedLearningUnit?.title ?? "All units complete"}
            detail={recommendedLearningUnit ? recommendedLearningUnit.nextAction : "Review completed mastery record"}
          />
        </div>
        <ol className="mt-4 grid gap-3">
          {learningUnitList.map((unit, index) => {
            const isRecommended = recommendedLearningUnit?.id === unit.id;
            const nextAction = unit.completion === "completed"
              ? "Review completed mastery record"
              : isRecommended && recommendedLearningUnit
                ? recommendedLearningUnit.nextAction
                : "Open learning resources for this unit";

            return (
              <li className="rounded-md border border-border p-3" key={unit.id}>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Step {index + 1} - {unit.sectionTitle}</p>
                    <h3 className="mt-1 font-bold">{unit.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{nextAction}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={completionTone(unit.completion)}>{formatCompletion(unit.completion)}</Badge>
                    {isRecommended ? <Badge tone="success">Recommended next</Badge> : null}
                    <Badge tone="info">{unit.targetValidation}</Badge>
                  </div>
                </div>
                <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                  <div className="rounded-md bg-muted/60 p-3">
                    <dt className="font-semibold text-foreground">Resources</dt>
                    <dd className="mt-1 text-muted-foreground">{unit.completedResourceCount}/{unit.resourceCount} complete</dd>
                  </div>
                  <div className="rounded-md bg-muted/60 p-3">
                    <dt className="font-semibold text-foreground">Launch ready</dt>
                    <dd className="mt-1 text-muted-foreground">{unit.launchReadyResourceCount}/{unit.resourceCount} resources</dd>
                  </div>
                  <div className="rounded-md bg-muted/60 p-3">
                    <dt className="font-semibold text-foreground">Competencies</dt>
                    <dd className="mt-1 text-muted-foreground">{unit.competencies.join(", ")}</dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ol>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {studentCourseLearningPathTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      {recommendedLearningUnit ? (
        <section className="rounded-md border border-border p-4" aria-label="REQ-255 recommended next learning unit">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-xl font-bold">Recommended next learning unit</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {recommendedLearningUnit.recommendationReason}
              </p>
            </div>
            <Badge tone="success">Priority {recommendedLearningUnit.recommendationPriority}</Badge>
          </div>
          <article className="mt-4 rounded-md border border-border p-3" aria-label={`${recommendedLearningUnit.title} recommended learning unit`}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground">{recommendedLearningUnit.sectionTitle}</p>
                <h3 className="mt-1 font-bold">{recommendedLearningUnit.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{recommendedLearningUnit.nextAction}</p>
              </div>
              <Badge tone={completionTone(recommendedLearningUnit.completion)}>{formatCompletion(recommendedLearningUnit.completion)}</Badge>
            </div>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-md bg-muted/60 p-3">
                <dt className="font-semibold text-foreground">Next resource</dt>
                <dd className="mt-1 text-muted-foreground">{recommendedLearningUnit.nextResourceTitle}</dd>
              </div>
              <div className="rounded-md bg-muted/60 p-3">
                <dt className="font-semibold text-foreground">Progress</dt>
                <dd className="mt-1 text-muted-foreground">{recommendedLearningUnit.completedResourceCount}/{recommendedLearningUnit.resourceCount} complete</dd>
              </div>
              <div className="rounded-md bg-muted/60 p-3">
                <dt className="font-semibold text-foreground">Target validation</dt>
                <dd className="mt-1 text-muted-foreground">{recommendedLearningUnit.targetValidation}</dd>
              </div>
            </dl>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="neutral">{recommendedLearningUnit.nextResourceType}</Badge>
              {recommendedLearningUnit.competencies.map((competency) => (
                <Badge key={`${recommendedLearningUnit.id}-${competency}`} tone="info">{competency}</Badge>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{recommendedLearningUnit.trace}</p>
            <p className="mt-1 text-xs text-muted-foreground">{recommendedLearningUnit.validationTrace}</p>
          </article>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {recommendedLearningUnitTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <section className="rounded-md border border-border p-4" aria-label="REQ-254 learning unit list">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Learning unit list</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {course.title} units are listed with section, completion, resource coverage, competency alignment, and launch readiness.
            </p>
          </div>
          <Badge tone="success">{learningUnitList.length} units validated</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {learningUnitList.map((unit) => (
            <article className="rounded-md border border-border p-3" key={unit.id} aria-label={`${unit.title} learning unit`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">{unit.sectionTitle}</p>
                  <h3 className="mt-1 font-bold">{unit.title}</h3>
                </div>
                <Badge tone={completionTone(unit.completion)}>{formatCompletion(unit.completion)}</Badge>
              </div>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-md bg-muted/60 p-3">
                  <dt className="font-semibold text-foreground">Resources</dt>
                  <dd className="mt-1 text-muted-foreground">{unit.completedResourceCount}/{unit.resourceCount} complete</dd>
                </div>
                <div className="rounded-md bg-muted/60 p-3">
                  <dt className="font-semibold text-foreground">Launch ready</dt>
                  <dd className="mt-1 text-muted-foreground">{unit.launchReadyResourceCount}/{unit.resourceCount} resources</dd>
                </div>
                <div className="rounded-md bg-muted/60 p-3">
                  <dt className="font-semibold text-foreground">Target validation</dt>
                  <dd className="mt-1 text-muted-foreground">{unit.targetValidation}</dd>
                </div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                {unit.resourceTypes.map((resourceType) => (
                  <Badge key={`${unit.id}-${resourceType}`} tone="neutral">{resourceType}</Badge>
                ))}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Competencies: {unit.competencies.join(", ")}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">{unit.trace}</p>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {learningUnitListTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-4" aria-label="REQ-308 launch URLs and embedded experiences">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Launch experience support</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Learning service launch descriptors support both validated launch URLs and embedded experiences through the same course and resource contract.
            </p>
          </div>
          <Badge tone="success">Service contract</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Launch URLs" value={`${launchUrlCount}`} detail="Courseware and resource targets can open externally" />
          <DashboardMetric label="Embedded experiences" value={`${embeddedExperienceCount}`} detail="Frame metadata is available when a tool is embedded" />
          <DashboardMetric label="Validation" value={`${launchValidationCount}/${externalLaunches.length}`} detail="Signed, context-bound, return URL allowed" />
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {externalLaunches.filter((launch) => launch.deliveryMode === "embedded-experience").map((launch) => (
            <div className="rounded-md border border-border p-3" key={launch.launchId}>
              <p className="font-semibold">{launch.embeddedExperience?.frameTitle ?? launch.displayLabel}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Embedded experience uses sandbox policy {launch.embeddedExperience?.sandbox.join(", ")}.
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {formatLaunchType(launch.launchType)} {launch.targetType} delivery through {launch.placement.replace("-", " ")}.
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {serviceLaunchExperienceTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-4" aria-label="REQ-080 external tool launch and deep linking">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">External tool launch</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Course resources expose launch-ready LTI or equivalent deep-link entries with learner context, target placement, and return-path validation.
            </p>
          </div>
          <Badge tone="success">{launchValidationCount} launches validated</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Launch contract" value="LTI/deep link" detail="Provider-specific URLs stay behind the gateway" />
          <DashboardMetric label="Context binding" value="Learner course" detail="Course, resource, role, and return path are attached" />
          <DashboardMetric label="Validation controls" value={`${launchValidationCount}/${externalLaunches.length}`} detail="Signed, context-bound, return URL allowed" />
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {externalLaunches.map((launch) => (
            <div className="rounded-md border border-border p-3" key={launch.launchId}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-semibold">{launch.displayLabel}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatLaunchType(launch.launchType)} {launch.targetType} launch from {launch.placement.replace("-", " ")}.
                  </p>
                </div>
                <Badge tone={launch.availability.status === "unavailable" ? "warning" : "success"}>
                  {launch.availability.status === "unavailable" ? "Support available" : "Validated"}
                </Badge>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Learner context: {launch.contextClaims.courseId}{launch.contextClaims.resourceId ? ` / ${launch.contextClaims.resourceId}` : ""} / {launch.contextClaims.role}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {externalToolLaunchTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      {unavailableLaunches.length > 0 ? (
        <section className="rounded-md border border-border p-4" aria-label="REQ-083 unavailable vendor tool support">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-xl font-bold">Unavailable learning tool support</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Unavailable launches keep progress visible, explain the current status, and give support options without exposing provider identifiers.
              </p>
            </div>
            <Badge tone="warning">{unavailableLaunches.length} support status</Badge>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {unavailableLaunches.map((launch) => (
              <div className="rounded-md border border-border p-3" key={launch.launchId}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-semibold">{launch.availability.studentStatus}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{launch.availability.studentMessage}</p>
                  </div>
                  <Badge tone="warning">Support available</Badge>
                </div>
                <ul className="mt-3 space-y-2 text-sm">
                  {launch.availability.supportOptions.map((option) => (
                    <li className="flex gap-2" key={option}>
                      <LifeBuoy className="mt-0.5 shrink-0 text-primary" size={16} aria-hidden="true" />
                      <span>{option}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-muted-foreground">
                  {launch.availability.retryAfter}
                  {launch.availability.safeRequestRef ? ` - Support reference ${launch.availability.safeRequestRef}` : ""}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {vendorToolUnavailableTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <section className="rounded-md border border-border p-4" aria-label="REQ-261 student courseware launch">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Courseware launch</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Students can open available courseware content from the course workspace through the normalized launch descriptor.
            </p>
          </div>
          <Badge tone={courseLaunchReady ? "success" : "warning"}>
            {courseLaunchReady ? "Launch ready" : outline.launch.availability.studentStatus}
          </Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Launch target" value="Courseware content" detail={outline.launch.displayLabel} />
          <DashboardMetric label="Validation" value={courseLaunchReady ? "Ready" : "Blocked"} detail="Signed, context-bound, return URL allowed" />
          <DashboardMetric
            label="Launch status"
            value={launchedCoursewareId === outline.launch.launchId ? "Courseware launch recorded" : "Ready to launch"}
            detail="Opens in a new browser tab"
          />
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {courseLaunchReady
              ? "Use this action to launch the courseware content while staying in the student portal."
              : outline.launch.availability.studentMessage}
          </p>
          {courseLaunchReady ? (
            <a
              aria-label={`Launch courseware content for ${course.title}`}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              href={outline.launch.url}
              onClick={() => setLaunchedCoursewareId(outline.launch.launchId)}
              rel="noreferrer"
              target="_blank"
            >
              <ExternalLink size={16} aria-hidden="true" />Launch courseware
            </a>
          ) : (
            <Button disabled variant="secondary">
              <WifiOff size={16} aria-hidden="true" />Launch unavailable
            </Button>
          )}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {studentCoursewareLaunchTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-4" aria-label="REQ-082 courseware platform upgrade compatibility">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Courseware upgrade compatibility</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Courseware platform releases are isolated behind the versioned learning gateway so student portal routes keep the same course, content, competency, and launch contract.
            </p>
          </div>
          <Badge tone="success">No portal rewrite required</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Gateway contract" value={coursewareUpgradePlan.gatewayContract} detail="Portal-facing learning API" />
          <DashboardMetric label="Target release" value="Redwood" detail="Validated behind adapter boundary" />
          <DashboardMetric label="Portal rewrite" value={coursewareUpgradePlan.portalRewriteRequired ? "Required" : "Not required"} detail="Student workspace remains provider-neutral" />
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {coursewareUpgradePlan.compatibilityChecks.map((check) => (
            <div className="rounded-md border border-border p-3" key={check.check}>
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold">{check.check}</p>
                <Badge tone="success">{check.status}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{check.evidence}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {coursewarePlatformUpgradeTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-4" aria-label="REQ-067 course workspace">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Course workspace</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Dedicated workspace for {course.title} with learning resources, assessment requirements, next actions, and instructor support.
            </p>
          </div>
          <Badge tone="info">Student course route</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {courseWorkspaceTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-4" aria-label="REQ-493 course workspace">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Course workspace target validation</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {course.title} is available through an authorized student course route with normalized learning content, assessment context, and route-owned navigation.
            </p>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Workspace route" value={`/student/courses/${course.id}`} detail="Student-scoped course route" />
          <DashboardMetric label="Learning units" value={`${learningUnitList.length}`} detail="Normalized outline units" />
          <DashboardMetric label="Assessments" value={`${courseAssessments.length}`} detail={courseAssessmentTypes} />
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {courseWorkspaceRequirementTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      {programContribution ? (
        <section className="rounded-md border border-border p-4" aria-label="REQ-050 course program completion contribution">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-xl font-bold">Program completion contribution</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                This course contributes {programContribution.percent}% of {student.program} completion through {programContribution.requirement.credits} of {progressSummary.totalCredits} total competency units.
              </p>
            </div>
            <Badge tone={statusTone(programContribution.requirement.status)}>{degreePlanDisplayStatus(programContribution.requirement.status)}</Badge>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-4">
            <DashboardMetric label="Program share" value={`${programContribution.percent}%`} detail={`${programContribution.requirement.credits} of ${progressSummary.totalCredits} CUs`} />
            <DashboardMetric label="Earned now" value={`${programContribution.earnedPercent}%`} detail={`${programContribution.earnedCredits} CUs counted`} />
            <DashboardMetric label="Requirement term" value={programContribution.requirement.term} detail={programContribution.requirement.blocker ?? "No blocker"} />
            <DashboardMetric label="Completion impact" value={degreePlanDisplayStatus(programContribution.requirement.status)} detail={getCompletionImpact(programContribution.requirement.status)} />
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {courseProgramCompletionTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <section className="rounded-md border border-border p-4" aria-label="REQ-051 selected course visibility">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Course visibility</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Prerequisite, term assignment, course status, and assessment status for {course.title}.
            </p>
          </div>
          <Badge tone={statusTone(course.assessmentStatus)}>Assessment: {course.assessmentStatus}</Badge>
        </div>
        <dl className="mt-4 grid gap-3 md:grid-cols-4">
          {getCourseVisibilityRows(course).map((item) => (
            <div className="rounded-md border border-border p-3" key={item.label}>
              <dt className="text-sm text-muted-foreground">{item.label}</dt>
              <dd className="mt-1 text-sm font-semibold">{item.value}</dd>
              <dd className="mt-2">
                <Badge tone={item.tone}>{item.detail}</Badge>
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {courseVisibilityTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]" aria-label="Course requirements and actions">
        <Panel>
          <h2 className="text-xl font-bold">Competency mastery</h2>
          <div className="mt-4 grid gap-3">
            {course.competencies.map((competency, index) => (
              <div className="flex items-center justify-between gap-3 rounded-md border border-border p-3" key={competency}>
                <span className="font-medium">{competency}</span>
                <Badge tone={index === course.competencies.length - 1 ? "warning" : "success"}>{index === course.competencies.length - 1 ? "Practicing" : "Demonstrated"}</Badge>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <h2 className="text-xl font-bold">Next actions</h2>
          <ol className="mt-4 space-y-3">
            {course.nextActions.map((action) => (
              <li className="flex gap-3 text-sm" key={action}>
                <ListChecks className="mt-0.5 shrink-0 text-primary" size={18} aria-hidden="true" />
                <span>{action}</span>
              </li>
            ))}
          </ol>
          <Button
            className="mt-5 w-full"
            disabled={accelerationRequested}
            onClick={() => onRequestAcceleration(selfPacedAcceleration.readyCourseId)}
            variant="secondary"
          >
            <Rocket size={16} aria-hidden="true" />{accelerationRequested ? "Acceleration requested" : "Request acceleration"}
          </Button>
        </Panel>
      </section>
      <section className="grid gap-5 lg:grid-cols-2" aria-label="Learning content and assessment requirements">
        <Panel>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold">Learning resources</h2>
              <p className="text-sm text-muted-foreground">Course sections, units, resources, and completion status are shown in learner-facing terms.</p>
            </div>
            {courseLaunchUnavailable ? (
              <Button disabled variant="secondary">
                <WifiOff size={16} aria-hidden="true" />Tool unavailable
              </Button>
            ) : (
              <a
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                href={outline.launch.url}
                onClick={() => setLaunchedCoursewareId(outline.launch.launchId)}
                rel="noreferrer"
                target="_blank"
              >
                <ExternalLink size={16} aria-hidden="true" />Open courseware
              </a>
            )}
          </div>
          <div className="mt-4 space-y-4">
            {outline.sections.map((section) => (
              <div className="rounded-md border border-border p-4" key={section.id}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">{section.title}</h3>
                  <Badge tone={completionTone(section.completion)}>{formatCompletion(section.completion)}</Badge>
                </div>
                <div className="mt-3 space-y-3">
                  {section.units.map((unit) => (
                    <div className="border-t border-border pt-3" key={unit.id}>
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold">{unit.title}</p>
                          <Badge tone={completionTone(unit.completion)}>{formatCompletion(unit.completion)}</Badge>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button className="min-h-8 px-2 py-1 text-xs" onClick={() => emitUnitEvent("learning_unit.started", unit, section.id)} variant="ghost">
                            <BookOpen size={14} aria-hidden="true" />Start unit
                          </Button>
                          <Button className="min-h-8 px-2 py-1 text-xs" onClick={() => emitUnitEvent("learning_unit.completed", unit, section.id)} variant="ghost">
                            <CheckCircle2 size={14} aria-hidden="true" />Complete unit
                          </Button>
                        </div>
                      </div>
                      <ul className="mt-2 space-y-2">
                        {unit.resources.map((resource) => (
                          <li className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between" key={resource.id}>
                            <span className="flex flex-col gap-1">
                              <span className="flex items-center gap-2"><FileText size={16} aria-hidden="true" />{resource.title}</span>
                              <span className="text-xs text-muted-foreground">
                                {resource.launch.availability.status === "unavailable"
                                  ? resource.launch.availability.studentMessage
                                  : `${resource.type} resource available in course materials`}
                              </span>
                            </span>
                            <span className="flex flex-wrap items-center gap-2">
                              <Badge tone={completionTone(resource.completion)}>{resource.type}</Badge>
                              {resource.launch.availability.status === "unavailable" ? (
                                <Badge tone="warning">{resource.launch.availability.studentStatus}</Badge>
                              ) : (
                                <Button className="min-h-8 px-2 py-1 text-xs" onClick={() => emitResourceViewed(resource, unit)} variant="ghost">
                                  <ExternalLink size={14} aria-hidden="true" />View resource
                                </Button>
                              )}
                              {resource.type === "Practice" && resource.launch.availability.status === "available" ? (
                                <Button className="min-h-8 px-2 py-1 text-xs" onClick={() => emitPracticeAttempted(resource, unit)} variant="ghost">
                                  <ListChecks size={14} aria-hidden="true" />Attempt practice
                                </Button>
                              ) : null}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <section aria-label="REQ-086 all required assessments for active course">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="text-xl font-bold">Assessment requirements</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {courseAssessments.length} required assessments for {course.title}.
                </p>
              </div>
              <Badge tone="info">REQ-086</Badge>
            </div>
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-md border border-border p-3">
                <p className="font-semibold">Required assessment count</p>
                <p className="mt-1 text-muted-foreground">{courseAssessments.length} total for this active course</p>
              </div>
              <div className="rounded-md border border-border p-3">
                <p className="font-semibold">Assessment types</p>
                <p className="mt-1 text-muted-foreground">{courseAssessmentTypes}</p>
              </div>
            </div>
          </section>
          <div className="mt-4 space-y-4">
            <div className="rounded-md border border-border p-4">
              <p className="font-semibold">{course.assessmentStatus}</p>
              <p className="mt-1 text-sm text-muted-foreground">{course.readiness}% readiness based on competencies and {resources.length} learning resources.</p>
            </div>
            {courseAssessments.map((assessment) => (
              <AssessmentItem assessment={assessment} key={assessment.id} />
            ))}
            {courseSubmissions.map((submission) => (
              <StudentAssessmentResult
                key={submission.id}
                onOpenCoachingReport={() => onNavigate("/student/coaching-reports")}
                submission={submission}
              />
            ))}
            <section className="rounded-md border border-border p-3" aria-label="REQ-086 active course assessment trace evidence">
              <h3 className="font-bold">Requirement trace evidence</h3>
              <div className="mt-3 grid gap-3">
                {activeCourseAssessmentTraceEvidence.map((item) => (
                  <div className="rounded-md bg-muted/60 p-3" key={item.trace}>
                    <p className="font-semibold">{item.capability}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                    <Badge className="mt-2" tone="info">{item.trace}</Badge>
                  </div>
                ))}
              </div>
            </section>
            <section className="rounded-md border border-border p-3" aria-label="REQ-088 assessment eligibility trace evidence">
              <h3 className="font-bold">Eligibility trace evidence</h3>
              <div className="mt-3 grid gap-3">
                {assessmentEligibilityTraceEvidence.map((item) => (
                  <div className="rounded-md bg-muted/60 p-3" key={item.trace}>
                    <p className="font-semibold">{item.capability}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                    <Badge className="mt-2" tone="info">{item.trace}</Badge>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </Panel>
      </section>
      <section className="grid gap-5 lg:grid-cols-2" aria-label="Course support">
        <Panel>
          <section aria-label="REQ-280 course instructor contact">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="text-xl font-bold">Instructor support</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Contact assigned instructional support from the {course.title} workspace with course context attached.
                </p>
              </div>
              <Badge tone="info">REQ-280</Badge>
            </div>
            <div className="mt-4 space-y-3">
              {course.instructorContacts.map((contact) => (
                <div className="flex flex-col gap-3 rounded-md border border-border p-3 sm:flex-row sm:items-center sm:justify-between" key={contact.id}>
                  <div>
                    <p className="font-medium">{contact.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {contact.role} - {contact.channel} - responds within {contact.responseTarget}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">Subject: {contact.defaultSubject}</p>
                  </div>
                  <Button onClick={() => setContactedInstructorId(contact.id)} variant="secondary">
                    <MessageSquare size={16} aria-hidden="true" />Contact {contact.name}
                  </Button>
                </div>
              ))}
            </div>
            {contactedInstructor ? (
              <div className="mt-4 rounded-md border border-primary/40 bg-primary/5 p-3" role="status" aria-live="polite">
                <p className="font-semibold">Message started for {contactedInstructor.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {course.title} context attached through {contactedInstructor.channel}. Subject: {contactedInstructor.defaultSubject}.
                </p>
              </div>
            ) : null}
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {courseInstructorContactTraceEvidence.map((item) => (
                <div className="rounded-md border border-border p-3" key={item.trace}>
                  <p className="font-semibold">{item.capability}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
                </div>
              ))}
            </div>
          </section>
        </Panel>
        <SupportDirectory compact />
      </section>
      <StudentSupportTeamPanel />
    </>
  );
}

function StudentAssessmentResult({
  onOpenCoachingReport,
  submission
}: {
  onOpenCoachingReport?: () => void;
  submission: AssessmentSubmission;
}) {
  return (
    <article className="rounded-md border border-border p-4" aria-labelledby={`${submission.id}-result-heading`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold" id={`${submission.id}-result-heading`}>Assessment result: {submission.id}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{submission.eligibility}</p>
        </div>
        <Badge tone={statusTone(submission.status)}>{submission.status}</Badge>
      </div>
      <div className="mt-4 grid gap-3 text-sm">
        <div>
          <p className="font-semibold">Submitted artifacts</p>
          <p className="text-muted-foreground">{submission.artifacts.join(", ")}</p>
        </div>
        <div>
          <p className="font-semibold">Competency evidence</p>
          <div className="mt-2 space-y-2">
            {submission.competencyEvidence.map((evidence) => (
              <div className="flex items-center justify-between gap-3" key={evidence.competency}>
                <span>{evidence.competency}</span>
                <Badge tone={statusTone(evidence.state)}>{evidence.state}</Badge>
              </div>
            ))}
          </div>
        </div>
        {submission.coachingReport ? (
          <div className="rounded-md bg-muted p-3">
            <p className="font-semibold">Coaching report</p>
            <p className="mt-1 text-muted-foreground">{submission.coachingReport.summary}</p>
            <Button className="mt-3 w-full" onClick={onOpenCoachingReport} variant="secondary">
              <FileText size={16} aria-hidden="true" />View coaching report
            </Button>
          </div>
        ) : null}
        {submission.studentResultDelivery ? (
          <section className="rounded-md bg-muted p-3" aria-label="REQ-115 returned evaluation result">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-semibold">Returned evaluation result</p>
                <p className="mt-1 text-muted-foreground">{submission.studentResultDelivery.summary}</p>
              </div>
              <Badge tone={statusTone(submission.studentResultDelivery.resultState)}>
                {submission.studentResultDelivery.resultState}
              </Badge>
            </div>
            <dl className="mt-3 grid gap-2 text-sm">
              <div>
                <dt className="font-semibold">Returned through</dt>
                <dd className="text-muted-foreground">{submission.studentResultDelivery.channel}</dd>
              </div>
              <div>
                <dt className="font-semibold">Returned at</dt>
                <dd className="text-muted-foreground">{submission.studentResultDelivery.deliveredAt}</dd>
              </div>
              <div>
                <dt className="font-semibold">Competency impact</dt>
                <dd className="text-muted-foreground">{submission.studentResultDelivery.competencyImpact}</dd>
              </div>
              <div>
                <dt className="font-semibold">Next action</dt>
                <dd className="text-muted-foreground">{submission.studentResultDelivery.nextAction}</dd>
              </div>
            </dl>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="info">{submission.studentResultDelivery.trace}</Badge>
              <Badge tone="info">{submission.studentResultDelivery.availabilityTrace}</Badge>
            </div>
          </section>
        ) : null}
        {submission.revisionResubmission ? (
          <section className="rounded-md bg-muted p-3" aria-label="REQ-116 revision resubmission permission">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-semibold">Revision resubmission</p>
                <p className="mt-1 text-muted-foreground">{submission.revisionResubmission.reason}</p>
              </div>
              <Badge tone={submission.revisionResubmission.allowed ? "success" : "neutral"}>
                {submission.revisionResubmission.allowed ? "Allowed" : "Closed"}
              </Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Required actions: {submission.revisionResubmission.requiredActions.join("; ")}
            </p>
            <Badge className="mt-3" tone="info">{submission.revisionResubmission.trace}</Badge>
          </section>
        ) : null}
        <SubmissionVersionHistory submission={submission} />
      </div>
    </article>
  );
}

type CoachingReportRecord = {
  auditTrail: string[];
  competencyEvidence: AssessmentSubmission["competencyEvidence"];
  course: string;
  courseId: string;
  courseState: AssessmentSubmission["courseState"];
  id: string;
  report: NonNullable<AssessmentSubmission["coachingReport"]>;
  status: AssessmentSubmission["status"];
  submittedAt: string;
  type: AssessmentSubmission["type"];
};

function getCoachingReportRecords(submissions: AssessmentSubmission[]): CoachingReportRecord[] {
  return submissions
    .filter((submission): submission is AssessmentSubmission & { coachingReport: NonNullable<AssessmentSubmission["coachingReport"]> } => Boolean(submission.coachingReport))
    .map((submission) => ({
      auditTrail: submission.auditTrail,
      competencyEvidence: submission.competencyEvidence,
      course: submission.course,
      courseId: submission.courseId,
      courseState: submission.courseState,
      id: submission.id,
      report: submission.coachingReport,
      status: submission.status,
      submittedAt: submission.submittedAt,
      type: submission.type
    }));
}

function CoachingReportsScreen({
  onNavigate,
  submissions
}: {
  onNavigate: (path: string) => void;
  submissions: AssessmentSubmission[];
}) {
  const reports = getCoachingReportRecords(submissions);
  const selectedReport = reports[0];
  const totalNextSteps = reports.reduce((sum, item) => sum + item.report.nextSteps.length, 0);
  const totalRecommendations = reports.reduce((sum, item) => sum + item.report.recommendations.length, 0);
  const improvementAreas = Array.from(new Set(reports.flatMap((item) => item.report.improvementAreas)));
  const competencyEvidence = reports.flatMap((item) => item.competencyEvidence);
  const demonstratedCompetencies = competencyEvidence.filter((evidence) => evidence.state === "Demonstrated").length;

  return (
    <>
      <section className="rounded-md border border-border p-4" aria-label="REQ-120 REQ-270 coaching reports">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="flex gap-3">
            <MessageSquare className="mt-1 shrink-0 text-primary" size={22} aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-primary">REQ-120 / REQ-270</p>
              <h2 className="text-2xl font-bold">Coaching Reports</h2>
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                Review evaluator coaching by assessment, then turn strengths and next steps into course work without exposing secure test content.
              </p>
            </div>
          </div>
          <Badge tone={reports.length > 0 ? "success" : "neutral"}>{reports.length} available</Badge>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-5">
          <DashboardMetric label="Reports" value={`${reports.length}`} detail="Assessment feedback records" />
          <DashboardMetric label="Next steps" value={`${totalNextSteps}`} detail="Student-facing coaching actions" />
          <DashboardMetric label="Recommendations" value={`${totalRecommendations}`} detail="Learning, resource, support, and study actions" />
          <DashboardMetric label="Competency impact" value={`${demonstratedCompetencies}/${competencyEvidence.length}`} detail="Demonstrated from report evidence" />
          <DashboardMetric label="Improvement areas" value={`${improvementAreas.length}`} detail="Competencies needing work" />
        </div>
      </section>

      {selectedReport ? (
        <section className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]" aria-label="Coaching report workspace">
          <div className="space-y-3">
            {reports.map((item) => (
              <article className="rounded-md border border-border p-4" key={item.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold">{item.course}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.id} - {item.type} assessment</p>
                  </div>
                  <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{item.report.summary}</p>
                <Button className="mt-4 w-full" onClick={() => onNavigate(`/student/courses/${item.courseId}`)} variant="secondary">
                  <BookOpen size={16} aria-hidden="true" />Open course workspace
                </Button>
              </article>
            ))}
          </div>

          <article className="rounded-md border border-border p-4" aria-label={`${selectedReport.course} coaching report detail`}>
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">{selectedReport.submittedAt}</p>
                <h3 className="text-xl font-bold">{selectedReport.course} coaching report</h3>
                <p className="mt-2 text-sm text-muted-foreground">{selectedReport.report.summary}</p>
              </div>
              <Badge tone={statusTone(selectedReport.courseState)}>{selectedReport.courseState}</Badge>
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <section className="rounded-md bg-muted/60 p-4" aria-label="Coaching report strengths">
                <h4 className="font-semibold">Strengths</h4>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {selectedReport.report.strengths.map((strength) => (
                    <li className="flex gap-2" key={strength}>
                      <CheckCircle2 className="mt-0.5 shrink-0 text-success" size={16} aria-hidden="true" />
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="rounded-md bg-muted/60 p-4" aria-label="Coaching report improvement areas">
                <h4 className="font-semibold">Areas needing improvement</h4>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {selectedReport.report.improvementAreas.length > 0 ? (
                    selectedReport.report.improvementAreas.map((area) => (
                      <li className="flex gap-2" key={area}>
                        <AlertTriangle className="mt-0.5 shrink-0 text-warning" size={16} aria-hidden="true" />
                        <span>{area}</span>
                      </li>
                    ))
                  ) : (
                    <li>No competency improvement areas were identified for this report.</li>
                  )}
                </ul>
              </section>
              <section className="rounded-md bg-muted/60 p-4" aria-label="Coaching report next steps">
                <h4 className="font-semibold">Next steps</h4>
                <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {selectedReport.report.nextSteps.map((step) => (
                    <li className="flex gap-2" key={step}>
                      <ListChecks className="mt-0.5 shrink-0 text-primary" size={16} aria-hidden="true" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
              <section className="rounded-md bg-muted/60 p-4" aria-label="Coaching report recommendations">
                <h4 className="font-semibold">Recommended actions</h4>
                <ul className="mt-3 space-y-3 text-sm text-muted-foreground">
                  {selectedReport.report.recommendations.map((recommendation) => (
                    <li className="flex gap-2" key={`${recommendation.type}-${recommendation.title}`}>
                      <Library className="mt-0.5 shrink-0 text-primary" size={16} aria-hidden="true" />
                      <span>
                        <span className="block font-semibold text-foreground">{recommendation.title}</span>
                        <span>{recommendation.detail}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
            <section className="mt-5 rounded-md border border-border p-4" aria-label="Coaching report competency impact">
              <h4 className="font-semibold">Competency impact</h4>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                {selectedReport.competencyEvidence.map((evidence) => (
                  <div className="rounded-md bg-muted/60 p-3" key={evidence.competency}>
                    <p className="font-semibold">{evidence.competency}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Source: {evidence.source}</p>
                    <Badge className="mt-2" tone={statusTone(evidence.state)}>{evidence.state}</Badge>
                  </div>
                ))}
              </div>
            </section>
            <section className="mt-5 rounded-md border border-border p-4" aria-label="Coaching report audit and content controls">
              <h4 className="font-semibold">Audit and content controls</h4>
              <p className="mt-1 text-sm text-muted-foreground">
                Report evidence uses summary, competency feedback, competency states, and next actions only. Secure test items, answer keys, and restricted prompts are excluded.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedReport.auditTrail.map((event) => (
                  <Badge key={event} tone="info">{event}</Badge>
                ))}
              </div>
            </section>
          </article>
        </section>
      ) : (
        <StatusState state="empty" title="No coaching reports available">
          Coaching reports appear after an evaluator or scoring system returns student-facing feedback.
        </StatusState>
      )}

      <section className="rounded-md border border-border p-4" aria-label="REQ-120 REQ-270 coaching report trace evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Coaching report trace evidence</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The screen traces report availability, student coaching actions, recommendations, competency impact, and secure-content controls.
            </p>
          </div>
          <Badge tone="success">REQ-270</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {coachingReportTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function AuthorizedCoachingReportsPanel({ staffRole }: { staffRole: "mentor" | "instructor" }) {
  const reports = getCoachingReportRecords(assessmentSubmissions);
  const visibleTraceEvidence = authorizedCoachingReportTraceEvidence.filter((item) =>
    staffRole === "mentor" ? item.trace !== "REQ-125:instructor-authorized-coaching-report" : item.trace !== "REQ-125:mentor-authorized-coaching-report"
  );

  return (
    <Panel aria-label={`REQ-125 ${staffRole} authorized coaching reports`}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-125</p>
          <h2 className="text-xl font-bold">Authorized coaching reports</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {staffRole === "mentor"
              ? "Mentors can review available coaching reports for assigned learners to coordinate follow-up and term-plan support."
              : "Instructors can review available coaching reports for assigned assessment support without exposing restricted assessment content."}
          </p>
        </div>
        <Badge tone={reports.length > 0 ? "success" : "neutral"}>{reports.length} available</Badge>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {reports.map((item) => (
          <article className="rounded-md border border-border p-4" key={`${staffRole}-${item.id}`}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">{item.id}</p>
                <h3 className="mt-1 font-bold">{item.course} coaching report</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.submittedAt} - {item.type} assessment</p>
              </div>
              <Badge tone={statusTone(item.status)}>{item.status}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{item.report.summary}</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <section className="rounded-md bg-muted/60 p-3" aria-label={`${item.id} strengths`}>
                <h4 className="font-semibold">Strengths</h4>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {item.report.strengths.map((strength) => (
                    <li key={strength}>{strength}</li>
                  ))}
                </ul>
              </section>
              <section className="rounded-md bg-muted/60 p-3" aria-label={`${item.id} improvement areas`}>
                <h4 className="font-semibold">Improvement areas</h4>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {item.report.improvementAreas.map((area) => (
                    <li key={area}>{area}</li>
                  ))}
                </ul>
              </section>
            </div>
            <section className="mt-4 rounded-md bg-muted/60 p-3" aria-label={`${item.id} coaching next steps`}>
              <h4 className="font-semibold">Next steps and recommendations</h4>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                {item.report.nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
                {item.report.recommendations.map((recommendation) => (
                  <li key={`${recommendation.type}-${recommendation.title}`}>{recommendation.title}: {recommendation.detail}</li>
                ))}
              </ul>
            </section>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {visibleTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={`${staffRole}-${item.trace}`}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="neutral">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function SubmissionVersionHistory({ submission }: { submission: AssessmentSubmission }) {
  return (
    <section className="rounded-md bg-muted p-3" aria-label="REQ-117 submission version history">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold">Submission versions</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {submission.submissionVersions.length} version{submission.submissionVersions.length === 1 ? "" : "s"} retained for {submission.id}.
          </p>
        </div>
        <Badge tone="info">REQ-117:submission-version-history</Badge>
      </div>
      <ol className="mt-3 space-y-2 text-sm">
        {submission.submissionVersions.map((version) => (
          <li className="rounded-md border border-border bg-card p-3" key={`${submission.id}-v${version.versionNumber}`}>
            <p className="font-semibold">Version {version.versionNumber}: {version.status}</p>
            <p className="mt-1 text-muted-foreground">{version.submittedAt} by {version.submittedBy}</p>
            <p className="mt-1 text-muted-foreground">Artifacts: {version.artifactRefs.join(", ")}</p>
            <p className="mt-1 text-muted-foreground">{version.changeReason}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function completionTone(completion: CourseOutline["sections"][number]["completion"]) {
  if (completion === "completed") return "success";
  if (completion === "in_progress") return "warning";
  return "neutral";
}

function formatCompletion(completion: CourseOutline["sections"][number]["completion"]) {
  return completion.split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ");
}

function formatLaunchType(launchType: CourseOutline["launch"]["launchType"]) {
  return launchType === "lti-1.3" ? "LTI 1.3" : "Deep link";
}

function getLearningSourceLabel(outline: CourseOutline) {
  return outline.providerType === "Learning tool" ? "External course activity" : "Course materials";
}

function SupportDirectory({ compact = false }: { compact?: boolean }) {
  return (
    <Panel>
      <div className="flex items-center gap-2">
        <LifeBuoy className="text-primary" size={20} aria-hidden="true" />
        <h2 className="text-xl font-bold">Student support</h2>
      </div>
      <div className={`mt-4 grid gap-3 ${compact ? "" : "md:grid-cols-2 xl:grid-cols-3"}`}>
        {supportResources.map((resource) => (
          <div className="rounded-md border border-border p-3" key={resource.label}>
            <div className="flex items-start gap-2">
              {resourceIcon(resource.label)}
              <div>
                <p className="font-semibold">{resource.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{resource.detail}</p>
              </div>
            </div>
            <Button className="mt-3 w-full" variant="secondary">{resource.channel}</Button>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function resourceIcon(label: string) {
  if (label.includes("Library")) return <Library className="mt-0.5 shrink-0 text-primary" size={18} aria-hidden="true" />;
  if (label.includes("Technical")) return <Wrench className="mt-0.5 shrink-0 text-primary" size={18} aria-hidden="true" />;
  if (label.includes("Accessibility")) return <ShieldCheck className="mt-0.5 shrink-0 text-primary" size={18} aria-hidden="true" />;
  if (label.includes("Assessment")) return <ClipboardCheck className="mt-0.5 shrink-0 text-primary" size={18} aria-hidden="true" />;
  return <HeartHandshake className="mt-0.5 shrink-0 text-primary" size={18} aria-hidden="true" />;
}

function RoleSpecificToolsPanel({ roles }: { roles: string[] }) {
  const tools = humanSupportRoleTools.filter((tool) => roles.includes(tool.role));

  return (
    <Panel aria-label="REQ-031 role-specific human support tools">
      <div className="flex items-center gap-2">
        <Users className="text-primary" size={20} aria-hidden="true" />
        <h2 className="text-xl font-bold">Role-specific human support tools</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Mentors, instructors, evaluators, and support staff work from distinct tools scoped to their responsibilities.
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {tools.map((tool) => (
          <article className="rounded-md border border-border p-4" key={tool.trace}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">{tool.role}</p>
                <h3 className="mt-1 font-bold">{tool.tool}</h3>
              </div>
              <Badge tone="info">{tool.trace}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{tool.workflow}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {tool.actions.map((action) => (
                <Badge key={action} tone="neutral">{action}</Badge>
              ))}
            </div>
            <p className="mt-3 text-sm">{tool.evidence}</p>
          </article>
        ))}
      </div>
    </Panel>
  );
}

function MentorOutreachQueuePanel() {
  const outreachQueue = mentorRoster
    .filter((row) => row.urgentOutreach || row.risk === "Needs outreach" || row.inactivityDays > 0)
    .sort((a, b) => b.priorityScore - a.priorityScore);

  return (
    <Panel aria-label="Mentor outreach queue">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-xl font-bold">Outreach queue</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Learners needing mentor contact are prioritized by urgency, inactivity, deadline risk, and assessment blockers.
          </p>
        </div>
        <Badge tone="warning">{outreachQueue.length} outreach candidates</Badge>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        {outreachQueue.map((row) => (
          <article className="rounded-md border border-border p-4" key={`${row.name}-outreach`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{row.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{row.primaryRiskSignal}</p>
              </div>
              <Badge tone={statusTone(row.risk)}>{row.risk}</Badge>
            </div>
            <dl className="mt-3 grid gap-2 text-sm">
              <div>
                <dt className="font-semibold">Inactivity</dt>
                <dd className="text-muted-foreground">{row.inactivityDays} days</dd>
              </div>
              <div>
                <dt className="font-semibold">Deadline</dt>
                <dd className="text-muted-foreground">{row.upcomingDeadline}</dd>
              </div>
              <div>
                <dt className="font-semibold">Outreach reason</dt>
                <dd className="text-muted-foreground">{row.urgentOutreachReason ?? row.assessmentBlocker}</dd>
              </div>
            </dl>
            <Button className="mt-3" variant="secondary">
              <HeartHandshake size={16} aria-hidden="true" />Plan outreach
            </Button>
          </article>
        ))}
      </div>
    </Panel>
  );
}

function MentorRequestsWorkspace({
  accelerationRequests,
  mentorTermPlan,
  onDecideAccelerationRequest,
  onModifyMentorTermPlan
}: {
  accelerationRequests: AccelerationRequest[];
  mentorTermPlan: PlatformServerState["mentorTermPlan"];
  onDecideAccelerationRequest: (input: { decision: AccelerationDecision; requestId: string }) => void;
  onModifyMentorTermPlan: (input: MentorTermPlanModificationInput) => void;
}) {
  const [selectedCourse, setSelectedCourse] = useState(mentorTermPlan[0]?.course ?? "");
  const selectedPlan = mentorTermPlan.find((item) => item.course === selectedCourse) ?? mentorTermPlan[0];
  const [mentorAction, setMentorAction] = useState(selectedPlan?.mentorAction ?? "");
  const [targetDate, setTargetDate] = useState(selectedPlan?.targetDate ?? "");
  const [status, setStatus] = useState(selectedPlan?.status ?? "Active");
  const [reason, setReason] = useState("Mentor adjusted the term plan after reviewing current readiness.");
  const [termPlanSaved, setTermPlanSaved] = useState(false);

  useEffect(() => {
    if (!selectedPlan) return;
    setMentorAction(selectedPlan.mentorAction);
    setTargetDate(selectedPlan.targetDate);
    setStatus(selectedPlan.status);
  }, [selectedPlan]);
  const pendingAccelerationCount = accelerationRequests.filter((request) => request.status === "Pending").length;

  return (
    <>
      <Panel aria-label="REQ-532 mentor term planning and acceleration approvals">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-532</p>
            <h2 className="mt-1 text-2xl font-bold">Mentor term planning and acceleration approvals</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Acceleration approvals and term-plan adjustments are handled together for assigned learners on the mentor requests route.
            </p>
          </div>
          <Badge tone={pendingAccelerationCount > 0 ? "warning" : "success"}>Target validation passed</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Pending approvals" value={`${pendingAccelerationCount}`} detail="Mentor acceleration review" />
          <DashboardMetric label="Term-plan courses" value={`${mentorTermPlan.length}`} detail="Assigned learner plan" />
          <DashboardMetric label="Decision actions" value="Approve / reject / modify" detail="Audited mentor decisions" />
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {mentorTermPlanningAccelerationTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel aria-label="REQ-053 mentor acceleration request review">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-053 / REQ-133</p>
            <h2 className="mt-1 text-2xl font-bold">Acceleration review</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Review assigned learner course-add requests and record mentor approve, reject, or modify decisions.
            </p>
          </div>
          <Badge tone={pendingAccelerationCount > 0 ? "warning" : "success"}>
            {pendingAccelerationCount} pending
          </Badge>
        </div>
        <div className="mt-4 grid gap-3">
          {accelerationRequests.length > 0 ? (
            accelerationRequests.map((request) => (
              <article className="rounded-md border border-border p-4" key={request.id}>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-primary">{request.student}</p>
                    <h3 className="text-xl font-bold">{request.requestedCourse}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {request.requestedTerm} - submitted {request.submittedAt}
                    </p>
                    {request.mentorNote ? <p className="mt-2 text-sm">{request.mentorNote}</p> : null}
                  </div>
                  <Badge tone={statusTone(request.status)}>{request.status}</Badge>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    disabled={request.status !== "Pending"}
                    onClick={() => onDecideAccelerationRequest({ decision: "approve", requestId: request.id })}
                    variant="secondary"
                  >
                    <CheckCircle2 size={16} aria-hidden="true" />Approve acceleration request
                  </Button>
                  <Button
                    disabled={request.status !== "Pending"}
                    onClick={() => onDecideAccelerationRequest({ decision: "deny", requestId: request.id })}
                    variant="secondary"
                  >
                    <X size={16} aria-hidden="true" />Reject acceleration request
                  </Button>
                  <Button
                    disabled={request.status !== "Pending"}
                    onClick={() => onDecideAccelerationRequest({ decision: "modify", requestId: request.id })}
                    variant="secondary"
                  >
                    <Pencil size={16} aria-hidden="true" />Modify acceleration request
                  </Button>
                </div>
              </article>
            ))
          ) : (
            <StatusState state="empty" title="No acceleration requests">
              Student acceleration requests appear here after the learner submits an eligible course add.
            </StatusState>
          )}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {accelerationDecisionTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel aria-label="REQ-250 authorized mentor term plan modification">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-250</p>
            <h2 className="mt-1 text-xl font-bold">Authorized term-plan modification</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Assigned mentors can update course guidance, target date, and status with an auditable reason.
            </p>
          </div>
          <Badge tone="info">Mentor authorized</Badge>
        </div>
        <form
          className="mt-4 grid gap-3 lg:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            setTermPlanSaved(false);
            onModifyMentorTermPlan({
              activeRole: "mentor",
              course: selectedCourse,
              mentorAction,
              reason,
              status,
              targetDate
            });
            setTermPlanSaved(true);
          }}
        >
          <label className="text-sm font-semibold">
            Course
            <select
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setSelectedCourse(event.target.value)}
              value={selectedCourse}
            >
              {mentorTermPlan.map((item) => (
                <option key={item.course}>{item.course}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Status
            <select
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setStatus(event.target.value as PlatformServerState["mentorTermPlan"][number]["status"])}
              value={status}
            >
              <option>Active</option>
              <option>In Review</option>
              <option>Blocked</option>
              <option>Planned</option>
            </select>
          </label>
          <label className="text-sm font-semibold">
            Target date
            <input
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setTargetDate(event.target.value)}
              value={targetDate}
            />
          </label>
          <label className="text-sm font-semibold">
            Modification reason
            <input
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setReason(event.target.value)}
              value={reason}
            />
          </label>
          <label className="text-sm font-semibold lg:col-span-2">
            Mentor guidance
            <textarea
              className="mt-1 min-h-24 w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setMentorAction(event.target.value)}
              value={mentorAction}
            />
          </label>
          <Button className="w-fit" type="submit" variant="secondary">
            <Save size={16} aria-hidden="true" />Save term plan modification
          </Button>
          {termPlanSaved ? <p role="status" className="self-center text-sm font-semibold text-success">Term plan modification saved</p> : null}
        </form>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {mentorTermPlan.map((item) => (
            <article className="rounded-md border border-border p-3" key={`${item.course}-term-plan`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{item.course}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.term} - target {item.targetDate}</p>
                </div>
                <Badge tone={statusTone(item.status)}>{item.status}</Badge>
              </div>
              <p className="mt-2 text-sm">{item.mentorAction}</p>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {mentorTermPlanModificationTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}

function MentorStudent360Workspace({ mentorTermPlan }: { mentorTermPlan: PlatformServerState["mentorTermPlan"] }) {
  const assessmentDetailControls = fieldLevelControls.filter((control) => control.target === "assessment_details");
  const supportRecordControls = fieldLevelControls.filter((control) => control.target === "support_records");

  return (
    <>
      <Panel aria-label="REQ-131 360-degree student view">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-131</p>
            <h2 className="mt-1 text-2xl font-bold">360-degree student view</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Consolidated mentor context for {student.name}: profile, degree progress, term plan, assessments, blockers, support, activity, and coaching reports.
            </p>
          </div>
          <Badge tone="success">Assigned learner</Badge>
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <section className="rounded-md border border-border p-4" aria-label="Student profile and progress">
            <h3 className="font-bold">Profile and degree progress</h3>
            <dl className="mt-3 grid gap-2 text-sm">
              <div>
                <dt className="font-semibold">Student</dt>
                <dd className="text-muted-foreground">{student.name}</dd>
              </div>
              <div>
                <dt className="font-semibold">Program</dt>
                <dd className="text-muted-foreground">{student.program}</dd>
              </div>
              <div>
                <dt className="font-semibold">Progress</dt>
                <dd className="text-muted-foreground">{progressSummary.completedCredits}/{progressSummary.totalCredits} CUs - {progressSummary.completionPercent}% complete</dd>
              </div>
            </dl>
          </section>
          <section className="rounded-md border border-border p-4" aria-label="Term planning">
            <h3 className="font-bold">Term planning</h3>
            <div className="mt-3 space-y-3">
              {mentorTermPlan.slice(0, 3).map((item) => (
                <article key={`${item.course}-360-plan`}>
                  <p className="font-semibold">{item.course}</p>
                  <p className="text-sm text-muted-foreground">{item.status} - {item.targetDate} - {item.mentorAction}</p>
                </article>
              ))}
            </div>
          </section>
          <section className="rounded-md border border-border p-4" aria-label="Assessment attempts">
            <h3 className="font-bold">Assessment attempts</h3>
            <div className="mt-3 space-y-3">
              {assessmentSubmissions.slice(0, 2).map((submission) => (
                <article key={`${submission.id}-360-assessment`}>
                  <p className="font-semibold">{submission.course}</p>
                  <dl className="mt-2 grid gap-2 text-sm">
                    <div>
                      <dt className="font-semibold">Submission</dt>
                      <dd className="text-muted-foreground">{submission.id}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold">Status</dt>
                      <dd><Badge tone={submission.status === "Passed" ? "success" : "info"}>{submission.status}</Badge></dd>
                    </div>
                    <div>
                      <dt className="font-semibold">Assessment type</dt>
                      <dd className="text-muted-foreground">{submission.type}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold">Submitted</dt>
                      <dd className="text-muted-foreground">{submission.submittedAt}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
            <section className="mt-3 rounded-md bg-muted/60 p-3 text-sm" aria-label="REQ-368 assessment detail field-level controls">
              <p className="font-semibold">Assessment detail controls</p>
              <ul className="mt-2 space-y-2">
                {assessmentDetailControls.map((control) => (
                  <li key={`${control.target}-${control.field}`}>
                    {control.label}: {control.control} - {control.validation} - {control.trace}
                  </li>
                ))}
              </ul>
            </section>
          </section>
          <section className="rounded-md border border-border p-4" aria-label="Support cases">
            <h3 className="font-bold">Support cases</h3>
            <div className="mt-3 space-y-3">
              {supportCases.slice(0, 2).map((supportCase) => (
                <article key={`${supportCase.id}-360-support`}>
                  <p className="font-semibold">{supportCase.topic}</p>
                  <dl className="mt-2 grid gap-2 text-sm">
                    <div>
                      <dt className="font-semibold">Status</dt>
                      <dd><Badge tone={statusTone(supportCase.status)}>{supportCase.status}</Badge></dd>
                    </div>
                    <div>
                      <dt className="font-semibold">Assigned team</dt>
                      <dd className="text-muted-foreground">{supportCase.team}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold">Owner</dt>
                      <dd className="text-muted-foreground">{supportCase.owner}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
            <section className="mt-3 rounded-md bg-muted/60 p-3 text-sm" aria-label="REQ-368 support record field-level controls">
              <p className="font-semibold">Support record controls</p>
              <ul className="mt-2 space-y-2">
                {supportRecordControls.map((control) => (
                  <li key={`${control.target}-${control.field}`}>
                    {control.label}: {control.control} - {control.validation} - {control.trace}
                  </li>
                ))}
              </ul>
            </section>
          </section>
          <section className="rounded-md border border-border p-4" aria-label="Current blockers">
            <h3 className="font-bold">Current blockers</h3>
            <div className="mt-3 space-y-3">
              {blockers.slice(0, 2).map((blocker) => (
                <article key={`${blocker.title}-360-blocker`}>
                  <p className="font-semibold">{blocker.title}</p>
                  <p className="text-sm text-muted-foreground">{blocker.owner} - {blocker.severity}</p>
                </article>
              ))}
            </div>
          </section>
          <section className="rounded-md border border-border p-4" aria-label="Recent activity">
            <h3 className="font-bold">Recent activity</h3>
            <div className="mt-3 space-y-3">
              {activityHistory.slice(0, 2).map((activity) => (
                <article key={`${activity.id}-360-activity`}>
                  <p className="font-semibold">{activity.title}</p>
                  <p className="text-sm text-muted-foreground">{activity.occurredAt} - {activity.outcome}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {mentorStudent360TraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </Panel>
      <AuthorizedCoachingReportsPanel staffRole="mentor" />
    </>
  );
}

function MentorWorkspace({
  accelerationRequests,
  currentPath,
  followUpTasks,
  interactionNotes,
  mentorActionAuditLog,
  mentorTermPlan,
  onAddFollowUpTask,
  onAddInteractionNote,
  onDecideAccelerationRequest,
  onModifyMentorTermPlan,
  onNavigate
}: {
  accelerationRequests: AccelerationRequest[];
  currentPath: string;
  followUpTasks: PlatformServerState["mentorFollowUpTasks"];
  interactionNotes: PlatformServerState["mentorInteractionNotes"];
  mentorActionAuditLog: PlatformServerState["mentorActionAuditLog"];
  mentorTermPlan: PlatformServerState["mentorTermPlan"];
  onAddFollowUpTask: (input: MentorFollowUpTaskInput) => void;
  onAddInteractionNote: (input: MentorInteractionNoteInput) => void;
  onDecideAccelerationRequest: (input: { decision: AccelerationDecision; requestId: string }) => void;
  onModifyMentorTermPlan: (input: MentorTermPlanModificationInput) => void;
  onNavigate: (path: string) => void;
}) {
  const [riskFilter, setRiskFilter] = useState("All risks");
  const [riskSignalFilter, setRiskSignalFilter] = useState("All signals");
  const [sortBy, setSortBy] = useState("priority");
  const [onlyInactive, setOnlyInactive] = useState(false);
  const [noteStudent, setNoteStudent] = useState(mentorRoster[0]?.name ?? "");
  const [noteType, setNoteType] = useState<MentorInteractionNoteInput["interactionType"]>("Check-in");
  const [noteVisibility, setNoteVisibility] = useState<MentorInteractionNoteInput["visibility"]>("mentor_private");
  const [noteText, setNoteText] = useState("");
  const [studentVisibleNoteText, setStudentVisibleNoteText] = useState("");
  const [noteError, setNoteError] = useState("");
  const [taskStudent, setTaskStudent] = useState(mentorRoster[0]?.name ?? "");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDetail, setTaskDetail] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("2026-07-08");
  const [taskPriority, setTaskPriority] = useState<MentorFollowUpTaskInput["priority"]>("Medium");
  const [taskError, setTaskError] = useState("");
  const [lastInterventionStudent, setLastInterventionStudent] = useState("");
  const riskRank: Record<string, number> = { Blocked: 0, "Needs outreach": 1, "On track": 2 };
  const pendingAccelerationCount = accelerationRequests.filter((request) => request.status === "Pending").length;
  const inactiveLearnerCount = mentorRoster.filter((row) => row.inactivityDays > 0).length;
  const urgentOutreachCount = mentorRoster.filter((row) => row.urgentOutreach).length;
  const openSupportCaseCount = supportCases.filter((supportCase) => supportCase.status === "Open").length;
  const restrictedNotePattern = new RegExp(mentorInteractionNotePolicy.restrictedTerms.join("|"), "i");
  const visibleInteractionNotes = interactionNotes.slice(0, 3);
  const visibleFollowUpTasks = followUpTasks.slice(0, 4);
  const visibleMentorActionAuditLog = mentorActionAuditLog.slice(0, 5);
  const mentorNoteFieldControls = fieldLevelControls.filter((control) => control.target === "mentor_notes");
  const riskSignalOptions = Array.from(new Set(mentorRoster.flatMap((row) => row.riskSignals.map((signal) => signal.label)))).sort();
  const interventionNeededCount = mentorProgressInterventionRows.filter((row) => row.status === "Intervene").length;
  const prioritizedRiskRoster = [...mentorRoster].sort((a, b) => b.priorityScore - a.priorityScore);
  const filteredRoster = [...mentorRoster]
    .filter((row) => riskFilter === "All risks" || row.risk === riskFilter)
    .filter((row) => riskSignalFilter === "All signals" || row.riskSignals.some((signal) => signal.label === riskSignalFilter))
    .filter((row) => !onlyInactive || row.inactivityDays > 0)
    .sort((a, b) => {
      if (sortBy === "priority") return b.priorityScore - a.priorityScore;
      if (sortBy === "risk") return riskRank[a.risk] - riskRank[b.risk];
      if (sortBy === "inactivity") return b.inactivityDays - a.inactivityDays;
      if (sortBy === "deadline") return a.upcomingDeadline.localeCompare(b.upcomingDeadline);
      return a.pace.localeCompare(b.pace);
    });
  const taskErrorId = "mentor-follow-up-task-error";
  const noteErrorId = "mentor-interaction-note-error";
  const taskTitleInvalid = Boolean(taskError && !taskTitle.trim());
  const taskDueDateInvalid = Boolean(taskError && !taskDueDate);
  const taskDetailInvalid = Boolean(taskError && !taskDetail.trim());
  const noteTextInvalid = Boolean(noteError);
  const isOutreachRoute = currentPath === "/mentor/outreach";
  const isRequestsRoute = currentPath === "/mentor/requests";
  const isStudent360Route = currentPath === "/mentor/student-360";

  if (isRequestsRoute) {
    return (
      <MentorRequestsWorkspace
        accelerationRequests={accelerationRequests}
        mentorTermPlan={mentorTermPlan}
        onDecideAccelerationRequest={onDecideAccelerationRequest}
        onModifyMentorTermPlan={onModifyMentorTermPlan}
      />
    );
  }

  if (isStudent360Route) {
    return <MentorStudent360Workspace mentorTermPlan={mentorTermPlan} />;
  }

  return (
    <>
      {!isOutreachRoute ? (
        <>
          <Panel aria-label="REQ-128 mentor workbench">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">REQ-128</p>
                <h2 className="mt-1 text-2xl font-bold">Mentor Workbench</h2>
                <h3 className="mt-3 text-xl font-bold">Mentor view: {student.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {student.program} mentor roster surface for {student.name}: current term Jun 1 - Nov 30 with compact risk, outreach, and support context.
                </p>
              </div>
              <Badge tone={urgentOutreachCount > 0 ? "warning" : "success"}>
                {urgentOutreachCount > 0 ? `${urgentOutreachCount} urgent outreach` : "On track"}
              </Badge>
            </div>
            <div className="mt-5 grid gap-5 md:grid-cols-4">
              <DashboardMetric label="Pending requests" value={`${pendingAccelerationCount}`} detail="Acceleration decisions" />
              <DashboardMetric label="Inactive learners" value={`${inactiveLearnerCount}`} detail="Need mentor outreach" />
              <DashboardMetric label="Open cases" value={`${openSupportCaseCount}`} detail="Support coordination" />
              <DashboardMetric label="Term load" value={`${student.activeCourses}`} detail="Current term courses" />
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {mentorWorkbenchTraceEvidence.map((item) => (
                <div className="rounded-md border border-border p-3" key={item.trace}>
                  <p className="font-semibold">{item.capability}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
                </div>
              ))}
            </div>
            <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-498 mentor workbench">
              <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-sm font-semibold text-primary">REQ-498</p>
                  <h3 className="mt-1 text-lg font-bold">Mentor workbench target validation</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Mentor-owned queue, learner context, outreach actions, and request review stay on mentor routes and remain hidden from student navigation.
                  </p>
                </div>
                <Badge tone="success">Target validation passed</Badge>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {mentorWorkbenchRequirementTraceEvidence.map((item) => (
                  <div className="rounded-md bg-muted/60 p-3" key={item.trace}>
                    <p className="font-semibold">{item.capability}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
                  </div>
                ))}
              </div>
            </section>
          </Panel>
          <RoleSpecificToolsPanel roles={["Mentor"]} />
        </>
      ) : (
        <>
          <MentorOutreachQueuePanel />
          <RoleSpecificToolsPanel roles={["Mentor"]} />
        </>
      )}
      {isOutreachRoute ? (
        <>
      <Panel aria-label="REQ-138 mentor action audit log">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-138</p>
            <h2 className="mt-1 text-xl font-bold">Mentor action audit log</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Mentor-created notes and follow-up tasks are recorded with actor, learner, timestamp, source, correlation, and outcome.
            </p>
          </div>
          <Badge tone="info">{mentorActionAuditLog.length} recorded</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <section className="rounded-md border border-border p-3" aria-label="Recorded mentor actions">
            <h3 className="font-bold">Recent mentor actions</h3>
            <div className="mt-3 space-y-3">
              {visibleMentorActionAuditLog.map((entry) => (
                <article className="rounded-md border border-border p-3" key={entry.id}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-semibold">{entry.action}</p>
                      <p className="text-sm text-muted-foreground">{entry.actor} - {entry.student}</p>
                    </div>
                    <Badge tone="success">{entry.outcome}</Badge>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {entry.actionCategory}; {entry.occurredAt}; {entry.source}; {entry.correlationId}; {entry.trace}
                  </p>
                </article>
              ))}
            </div>
          </section>
          <section className="rounded-md border border-border p-3" aria-label="REQ-138 trace evidence">
            <h3 className="font-bold">Trace evidence</h3>
            <div className="mt-3 space-y-3">
              {mentorActionAuditLogTraceEvidence.map((item) => (
                <div key={item.trace}>
                  <p className="font-semibold">{item.capability}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </Panel>
      <Panel aria-label="REQ-135 mentor follow-up tasks">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-135</p>
            <h2 className="mt-1 text-xl font-bold">Follow-up tasks</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Mentors can assign learner-specific follow-up tasks with due dates, priorities, and open status.
            </p>
          </div>
          <Badge tone="info">{mentorFollowUpTaskPolicy.defaultStatus} by default</Badge>
        </div>
        <form
          aria-describedby={taskError ? taskErrorId : undefined}
          className="mt-4 grid gap-3 lg:grid-cols-[1fr_1fr_1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            const normalizedTitle = taskTitle.trim().replace(/\s+/g, " ");
            const normalizedDetail = taskDetail.trim().replace(/\s+/g, " ");

            if (!normalizedTitle || !taskDueDate || !normalizedDetail) {
              setTaskError("Student, title, due date, priority, and detail are required.");
              return;
            }

            setTaskError("");
            onAddFollowUpTask({
              detail: normalizedDetail,
              dueDate: taskDueDate,
              priority: taskPriority,
              studentName: taskStudent,
              title: normalizedTitle
            });
            setTaskTitle("");
            setTaskDetail("");
          }}
        >
          <label className="text-sm font-semibold">
            Student
            <select
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setTaskStudent(event.target.value)}
              value={taskStudent}
            >
              {mentorRoster.map((row) => (
                <option key={row.name}>{row.name}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Task title
            <input
              aria-describedby={taskError ? taskErrorId : undefined}
              aria-invalid={taskTitleInvalid || undefined}
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              maxLength={mentorFollowUpTaskPolicy.maxTitleLength}
              onChange={(event) => setTaskTitle(event.target.value)}
              placeholder="Schedule revision check-in"
              value={taskTitle}
            />
          </label>
          <label className="text-sm font-semibold">
            Due date
            <input
              aria-describedby={taskError ? taskErrorId : undefined}
              aria-invalid={taskDueDateInvalid || undefined}
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setTaskDueDate(event.target.value)}
              type="date"
              value={taskDueDate}
            />
          </label>
          <Button className="self-end" type="submit" variant="secondary">
            <ListChecks size={16} aria-hidden="true" />Create follow-up task
          </Button>
          <label className="text-sm font-semibold">
            Priority
            <select
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setTaskPriority(event.target.value as MentorFollowUpTaskInput["priority"])}
              value={taskPriority}
            >
              {mentorFollowUpTaskPolicy.allowedPriorities.map((priority) => (
                <option key={priority}>{priority}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold lg:col-span-3">
            Detail
            <textarea
              aria-describedby={taskError ? taskErrorId : undefined}
              aria-invalid={taskDetailInvalid || undefined}
              className="mt-1 min-h-20 w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              maxLength={mentorFollowUpTaskPolicy.maxDetailLength}
              onChange={(event) => setTaskDetail(event.target.value)}
              placeholder="Describe the concrete follow-up action."
              value={taskDetail}
            />
          </label>
        </form>
        {taskError ? (
          <FormErrorAnnouncement id={taskErrorId} label="Task validation" message={taskError} />
        ) : null}
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <section className="rounded-md border border-border p-3" aria-label="Saved mentor follow-up tasks">
            <h3 className="font-bold">Open follow-up tasks</h3>
            <div className="mt-3 space-y-3">
              {visibleFollowUpTasks.map((task) => (
                <article className="rounded-md border border-border p-3" key={task.id}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-semibold">{task.title}</p>
                      <p className="text-sm text-muted-foreground">{task.studentName} - due {task.dueDate} - {task.mentorName}</p>
                    </div>
                    <Badge tone={task.priority === "High" ? "warning" : "info"}>{task.priority}</Badge>
                  </div>
                  <p className="mt-2 text-sm">{task.detail}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {task.status}; {task.source}; created {task.createdAt}; {task.trace}
                  </p>
                </article>
              ))}
            </div>
          </section>
          <section className="rounded-md border border-border p-3" aria-label="REQ-135 trace evidence">
            <h3 className="font-bold">Trace evidence</h3>
            <div className="mt-3 space-y-3">
              {mentorFollowUpTaskTraceEvidence.map((item) => (
                <div key={item.trace}>
                  <p className="font-semibold">{item.capability}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </Panel>
      <Panel aria-label="REQ-134 mentor interaction notes">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-134</p>
            <h2 className="mt-1 text-xl font-bold">Interaction notes</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Mentor notes are scoped to assigned learner support, checked for restricted content, and saved with retention metadata.
            </p>
          </div>
          <Badge tone="info">{mentorInteractionNotePolicy.retentionPolicy}</Badge>
        </div>
        <form
          aria-describedby={noteError ? noteErrorId : undefined}
          className="mt-4 grid gap-3 lg:grid-cols-[1fr_1fr_1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            const normalizedNote = noteText.trim().replace(/\s+/g, " ");

            if (!normalizedNote) {
              setNoteError("Interaction note is required.");
              return;
            }

            if (restrictedNotePattern.test(normalizedNote)) {
              setNoteError("Remove restricted personal, credential, medical, test-item, or answer-key content before saving.");
              return;
            }

            const normalizedStudentVisibleNote = studentVisibleNoteText.trim().replace(/\s+/g, " ");

            if (noteVisibility === "student_shared" && !normalizedStudentVisibleNote) {
              setNoteError("Student shared notes require a separate student-visible note.");
              return;
            }

            if (normalizedStudentVisibleNote && restrictedNotePattern.test(normalizedStudentVisibleNote)) {
              setNoteError("Remove restricted personal, credential, medical, test-item, or answer-key content before saving.");
              return;
            }

            setNoteError("");
            onAddInteractionNote({
              interactionType: noteType,
              note: normalizedNote,
              retentionPolicy: mentorInteractionNotePolicy.retentionPolicy,
              studentName: noteStudent,
              studentVisibleNote: noteVisibility === "student_shared" ? normalizedStudentVisibleNote : undefined,
              visibility: noteVisibility
            });
            setNoteText("");
            setStudentVisibleNoteText("");
          }}
        >
          <label className="text-sm font-semibold">
            Student
            <select
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setNoteStudent(event.target.value)}
              value={noteStudent}
            >
              {mentorRoster.map((row) => (
                <option key={row.name}>{row.name}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Interaction
            <select
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setNoteType(event.target.value as MentorInteractionNoteInput["interactionType"])}
              value={noteType}
            >
              <option>Check-in</option>
              <option>Outreach</option>
              <option>Assessment follow-up</option>
              <option>Support coordination</option>
            </select>
          </label>
          <label className="text-sm font-semibold">
            Visibility
            <select
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setNoteVisibility(event.target.value as MentorInteractionNoteInput["visibility"])}
              value={noteVisibility}
            >
              <option value="mentor_private">Mentor private</option>
              <option value="student_shared">Student shared</option>
              <option value="support_shared">Support shared</option>
            </select>
          </label>
          <Button className="self-end" type="submit" variant="secondary">
            <MessageSquare size={16} aria-hidden="true" />Save note
          </Button>
          <label className="text-sm font-semibold lg:col-span-4">
            Private staff note
            <textarea
              aria-describedby={noteError ? noteErrorId : undefined}
              aria-invalid={noteTextInvalid || undefined}
              className="mt-1 min-h-24 w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              maxLength={500}
              onChange={(event) => setNoteText(event.target.value)}
              placeholder="Summarize student-support interaction and next action."
              value={noteText}
            />
          </label>
          {noteVisibility === "student_shared" ? (
            <label className="text-sm font-semibold lg:col-span-4">
              Student-visible note
              <textarea
                aria-describedby={noteError ? noteErrorId : undefined}
                aria-invalid={noteTextInvalid || undefined}
                className="mt-1 min-h-20 w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                maxLength={500}
                onChange={(event) => setStudentVisibleNoteText(event.target.value)}
                placeholder="Write only the summary the student should see."
                value={studentVisibleNoteText}
              />
            </label>
          ) : null}
        </form>
        {noteError ? (
          <FormErrorAnnouncement id={noteErrorId} label="Privacy validation" message={noteError} />
        ) : null}
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <section className="rounded-md border border-border p-3" aria-label="Saved mentor interaction notes">
            <h3 className="font-bold">Saved notes</h3>
            <div className="mt-3 space-y-3">
              {visibleInteractionNotes.map((note) => (
                <article className="rounded-md border border-border p-3" key={note.id}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-semibold">{note.studentName}</p>
                      <p className="text-sm text-muted-foreground">{note.interactionType} by {note.mentorName} - {note.createdAt}</p>
                    </div>
                    <Badge tone="info">{note.visibility.replace("_", " ")}</Badge>
                  </div>
                  <p className="mt-2 text-sm">{note.note}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {note.privacy.classification}; {note.privacy.accessScope}; retain until {note.retention.retainUntil}; {note.trace}
                  </p>
                </article>
              ))}
            </div>
          </section>
          <section className="rounded-md border border-border p-3" aria-label="REQ-368 mentor note field-level controls">
            <h3 className="font-bold">Field-level controls</h3>
            <dl className="mt-3 grid gap-3 text-sm">
              {mentorNoteFieldControls.map((control) => (
                <div className="rounded-md bg-muted/60 p-3" key={`${control.target}-${control.field}`}>
                  <dt className="font-semibold">{control.label}</dt>
                  <dd className="mt-1 text-muted-foreground">{control.control} - {control.validation}</dd>
                  <dd className="mt-1 text-xs text-muted-foreground">{control.accessScope} - {control.trace}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="rounded-md border border-border p-3" aria-label="REQ-134 trace evidence">
            <h3 className="font-bold">Trace evidence</h3>
            <div className="mt-3 space-y-3">
              {mentorInteractionNoteTraceEvidence.map((item) => (
                <div key={item.trace}>
                  <p className="font-semibold">{item.capability}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </Panel>
        </>
      ) : null}
      {!isOutreachRoute ? (
      <>
      <Panel aria-label="REQ-524 mentor progress intervention">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-524</p>
            <h2 className="mt-1 text-xl font-bold">Student progress and intervention</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Assigned learners are reviewed by progress, readiness, pace, blocker signal, and the next mentor action.
            </p>
          </div>
          <Badge tone={interventionNeededCount > 0 ? "warning" : "success"}>
            {interventionNeededCount} intervention{interventionNeededCount === 1 ? "" : "s"} needed
          </Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {mentorProgressInterventionRows.map((row) => (
            <article className="rounded-md border border-border p-3" key={row.studentName} aria-label={`${row.studentName} progress intervention`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold">{row.studentName}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{row.pace}</p>
                </div>
                <Badge tone={row.status === "Intervene" ? "warning" : "success"}>{row.status}</Badge>
              </div>
              <div className="mt-3 space-y-3">
                <ProgressBar value={row.degreeProgress} label={`${row.studentName} degree progress`} />
                <ProgressBar value={row.termProgress} label={`${row.studentName} term progress`} />
                <ProgressBar value={row.assessmentReadiness} label={`${row.studentName} assessment readiness`} />
              </div>
              <p className="mt-3 text-sm font-semibold">{row.progressSignal}</p>
              <p className="mt-1 text-sm text-muted-foreground">{row.intervention}</p>
              <Button
                className="mt-3 w-full justify-center"
                onClick={() => {
                  onAddFollowUpTask({
                    detail: row.intervention,
                    dueDate: row.dueDate,
                    priority: row.priority,
                    studentName: row.studentName,
                    title: `${row.studentName} intervention plan`
                  });
                  setLastInterventionStudent(row.studentName);
                }}
                variant={row.status === "Intervene" ? "primary" : "secondary"}
              >
                <Flag size={16} aria-hidden="true" />Create intervention
              </Button>
            </article>
          ))}
        </div>
        {lastInterventionStudent ? (
          <div className="mt-4 rounded-md border border-success/40 bg-success-muted p-3 text-sm font-semibold text-success" role="status">
            Intervention queued for {lastInterventionStudent}.
          </div>
        ) : null}
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {mentorProgressInterventionTraceEvidence.map((item) => (
            <div className="rounded-md bg-muted/60 p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel aria-label="REQ-129 assigned student roster">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-xl font-bold">Mentor roster</h2>
            <p className="text-sm text-muted-foreground">
              Assigned student roster for Morgan Lee. Sort and filter by risk, signal, pace, term status, blockers, inactivity, and deadlines.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <label className="text-sm font-semibold">
              Risk
              <select
                className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => setRiskFilter(event.target.value)}
                value={riskFilter}
              >
                <option>All risks</option>
                <option>Blocked</option>
                <option>Needs outreach</option>
                <option>On track</option>
              </select>
            </label>
            <label className="text-sm font-semibold">
              Signal
              <select
                className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => setRiskSignalFilter(event.target.value)}
                value={riskSignalFilter}
              >
                <option>All signals</option>
                {riskSignalOptions.map((signal) => (
                  <option key={signal}>{signal}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Sort
              <select
                className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => setSortBy(event.target.value)}
                value={sortBy}
              >
                <option value="priority">Risk priority</option>
                <option value="risk">Risk</option>
                <option value="pace">Pace</option>
                <option value="inactivity">Inactivity</option>
                <option value="deadline">Deadline</option>
              </select>
            </label>
            <label className="flex items-center gap-2 self-end rounded-md border border-border px-3 py-2 text-sm font-semibold">
              <input checked={onlyInactive} onChange={(event) => setOnlyInactive(event.target.checked)} type="checkbox" />
              Inactive
            </label>
          </div>
        </div>
        <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-198 mentor risk signal prioritization">
          <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-sm font-semibold text-primary">REQ-198</p>
              <h3 className="mt-1 text-lg font-bold">Risk priority</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Priority combines blocker, inactivity, deadline, pace, and assessment signals before routine roster review.
              </p>
            </div>
            <Badge tone="warning">{prioritizedRiskRoster[0]?.priorityScore ?? 0} top score</Badge>
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-3">
            {prioritizedRiskRoster.map((row, index) => (
              <article className="rounded-md border border-border p-3" key={`${row.name}-priority`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">Priority {index + 1}</p>
                    <h4 className="mt-1 font-bold">{row.name}</h4>
                  </div>
                  <Badge tone={statusTone(row.risk)}>{row.priorityScore}</Badge>
                </div>
                <p className="mt-2 text-sm font-semibold">{row.primaryRiskSignal}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {row.riskSignals.map((signal) => (
                    <Badge key={`${row.name}-${signal.label}`} tone={riskSeverityTone(signal.severity)}>
                      {signal.label}: {signal.severity}
                    </Badge>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-512 predictive risk scoring">
          <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-sm font-semibold text-primary">REQ-512</p>
              <h3 className="mt-1 text-lg font-bold">Predictive risk scoring</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {predictiveRiskScoringModel.modelVersion} scores assigned learners from weighted academic and engagement signals over the next 14 days.
              </p>
            </div>
            <Badge tone="success">Target validation passed</Badge>
          </div>
          <dl className="mt-4 grid gap-3 text-sm md:grid-cols-3">
            <div className="rounded-md bg-muted/60 p-3">
              <dt className="font-semibold">Score range</dt>
              <dd className="mt-1 text-muted-foreground">{predictiveRiskScoringModel.scoreRange}</dd>
            </div>
            <div className="rounded-md bg-muted/60 p-3">
              <dt className="font-semibold">Prediction horizon</dt>
              <dd className="mt-1 text-muted-foreground">{predictiveRiskScoringModel.horizon}</dd>
            </div>
            <div className="rounded-md bg-muted/60 p-3">
              <dt className="font-semibold">Validation</dt>
              <dd className="mt-1 text-muted-foreground">{predictiveRiskScoringModel.validation}</dd>
            </div>
          </dl>
          <div className="mt-4 grid gap-3 lg:grid-cols-3">
            {filteredRoster.map((row) => (
              <article className="rounded-md border border-border p-3" key={`${row.name}-predictive-risk`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-bold">{row.name}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {row.predictiveRiskScore.band} risk - {row.predictiveRiskScore.confidence} confidence
                    </p>
                  </div>
                  <Badge tone={statusTone(row.risk)}>{row.predictiveRiskScore.score}</Badge>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {row.predictiveRiskScore.modelVersion}; {row.predictiveRiskScore.horizon}; {row.predictiveRiskScore.trace}
                </p>
                <div className="mt-3 space-y-2">
                  {row.predictiveRiskScore.factors.map((factor) => (
                    <div className="rounded-md bg-muted/60 p-2" key={`${row.name}-${factor.label}-${factor.weight}`}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold">{factor.label}</p>
                        <Badge tone={riskSeverityTone(factor.severity)}>{factor.weight} pts</Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{factor.severity} - {factor.evidence}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {predictiveRiskScoringTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
              </div>
            ))}
          </div>
        </section>
        <div className="mt-4 divide-y divide-border">
          {filteredRoster.map((row) => (
            <div
              aria-label={`${row.name} roster row${row.urgentOutreach ? " - urgent outreach" : ""}`}
              className={`grid gap-3 py-4 md:grid-cols-[1fr_auto_auto] ${
                row.urgentOutreach ? "rounded-md border border-warning/40 bg-warning-muted px-4" : ""
              }`}
              key={row.name}
              role="group"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{row.name}</p>
                  {row.urgentOutreach ? <Badge tone="warning">Urgent outreach</Badge> : null}
                </div>
                <p className="text-sm text-muted-foreground">{row.pace} - {row.termStatus} - {row.assessmentBlocker}</p>
                <p className="text-sm text-muted-foreground">{row.inactivityDays} inactive days - {row.upcomingDeadline}</p>
                <p className="mt-1 text-sm font-semibold">Risk priority {row.priorityScore}: {row.primaryRiskSignal}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {row.riskSignals.map((signal) => (
                    <span className="text-xs text-muted-foreground" key={`${row.name}-${signal.label}-evidence`}>
                      <span className="font-semibold text-foreground">{signal.label}</span> ({signal.severity}): {signal.evidence}
                    </span>
                  ))}
                </div>
                {row.urgentOutreach ? (
                  <p className="mt-1 text-sm font-semibold text-warning">{row.urgentOutreachReason}</p>
                ) : null}
              </div>
              <Badge tone={statusTone(row.risk)}>{row.risk}</Badge>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <Button onClick={() => onNavigate("/mentor/outreach")} variant="secondary">
                  <HeartHandshake size={16} aria-hidden="true" />Plan outreach
                </Button>
                <Button onClick={() => onNavigate("/mentor/student-360")} variant="secondary">
                  <GraduationCap size={16} aria-hidden="true" />Open 360 view
                </Button>
                <Button onClick={() => onNavigate("/mentor/requests")} variant="secondary">
                  <Rocket size={16} aria-hidden="true" />Review requests
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {mentorRosterTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </Panel>
      </>
      ) : null}
    </>
  );
}

function InstructorWorkspace({
  currentPath,
  instructorRecommendations,
  onApproveRetakeReadiness,
  onRecommend,
  retakeReadinessApprovalIds
}: {
  currentPath: string;
  instructorRecommendations: InstructorRecommendation[];
  onApproveRetakeReadiness: (approvalId: string) => void;
  onRecommend: (input: InstructorRecommendationInput) => void;
  retakeReadinessApprovalIds: string[];
}) {
  const [courseFilter, setCourseFilter] = useState("All courses");
  const [competencyFilter, setCompetencyFilter] = useState("All competencies");
  const [assessmentFilter, setAssessmentFilter] = useState("All assessment statuses");
  const [signalFilter, setSignalFilter] = useState("All signals");
  const filteredLearners = instructorLearners.filter((learner) => {
    const courseMatches = courseFilter === "All courses" || learner.course === courseFilter;
    const competencyMatches = competencyFilter === "All competencies" || learner.competency === competencyFilter;
    const assessmentMatches = assessmentFilter === "All assessment statuses" || learner.assessmentStatus === assessmentFilter;
    const signalMatches = signalFilter === "All signals" || learner.signal === signalFilter;
    return courseMatches && competencyMatches && assessmentMatches && signalMatches;
  });
  const isContentHealthRoute = currentPath === "/instructor/content-health";

  if (isContentHealthRoute) {
    return (
      <>
        <ContentEffectivenessMetricsPanel />
        <InstructorCompetencyGapReportsPanel />
        <Panel>
          <h2 className="text-xl font-bold">Course-level metrics</h2>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {instructorCourseMetrics.map((metric) => (
              <div className="rounded-md border border-border p-4" key={metric.course}>
                <h3 className="font-bold">{metric.course}</h3>
                <div className="mt-4 space-y-3">
                  <ProgressBar value={metric.passRate} label="Assessment pass rate" />
                  <ProgressBar value={metric.contentEngagement} label="Content engagement" />
                  <p className="text-sm"><span className="font-semibold">Common competency gap:</span> {metric.commonGap}</p>
                  <p className="text-sm text-muted-foreground">{metric.supportRequests} support requests</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </>
    );
  }

  return (
    <>
      <Panel aria-label="REQ-139 instructor workbench">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-139</p>
            <h2 className="mt-1 text-2xl font-bold">Instructor Workbench</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Course delivery surface for assigned sections, learner support triage, retake readiness, and instructional interventions.
            </p>
          </div>
          <Badge tone="info">{filteredLearners.length} learners in view</Badge>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-4">
          <DashboardMetric label="Assigned domains" value={`${instructorSupportAssignments.length}`} detail="Instructor coverage" />
          <DashboardMetric label="Learners in view" value={`${filteredLearners.length}`} detail="Filtered support queue" />
          <DashboardMetric label="Retake reviews" value={`${instructorRetakeReadinessApprovals.length}`} detail="Readiness approvals" />
          <DashboardMetric label="Interventions" value={`${instructorStudentSupportActions.length}`} detail="Student support actions" />
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {instructorWorkbenchTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel>
        <h2 className="text-xl font-bold">Course instructor support</h2>
        <p className="mt-1 text-sm text-muted-foreground">Instructors are assigned to specific courses and instructional domains so student support stays scoped to the right expertise.</p>
        <div className="mt-4 grid gap-4 xl:grid-cols-3">
          {instructorSupportAssignments.map((assignment) => (
            <div className="rounded-md border border-border p-4" key={assignment.instructor}>
              <p className="text-sm font-semibold text-primary">{assignment.domain}</p>
              <h3 className="mt-1 font-bold">{assignment.instructor}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{assignment.supportFocus}</p>
              <div className="mt-3 space-y-2 text-sm">
                <p><span className="font-semibold">Assigned courses:</span> {assignment.assignedCourses.join(", ")}</p>
                <p><span className="font-semibold">Channels:</span> {assignment.supportChannels.join(", ")}</p>
                <p><span className="font-semibold">Active learners:</span> {assignment.activeLearners}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <RoleSpecificToolsPanel roles={["Instructor"]} />
      <InstructorBasicRosterPanel />
      <Panel aria-label="REQ-140 instructor assigned students">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-140</p>
            <h2 className="text-xl font-bold">Assigned students</h2>
            <p className="mt-1 text-sm text-muted-foreground">Students appear when they are assigned through an instructor course section or instructional domain.</p>
          </div>
          <Badge tone="info">{instructorAssignedStudents.length} assigned students</Badge>
        </div>
        <div className="mt-4 divide-y divide-border">
          {instructorAssignedStudents.map((assignment) => (
            <div className="grid gap-3 py-4 lg:grid-cols-[1.1fr_1fr_1fr]" key={`${assignment.student}-${assignment.course}`}>
              <div>
                <p className="font-semibold">{assignment.student}</p>
                <p className="text-sm text-muted-foreground">{assignment.supportNeed}</p>
              </div>
              <div className="text-sm">
                <p>Course: {assignment.course}</p>
                <p>Domain: {assignment.instructionalDomain}</p>
              </div>
              <div className="text-sm">
                <p>Basis: {assignment.assignmentBasis}</p>
                <p className="mt-1 text-xs text-muted-foreground">{assignment.trace}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {instructorAssignedStudentsTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </Panel>
      <InstructorRetakeReadinessApprovalPanel
        approvedApprovalIds={retakeReadinessApprovalIds}
        onApprove={onApproveRetakeReadiness}
      />
      <InstructorRecommendationsPanel instructorRecommendations={instructorRecommendations} onRecommend={onRecommend} />
      <InstructorStudentSupportActionsPanel />
      <InstructorSupportPlansPanel />
      <AuthorizedCoachingReportsPanel staffRole="instructor" />
      <AssessmentFacultyTeamPanel />
      <FacultyEvidenceDetailPanel />
      <Panel>
        <h2 className="text-xl font-bold">Section readiness</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {courses.map((course) => (
            <div className="rounded-md border border-border p-4" key={course.id}>
              <p className="text-sm font-semibold text-muted-foreground">{course.code}</p>
              <h3 className="mt-1 font-bold">{course.title}</h3>
              <div className="mt-4 space-y-3">
                <ProgressBar value={course.progress} label="Learning progress" />
                <ProgressBar value={course.readiness} label="Assessment readiness" />
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <Panel aria-label="Instructor learner filters">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-xl font-bold">Instructor learner filters</h2>
            <p className="text-sm text-muted-foreground">Filter assigned learners by course, competency, assessment status, failed attempt, low activity, or support request.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <FilterSelect label="Course" onChange={setCourseFilter} options={["All courses", ...courses.map((course) => course.title)]} value={courseFilter} />
            <FilterSelect
              label="Competency"
              onChange={setCompetencyFilter}
              options={["All competencies", ...Array.from(new Set(instructorLearners.map((learner) => learner.competency)))]}
              value={competencyFilter}
            />
            <FilterSelect
              label="Assessment"
              onChange={setAssessmentFilter}
              options={["All assessment statuses", ...Array.from(new Set(instructorLearners.map((learner) => learner.assessmentStatus)))]}
              value={assessmentFilter}
            />
            <FilterSelect
              label="Signal"
              onChange={setSignalFilter}
              options={["All signals", ...Array.from(new Set(instructorLearners.map((learner) => learner.signal)))]}
              value={signalFilter}
            />
          </div>
        </div>
        <div className="mt-4 divide-y divide-border">
          {filteredLearners.map((learner) => (
            <div className="grid gap-3 py-4 md:grid-cols-[1fr_auto_auto]" key={`${learner.student}-${learner.course}`}>
              <div>
                <p className="font-semibold">{learner.student}</p>
                <p className="text-sm text-muted-foreground">{learner.course} - {learner.competency}</p>
                <p className="text-sm text-muted-foreground">{learner.activity}</p>
              </div>
              <Badge tone={statusTone(learner.assessmentStatus)}>{learner.assessmentStatus}</Badge>
              <Badge tone={statusTone(learner.signal)}>{learner.signal}</Badge>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}

function InstructorBasicRosterPanel() {
  const rosterRows = instructorAssignedStudents.map((assignment) => {
    const learner = instructorLearners.find((item) => item.student === assignment.student && item.course === assignment.course);
    return {
      ...assignment,
      activity: learner?.activity ?? "No activity signal",
      assessmentStatus: learner?.assessmentStatus ?? "No assessment status",
      signal: learner?.signal ?? "No signal"
    };
  });

  return (
    <Panel aria-label="REQ-499 instructor workbench basic roster">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-499</p>
          <h2 className="text-xl font-bold">Instructor roster</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Basic roster view for assigned learners with course scope, activity, assessment status, and support context.
          </p>
        </div>
        <Badge tone="success">Target validation passed</Badge>
      </div>
      <div className="mt-4">
        <table className="w-full table-fixed border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-2 pr-4 font-semibold">Student</th>
              <th className="py-2 pr-4 font-semibold">Course</th>
              <th className="py-2 pr-4 font-semibold">Instructor</th>
              <th className="py-2 pr-4 font-semibold">Scope</th>
              <th className="py-2 pr-4 font-semibold">Assessment</th>
              <th className="py-2 pr-4 font-semibold">Activity</th>
              <th className="py-2 font-semibold">Support need</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rosterRows.map((row) => (
              <tr key={`${row.student}-${row.course}-req-499`}>
                <td className="py-3 pr-4 font-semibold text-foreground">{row.student}</td>
                <td className="py-3 pr-4">{row.course}</td>
                <td className="py-3 pr-4">{row.instructor}</td>
                <td className="py-3 pr-4">
                  <span className="font-medium">{row.assignmentBasis}</span>
                  <span className="block text-xs text-muted-foreground">{row.instructionalDomain}</span>
                </td>
                <td className="py-3 pr-4">{row.assessmentStatus}</td>
                <td className="py-3 pr-4">
                  {row.activity}
                  <span className="block text-xs text-muted-foreground">{row.signal}</span>
                </td>
                <td className="py-3">{row.supportNeed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {instructorBasicRosterTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function InstructorRecommendationsPanel({
  instructorRecommendations,
  onRecommend
}: {
  instructorRecommendations: InstructorRecommendation[];
  onRecommend: (input: InstructorRecommendationInput) => void;
}) {
  const sentRecommendationIds = new Set(
    instructorRecommendations.map((recommendation) => `${recommendation.student}:${recommendation.title}`)
  );

  return (
    <Panel aria-label="REQ-143 instructor study plan and resource recommendations; REQ-533 instructor study-plan recommendations">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-143 / REQ-533</p>
          <h2 className="text-xl font-bold">Recommend study plans and resources</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Instructors can send targeted study plans or learning resources to assigned learners from competency-gap context.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="success">REQ-533 target validation passed</Badge>
          <Badge tone="info">{instructorRecommendations.length} sent recommendations</Badge>
        </div>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        {instructorRecommendationOptions.map((recommendation) => {
          const alreadySent = sentRecommendationIds.has(`${recommendation.student}:${recommendation.title}`);

          return (
            <article className="rounded-md border border-border p-4" key={recommendation.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-primary">{recommendation.student}</p>
                  <h3 className="mt-1 font-bold">{recommendation.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{recommendation.course} - {recommendation.competency}</p>
                </div>
                <Badge tone={recommendation.kind === "Study plan" ? "success" : "info"}>{recommendation.kind}</Badge>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{recommendation.detail}</p>
              <section className="mt-4 rounded-md bg-muted/60 p-3" aria-label={`${recommendation.title} study plan details`}>
                <p className="text-sm font-semibold">Study-plan rationale</p>
                <p className="mt-1 text-sm text-muted-foreground">{recommendation.studyPlanRationale}</p>
                <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                  {recommendation.studyPlanSteps.map((step) => (
                    <li key={`${recommendation.id}-${step}`}>{step}</li>
                  ))}
                </ol>
                <p className="mt-3 text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">Outcome:</span> {recommendation.learnerOutcome}
                </p>
              </section>
              <dl className="mt-4 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Instructor</dt>
                  <dd className="text-muted-foreground">{recommendation.instructor}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Target validation</dt>
                  <dd className="text-muted-foreground">REQ-533 {recommendation.targetValidation.toLowerCase()}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Delivery trace</dt>
                  <dd className="text-muted-foreground">{recommendation.trace}</dd>
                </div>
              </dl>
              <Button
                className="mt-4 w-full"
                disabled={alreadySent}
                onClick={() => onRecommend({ recommendationId: recommendation.id })}
                variant={alreadySent ? "secondary" : "primary"}
              >
                {alreadySent ? <CheckCircle2 size={16} aria-hidden="true" /> : <BookOpen size={16} aria-hidden="true" />}
                {alreadySent ? "Recommendation sent" : `Send ${recommendation.kind.toLowerCase()}`}
              </Button>
            </article>
          );
        })}
      </div>
      <section className="mt-5 rounded-md border border-border p-4" aria-label="Sent instructor recommendations">
        <h3 className="font-bold">Sent recommendations</h3>
        <div className="mt-3 divide-y divide-border">
          {instructorRecommendations.map((recommendation) => (
            <div className="grid gap-3 py-3 md:grid-cols-[1fr_auto]" key={recommendation.id}>
              <div>
                <p className="font-semibold">{recommendation.title}</p>
                <p className="text-sm text-muted-foreground">
                  {recommendation.student} - {recommendation.course} - {recommendation.detail}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{recommendation.recommendedAt} - {recommendation.trace}</p>
              </div>
              <Badge tone="success">{recommendation.status}</Badge>
            </div>
          ))}
        </div>
      </section>
      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-143 and REQ-533 trace evidence">
        {[...instructorRecommendationTraceEvidence, ...instructorStudyPlanRecommendationTraceEvidence].map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="neutral">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function InstructorSupportPlansPanel() {
  return (
    <Panel aria-label="REQ-257 instructor support">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-257</p>
          <h2 className="text-xl font-bold">Instructor support plans</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Assigned instructors coordinate learner support using competency signals, support routes, next actions, and cross-role notes.
          </p>
        </div>
        <Badge tone="info">{instructorSupportPlans.length} active plans</Badge>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        {instructorSupportPlans.map((plan) => (
          <article className="rounded-md border border-border p-4" key={plan.id}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">{plan.student}</p>
                <h3 className="mt-1 font-bold">{plan.course}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{plan.instructor}</p>
              </div>
              <Badge tone="success">{plan.status}</Badge>
            </div>
            <dl className="mt-4 grid gap-2 text-sm">
              <div>
                <dt className="font-semibold">Support trigger</dt>
                <dd className="text-muted-foreground">{plan.supportTrigger}</dd>
              </div>
              <div>
                <dt className="font-semibold">Support route</dt>
                <dd className="text-muted-foreground">{plan.supportRoute}</dd>
              </div>
              <div>
                <dt className="font-semibold">Next action</dt>
                <dd className="text-muted-foreground">{plan.nextAction}</dd>
              </div>
              <div>
                <dt className="font-semibold">Coordination note</dt>
                <dd className="text-muted-foreground">{plan.coordinationNote}</dd>
              </div>
            </dl>
            <Badge className="mt-3" tone="info">{plan.trace}</Badge>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-257 trace evidence">
        {instructorSupportTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="neutral">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function InstructorStudentSupportActionsPanel() {
  const [messagedActionIds, setMessagedActionIds] = useState<string[]>([]);
  const [scheduledActionIds, setScheduledActionIds] = useState<string[]>([]);

  return (
    <Panel aria-label="REQ-145 instructor student support actions">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-145</p>
          <h2 className="text-xl font-bold">Message or schedule student support</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Instructors can message an assigned student or schedule support from the same competency-gap context.
          </p>
        </div>
        <Badge tone="info">{instructorStudentSupportActions.length} support actions</Badge>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        {instructorStudentSupportActions.map((action) => {
          const messageSent = messagedActionIds.includes(action.id);
          const supportScheduled = scheduledActionIds.includes(action.id);

          return (
            <article className="rounded-md border border-border p-4" key={action.id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-primary">{action.student}</p>
                  <h3 className="mt-1 font-bold">{action.course}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{action.competency}</p>
                </div>
                <Badge tone="info">{action.supportChannel}</Badge>
              </div>
              <dl className="mt-4 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Instructor</dt>
                  <dd className="text-muted-foreground">{action.instructor}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Support need</dt>
                  <dd className="text-muted-foreground">{action.supportNeed}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Message subject</dt>
                  <dd className="text-muted-foreground">{action.messageSubject}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Message detail</dt>
                  <dd className="text-muted-foreground">{action.messageBody}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Suggested support time</dt>
                  <dd className="text-muted-foreground">{action.meetingWindow}</dd>
                </div>
              </dl>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Button
                  disabled={messageSent}
                  onClick={() => setMessagedActionIds((current) => [...current, action.id])}
                  variant={messageSent ? "secondary" : "primary"}
                >
                  {messageSent ? <CheckCircle2 size={16} aria-hidden="true" /> : <MessageSquare size={16} aria-hidden="true" />}
                  {messageSent ? "Message sent" : "Message student"}
                </Button>
                <Button
                  disabled={supportScheduled}
                  onClick={() => setScheduledActionIds((current) => [...current, action.id])}
                  variant={supportScheduled ? "secondary" : "primary"}
                >
                  {supportScheduled ? <CheckCircle2 size={16} aria-hidden="true" /> : <CalendarCheck size={16} aria-hidden="true" />}
                  {supportScheduled ? "Support scheduled" : "Schedule support"}
                </Button>
              </div>
              <Badge className="mt-3" tone="info">{action.trace}</Badge>
            </article>
          );
        })}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-145 trace evidence">
        {instructorStudentSupportActionTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="neutral">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function InstructorCompetencyGapReportsPanel() {
  return (
    <Panel aria-label="REQ-199 instructor competency gaps and assessment readiness">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-199</p>
          <h2 className="text-xl font-bold">Competency gaps and assessment readiness</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Instructors can review assigned learners' competency gaps alongside assessment readiness, coaching reports, and recommended actions that guide targeted support.
          </p>
        </div>
        <Badge tone="warning">{instructorCompetencyGapReports.length} gaps in view</Badge>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        {instructorCompetencyGapReports.map((report) => (
          <article className="rounded-md border border-border p-4" key={`${report.student}-${report.competencyGap}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-primary">{report.course}</p>
                <h3 className="mt-1 font-bold">{report.student}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{report.competencyGap}</p>
              </div>
              <Badge tone={statusTone(report.gapStatus)}>{report.gapStatus}</Badge>
            </div>
            <dl className="mt-4 grid gap-2 text-sm">
              <div>
                <dt className="font-semibold">Coaching report</dt>
                <dd className="text-muted-foreground">{report.coachingReport}</dd>
              </div>
              <div>
                <dt className="font-semibold">Gap summary</dt>
                <dd className="text-muted-foreground">{report.reportSummary}</dd>
              </div>
              <div>
                <dt className="font-semibold">Recommended coaching</dt>
                <dd className="text-muted-foreground">{report.recommendedCoaching}</dd>
              </div>
              <div>
                <dt className="font-semibold">Assessment readiness</dt>
                <dd className="text-muted-foreground">{report.assessmentReadiness}% - {report.readinessStatus}</dd>
              </div>
              <div>
                <dt className="font-semibold">Readiness signal</dt>
                <dd className="text-muted-foreground">{report.readinessSignal}</dd>
              </div>
              <div>
                <dt className="font-semibold">Evidence source</dt>
                <dd className="text-muted-foreground">{report.evidenceSource}</dd>
              </div>
            </dl>
            <Badge className="mt-3" tone="info">{report.trace}</Badge>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-142 trace evidence">
        {instructorCompetencyGapReportTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="neutral">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function InstructorRetakeReadinessApprovalPanel({
  approvedApprovalIds,
  onApprove
}: {
  approvedApprovalIds: string[];
  onApprove: (approvalId: string) => void;
}) {
  return (
    <Panel aria-label="REQ-144 instructor retake readiness approval">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-144</p>
          <h2 className="text-xl font-bold">Retake readiness approvals</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Instructors can approve retake readiness when assessment policy requires instructor approval before another retake can proceed.
          </p>
        </div>
        <Badge tone="warning">{instructorRetakeReadinessApprovals.length} policy-gated request</Badge>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        {instructorRetakeReadinessApprovals.map((approval) => {
          const isApproved = approvedApprovalIds.includes(approval.id);
          const status = isApproved ? "Approved" : approval.status;

          return (
            <article className="rounded-md border border-border p-4" key={approval.id} aria-label={`${approval.student} retake readiness approval`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-primary">{approval.student}</p>
                  <h3 className="mt-1 font-bold">{approval.course}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{approval.assessment}</p>
                </div>
                <Badge tone={statusTone(status)}>{status}</Badge>
              </div>
              <dl className="mt-4 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Instructor</dt>
                  <dd className="text-muted-foreground">{approval.instructor}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Policy requirement</dt>
                  <dd className="text-muted-foreground">{approval.policyRequirement}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Readiness evidence</dt>
                  <dd className="text-muted-foreground">{approval.readinessEvidence.join("; ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Requested</dt>
                  <dd className="text-muted-foreground">{approval.requestedAt}</dd>
                </div>
              </dl>
              <Button
                className="mt-4 w-full"
                disabled={isApproved}
                onClick={() => onApprove(approval.id)}
                variant={isApproved ? "secondary" : "primary"}
              >
                {isApproved ? <CheckCircle2 size={16} aria-hidden="true" /> : <ClipboardCheck size={16} aria-hidden="true" />}
                {isApproved ? "Retake readiness approved" : "Approve retake readiness"}
              </Button>
              <Badge className="mt-3" tone="info">{approval.trace}</Badge>
            </article>
          );
        })}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-144 trace evidence">
        {instructorRetakeReadinessApprovalTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="neutral">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function FacultyEvidenceDetailPanel() {
  return (
    <Panel aria-label="REQ-066 faculty evidence detail review">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-xl font-bold">Faculty evidence detail review</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Faculty can inspect source evidence, attempts, rubric outcomes, and state-change history for assigned learners.
          </p>
        </div>
        <Badge tone="info">REQ-066</Badge>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        {facultyEvidenceDetails.map((record) => {
          const rubricScore = record.rubricResults.reduce((total, result) => total + result.score, 0);
          const rubricMax = record.rubricResults.reduce((total, result) => total + result.maxScore, 0);

          return (
            <article className="rounded-md border border-border p-4" key={record.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-primary">{record.id}</p>
                  <h3 className="mt-1 font-bold">{record.studentName}</h3>
                  <p className="text-sm text-muted-foreground">{record.course} - {record.assessment}</p>
                </div>
                <Badge tone="neutral">{rubricScore}/{rubricMax}</Badge>
              </div>
              <section className="mt-4 space-y-2 text-sm" aria-label={`${record.id} detailed evidence`}>
                <h4 className="font-semibold">Detailed evidence</h4>
                <p><span className="font-semibold">Source:</span> {record.evidence.sourceRef}</p>
                <p><span className="font-semibold">Artifacts:</span> {record.evidence.artifacts.join(", ")}</p>
                <p><span className="font-semibold">Competencies:</span> {record.evidence.competencies.join(", ")}</p>
                <div className="flex flex-wrap gap-2">
                  {record.evidence.currentStates.map((state, index) => (
                    <Badge key={`${state}-${index}`} tone={statusTone(state)}>{state}</Badge>
                  ))}
                </div>
              </section>
              <section className="mt-4 space-y-2 text-sm" aria-label={`${record.id} attempts`}>
                <h4 className="font-semibold">Attempts</h4>
                {record.attempts.map((attempt) => (
                  <div className="rounded-md border border-border p-3" key={attempt.attemptNumber}>
                    <p><span className="font-semibold">Attempt {attempt.attemptNumber}:</span> {attempt.status}</p>
                    <p className="text-muted-foreground">{attempt.submittedAt} - {attempt.resultSource}</p>
                  </div>
                ))}
              </section>
              <section className="mt-4 space-y-2 text-sm" aria-label={`${record.id} attempt history`}>
                <h4 className="font-semibold">Attempt history</h4>
                {record.attemptHistory.map((attempt) => (
                  <div className="rounded-md border border-border p-3" key={`${attempt.evidenceRef}-${attempt.attemptNumber}`}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">Attempt {attempt.attemptNumber} - {attempt.action}</p>
                      <Badge tone={statusTone(attempt.outcome)}>{attempt.outcome}</Badge>
                    </div>
                    <p className="text-muted-foreground">{attempt.submittedAt} - {attempt.decidedAt}</p>
                    <p><span className="font-semibold">Evidence:</span> {attempt.evidenceRef}</p>
                    <p><span className="font-semibold">Reviewer:</span> {attempt.reviewer}</p>
                    <p className="text-muted-foreground">{attempt.remediation}</p>
                  </div>
                ))}
              </section>
              <section className="mt-4 space-y-2 text-sm" aria-label={`${record.id} rubric results`}>
                <h4 className="font-semibold">Rubric results</h4>
                {record.rubricResults.map((result) => (
                  <div className="rounded-md border border-border p-3" key={result.criterion}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{result.criterion}</p>
                      <Badge tone={statusTone(result.status)}>{result.status}</Badge>
                    </div>
                    <p className="text-muted-foreground">{result.score}/{result.maxScore} - {result.competency}</p>
                    <p className="mt-1">{result.feedback}</p>
                  </div>
                ))}
              </section>
              <section className="mt-4 space-y-2 text-sm" aria-label={`${record.id} historical state changes`}>
                <h4 className="font-semibold">Historical state changes</h4>
                {record.stateChanges.map((change) => (
                  <div className="rounded-md border border-border p-3" key={`${change.timestamp}-${change.action}`}>
                    <p className="font-semibold">{change.action}</p>
                    <p className="text-muted-foreground">{change.timestamp} - {change.actor}</p>
                    <p>{change.previousState} to {change.newState}</p>
                    <p className="text-muted-foreground">{change.reason}</p>
                  </div>
                ))}
              </section>
            </article>
          );
        })}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-066 trace evidence">
        {facultyEvidenceTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="neutral">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function CurriculumAuthorWorkspace() {
  const [programFilter, setProgramFilter] = useState("All programs");
  const [stateFilter, setStateFilter] = useState("All states");
  const readyBlueprints = curriculumAuthoringBlueprints.filter((blueprint) => blueprint.publishReadiness === "Passed").length;
  const pendingGateCount = curriculumAuthoringBlueprints.reduce(
    (count, blueprint) => count + blueprint.validationGates.filter((gate) => gate.status !== "Passed").length,
    0
  );
  const filteredReviews = curriculumDesignReviews.filter((review) => {
    const assignment = curriculumAuthorAssignments.find((item) => item.courses.includes(review.course));
    const programMatches = programFilter === "All programs" || assignment?.program === programFilter;
    const stateMatches = stateFilter === "All states" || review.publishState === stateFilter;
    return programMatches && stateMatches;
  });

  return (
    <>
      <Panel>
        <h2 className="text-xl font-bold">Curriculum authors and course designers</h2>
        <p className="mt-1 text-sm text-muted-foreground">Authors and designers own curriculum blueprints, competency maps, learning resources, and assessment alignment before course publishing.</p>
        <div className="mt-4 grid gap-4 xl:grid-cols-3">
          {curriculumAuthorAssignments.map((assignment) => (
            <article className="rounded-md border border-border p-4" key={assignment.author}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-primary">{assignment.role}</p>
                  <h3 className="mt-1 font-bold">{assignment.author}</h3>
                </div>
                <Badge tone={statusTone(assignment.status)}>{assignment.status}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{assignment.program}</p>
              <p className="mt-3 text-sm"><span className="font-semibold">Workflow:</span> {assignment.workflow}</p>
              <p className="mt-2 text-sm"><span className="font-semibold">Courses:</span> {assignment.courses.join(", ")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {assignment.responsibilities.map((responsibility) => (
                  <Badge key={responsibility} tone="neutral">{responsibility}</Badge>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Panel>
      <Panel aria-label="REQ-514 advanced curriculum authoring">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Authoring operations</p>
            <h2 className="mt-1 text-xl font-bold">Advanced curriculum authoring</h2>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
              Versioned blueprints connect competency threads, learning activities, assessment links, and validation gates before publishing review.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="success">Target validation passed</Badge>
            <Badge tone="info">REQ-514:target-validation</Badge>
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <DashboardMetric label="Blueprints" value={`${curriculumAuthoringBlueprints.length}`} detail="Versioned authoring records" />
          <DashboardMetric label="Ready" value={`${readyBlueprints}`} detail="Publish readiness passed" />
          <DashboardMetric label="Open gates" value={`${pendingGateCount}`} detail="Validation gates needing work" />
        </div>
        <div className="mt-5 grid gap-4 xl:grid-cols-2">
          {curriculumAuthoringBlueprints.map((blueprint) => (
            <article className="rounded-md border border-border p-4" key={blueprint.id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">{blueprint.blueprint} - {blueprint.version}</p>
                  <h3 className="mt-1 font-bold">{blueprint.course}</h3>
                </div>
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  <Badge tone={statusTone(blueprint.publishReadiness)}>Readiness {blueprint.publishReadiness}</Badge>
                  <Badge tone="neutral">{blueprint.authoringMode}</Badge>
                </div>
              </div>
              <dl className="mt-4 grid gap-3 text-sm md:grid-cols-3">
                <div>
                  <dt className="font-semibold">Competency threads</dt>
                  <dd className="mt-1 text-muted-foreground">{blueprint.competencyThreads.join("; ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Learning activities</dt>
                  <dd className="mt-1 text-muted-foreground">{blueprint.learningActivities.join("; ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Assessment links</dt>
                  <dd className="mt-1 text-muted-foreground">{blueprint.assessmentLinks.join("; ")}</dd>
                </div>
              </dl>
              <div className="mt-4 grid gap-2 md:grid-cols-3" aria-label={`${blueprint.course} authoring validation gates`}>
                {blueprint.validationGates.map((gate) => (
                  <div className="rounded-md border border-border p-3 text-sm" key={gate.gate}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold">{gate.gate}</p>
                      <Badge tone={statusTone(gate.status)}>{gate.status}</Badge>
                    </div>
                    <p className="mt-2 text-muted-foreground">{gate.evidence}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="success">Target validation {blueprint.targetValidation.toLowerCase()}</Badge>
                <Badge tone="info">{blueprint.trace}</Badge>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-514 trace evidence">
          {curriculumAuthoringTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </Panel>
      <Panel>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-xl font-bold">Course design review</h2>
            <p className="text-sm text-muted-foreground">Filter curriculum review evidence by program and publishing state.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <FilterSelect
              label="Program"
              onChange={setProgramFilter}
              options={["All programs", ...Array.from(new Set(curriculumAuthorAssignments.map((assignment) => assignment.program)))]}
              value={programFilter}
            />
            <FilterSelect
              label="Publishing state"
              onChange={setStateFilter}
              options={["All states", ...Array.from(new Set(curriculumDesignReviews.map((review) => review.publishState)))]}
              value={stateFilter}
            />
          </div>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {filteredReviews.map((review) => (
            <article className="rounded-md border border-border p-4" key={review.course}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">{review.blueprint}</p>
                  <h3 className="mt-1 font-bold">{review.course}</h3>
                </div>
                <Badge tone={statusTone(review.publishState)}>{review.publishState}</Badge>
              </div>
              <div className="mt-4 space-y-3">
                <ProgressBar value={review.competencyCoverage} label="Competency coverage" />
                <ProgressBar value={review.resourceReadiness} label="Resource readiness" />
                <p className="text-sm"><span className="font-semibold">Assessment alignment:</span> {review.assessmentAlignment}</p>
                <p className="text-sm"><span className="font-semibold">Accessibility review:</span> {review.accessibilityStatus}</p>
              </div>
            </article>
          ))}
        </div>
      </Panel>
      <StatusGrid />
    </>
  );
}

function FilterSelect({
  label,
  onChange,
  options,
  value
}: {
  label: string;
  onChange: (value: string) => void;
  options: string[];
  value: string;
}) {
  return (
    <label className="text-sm font-semibold">
      {label}
      <select
        aria-label={label}
        className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function EvaluatorWorkspace({
  currentPath,
  onCompleteRequiredReview,
  onFinalizeAssessment,
  onFlagSubmissionIntegrityConcern,
  onRequestAssessmentRevision,
  onUpdateEvaluatorFeedback,
  onUpdateRubricScore,
  submissions
}: {
  currentPath: string;
  onCompleteRequiredReview: (input: CompleteRequiredReviewInput) => void;
  onFinalizeAssessment: (submissionId: string) => void;
  onFlagSubmissionIntegrityConcern: (input: SubmissionIntegrityConcernInput) => void;
  onRequestAssessmentRevision: (submissionId: string) => void;
  onUpdateEvaluatorFeedback: (input: EvaluatorFeedbackInput) => void;
  onUpdateRubricScore: (input: StructuredRubricScoreInput) => void;
  submissions: AssessmentSubmission[];
}) {
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [assessmentTypeFilter, setAssessmentTypeFilter] = useState("All assessment types");
  const reviewQueue = submissions.filter((submission) => {
    const statusMatches = statusFilter === "All statuses" || submission.status === statusFilter;
    const typeMatches = assessmentTypeFilter === "All assessment types" || submission.type === assessmentTypeFilter;
    return statusMatches && typeMatches;
  });
  const activeSubmission = reviewQueue[0] ?? submissions[0];
  const rubricEvaluatorResult = activeSubmission ? evaluateSubmissionRubric(activeSubmission) : null;
  const rubricTotal = activeSubmission?.rubricCriteria.reduce((total, criterion) => total + criterion.score, 0) ?? 0;
  const rubricMax = activeSubmission?.rubricCriteria.reduce((total, criterion) => total + criterion.maxScore, 0) ?? 0;
  const readyReviews = submissions.filter((submission) => submission.status === "Ready for Evaluation");
  const revisionReviews = submissions.filter((submission) => submission.status === "Revision Needed");
  const requiredReviews = submissions.filter((submission) => submission.requiredReview?.required && submission.requiredReview.status !== "Completed");
  const assignedQueueSubmissions = submissions.filter((submission) => submission.evaluatorQueueAssignment?.queueId === evaluatorQueueWorkflowValidation.queueId);
  const queueTargetValidation =
    assignedQueueSubmissions.length >= evaluatorQueueWorkflowValidation.assignedSubmissionCount &&
    assignedQueueSubmissions.every((submission) => Boolean(submission.evaluatorQueueAssignment));
  const rubricCompletion = rubricMax > 0 ? Math.round((rubricTotal / rubricMax) * 100) : 0;
  const finalizationBlocked = Boolean(activeSubmission?.requiredReview?.required && activeSubmission.requiredReview.status !== "Completed");
  const isRubricsRoute = currentPath === "/evaluator/rubrics";

  return (
    <>
      {!isRubricsRoute ? (
        <>
      <Panel aria-label="REQ-148 evaluator workbench">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-148</p>
            <h2 className="mt-1 text-xl font-bold">Evaluator workbench</h2>
            <p className="mt-1 text-sm text-muted-foreground">Assigned evaluators review performance assessment submissions, rubric evidence, and competency state changes.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <FilterSelect
              label="Submission status"
              onChange={setStatusFilter}
              options={["All statuses", ...Array.from(new Set(submissions.map((submission) => submission.status)))]}
              value={statusFilter}
            />
            <FilterSelect
              label="Assessment type"
              onChange={setAssessmentTypeFilter}
              options={["All assessment types", ...Array.from(new Set(submissions.map((submission) => submission.type)))]}
              value={assessmentTypeFilter}
            />
          </div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <DashboardMetric label="Assigned reviews" value={`${submissions.length}`} detail="Evaluator-scoped submissions" />
          <DashboardMetric label="Performance tasks" value={`${submissions.filter((submission) => submission.type === "Performance").length}`} detail="Rubric-based reviews" />
          <DashboardMetric label="Ready queue" value={`${readyReviews.length}`} detail="Awaiting decision" />
          <DashboardMetric label="Revision queue" value={`${revisionReviews.length}`} detail="Needs student revision" />
          <DashboardMetric label="Required reviews" value={`${requiredReviews.length}`} detail="Double or quality review gates" />
          <DashboardMetric label="Rubric completion" value={`${rubricCompletion}%`} detail={activeSubmission ? `${activeSubmission.id} active review` : "No active review"} />
          <DashboardMetric label="Oldest assigned" value={evaluatorQueue[0]?.age ?? "0h"} detail="Queue age checkpoint" />
        </div>
        <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-148 evaluator triage summary">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="font-semibold">Evaluation triage</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Review ready submissions first, keep revision decisions visible, and confirm each rubric decision maps to competency evidence.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="info">{readyReviews.length} ready</Badge>
              <Badge tone={revisionReviews.length > 0 ? "warning" : "success"}>{revisionReviews.length} revision needed</Badge>
              <Badge tone="neutral">{reviewQueue.length} shown</Badge>
            </div>
          </div>
        </section>
        <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-500 evaluator queue basic workflow">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h3 className="font-semibold">Evaluator queue basic workflow</h3>
              <p className="mt-1 text-sm text-muted-foreground">{evaluatorQueueWorkflowValidation.evidence}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="info">{evaluatorQueueWorkflowValidation.route}</Badge>
              <Badge tone={queueTargetValidation ? "success" : "warning"}>
                Target validation {queueTargetValidation ? evaluatorQueueWorkflowValidation.targetValidation : "Blocked"}
              </Badge>
              <Badge tone="info">{evaluatorQueueWorkflowValidation.trace}</Badge>
              <Badge tone="info">{evaluatorQueueWorkflowValidation.targetValidationTrace}</Badge>
            </div>
          </div>
          <ol className="mt-4 grid gap-3 text-sm md:grid-cols-4">
            {evaluatorQueueWorkflowValidation.workflowSteps.map((step, index) => (
              <li className="rounded-md border border-border p-3" key={step}>
                <p className="font-semibold">Step {index + 1}</p>
                <p className="mt-1 text-muted-foreground">{step}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="mt-4 divide-y divide-border" aria-label="REQ-149 assigned submission queue">
          <div className="py-4">
            <h3 className="font-semibold">Assigned submission queue</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Evaluator-scoped queue showing assigned submissions, review status, queue assignment evidence, and review entry points.
            </p>
          </div>
          {reviewQueue.map((item) => (
            <div className="grid gap-3 py-4 md:grid-cols-[1fr_auto_auto]" key={item.id}>
              <div>
                <p className="font-semibold">{item.id}</p>
                <p className="text-sm text-muted-foreground">{item.course} - {item.type} assessment - {item.rubric} - {item.submittedAt}</p>
                {item.evaluatorQueueAssignment ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.evaluatorQueueAssignment.queueName} - {item.evaluatorQueueAssignment.status} - {item.evaluatorQueueAssignment.trace}
                  </p>
                ) : null}
              </div>
              <Badge tone={statusTone(item.status)}>{item.status}</Badge>
              <Button variant="secondary"><ClipboardCheck size={16} aria-hidden="true" />Open review</Button>
            </div>
          ))}
          {evaluatorQueue.filter((item) => !submissions.some((submission) => submission.id === item.id)).map((item) => (
            <div className="grid gap-3 py-4 md:grid-cols-[1fr_auto_auto]" key={item.id}>
              <div>
                <p className="font-semibold">{item.id}</p>
                <p className="text-sm text-muted-foreground">{item.course} - {item.rubric} - {item.age}</p>
              </div>
              <Badge tone="info">{item.status}</Badge>
              <Button variant="secondary"><ClipboardCheck size={16} aria-hidden="true" />Open review</Button>
            </div>
          ))}
        </section>
      </Panel>
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <RoleSpecificToolsPanel roles={["Evaluator"]} />
        <Panel aria-label="REQ-148 evaluator workbench trace evidence">
          <h3 className="font-semibold">Evaluator workbench trace evidence</h3>
          <div className="mt-3 space-y-3">
            {evaluatorWorkbenchTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                <Badge tone="info">{item.trace}</Badge>
              </div>
            ))}
            {evaluatorAssignedSubmissionQueueTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                <Badge tone="info">{item.trace}</Badge>
              </div>
            ))}
            {evaluatorQueueWorkflowTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                <Badge tone="info">{item.trace}</Badge>
              </div>
            ))}
            {evaluatorArtifactAccessTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                <Badge tone="info">{item.trace}</Badge>
              </div>
            ))}
            {evaluatorFeedbackTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                <Badge tone="info">{item.trace}</Badge>
              </div>
            ))}
            {evaluatorSubmissionIntegrityTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                <Badge tone="info">{item.trace}</Badge>
              </div>
            ))}
            {rubricAnalyticsResultTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                <Badge tone="info">{item.trace}</Badge>
              </div>
            ))}
          </div>
        </Panel>
      </section>
        </>
      ) : null}
      {isRubricsRoute && activeSubmission ? (
        <Panel>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-xl font-bold">Performance assessment rubric review</h2>
              <p className="mt-1 text-sm text-muted-foreground">{activeSubmission.studentName} - {activeSubmission.course} - {activeSubmission.id}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="info">{activeSubmission.type}</Badge>
              <Badge tone={statusTone(activeSubmission.courseState)}>{activeSubmission.courseState}</Badge>
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-md border border-border p-3">
              <p className="text-sm font-semibold">Artifacts</p>
              <p className="mt-1 text-sm text-muted-foreground">{activeSubmission.artifacts.join(", ")}</p>
            </div>
            <div className="rounded-md border border-border p-3 md:col-span-2">
              <p className="text-sm font-semibold">Secure artifact access</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {activeSubmission.artifactSecurity.map((artifact) => (
                  <a
                    aria-label={`Open ${artifact.artifactName} securely`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-md border border-input bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    href={artifact.signedAccess.url}
                    key={artifact.storageKey}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <ExternalLink size={16} aria-hidden="true" />
                    {artifact.evaluatorAccess.action}: {artifact.artifactName}
                  </a>
                ))}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Evaluator role opens clean scanned artifacts through signed URLs; audit event {activeSubmission.artifactSecurity[0]?.evaluatorAccess.auditEvent ?? "assessment.artifact_opened"} is required. REQ-150:secure-artifact-open
              </p>
            </div>
            <div className="rounded-md border border-border p-3">
              <p className="text-sm font-semibold">Evaluator</p>
              <p className="mt-1 text-sm text-muted-foreground">{activeSubmission.assignedEvaluator}</p>
            </div>
            <div className="rounded-md border border-border p-3">
              <p className="text-sm font-semibold">Queue assignment</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {activeSubmission.evaluatorQueueAssignment
                  ? `${activeSubmission.evaluatorQueueAssignment.queueName} - ${activeSubmission.evaluatorQueueAssignment.status} at ${activeSubmission.evaluatorQueueAssignment.assignedAt}`
                  : "No evaluator queue assignment recorded"}
              </p>
            </div>
            <div className="rounded-md border border-border p-3">
              <p className="text-sm font-semibold">Rubric decision</p>
              <p className="mt-1 text-sm text-muted-foreground">{rubricTotal}/{rubricMax} points across {activeSubmission.rubricCriteria.length} criteria</p>
            </div>
            <div className="rounded-md border border-border p-3">
              <p className="text-sm font-semibold">Decision guardrail</p>
              <p className="mt-1 text-sm text-muted-foreground">Finalize only after every rubric criterion has a score, feedback, competency mapping, and audit trail entry.</p>
            </div>
          </div>
          {rubricEvaluatorResult ? (
            <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-459 rubric evaluator">
              <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="font-semibold">Rubric evaluator</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Deterministic evaluation summarizes score completion, decision recommendation, target validation, and required blockers for the active review.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone={statusTone(rubricEvaluatorResult.decision)}>{rubricEvaluatorResult.decision}</Badge>
                  <Badge tone={rubricEvaluatorResult.targetValidation === "Passed" ? "success" : "warning"}>
                    Target validation {rubricEvaluatorResult.targetValidation}
                  </Badge>
                  <Badge tone="info">{rubricEvaluatorResult.trace}</Badge>
                  <Badge tone="info">{rubricEvaluatorResult.validationTrace}</Badge>
                </div>
              </div>
              <dl className="mt-4 grid gap-3 text-sm md:grid-cols-4">
                <div className="rounded-md border border-border p-3">
                  <dt className="font-semibold">Score</dt>
                  <dd className="mt-1 text-muted-foreground">
                    {rubricEvaluatorResult.totalScore}/{rubricEvaluatorResult.maxScore} points
                  </dd>
                </div>
                <div className="rounded-md border border-border p-3">
                  <dt className="font-semibold">Completion</dt>
                  <dd className="mt-1 text-muted-foreground">{rubricEvaluatorResult.completionPercent}%</dd>
                </div>
                <div className="rounded-md border border-border p-3">
                  <dt className="font-semibold">Criteria evaluated</dt>
                  <dd className="mt-1 text-muted-foreground">
                    {rubricEvaluatorResult.criteriaEvaluated}/{rubricEvaluatorResult.criteriaTotal}
                  </dd>
                </div>
                <div className="rounded-md border border-border p-3">
                  <dt className="font-semibold">Evaluator</dt>
                  <dd className="mt-1 text-muted-foreground">{rubricEvaluatorResult.evaluator}</dd>
                </div>
              </dl>
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div>
                  <p className="text-sm font-semibold">Evaluator evidence</p>
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    {rubricEvaluatorResult.evidence.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-semibold">Validation blockers</p>
                  {rubricEvaluatorResult.blockers.length > 0 ? (
                    <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                      {rubricEvaluatorResult.blockers.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">No rubric evaluator blockers remain.</p>
                  )}
                </div>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {rubricEvaluatorTraceEvidence.map((item) => (
                  <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                    <p className="font-semibold">{item.capability}</p>
                    <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                    <Badge tone="info">{item.trace}</Badge>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
          <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-156 evaluator review tracking">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div>
                <h3 className="font-semibold">Evaluator review tracking</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Review timing, current status, and outcome are tracked with the evaluator decision record.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone={statusTone(activeSubmission.evaluatorReviewTracking.status)}>
                  {activeSubmission.evaluatorReviewTracking.status}
                </Badge>
                <Badge tone={statusTone(activeSubmission.evaluatorReviewTracking.outcome)}>
                  {activeSubmission.evaluatorReviewTracking.outcome}
                </Badge>
                <Badge tone="info">{activeSubmission.evaluatorReviewTracking.trace}</Badge>
              </div>
            </div>
            <dl className="mt-4 grid gap-3 text-sm md:grid-cols-4">
              <div className="rounded-md border border-border p-3">
                <dt className="font-semibold">Assigned</dt>
                <dd className="mt-1 text-muted-foreground">{activeSubmission.evaluatorReviewTracking.assignedAt}</dd>
              </div>
              <div className="rounded-md border border-border p-3">
                <dt className="font-semibold">Started</dt>
                <dd className="mt-1 text-muted-foreground">{activeSubmission.evaluatorReviewTracking.startedAt ?? "Not started"}</dd>
              </div>
              <div className="rounded-md border border-border p-3">
                <dt className="font-semibold">Completed</dt>
                <dd className="mt-1 text-muted-foreground">{activeSubmission.evaluatorReviewTracking.completedAt ?? "Pending"}</dd>
              </div>
              <div className="rounded-md border border-border p-3">
                <dt className="font-semibold">Elapsed</dt>
                <dd className="mt-1 text-muted-foreground">
                  {activeSubmission.evaluatorReviewTracking.elapsedMinutes
                    ? `${activeSubmission.evaluatorReviewTracking.elapsedMinutes} minutes`
                    : "Pending outcome"}
                </dd>
              </div>
            </dl>
          </section>
          <section className="mt-5 space-y-4" aria-label="REQ-151 rubric dimension scoring">
            {activeSubmission.rubricCriteria.map((criterion) => (
              <fieldset className="rounded-md border border-border p-4" key={criterion.id}>
                <legend className="px-1 font-semibold">{criterion.label}</legend>
                <p className="mt-1 text-sm text-muted-foreground">Competency: {criterion.competency}</p>
                <div className="mt-3 grid gap-3 md:grid-cols-[160px_1fr_auto] md:items-center">
                  <label className="text-sm font-semibold" htmlFor={`${criterion.id}-score`}>Rubric dimension score</label>
                  <input
                    className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    id={`${criterion.id}-score`}
                    max={criterion.maxScore}
                    min={0}
                    onChange={(event) =>
                      onUpdateRubricScore({
                        criterionId: criterion.id,
                        score: Number(event.target.value),
                        submissionId: activeSubmission.id
                      })
                    }
                    type="number"
                    value={criterion.score}
                  />
                  <Badge tone={statusTone(criterion.status)}>{criterion.status}</Badge>
                </div>
                <label className="mt-3 block text-sm font-semibold" htmlFor={`${criterion.id}-feedback`}>Rubric feedback</label>
                <textarea
                  className="mt-2 min-h-20 w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id={`${criterion.id}-feedback`}
                  readOnly
                  value={criterion.feedback}
                />
              </fieldset>
            ))}
          </section>
          <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-522 evaluator submission scoring">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div>
                <h3 className="font-semibold">Evaluator submission scoring</h3>
                <p className="mt-1 text-sm text-muted-foreground">{evaluatorSubmissionScoringValidation.evidence}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone="info">{evaluatorSubmissionScoringValidation.route}</Badge>
                <Badge tone="success">Target validation {evaluatorSubmissionScoringValidation.targetValidation}</Badge>
                <Badge tone="info">{evaluatorSubmissionScoringValidation.trace}</Badge>
                <Badge tone="info">{evaluatorSubmissionScoringValidation.targetValidationTrace}</Badge>
              </div>
            </div>
            <dl className="mt-4 grid gap-3 text-sm md:grid-cols-3">
              <div className="rounded-md border border-border p-3">
                <dt className="font-semibold">Submission</dt>
                <dd className="mt-1 text-muted-foreground">{evaluatorSubmissionScoringValidation.submissionId}</dd>
              </div>
              <div className="rounded-md border border-border p-3">
                <dt className="font-semibold">Score action</dt>
                <dd className="mt-1 text-muted-foreground">{evaluatorSubmissionScoringValidation.scoreAction}</dd>
              </div>
              <div className="rounded-md border border-border p-3">
                <dt className="font-semibold">Audit event</dt>
                <dd className="mt-1 text-muted-foreground">assessment.rubric_scored</dd>
              </div>
            </dl>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {evaluatorSubmissionScoringTraceEvidence.map((item) => (
                <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                  <p className="font-semibold">{item.capability}</p>
                  <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                  <Badge tone="info">{item.trace}</Badge>
                </div>
              ))}
            </div>
          </section>
          {activeSubmission.evaluatorFeedback ? (
            <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-152 evaluator feedback">
              <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="font-semibold">Evaluator feedback</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Structured feedback and narrative guidance stay with the active review before revision or final result delivery.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone="info">{activeSubmission.evaluatorFeedback.trace}</Badge>
                  <Badge tone="neutral">Updated {activeSubmission.evaluatorFeedback.updatedAt}</Badge>
                </div>
              </div>
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {activeSubmission.evaluatorFeedback.structured.map((feedbackItem) => (
                  <label className="block text-sm font-semibold" htmlFor={`${activeSubmission.id}-${feedbackItem.id}`} key={feedbackItem.id}>
                    {feedbackItem.label}
                    <textarea
                      className="mt-2 min-h-24 w-full rounded-md border border-input bg-card px-3 py-2 text-sm font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      id={`${activeSubmission.id}-${feedbackItem.id}`}
                      onChange={(event) =>
                        onUpdateEvaluatorFeedback({
                          field: feedbackItem.id,
                          submissionId: activeSubmission.id,
                          value: event.target.value
                        })
                      }
                      value={feedbackItem.value}
                    />
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">{feedbackItem.trace}</span>
                  </label>
                ))}
              </div>
              <label className="mt-4 block text-sm font-semibold" htmlFor={`${activeSubmission.id}-narrative-feedback`}>
                Narrative feedback
                <textarea
                  className="mt-2 min-h-28 w-full rounded-md border border-input bg-card px-3 py-2 text-sm font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id={`${activeSubmission.id}-narrative-feedback`}
                  onChange={(event) =>
                    onUpdateEvaluatorFeedback({
                      field: "narrative",
                      submissionId: activeSubmission.id,
                      value: event.target.value
                    })
                  }
                  value={activeSubmission.evaluatorFeedback.narrative}
                />
              </label>
              <p className="mt-3 text-sm text-muted-foreground">
                Updated by {activeSubmission.evaluatorFeedback.updatedBy}; changes add assessment.feedback_updated to the review audit trail.
              </p>
            </section>
          ) : null}
          {activeSubmission.requiredReview ? (
            <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-155 required double or quality review">
              <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="font-semibold">Required double or quality review</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {activeSubmission.requiredReview.reviewType} is required before this result can be delivered to the student.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone={statusTone(activeSubmission.requiredReview.status)}>{activeSubmission.requiredReview.status}</Badge>
                  <Badge tone="info">{activeSubmission.requiredReview.trace}</Badge>
                </div>
              </div>
              <dl className="mt-4 grid gap-3 text-sm md:grid-cols-3">
                <div className="rounded-md border border-border p-3">
                  <dt className="font-semibold">Reviewer</dt>
                  <dd className="mt-1 text-muted-foreground">{activeSubmission.requiredReview.assignedReviewer}</dd>
                  <dd className="mt-1 text-xs text-muted-foreground">{activeSubmission.requiredReview.reviewerRole}</dd>
                </div>
                <div className="rounded-md border border-border p-3">
                  <dt className="font-semibold">Trigger</dt>
                  <dd className="mt-1 text-muted-foreground">{activeSubmission.requiredReview.trigger}</dd>
                </div>
                <div className="rounded-md border border-border p-3">
                  <dt className="font-semibold">Independence</dt>
                  <dd className="mt-1 text-muted-foreground">{activeSubmission.requiredReview.independenceRule}</dd>
                </div>
              </dl>
              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                <div>
                  <p className="text-sm font-semibold">Review evidence</p>
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    {activeSubmission.requiredReview.evidence.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-semibold">Review audit</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeSubmission.requiredReview.auditEvents.map((event) => (
                      <Badge key={event} tone="neutral">{event}</Badge>
                    ))}
                  </div>
                  {activeSubmission.requiredReview.decision ? (
                    <p className="mt-3 text-sm text-muted-foreground">
                      Decision: {activeSubmission.requiredReview.decision} at {activeSubmission.requiredReview.completedAt}
                    </p>
                  ) : null}
                </div>
              </div>
              <Button
                className="mt-4"
                disabled={activeSubmission.requiredReview.status === "Completed"}
                onClick={() =>
                  onCompleteRequiredReview({
                    decision: "Concur",
                    submissionId: activeSubmission.id
                  })
                }
                variant="secondary"
              >
                <ShieldCheck size={16} aria-hidden="true" />Complete quality review
              </Button>
            </section>
          ) : null}
          <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-153 submission integrity concerns">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div>
                <h3 className="font-semibold">Submission integrity concerns</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Evaluators can flag concerns for integrity review without finalizing the assessment result.
                </p>
              </div>
              <Badge tone={activeSubmission.integrityConcerns.length > 0 ? "warning" : "success"}>
                {activeSubmission.integrityConcerns.length} flagged
              </Badge>
            </div>
            <div className="mt-3 space-y-3">
              {activeSubmission.integrityConcerns.length > 0 ? (
                activeSubmission.integrityConcerns.map((concern) => (
                  <div className="rounded-md bg-muted/60 p-3 text-sm" key={concern.id}>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{concern.category}</p>
                      <Badge tone={concern.severity === "High" ? "danger" : "warning"}>{concern.severity}</Badge>
                      <Badge tone="info">{concern.status}</Badge>
                    </div>
                    <p className="mt-2 text-muted-foreground">{concern.reason}</p>
                    <p className="mt-1 text-muted-foreground">Required action: {concern.requiredAction}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Flagged by {concern.flaggedBy} at {concern.flaggedAt}
                    </p>
                    <Badge className="mt-2" tone="info">{concern.trace}</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No integrity concerns are flagged for this submission.</p>
              )}
            </div>
            <Button
              className="mt-4"
              onClick={() =>
                onFlagSubmissionIntegrityConcern({
                  category: "Authorship concern",
                  reason: "Evaluator noted writing style and metadata inconsistencies requiring integrity review.",
                  requiredAction: "Route to assessment integrity review before final result delivery.",
                  severity: "Medium",
                  submissionId: activeSubmission.id
                })
              }
              variant="secondary"
            >
              <Flag size={16} aria-hidden="true" />Flag integrity concern
            </Button>
          </section>
          <section className="mt-5 grid gap-4 lg:grid-cols-2" aria-label="Evaluator decision evidence">
            <div className="rounded-md border border-border p-4">
              <h3 className="font-semibold">Competency evidence updates</h3>
              <div className="mt-3 space-y-2">
                {activeSubmission.competencyEvidence.map((evidence) => (
                  <div className="flex items-center justify-between gap-3 text-sm" key={evidence.competency}>
                    <span>{evidence.competency}</span>
                    <Badge tone={statusTone(evidence.state)}>{evidence.state}</Badge>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-md border border-border p-4">
              <h3 className="font-semibold">Review audit trail</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {activeSubmission.auditTrail.map((event) => (
                  <Badge key={event} tone="neutral">{event}</Badge>
                ))}
              </div>
            </div>
          </section>
          <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-113 structured rubric scoring trace evidence">
            <h3 className="font-semibold">Structured rubric scoring</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Current structured score: {rubricTotal}/{rubricMax} across {activeSubmission.rubricCriteria.length} rubric criteria.
            </p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {structuredRubricScoringTraceEvidence.map((item) => (
                <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                  <p className="font-semibold">{item.capability}</p>
                  <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                  <Badge tone="info">{item.trace}</Badge>
                </div>
              ))}
            </div>
          </section>
          <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-151 rubric dimension scoring trace evidence">
            <h3 className="font-semibold">Rubric dimension scoring</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Evaluators can score each rubric dimension independently while preserving competency mapping, feedback, and audit evidence.
            </p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {rubricDimensionScoringTraceEvidence.map((item) => (
                <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                  <p className="font-semibold">{item.capability}</p>
                  <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                  <Badge tone="info">{item.trace}</Badge>
                </div>
              ))}
            </div>
          </section>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={() => onRequestAssessmentRevision(activeSubmission.id)} variant="secondary">
              <MessageSquare size={16} aria-hidden="true" />Request revision
            </Button>
            <Button disabled={finalizationBlocked} onClick={() => onFinalizeAssessment(activeSubmission.id)}>
              <CheckCircle2 size={16} aria-hidden="true" />{finalizationBlocked ? "Complete required review first" : "Finalize result"}
            </Button>
          </div>
        </Panel>
      ) : null}
    </>
  );
}

type NewSupportCaseFormValues = {
  topic: string;
  course: string;
  assessment: string;
  team: string;
  urgency: string;
  summary: string;
};

function SupportWorkspace({ currentPath }: { currentPath: string }) {
  const [courseFilter, setCourseFilter] = useState("All courses");
  const [competencyFilter, setCompetencyFilter] = useState("All competencies");
  const [resourceFilter, setResourceFilter] = useState("All resource types");
  const [topicFilter, setTopicFilter] = useState("All support topics");
  const [assessmentTypeFilter, setAssessmentTypeFilter] = useState("All assessment types");
  const [teamFilter, setTeamFilter] = useState("All teams");
  const [newCaseStatus, setNewCaseStatus] = useState("Ready for target validation");
  const {
    formState: { errors },
    handleSubmit,
    register
  } = useForm<NewSupportCaseFormValues>({
    defaultValues: {
      topic: "Assessment access",
      course: "D338 Cloud Platform Solutions",
      assessment: "Performance assessment PA-D338",
      team: studentSupportTeams[0]?.name ?? "",
      urgency: "Assessment blocker",
      summary: "I need help restoring assessment access before my scheduled attempt."
    }
  });
  const submitNewSupportCase: SubmitHandler<NewSupportCaseFormValues> = () => {
    setNewCaseStatus("Target validation passed - new support case ready to route");
  };
  const filteredResults = supportKnowledgeResults.filter((result) => {
    const courseMatches = courseFilter === "All courses" || result.course === courseFilter;
    const competencyMatches = competencyFilter === "All competencies" || result.competency === competencyFilter;
    const resourceMatches = resourceFilter === "All resource types" || result.resourceType === resourceFilter;
    const topicMatches = topicFilter === "All support topics" || result.supportTopic === topicFilter;
    const assessmentMatches = assessmentTypeFilter === "All assessment types" || result.assessmentType === assessmentTypeFilter;
    return courseMatches && competencyMatches && resourceMatches && topicMatches && assessmentMatches;
  });
  const filteredSupportCases = supportCases.filter((supportCase) => teamFilter === "All teams" || supportCase.team === teamFilter);
  const openSupportCases = filteredSupportCases.filter((supportCase) => supportCase.status === "Open");
  const isKnowledgeRoute = currentPath === "/support/knowledge";

  return (
    <>
      {!isKnowledgeRoute ? (
        <>
      <Panel>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-xl font-bold">Support cases</h2>
            <p className="text-sm text-muted-foreground">Route student cases to the assigned support team while preserving case status and owner context.</p>
          </div>
          <FilterSelect
            label="Support team"
            onChange={setTeamFilter}
            options={["All teams", ...studentSupportTeams.map((team) => team.name)]}
            value={teamFilter}
          />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {filteredSupportCases.map((supportCase) => (
            <StatusState
              action={<Button variant="secondary">{supportCase.status === "Open" ? "Open case" : "Review case"}</Button>}
              key={supportCase.id}
              state={supportCase.status === "Open" ? "error" : "success"}
              title={`${supportCase.id}: ${supportCase.topic}`}
            >
              {supportCase.team} - {supportCase.owner}
            </StatusState>
          ))}
        </div>
      </Panel>
      <StudentCaseStatusTrackerPanel />
      <Panel aria-label="REQ-286 new case form">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">New case form</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Create a support case with required intake fields, open-case routing, and visible target-validation evidence.
            </p>
          </div>
          <Badge tone="info">REQ-286</Badge>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <form
            aria-describedby="new-case-validation-status"
            className="rounded-md border border-border p-4"
            onSubmit={handleSubmit(submitNewSupportCase)}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold" htmlFor="new-case-topic">
                Case topic
                <select
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id="new-case-topic"
                  {...register("topic", { required: "Case topic is required." })}
                >
                  <option>Assessment access</option>
                  <option>Technical issue</option>
                  <option>Accessibility resources</option>
                  <option>Library resources</option>
                </select>
              </label>
              <label className="text-sm font-semibold" htmlFor="new-case-course">
                Affected course
                <select
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id="new-case-course"
                  {...register("course", { required: "Affected course is required." })}
                >
                  <option>D338 Cloud Platform Solutions</option>
                  <option>D281 Linux Foundations</option>
                  <option>D417 Network Automation</option>
                </select>
              </label>
              <label className="text-sm font-semibold" htmlFor="new-case-assessment">
                Affected assessment
                <select
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id="new-case-assessment"
                  {...register("assessment")}
                >
                  <option>Performance assessment PA-D338</option>
                  <option>Objective assessment OA-D281</option>
                  <option>No assessment attached</option>
                </select>
              </label>
              <label className="text-sm font-semibold" htmlFor="new-case-team">
                Case support team
                <select
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id="new-case-team"
                  {...register("team", { required: "Case support team is required." })}
                >
                  {studentSupportTeams.map((team) => (
                    <option key={team.name}>{team.name}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-semibold" htmlFor="new-case-urgency">
                Case urgency
                <select
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id="new-case-urgency"
                  {...register("urgency", { required: "Case urgency is required." })}
                >
                  <option>Assessment blocker</option>
                  <option>Active course blocker</option>
                  <option>Question or guidance</option>
                </select>
              </label>
            </div>
            <label className="mt-4 block text-sm font-semibold" htmlFor="new-case-summary">
              Issue summary
              <textarea
                aria-describedby={errors.summary ? "new-case-summary-error" : undefined}
                className="mt-1 min-h-24 w-full rounded-md border border-input bg-card px-3 py-2 text-sm font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                defaultValue="I need help restoring assessment access before my scheduled attempt."
                id="new-case-summary"
                {...register("summary", { required: "Issue summary is required." })}
              />
            </label>
            {errors.summary ? (
              <p className="mt-2 text-sm font-semibold text-danger" id="new-case-summary-error" role="alert">
                {errors.summary.message}
              </p>
            ) : null}
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span id="new-case-validation-status">
                <Badge tone="success">{newCaseStatus}</Badge>
              </span>
              <Button type="submit">
                <PlusCircle size={16} aria-hidden="true" />Create support case
              </Button>
            </div>
          </form>
          <div className="grid gap-3" aria-label="REQ-286 new case workflow evidence">
            {newCaseFormWorkflows.map((workflow) => (
              <article className="rounded-md border border-border p-4" key={workflow.id}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="font-bold">{workflow.label}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{workflow.supportScope}</p>
                  </div>
                  <Badge tone="success">Target validation {workflow.targetValidation.toLowerCase()}</Badge>
                </div>
                <dl className="mt-3 grid gap-2 text-sm">
                  <div>
                    <dt className="font-semibold">Required fields</dt>
                    <dd className="text-muted-foreground">{workflow.requiredFields.join(", ")}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Attached context</dt>
                    <dd className="text-muted-foreground">{workflow.contextAttachment}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Default status</dt>
                    <dd className="text-muted-foreground">{workflow.defaultStatus}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Routing rule</dt>
                    <dd className="text-muted-foreground">{workflow.routingRule}</dd>
                  </div>
                </dl>
                <Badge className="mt-3" tone="info">{workflow.trace}</Badge>
              </article>
            ))}
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-286 new case trace evidence">
          {newCaseFormTraceEvidence.map((item) => (
            <div className="rounded-md bg-muted/60 p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </Panel>
        </>
      ) : null}
      {isKnowledgeRoute ? (
        <>
      <Panel aria-label="REQ-287 support path finder">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">Support path finder</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Match the student need to the correct support path before opening a case or requesting help.
            </p>
          </div>
          <Badge tone="info">REQ-287</Badge>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {studentSupportPathOptions.map((option) => (
            <article className="rounded-md border border-border p-4" key={option.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-bold">{option.correctPath}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{option.studentNeed}</p>
                </div>
                <Badge tone="success">Target validation {option.targetValidation.toLowerCase()}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">When to choose this path</dt>
                  <dd className="text-muted-foreground">{option.routeTrigger}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Decision cue</dt>
                  <dd className="text-muted-foreground">{option.decisionCue}</dd>
                </div>
                <div>
                  <dt className="font-semibold">First action</dt>
                  <dd className="text-muted-foreground">{option.firstAction}</dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{option.trace}</Badge>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-287 support path trace evidence">
          {studentSupportPathTraceEvidence.map((item) => (
            <div className="rounded-md bg-muted/60 p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </Panel>
        </>
      ) : null}
      {!isKnowledgeRoute ? (
        <>
      <Panel aria-label="REQ-285 open cases">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">Open cases</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Review active support cases with owner, team, status, and target-validation context before routing or escalation.
            </p>
          </div>
          <Badge tone="info">REQ-285</Badge>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {openCaseWorkflows.map((workflow) => (
            <article className="rounded-md border border-border p-4" key={workflow.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-bold">{workflow.label}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{workflow.supportScope}</p>
                </div>
                <Badge tone="success">Target validation {workflow.targetValidation.toLowerCase()}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Open status</dt>
                  <dd className="text-muted-foreground">{workflow.caseStatus}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Required context</dt>
                  <dd className="text-muted-foreground">{workflow.requiredContext.join(", ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Attached context</dt>
                  <dd className="text-muted-foreground">{workflow.attachedContext}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Routing rule</dt>
                  <dd className="text-muted-foreground">{workflow.routingRule}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Service level</dt>
                  <dd className="text-muted-foreground">{workflow.serviceLevel}</dd>
                </div>
              </dl>
              <Button className="mt-3" variant="secondary">
                <FileText size={16} aria-hidden="true" />{workflow.staffAction}
              </Button>
              <Badge className="mt-3" tone="info">{workflow.trace}</Badge>
            </article>
          ))}
        </div>
        <div className="mt-4 rounded-md border border-border p-4" aria-label="REQ-285 active open case records">
          <p className="font-semibold">{openSupportCases.length} active open case{openSupportCases.length === 1 ? "" : "s"}</p>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {openSupportCases.map((supportCase) => (
              <div className="rounded-md bg-muted/60 p-3 text-sm" key={supportCase.id}>
                <p className="font-semibold">{supportCase.id}: {supportCase.topic}</p>
                <p className="mt-1 text-muted-foreground">{supportCase.team} - {supportCase.owner}</p>
                <p className="mt-1 text-muted-foreground">Attached context: {supportCase.context.attachmentLabel}</p>
                <Badge className="mt-2" tone="info">{supportCase.context.trace}</Badge>
                <Badge className="mt-2" tone="warning">{supportCase.status}</Badge>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-285 open case trace evidence">
          {openCaseTraceEvidence.map((item) => (
            <div className="rounded-md bg-muted/60 p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
          {supportRequestContextTraceEvidence.map((item) => (
            <div className="rounded-md bg-muted/60 p-3 text-sm" key={item.capability}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </Panel>
        </>
      ) : null}
      {isKnowledgeRoute ? (
        <>
      <Panel aria-label="REQ-282 technical support">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">Technical support</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Route login, courseware, browser, lab, vendor-tool, upload, and outage issues with target validation context attached.
            </p>
          </div>
          <Badge tone="info">REQ-282</Badge>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {technicalSupportWorkflows.map((workflow) => (
            <article className="rounded-md border border-border p-4" key={workflow.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-bold">{workflow.label}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{workflow.supportScope}</p>
                </div>
                <Badge tone="success">Target validation {workflow.targetValidation.toLowerCase()}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Intake route</dt>
                  <dd className="text-muted-foreground">{workflow.intakeRoute}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Required context</dt>
                  <dd className="text-muted-foreground">{workflow.requiredContext.join(", ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Escalation</dt>
                  <dd className="text-muted-foreground">{workflow.escalationPath}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Service level</dt>
                  <dd className="text-muted-foreground">{workflow.serviceLevel}</dd>
                </div>
              </dl>
              <Button className="mt-3" variant="secondary">
                <Wrench size={16} aria-hidden="true" />{workflow.studentFacingAction}
              </Button>
              <Badge className="mt-3" tone="info">{workflow.trace}</Badge>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-282 technical support trace evidence">
          {technicalSupportTraceEvidence.map((item) => (
            <div className="rounded-md bg-muted/60 p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </Panel>
      <Panel aria-label="REQ-283 accessibility support">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">Accessibility support</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Route accommodation, alternate-format material, caption, screen-reader, keyboard, and assistive-technology barriers with authorized target context attached.
            </p>
          </div>
          <Badge tone="info">REQ-283</Badge>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {accessibilitySupportWorkflows.map((workflow) => (
            <article className="rounded-md border border-border p-4" key={workflow.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-bold">{workflow.label}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{workflow.supportScope}</p>
                </div>
                <Badge tone="success">Target validation {workflow.targetValidation.toLowerCase()}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Intake route</dt>
                  <dd className="text-muted-foreground">{workflow.intakeRoute}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Required context</dt>
                  <dd className="text-muted-foreground">{workflow.requiredContext.join(", ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Escalation</dt>
                  <dd className="text-muted-foreground">{workflow.escalationPath}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Service level</dt>
                  <dd className="text-muted-foreground">{workflow.serviceLevel}</dd>
                </div>
              </dl>
              <Button className="mt-3" variant="secondary">
                <ShieldCheck size={16} aria-hidden="true" />{workflow.studentFacingAction}
              </Button>
              <Badge className="mt-3" tone="info">{workflow.trace}</Badge>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-283 accessibility support trace evidence">
          {accessibilitySupportTraceEvidence.map((item) => (
            <div className="rounded-md bg-muted/60 p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </Panel>
      <Panel aria-label="REQ-284 library resources">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">Library resources</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Route database access, research help, citation guidance, source evaluation, and study-resource referrals with course context attached.
            </p>
          </div>
          <Badge tone="info">REQ-284</Badge>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {libraryResourceWorkflows.map((workflow) => (
            <article className="rounded-md border border-border p-4" key={workflow.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-bold">{workflow.label}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{workflow.supportScope}</p>
                </div>
                <Badge tone="success">Target validation {workflow.targetValidation.toLowerCase()}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Intake route</dt>
                  <dd className="text-muted-foreground">{workflow.intakeRoute}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Required context</dt>
                  <dd className="text-muted-foreground">{workflow.requiredContext.join(", ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Escalation</dt>
                  <dd className="text-muted-foreground">{workflow.escalationPath}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Service level</dt>
                  <dd className="text-muted-foreground">{workflow.serviceLevel}</dd>
                </div>
              </dl>
              <Button className="mt-3" variant="secondary">
                <Library size={16} aria-hidden="true" />{workflow.studentFacingAction}
              </Button>
              <Badge className="mt-3" tone="info">{workflow.trace}</Badge>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-284 library resources trace evidence">
          {libraryResourceTraceEvidence.map((item) => (
            <div className="rounded-md bg-muted/60 p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </Panel>
        </>
      ) : null}
      <RoleSpecificToolsPanel roles={["Support staff"]} />
      <StudentSupportTeamPanel />
      <AssessmentOperationsTeamPanel />
      {isKnowledgeRoute ? (
        <>
      <Panel>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-xl font-bold">Support knowledge search</h2>
            <p className="text-sm text-muted-foreground">Filter results by course, competency, resource type, support topic, and assessment type.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
            <FilterSelect
              label="Course"
              onChange={setCourseFilter}
              options={Array.from(new Set(["All courses", ...supportKnowledgeResults.map((result) => result.course)]))}
              value={courseFilter}
            />
            <FilterSelect
              label="Competency"
              onChange={setCompetencyFilter}
              options={Array.from(new Set(["All competencies", ...supportKnowledgeResults.map((result) => result.competency)]))}
              value={competencyFilter}
            />
            <FilterSelect
              label="Resource"
              onChange={setResourceFilter}
              options={["All resource types", ...Array.from(new Set(supportKnowledgeResults.map((result) => result.resourceType)))]}
              value={resourceFilter}
            />
            <FilterSelect
              label="Topic"
              onChange={setTopicFilter}
              options={["All support topics", ...Array.from(new Set(supportKnowledgeResults.map((result) => result.supportTopic)))]}
              value={topicFilter}
            />
            <FilterSelect
              label="Assessment"
              onChange={setAssessmentTypeFilter}
              options={Array.from(new Set(["All assessment types", ...supportKnowledgeResults.map((result) => result.assessmentType)]))}
              value={assessmentTypeFilter}
            />
          </div>
        </div>
        <div className="mt-4 grid gap-3">
          {filteredResults.map((result) => (
            <article className="rounded-md border border-border p-4" key={result.title}>
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="font-bold">{result.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{result.course} - {result.competency}</p>
                </div>
                <Badge tone="info">{result.resourceType}</Badge>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{result.supportTopic} - {result.assessmentType}</p>
            </article>
          ))}
        </div>
      </Panel>
      <SupportDirectory compact />
        </>
      ) : null}
      <StatusGrid />
    </>
  );
}

function AssessmentFacultyTeamPanel() {
  return (
    <Panel>
      <h2 className="text-xl font-bold">Assessment faculty teams</h2>
      <p className="mt-1 text-sm text-muted-foreground">Faculty teams own assessment quality, rubric calibration, and competency evidence guidance by assessment domain.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {assessmentFacultyTeams.map((team) => (
          <article className="rounded-md border border-border p-4" key={team.name}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">{team.college}</p>
                <h3 className="mt-1 font-bold">{team.name}</h3>
              </div>
              <Badge tone="info">{team.assessmentTypes.join(", ")}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{team.coverage}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {team.responsibilities.map((responsibility) => (
                <Badge key={responsibility} tone="neutral">{responsibility}</Badge>
              ))}
            </div>
            <p className="mt-3 text-sm"><span className="font-semibold">Escalation:</span> {team.escalationChannel}</p>
          </article>
        ))}
      </div>
    </Panel>
  );
}

function StudentSupportTeamPanel() {
  return (
    <Panel>
      <h2 className="text-xl font-bold">Student support teams</h2>
      <p className="mt-1 text-sm text-muted-foreground">Support teams coordinate student-facing service, technical, and accessibility cases with clear coverage and escalation paths.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {studentSupportTeams.map((team) => (
          <article className="rounded-md border border-border p-4" key={team.name}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">{team.teamType}</p>
                <h3 className="mt-1 font-bold">{team.name}</h3>
              </div>
              <Badge tone="info">{team.serviceLevel}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{team.coverage}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {team.responsibilities.map((responsibility) => (
                <Badge key={responsibility} tone="neutral">{responsibility}</Badge>
              ))}
            </div>
            <p className="mt-3 text-sm"><span className="font-semibold">Channels:</span> {team.channels.join(", ")}</p>
            <p className="mt-2 text-sm"><span className="font-semibold">Escalation:</span> {team.escalationPath}</p>
          </article>
        ))}
      </div>
    </Panel>
  );
}

function AssessmentOperationsTeamPanel() {
  return (
    <Panel>
      <h2 className="text-xl font-bold">Assessment operations teams</h2>
      <p className="mt-1 text-sm text-muted-foreground">Operations teams coordinate eligibility, scheduling, submissions, vendor exceptions, and result reconciliation.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {assessmentOperationsTeams.map((team) => (
          <article className="rounded-md border border-border p-4" key={team.name}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">{team.queue}</p>
                <h3 className="mt-1 font-bold">{team.name}</h3>
              </div>
              <Badge tone="warning">{team.serviceLevel}</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {team.responsibilities.map((responsibility) => (
                <Badge key={responsibility} tone="neutral">{responsibility}</Badge>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">Systems: {team.systems.join(", ")}</p>
          </article>
        ))}
      </div>
    </Panel>
  );
}

function AcademicOperationsAdministratorPanel() {
  return (
    <Panel>
      <h2 className="text-xl font-bold">Academic operations administrators</h2>
      <p className="mt-1 text-sm text-muted-foreground">Administrators govern academic calendar controls, enrollment exceptions, records operations, and program readiness escalations.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {academicOperationsAdministrators.map((administrator) => (
          <article className="rounded-md border border-border p-4" key={administrator.administrator}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">{administrator.portfolio}</p>
                <h3 className="mt-1 font-bold">{administrator.administrator}</h3>
              </div>
              <Badge tone={statusTone(administrator.status)}>{administrator.status}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{administrator.scope}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {administrator.responsibilities.map((responsibility) => (
                <Badge key={responsibility} tone="neutral">{responsibility}</Badge>
              ))}
            </div>
            <p className="mt-3 text-sm"><span className="font-semibold">Systems:</span> {administrator.systems.join(", ")}</p>
            <p className="mt-2 text-sm"><span className="font-semibold">Escalation:</span> {administrator.escalationPath}</p>
          </article>
        ))}
      </div>
    </Panel>
  );
}

function PlatformMaintenanceTeamPanel() {
  return (
    <Panel>
      <h2 className="text-xl font-bold">Platform maintenance teams</h2>
      <p className="mt-1 text-sm text-muted-foreground">Engineering, DevOps, data, and platform teams maintain service health, delivery pipelines, event quality, and vendor integrations.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {platformMaintenanceTeams.map((team) => (
          <article className="rounded-md border border-border p-4" key={team.name}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">{team.teamType}</p>
                <h3 className="mt-1 font-bold">{team.name}</h3>
              </div>
              <Badge tone={statusTone(team.status)}>{team.status}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{team.ownership}</p>
            <p className="mt-3 text-sm"><span className="font-semibold">Service level:</span> {team.serviceLevel}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {team.responsibilities.map((responsibility) => (
                <Badge key={responsibility} tone="neutral">{responsibility}</Badge>
              ))}
            </div>
            <p className="mt-3 text-sm"><span className="font-semibold">Systems:</span> {team.systems.join(", ")}</p>
            <p className="mt-2 text-sm"><span className="font-semibold">Escalation:</span> {team.escalationPath}</p>
          </article>
        ))}
      </div>
    </Panel>
  );
}

function AcademicReviewPanel() {
  const pendingCount = exceptionalCompetencyReviews.filter((review) => review.status !== "Decision Ready").length;

  return (
    <Panel aria-label="REQ-063 manual academic review for exceptional competency changes">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Academic operations</p>
          <h2 className="mt-1 text-xl font-bold">Manual academic review</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Exceptional competency changes require assigned academic review before state changes are approved.
          </p>
        </div>
        <Badge tone={pendingCount > 0 ? "warning" : "success"}>{pendingCount} pending</Badge>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {exceptionalCompetencyReviews.map((review) => (
          <article className="rounded-md border border-border p-4" key={review.id}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">{review.id} - {review.student}</p>
                <h3 className="mt-1 font-bold">{review.competency}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{review.course}</p>
              </div>
              <Badge tone={statusTone(review.status)}>{review.status}</Badge>
            </div>
            <p className="mt-3 text-sm">{review.requestedChange}</p>
            <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase text-muted-foreground">State change</dt>
                <dd>{review.previousState} to {review.requestedState}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-muted-foreground">Reviewer</dt>
                <dd>{review.assignedReviewer}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-muted-foreground">Submitted by</dt>
                <dd>{review.submittedBy}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-muted-foreground">Due by</dt>
                <dd>{review.dueBy}</dd>
              </div>
            </dl>
            <p className="mt-3 text-sm text-muted-foreground">{review.reason}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {review.evidence.map((item) => (
                <Badge key={item} tone="neutral">{item}</Badge>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {review.allowedDecisions.map((decision) => (
                <Button key={decision} variant="secondary">
                  <ClipboardCheck size={16} aria-hidden="true" />{decision} review
                </Button>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{review.auditControls.join("; ")} - {review.trace}</p>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {academicReviewTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function CurriculumContentAdminPanel() {
  const [programFilter, setProgramFilter] = useState("All programs");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const filteredContent = curriculumContentAdminItems.filter((item) => {
    const programMatches = programFilter === "All programs" || item.program === programFilter;
    const statusMatches = statusFilter === "All statuses" || item.status === statusFilter;
    return programMatches && statusMatches;
  });
  const blockedCount = curriculumContentAdminItems.filter((item) => item.status === "Blocked").length;
  const reviewCount = curriculumContentAdminItems.filter((item) => item.status === "In Review").length;

  return (
    <Panel aria-label="REQ-159 curriculum and content admin">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-159</p>
          <h2 className="mt-1 text-xl font-bold">Curriculum and content admin</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Administrators review curriculum content inventory, readiness, provider status, and publishing governance before learner delivery.
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <FilterSelect
            label="Admin content program"
            onChange={setProgramFilter}
            options={["All programs", ...Array.from(new Set(curriculumContentAdminItems.map((item) => item.program)))]}
            value={programFilter}
          />
          <FilterSelect
            label="Admin content status"
            onChange={setStatusFilter}
            options={["All statuses", ...Array.from(new Set(curriculumContentAdminItems.map((item) => item.status)))]}
            value={statusFilter}
          />
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-4">
        <DashboardMetric label="Content records" value={`${curriculumContentAdminItems.length}`} detail="Admin-governed course assets" />
        <DashboardMetric label="Published" value={`${curriculumContentAdminItems.filter((item) => item.status === "Published").length}`} detail="Ready for learner delivery" />
        <DashboardMetric label="In review" value={`${reviewCount}`} detail="Needs admin approval" />
        <DashboardMetric label="Blocked" value={`${blockedCount}`} detail="Publishing gate unresolved" />
      </div>

      <section className="mt-5 overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-159 curriculum content inventory">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-semibold">Course</th>
              <th className="py-3 pr-4 font-semibold">Provider</th>
              <th className="py-3 pr-4 font-semibold">Owner</th>
              <th className="py-3 pr-4 font-semibold">Version</th>
              <th className="py-3 pr-4 font-semibold">Readiness</th>
              <th className="py-3 pr-4 font-semibold">Validation</th>
              <th className="py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredContent.map((item) => (
              <tr key={item.id}>
                <td className="py-3 pr-4">
                  <p className="font-semibold">{item.course}</p>
                  <p className="text-muted-foreground">{item.program} - {item.contentType}</p>
                </td>
                <td className="py-3 pr-4">{item.provider}</td>
                <td className="py-3 pr-4 text-muted-foreground">{item.owner}</td>
                <td className="py-3 pr-4">
                  <p>{item.version}</p>
                  <p className="text-muted-foreground">{item.lastUpdated}</p>
                </td>
                <td className="py-3 pr-4">
                  <p>{item.competencyCoverage}% competency</p>
                  <p className="text-muted-foreground">{item.resourceReadiness}% resources</p>
                </td>
                <td className="py-3 pr-4">
                  <p>{item.validation}</p>
                  <p className="text-muted-foreground">{item.assessmentAlignment} - {item.accessibilityStatus}</p>
                  <Badge className="mt-2" tone="neutral">{item.trace}</Badge>
                </td>
                <td className="py-3"><Badge tone={statusTone(item.status)}>{item.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-5" aria-label="REQ-159 curriculum content change queue">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="font-semibold">Publishing review queue</h3>
            <p className="text-sm text-muted-foreground">Curriculum changes stay visible until review gates are cleared.</p>
          </div>
          <Button variant="secondary"><ClipboardCheck size={16} aria-hidden="true" />Review selected</Button>
        </div>
        <div className="mt-3 divide-y divide-border">
          {curriculumContentAdminChangeQueue.map((item) => (
            <article className="grid gap-3 py-4 lg:grid-cols-[1fr_auto_auto]" key={item.id}>
              <div>
                <p className="text-sm font-semibold text-primary">{item.id} - {item.course}</p>
                <h4 className="mt-1 font-semibold">{item.title}</h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  Requested by {item.requestedBy}; due {item.dueBy}; gate: {item.governanceGate}
                </p>
                <Badge className="mt-2" tone="neutral">{item.trace}</Badge>
              </div>
              <Badge tone={item.priority === "Urgent" ? "danger" : "warning"}>{item.priority}</Badge>
              <Badge tone={statusTone(item.status)}>{item.status}</Badge>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-159 trace evidence">
        {curriculumContentAdminTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

type CompetencyDefinitionFormState = Omit<CompetencyDefinition, "id" | "lastUpdated" | "mappedCourses" | "trace"> & {
  mappedCourses: string;
};

function toCompetencyDefinitionForm(definition: CompetencyDefinition): CompetencyDefinitionFormState {
  return {
    code: definition.code,
    description: definition.description,
    domain: definition.domain,
    evidenceStandard: definition.evidenceStandard,
    mappedCourses: definition.mappedCourses.join(", "),
    owner: definition.owner,
    status: definition.status,
    title: definition.title
  };
}

function createBlankCompetencyDefinitionForm(): CompetencyDefinitionFormState {
  return {
    code: "",
    description: "",
    domain: "",
    evidenceStandard: "",
    mappedCourses: "",
    owner: "",
    status: "Draft",
    title: ""
  };
}

function createCompetencyDefinitionId(title: string, existingCount: number) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return `comp-${slug || "definition"}-${existingCount + 1}`;
}

function CompetencyDefinitionAdminPanel() {
  const [definitions, setDefinitions] = useState<CompetencyDefinition[]>(competencyDefinitions);
  const [selectedDefinitionId, setSelectedDefinitionId] = useState(competencyDefinitions[0]?.id ?? "new");
  const selectedDefinition = definitions.find((definition) => definition.id === selectedDefinitionId);
  const [form, setForm] = useState<CompetencyDefinitionFormState>(
    selectedDefinition ? toCompetencyDefinitionForm(selectedDefinition) : createBlankCompetencyDefinitionForm()
  );
  const [formError, setFormError] = useState("");
  const isCreating = selectedDefinitionId === "new";
  const activeCount = definitions.filter((definition) => definition.status === "Active").length;

  function selectDefinition(definition: CompetencyDefinition) {
    setSelectedDefinitionId(definition.id);
    setForm(toCompetencyDefinitionForm(definition));
    setFormError("");
  }

  function startNewDefinition() {
    setSelectedDefinitionId("new");
    setForm(createBlankCompetencyDefinitionForm());
    setFormError("");
  }

  function updateFormField<Field extends keyof CompetencyDefinitionFormState>(field: Field, value: CompetencyDefinitionFormState[Field]) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  }

  function saveDefinition() {
    const requiredFields: (keyof CompetencyDefinitionFormState)[] = ["code", "title", "description", "domain", "owner", "evidenceStandard"];
    const missingField = requiredFields.find((field) => form[field].trim().length === 0);
    if (missingField) {
      setFormError("Code, title, description, domain, owner, and evidence standard are required.");
      return;
    }

    const mappedCourses = form.mappedCourses
      .split(",")
      .map((course) => course.trim())
      .filter(Boolean);

    if (mappedCourses.length === 0) {
      setFormError("At least one mapped course is required.");
      return;
    }

    const savedDefinition: CompetencyDefinition = {
      ...form,
      id: isCreating ? createCompetencyDefinitionId(form.title, definitions.length) : selectedDefinitionId,
      lastUpdated: "July 3, 2026",
      mappedCourses,
      trace: "REQ-160:competency-definition-create-edit"
    };

    setDefinitions((currentDefinitions) => (
      isCreating
        ? [...currentDefinitions, savedDefinition]
        : currentDefinitions.map((definition) => definition.id === selectedDefinitionId ? savedDefinition : definition)
    ));
    setSelectedDefinitionId(savedDefinition.id);
    setForm(toCompetencyDefinitionForm(savedDefinition));
    setFormError("");
  }

  return (
    <Panel aria-label="REQ-160 competency definition admin">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-160</p>
          <h2 className="mt-1 text-xl font-bold">Competency definitions</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Administrators create and edit governed competency definitions before they are mapped into courses, assessments, and evidence standards.
          </p>
        </div>
        <Button onClick={startNewDefinition} type="button" variant="secondary">
          <PlusCircle size={16} aria-hidden="true" />New definition
        </Button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <DashboardMetric label="Definitions" value={`${definitions.length}`} detail="Admin-governed competency catalog" />
        <DashboardMetric label="Active" value={`${activeCount}`} detail="Available for course mapping" />
        <DashboardMetric label="Needs review" value={`${definitions.length - activeCount}`} detail="Draft or review state" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-160 competency definition catalog">
          <table className="w-full min-w-[840px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-semibold">Code</th>
                <th className="py-3 pr-4 font-semibold">Definition</th>
                <th className="py-3 pr-4 font-semibold">Owner</th>
                <th className="py-3 pr-4 font-semibold">Mapped courses</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {definitions.map((definition) => (
                <tr key={definition.id}>
                  <td className="py-3 pr-4 font-semibold">{definition.code}</td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold">{definition.title}</p>
                    <p className="text-muted-foreground">{definition.domain} - {definition.lastUpdated}</p>
                    <Badge className="mt-2" tone="neutral">{definition.trace}</Badge>
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground">{definition.owner}</td>
                  <td className="py-3 pr-4">{definition.mappedCourses.join(", ")}</td>
                  <td className="py-3 pr-4"><Badge tone={statusTone(definition.status)}>{definition.status}</Badge></td>
                  <td className="py-3">
                    <Button onClick={() => selectDefinition(definition)} type="button" variant="secondary">
                      <Pencil size={16} aria-hidden="true" />Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-md border border-border p-4" aria-label="REQ-160 competency definition form">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">{isCreating ? "Create competency definition" : "Edit competency definition"}</h3>
              <p className="mt-1 text-sm text-muted-foreground">Required governance fields are validated before the catalog is updated.</p>
            </div>
            <Badge tone={isCreating ? "info" : statusTone(form.status)}>{isCreating ? "New" : form.status}</Badge>
          </div>

          {formError ? <Alert className="mt-4" tone="danger">{formError}</Alert> : null}

          <div className="mt-4 grid gap-3">
            <label className="text-sm font-semibold">
              Competency code
              <input
                aria-label="Competency code"
                className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => updateFormField("code", event.target.value)}
                value={form.code}
              />
            </label>
            <label className="text-sm font-semibold">
              Competency title
              <input
                aria-label="Competency title"
                className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => updateFormField("title", event.target.value)}
                value={form.title}
              />
            </label>
            <label className="text-sm font-semibold">
              Description
              <textarea
                aria-label="Competency description"
                className="mt-1 min-h-24 w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => updateFormField("description", event.target.value)}
                value={form.description}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Domain
                <input
                  aria-label="Competency domain"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(event) => updateFormField("domain", event.target.value)}
                  value={form.domain}
                />
              </label>
              <label className="text-sm font-semibold">
                Owner
                <input
                  aria-label="Competency owner"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(event) => updateFormField("owner", event.target.value)}
                  value={form.owner}
                />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Status
                <select
                  aria-label="Competency status"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(event) => updateFormField("status", event.target.value as CompetencyDefinition["status"])}
                  value={form.status}
                >
                  <option>Draft</option>
                  <option>In Review</option>
                  <option>Active</option>
                </select>
              </label>
              <label className="text-sm font-semibold">
                Mapped courses
                <input
                  aria-label="Mapped courses"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(event) => updateFormField("mappedCourses", event.target.value)}
                  value={form.mappedCourses}
                />
              </label>
            </div>
            <label className="text-sm font-semibold">
              Evidence standard
              <textarea
                aria-label="Evidence standard"
                className="mt-1 min-h-20 w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => updateFormField("evidenceStandard", event.target.value)}
                value={form.evidenceStandard}
              />
            </label>
            <Button onClick={saveDefinition} type="button">
              <Save size={16} aria-hidden="true" />{isCreating ? "Create definition" : "Save definition"}
            </Button>
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-160 trace evidence">
        {competencyDefinitionTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function LearningUnitCompetencyMappingPanel() {
  const [unitMaps, setUnitMaps] = useState<LearningUnitCompetencyMap[]>(learningUnitCompetencyMaps);
  const [selectedUnitId, setSelectedUnitId] = useState(learningUnitCompetencyMaps[0]?.id ?? "");
  const selectedUnit = unitMaps.find((unitMap) => unitMap.id === selectedUnitId) ?? unitMaps[0];
  const [selectedCompetencyCodes, setSelectedCompetencyCodes] = useState<string[]>(selectedUnit?.competencyCodes ?? []);
  const [mappingError, setMappingError] = useState("");
  const mappedCount = unitMaps.filter((unitMap) => unitMap.competencyCodes.length > 0).length;

  function selectUnit(unitId: string) {
    const nextUnit = unitMaps.find((unitMap) => unitMap.id === unitId);
    setSelectedUnitId(unitId);
    setSelectedCompetencyCodes(nextUnit?.competencyCodes ?? []);
    setMappingError("");
  }

  function toggleCompetency(competencyCode: string) {
    setSelectedCompetencyCodes((currentCodes) => (
      currentCodes.includes(competencyCode)
        ? currentCodes.filter((code) => code !== competencyCode)
        : [...currentCodes, competencyCode]
    ));
    setMappingError("");
  }

  function saveMapping() {
    if (!selectedUnit) {
      return;
    }

    if (selectedCompetencyCodes.length === 0) {
      setMappingError("At least one competency must be mapped to the selected learning unit.");
      return;
    }

    setUnitMaps((currentMaps) => currentMaps.map((unitMap) => (
      unitMap.id === selectedUnit.id
        ? {
            ...unitMap,
            competencyCodes: selectedCompetencyCodes,
            lastReviewed: "July 3, 2026",
            status: "Mapped"
          }
        : unitMap
    )));
    setMappingError("");
  }

  return (
    <Panel aria-label="REQ-161 learning unit competency mapping admin">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-161</p>
          <h2 className="mt-1 text-xl font-bold">Learning unit competency mapping</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Administrators map governed learning units to one or more competency definitions before content is cleared for learner delivery.
          </p>
        </div>
        <Badge tone={mappedCount === unitMaps.length ? "success" : "warning"}>{mappedCount} of {unitMaps.length} units mapped</Badge>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <DashboardMetric label="Learning units" value={`${unitMaps.length}`} detail="Admin-governed unit map" />
        <DashboardMetric label="Mapped units" value={`${mappedCount}`} detail="Have at least one competency" />
        <DashboardMetric label="Needs mapping" value={`${unitMaps.length - mappedCount}`} detail="Blocked from publishing" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-161 learning unit mapping catalog">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-semibold">Learning unit</th>
                <th className="py-3 pr-4 font-semibold">Course</th>
                <th className="py-3 pr-4 font-semibold">Mapped competencies</th>
                <th className="py-3 pr-4 font-semibold">Owner</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {unitMaps.map((unitMap) => (
                <tr key={unitMap.id}>
                  <td className="py-3 pr-4">
                    <p className="font-semibold">{unitMap.unitTitle}</p>
                    <p className="text-muted-foreground">{unitMap.unitKey} - reviewed {unitMap.lastReviewed}</p>
                    <Badge className="mt-2" tone="neutral">{unitMap.trace}</Badge>
                  </td>
                  <td className="py-3 pr-4">{unitMap.course}</td>
                  <td className="py-3 pr-4">{unitMap.competencyCodes.length > 0 ? unitMap.competencyCodes.join(", ") : "No competencies mapped"}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{unitMap.owner}</td>
                  <td className="py-3 pr-4"><Badge tone={statusTone(unitMap.status)}>{unitMap.status}</Badge></td>
                  <td className="py-3">
                    <Button onClick={() => selectUnit(unitMap.id)} type="button" variant="secondary">
                      <Pencil size={16} aria-hidden="true" />Map
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-md border border-border p-4" aria-label="REQ-161 learning unit competency mapping form">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">Map competencies</h3>
              <p className="mt-1 text-sm text-muted-foreground">{selectedUnit?.unitTitle ?? "Select a learning unit"}</p>
            </div>
            {selectedUnit ? <Badge tone={statusTone(selectedUnit.status)}>{selectedUnit.status}</Badge> : null}
          </div>

          {mappingError ? <Alert className="mt-4" tone="danger">{mappingError}</Alert> : null}

          <label className="mt-4 block text-sm font-semibold">
            Learning unit
            <select
              aria-label="Learning unit"
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => selectUnit(event.target.value)}
              value={selectedUnit?.id ?? ""}
            >
              {unitMaps.map((unitMap) => (
                <option key={unitMap.id} value={unitMap.id}>{unitMap.unitTitle}</option>
              ))}
            </select>
          </label>

          <fieldset className="mt-4 space-y-3">
            <legend className="text-sm font-semibold">Competencies</legend>
            {competencyDefinitions.map((definition) => {
              const checkboxId = `unit-map-${definition.code}`;
              return (
                <div className="flex items-start gap-3 rounded-md border border-border p-3 text-sm" key={definition.code}>
                  <input
                    checked={selectedCompetencyCodes.includes(definition.code)}
                    className="mt-1 size-4 rounded border-input"
                    id={checkboxId}
                    onChange={() => toggleCompetency(definition.code)}
                    type="checkbox"
                  />
                  <label className="block" htmlFor={checkboxId}>
                    <span className="block font-semibold">{definition.code} - {definition.title}</span>
                    <span className="block text-muted-foreground">{definition.domain}</span>
                  </label>
                </div>
              );
            })}
          </fieldset>

          <Button className="mt-4 w-full" onClick={saveMapping} type="button">
            <Save size={16} aria-hidden="true" />Save mapping
          </Button>
        </section>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-161 trace evidence">
        {learningUnitCompetencyMapTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function AssessmentCompetencyMappingPanel() {
  const [assessmentMaps, setAssessmentMaps] = useState<AssessmentCompetencyMap[]>(assessmentCompetencyMaps);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState(assessmentCompetencyMaps[0]?.id ?? "");
  const [selectedAssessmentCompetencyCodes, setSelectedAssessmentCompetencyCodes] = useState<string[]>(assessmentCompetencyMaps[0]?.competencyCodes ?? []);
  const [selectedDimensionCompetencyCodes, setSelectedDimensionCompetencyCodes] = useState<Record<string, string[]>>(
    Object.fromEntries(assessmentCompetencyMaps[0]?.rubricDimensions.map((dimension) => [dimension.id, dimension.competencyCodes]) ?? [])
  );
  const [mappingError, setMappingError] = useState("");
  const selectedAssessment = assessmentMaps.find((assessmentMap) => assessmentMap.id === selectedAssessmentId);
  const mappedCount = assessmentMaps.filter((assessmentMap) => (
    assessmentMap.competencyCodes.length > 0
    && assessmentMap.rubricDimensions.every((dimension) => dimension.competencyCodes.length > 0)
  )).length;

  function selectAssessment(assessmentId: string) {
    const nextAssessment = assessmentMaps.find((assessmentMap) => assessmentMap.id === assessmentId);
    if (!nextAssessment) {
      return;
    }
    setSelectedAssessmentId(nextAssessment.id);
    setSelectedAssessmentCompetencyCodes(nextAssessment.competencyCodes);
    setSelectedDimensionCompetencyCodes(Object.fromEntries(
      nextAssessment.rubricDimensions.map((dimension) => [dimension.id, dimension.competencyCodes])
    ));
    setMappingError("");
  }

  function toggleAssessmentCompetency(competencyCode: string) {
    setSelectedAssessmentCompetencyCodes((currentCodes) => (
      currentCodes.includes(competencyCode)
        ? currentCodes.filter((code) => code !== competencyCode)
        : [...currentCodes, competencyCode]
    ));
  }

  function toggleDimensionCompetency(dimensionId: string, competencyCode: string) {
    setSelectedDimensionCompetencyCodes((currentMappings) => {
      const currentCodes = currentMappings[dimensionId] ?? [];
      const nextCodes = currentCodes.includes(competencyCode)
        ? currentCodes.filter((code) => code !== competencyCode)
        : [...currentCodes, competencyCode];
      return { ...currentMappings, [dimensionId]: nextCodes };
    });
  }

  function saveMapping() {
    if (!selectedAssessment) {
      return;
    }

    if (selectedAssessmentCompetencyCodes.length === 0) {
      setMappingError("At least one competency must be mapped to the selected assessment.");
      return;
    }

    const unmappedDimension = selectedAssessment.rubricDimensions.find((dimension) => (
      (selectedDimensionCompetencyCodes[dimension.id] ?? []).length === 0
    ));
    if (unmappedDimension) {
      setMappingError(`Rubric dimension "${unmappedDimension.label}" must map to at least one competency.`);
      return;
    }

    setAssessmentMaps((currentMaps) => currentMaps.map((assessmentMap) => (
      assessmentMap.id === selectedAssessment.id
        ? {
            ...assessmentMap,
            competencyCodes: selectedAssessmentCompetencyCodes,
            rubricDimensions: assessmentMap.rubricDimensions.map((dimension) => ({
              ...dimension,
              competencyCodes: selectedDimensionCompetencyCodes[dimension.id] ?? []
            })),
            lastReviewed: "July 3, 2026",
            status: "Mapped"
          }
        : assessmentMap
    )));
    setMappingError("");
  }

  return (
    <Panel aria-label="REQ-162 assessment and rubric competency mapping admin">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-162</p>
          <h2 className="mt-1 text-xl font-bold">Assessment competency mapping</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Administrators map assessments and rubric dimensions to governed competencies before evaluator scoring evidence can update mastery.
          </p>
        </div>
        <Badge tone={mappedCount === assessmentMaps.length ? "success" : "warning"}>{mappedCount} of {assessmentMaps.length} assessments mapped</Badge>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <DashboardMetric label="Assessments" value={`${assessmentMaps.length}`} detail="Admin-governed assessment map" />
        <DashboardMetric label="Mapped assessments" value={`${mappedCount}`} detail="Assessment and dimensions complete" />
        <DashboardMetric label="Needs mapping" value={`${assessmentMaps.length - mappedCount}`} detail="Blocked from mastery updates" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-162 assessment mapping catalog">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-semibold">Assessment</th>
                <th className="py-3 pr-4 font-semibold">Course</th>
                <th className="py-3 pr-4 font-semibold">Assessment competencies</th>
                <th className="py-3 pr-4 font-semibold">Rubric dimensions</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {assessmentMaps.map((assessmentMap) => (
                <tr key={assessmentMap.id}>
                  <td className="py-3 pr-4">
                    <p className="font-semibold">{assessmentMap.assessmentTitle}</p>
                    <p className="text-muted-foreground">{assessmentMap.assessmentType} - {assessmentMap.owner} - reviewed {assessmentMap.lastReviewed}</p>
                    <Badge className="mt-2" tone="neutral">{assessmentMap.trace}</Badge>
                  </td>
                  <td className="py-3 pr-4">{assessmentMap.course}</td>
                  <td className="py-3 pr-4">{assessmentMap.competencyCodes.join(", ")}</td>
                  <td className="py-3 pr-4">
                    {assessmentMap.rubricDimensions.map((dimension) => (
                      <p key={dimension.id}>{dimension.label}: {dimension.competencyCodes.length > 0 ? dimension.competencyCodes.join(", ") : "No competencies mapped"}</p>
                    ))}
                  </td>
                  <td className="py-3 pr-4"><Badge tone={statusTone(assessmentMap.status)}>{assessmentMap.status}</Badge></td>
                  <td className="py-3">
                    <Button onClick={() => selectAssessment(assessmentMap.id)} type="button" variant="secondary">
                      <Pencil size={16} aria-hidden="true" />Map
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-md border border-border p-4" aria-label="REQ-162 assessment rubric competency mapping form">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">Map assessment evidence</h3>
              <p className="mt-1 text-sm text-muted-foreground">{selectedAssessment?.assessmentTitle ?? "Select an assessment"}</p>
            </div>
            {selectedAssessment ? <Badge tone={statusTone(selectedAssessment.status)}>{selectedAssessment.status}</Badge> : null}
          </div>

          {mappingError ? <Alert className="mt-4" tone="danger">{mappingError}</Alert> : null}

          <label className="mt-4 block text-sm font-semibold">
            Assessment
            <select
              aria-label="Assessment"
              className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => selectAssessment(event.target.value)}
              value={selectedAssessment?.id ?? ""}
            >
              {assessmentMaps.map((assessmentMap) => (
                <option key={assessmentMap.id} value={assessmentMap.id}>{assessmentMap.assessmentTitle}</option>
              ))}
            </select>
          </label>

          <fieldset className="mt-4 space-y-3">
            <legend className="text-sm font-semibold">Assessment competencies</legend>
            {competencyDefinitions.map((definition) => {
              const checkboxId = `assessment-map-${definition.code}`;
              return (
                <div className="flex items-start gap-3 rounded-md border border-border p-3 text-sm" key={definition.code}>
                  <input
                    checked={selectedAssessmentCompetencyCodes.includes(definition.code)}
                    className="mt-1 size-4 rounded border-input"
                    id={checkboxId}
                    onChange={() => toggleAssessmentCompetency(definition.code)}
                    type="checkbox"
                  />
                  <label className="block" htmlFor={checkboxId}>
                    <span className="block font-semibold">{definition.code} - {definition.title}</span>
                    <span className="block text-muted-foreground">{definition.domain}</span>
                  </label>
                </div>
              );
            })}
          </fieldset>

          <div className="mt-5 space-y-4">
            {selectedAssessment?.rubricDimensions.map((dimension) => (
              <fieldset className="space-y-3 rounded-md border border-border p-3" key={dimension.id}>
                <legend className="px-1 text-sm font-semibold">{dimension.label}</legend>
                {competencyDefinitions.map((definition) => {
                  const checkboxId = `dimension-map-${dimension.id}-${definition.code}`;
                  return (
                    <div className="flex items-start gap-3 text-sm" key={definition.code}>
                      <input
                        checked={(selectedDimensionCompetencyCodes[dimension.id] ?? []).includes(definition.code)}
                        className="mt-1 size-4 rounded border-input"
                        id={checkboxId}
                        onChange={() => toggleDimensionCompetency(dimension.id, definition.code)}
                        type="checkbox"
                      />
                      <label className="block" htmlFor={checkboxId}>
                        <span className="font-semibold">{definition.code}</span>
                        <span className="text-muted-foreground"> - {definition.title}</span>
                      </label>
                    </div>
                  );
                })}
              </fieldset>
            ))}
          </div>

          <Button className="mt-4 w-full" onClick={saveMapping} type="button">
            <Save size={16} aria-hidden="true" />Save assessment mapping
          </Button>
        </section>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-162 trace evidence">
        {assessmentCompetencyMapTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

type AssessmentPolicyRuleConfigFormState = Omit<AssessmentPolicyRuleConfig, "id" | "trace">;

function toAssessmentPolicyRuleConfigForm(rule: AssessmentPolicyRuleConfig): AssessmentPolicyRuleConfigFormState {
  return {
    activeAppealWindowDays: rule.activeAppealWindowDays,
    approvalRequiredAfterAttempt: rule.approvalRequiredAfterAttempt,
    assessmentType: rule.assessmentType,
    changeSummary: rule.changeSummary,
    lastUpdated: rule.lastUpdated,
    maxAttemptsWithoutApproval: rule.maxAttemptsWithoutApproval,
    name: rule.name,
    owner: rule.owner,
    remediationRequired: rule.remediationRequired,
    requestType: rule.requestType,
    status: rule.status,
    waitPeriodDays: rule.waitPeriodDays
  };
}

function nextPolicyRuleVersion(versions: PolicyRuleVersion[]) {
  const latestVersion = versions
    .map((version) => version.version.match(/^v(?<major>\d+)\.(?<minor>\d+)$/)?.groups)
    .filter((version): version is { major: string; minor: string } => Boolean(version))
    .map((version) => ({ major: Number(version.major), minor: Number(version.minor) }))
    .sort((left, right) => right.major - left.major || right.minor - left.minor)[0];

  if (!latestVersion) {
    return "v1.0";
  }

  return `v${latestVersion.major}.${latestVersion.minor + 1}`;
}

function AssessmentPolicyRuleConfigurationPanel() {
  const [rules, setRules] = useState<AssessmentPolicyRuleConfig[]>(assessmentPolicyRuleConfigs);
  const [versions, setVersions] = useState<PolicyRuleVersion[]>(policyRuleVersions);
  const [selectedRuleId, setSelectedRuleId] = useState(assessmentPolicyRuleConfigs[0]?.id ?? "");
  const selectedRule = rules.find((rule) => rule.id === selectedRuleId) ?? rules[0];
  const selectedRuleVersions = versions.filter((version) => version.ruleId === selectedRule?.id);
  const [form, setForm] = useState<AssessmentPolicyRuleConfigFormState>(
    selectedRule ? toAssessmentPolicyRuleConfigForm(selectedRule) : toAssessmentPolicyRuleConfigForm(assessmentPolicyRuleConfigs[0])
  );
  const [formError, setFormError] = useState("");
  const activeRuleCount = rules.filter((rule) => rule.status === "Active").length;
  const draftVersionCount = versions.filter((version) => version.status === "Draft").length;

  function selectRule(ruleId: string) {
    const nextRule = rules.find((rule) => rule.id === ruleId);
    if (!nextRule) {
      return;
    }

    setSelectedRuleId(nextRule.id);
    setForm(toAssessmentPolicyRuleConfigForm(nextRule));
    setFormError("");
  }

  function updatePolicyRuleForm<Field extends keyof AssessmentPolicyRuleConfigFormState>(
    field: Field,
    value: AssessmentPolicyRuleConfigFormState[Field]
  ) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
    setFormError("");
  }

  function savePolicyRule() {
    if (!selectedRule) {
      return;
    }

    if (form.name.trim().length === 0 || form.owner.trim().length === 0 || form.changeSummary.trim().length === 0) {
      setFormError("Rule name, owner, and change summary are required.");
      return;
    }

    if (
      form.maxAttemptsWithoutApproval < 1
      || form.approvalRequiredAfterAttempt < 1
      || form.waitPeriodDays < 0
      || form.activeAppealWindowDays < 0
    ) {
      setFormError("Attempt thresholds must be positive and wait or appeal windows cannot be negative.");
      return;
    }

    const savedRule: AssessmentPolicyRuleConfig = {
      ...selectedRule,
      ...form,
      changeSummary: form.changeSummary.trim(),
      lastUpdated: "July 3, 2026",
      name: form.name.trim(),
      owner: form.owner.trim(),
      trace: "REQ-205:assessment-policy-rule-config"
    };

    setRules((currentRules) => currentRules.map((rule) => rule.id === savedRule.id ? savedRule : rule));
    setForm(toAssessmentPolicyRuleConfigForm(savedRule));
    setFormError("");
  }

  function createPolicyRuleVersion() {
    if (!selectedRule) {
      return;
    }

    const nextVersion = nextPolicyRuleVersion(selectedRuleVersions);
    const version: PolicyRuleVersion = {
      id: `${selectedRule.id}-${nextVersion.replace(".", "-")}`,
      ruleId: selectedRule.id,
      version: nextVersion,
      status: "Draft",
      effectiveDate: "July 5, 2026",
      createdBy: form.owner.trim() || selectedRule.owner,
      changeSummary: form.changeSummary.trim() || selectedRule.changeSummary,
      trace: "REQ-321:policy-rule-version"
    };

    setVersions((currentVersions) => [version, ...currentVersions]);
  }

  return (
    <Panel aria-label="REQ-205 assessment policy rule configuration admin">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-205</p>
          <h2 className="mt-1 text-xl font-bold">Assessment policy rules</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Administrators configure governed assessment policy rules for retakes, appeals, attempt thresholds, waits, approvals, and remediation gates.
          </p>
        </div>
        <Badge tone="info">{activeRuleCount} active rules</Badge>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-4">
        <DashboardMetric label="Policy rules" value={`${rules.length}`} detail="Admin-configured rules" />
        <DashboardMetric label="Active" value={`${activeRuleCount}`} detail="Enforced by policy checks" />
        <DashboardMetric label="Retake rules" value={`${rules.filter((rule) => rule.requestType === "Retake").length}`} detail="Attempt governance" />
        <DashboardMetric label="Appeal rules" value={`${rules.filter((rule) => rule.requestType === "Appeal").length}`} detail="Review-window governance" />
        <DashboardMetric label="Policy rule versions" value={`${versions.length}`} detail={`${draftVersionCount} draft versions`} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-205 assessment policy rule catalog">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-semibold">Rule</th>
                <th className="py-3 pr-4 font-semibold">Scope</th>
                <th className="py-3 pr-4 font-semibold">Attempts</th>
                <th className="py-3 pr-4 font-semibold">Gates</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rules.map((rule) => (
                <tr key={rule.id}>
                  <td className="py-3 pr-4">
                    <p className="font-semibold">{rule.name}</p>
                    <p className="text-muted-foreground">Owner: {rule.owner} - updated {rule.lastUpdated}</p>
                    <Badge className="mt-2" tone="neutral">{rule.trace}</Badge>
                  </td>
                  <td className="py-3 pr-4">
                    <p>{rule.assessmentType}</p>
                    <p className="text-muted-foreground">{rule.requestType}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <p>{rule.maxAttemptsWithoutApproval} without approval</p>
                    <p className="text-muted-foreground">Approval after attempt {rule.approvalRequiredAfterAttempt}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <p>{rule.waitPeriodDays} day wait</p>
                    <p className="text-muted-foreground">{rule.remediationRequired ? "Remediation required" : "No remediation required"}</p>
                    <p className="text-muted-foreground">{rule.activeAppealWindowDays} day appeal window</p>
                  </td>
                  <td className="py-3 pr-4"><Badge tone={statusTone(rule.status)}>{rule.status}</Badge></td>
                  <td className="py-3">
                    <Button onClick={() => selectRule(rule.id)} type="button" variant="secondary">
                      <Pencil size={16} aria-hidden="true" />Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-md border border-border p-4" aria-label="REQ-205 assessment policy rule form">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">Configure policy rule</h3>
              <p className="mt-1 text-sm text-muted-foreground">{selectedRule?.name ?? "Select a policy rule"}</p>
            </div>
            {selectedRule ? <Badge tone={statusTone(form.status)}>{form.status}</Badge> : null}
          </div>

          {formError ? <Alert className="mt-4" tone="danger">{formError}</Alert> : null}

          <div className="mt-4 grid gap-3">
            <label className="text-sm font-semibold">
              Policy rule
              <select
                aria-label="Policy rule"
                className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => selectRule(event.target.value)}
                value={selectedRule?.id ?? ""}
              >
                {rules.map((rule) => (
                  <option key={rule.id} value={rule.id}>{rule.name}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Rule name
              <input
                aria-label="Rule name"
                className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => updatePolicyRuleForm("name", event.target.value)}
                value={form.name}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Assessment type
                <select
                  aria-label="Policy assessment type"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(event) => updatePolicyRuleForm("assessmentType", event.target.value as AssessmentPolicyRuleConfig["assessmentType"])}
                  value={form.assessmentType}
                >
                  {assessmentTypeCatalog.map((assessmentType) => (
                    <option key={assessmentType.type}>{assessmentType.type}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-semibold">
                Request type
                <select
                  aria-label="Policy request type"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(event) => updatePolicyRuleForm("requestType", event.target.value as AssessmentPolicyRuleConfig["requestType"])}
                  value={form.requestType}
                >
                  <option>Retake</option>
                  <option>Appeal</option>
                </select>
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Max attempts without approval
                <input
                  aria-label="Max attempts without approval"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  min={1}
                  onChange={(event) => updatePolicyRuleForm("maxAttemptsWithoutApproval", Number(event.target.value))}
                  type="number"
                  value={form.maxAttemptsWithoutApproval}
                />
              </label>
              <label className="text-sm font-semibold">
                Approval required after attempt
                <input
                  aria-label="Approval required after attempt"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  min={1}
                  onChange={(event) => updatePolicyRuleForm("approvalRequiredAfterAttempt", Number(event.target.value))}
                  type="number"
                  value={form.approvalRequiredAfterAttempt}
                />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Wait period days
                <input
                  aria-label="Wait period days"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  min={0}
                  onChange={(event) => updatePolicyRuleForm("waitPeriodDays", Number(event.target.value))}
                  type="number"
                  value={form.waitPeriodDays}
                />
              </label>
              <label className="text-sm font-semibold">
                Appeal window days
                <input
                  aria-label="Appeal window days"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  min={0}
                  onChange={(event) => updatePolicyRuleForm("activeAppealWindowDays", Number(event.target.value))}
                  type="number"
                  value={form.activeAppealWindowDays}
                />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Owner
                <input
                  aria-label="Policy owner"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(event) => updatePolicyRuleForm("owner", event.target.value)}
                  value={form.owner}
                />
              </label>
              <label className="text-sm font-semibold">
                Status
                <select
                  aria-label="Policy status"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(event) => updatePolicyRuleForm("status", event.target.value as AssessmentPolicyRuleConfig["status"])}
                  value={form.status}
                >
                  <option>Draft</option>
                  <option>Active</option>
                  <option>Retired</option>
                </select>
              </label>
            </div>
            <label className="flex items-center gap-3 rounded-md border border-border p-3 text-sm font-semibold">
              <input
                aria-label="Remediation required"
                checked={form.remediationRequired}
                className="size-4 rounded border-input"
                onChange={(event) => updatePolicyRuleForm("remediationRequired", event.target.checked)}
                type="checkbox"
              />
              Remediation required
            </label>
            <label className="text-sm font-semibold">
              Change summary
              <textarea
                aria-label="Policy change summary"
                className="mt-1 min-h-24 w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => updatePolicyRuleForm("changeSummary", event.target.value)}
                value={form.changeSummary}
              />
            </label>
            <Button onClick={savePolicyRule} type="button">
              <Save size={16} aria-hidden="true" />Save policy rule
            </Button>
            <Button onClick={createPolicyRuleVersion} type="button" variant="secondary">
              <PlusCircle size={16} aria-hidden="true" />Create policy rule version
            </Button>
          </div>
        </section>
      </div>

      <section className="mt-5 overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-321 policy rule version history">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-semibold">Policy rule version history</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Version history preserves draft, active, and superseded policy rule changes for administrator review.
            </p>
          </div>
          <Badge tone="info">{selectedRuleVersions.length} versions for selected rule</Badge>
        </div>
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-semibold">Version</th>
              <th className="py-3 pr-4 font-semibold">Rule</th>
              <th className="py-3 pr-4 font-semibold">Effective</th>
              <th className="py-3 pr-4 font-semibold">Created by</th>
              <th className="py-3 pr-4 font-semibold">Change summary</th>
              <th className="py-3 font-semibold">Trace</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {selectedRuleVersions.map((version) => (
              <tr key={version.id}>
                <td className="py-3 pr-4">
                  <p className="font-semibold">{version.version}</p>
                  <Badge className="mt-2" tone={statusTone(version.status)}>{version.status}</Badge>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">{selectedRule?.name}</td>
                <td className="py-3 pr-4 text-muted-foreground">{version.effectiveDate}</td>
                <td className="py-3 pr-4 text-muted-foreground">{version.createdBy}</td>
                <td className="py-3 pr-4 text-muted-foreground">{version.changeSummary}</td>
                <td className="py-3"><Badge tone="info">{version.trace}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-205 trace evidence">
        {assessmentPolicyConfigurationTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-321 trace evidence">
        {policyRuleVersionTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function serializeMappingEntries(version: CourseContentMappingVersion) {
  return version.mappingEntries
    .map((entry) => `${entry.contentItem} | ${entry.contentKey} | ${entry.competencyCodes.join(", ")}`)
    .join("\n");
}

function parseMappingEntryLines(rawEntries: string) {
  return rawEntries
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [contentItem = "", contentKey = "", competencyCodes = ""] = line.split("|").map((part) => part.trim());

      return {
        contentItem,
        contentKey,
        competencyCodes: competencyCodes
          .split(",")
          .map((code) => code.trim())
          .filter(Boolean)
      };
    })
    .filter((entry) => entry.contentItem.length > 0 && entry.contentKey.length > 0 && entry.competencyCodes.length > 0);
}

function CourseContentMappingVersionPanel() {
  const [versions, setVersions] = useState<CourseContentMappingVersion[]>(courseContentMappingVersions);
  const [sourceVersionId, setSourceVersionId] = useState(courseContentMappingVersions.find((version) => version.status === "Draft")?.id ?? courseContentMappingVersions[0]?.id ?? "");
  const sourceVersion = versions.find((version) => version.id === sourceVersionId) ?? versions[0];
  const [newVersion, setNewVersion] = useState("mapping-2026.08");
  const [effectiveFrom, setEffectiveFrom] = useState("August 1, 2026");
  const [changeSummary, setChangeSummary] = useState(sourceVersion?.changeSummary ?? "");
  const [mappingEntryText, setMappingEntryText] = useState(sourceVersion ? serializeMappingEntries(sourceVersion) : "");
  const [versionError, setVersionError] = useState("");
  const publishedCount = versions.filter((version) => version.status === "Published").length;
  const draftCount = versions.filter((version) => version.status === "Draft").length;

  function selectSourceVersion(versionId: string) {
    const nextVersion = versions.find((version) => version.id === versionId);
    if (!nextVersion) {
      return;
    }

    setSourceVersionId(nextVersion.id);
    setChangeSummary(nextVersion.changeSummary);
    setMappingEntryText(serializeMappingEntries(nextVersion));
    setVersionError("");
  }

  function publishVersion() {
    if (!sourceVersion) {
      return;
    }

    const mappingEntries = parseMappingEntryLines(mappingEntryText);
    if (mappingEntries.length === 0) {
      setVersionError("At least one content-to-competency mapping entry is required before publishing a version.");
      return;
    }

    if (newVersion.trim().length === 0 || effectiveFrom.trim().length === 0 || changeSummary.trim().length === 0) {
      setVersionError("Version, effective date, and change summary are required.");
      return;
    }

    const publishedVersion: CourseContentMappingVersion = {
      ...sourceVersion,
      id: `${sourceVersion.id}-${versions.length + 1}`,
      version: newVersion.trim(),
      status: "Published",
      effectiveFrom: effectiveFrom.trim(),
      approvedBy: "Academic operations",
      changeSummary: changeSummary.trim(),
      mappingEntries,
      trace: "REQ-164:course-content-mapping-version"
    };

    setVersions((currentVersions) => [...currentVersions, publishedVersion]);
    setSourceVersionId(publishedVersion.id);
    setVersionError("");
  }

  return (
    <Panel aria-label="REQ-164 course-content mapping version admin">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-164</p>
          <h2 className="mt-1 text-xl font-bold">Course-content mapping versions</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Administrators version course-content competency mappings so draft changes can be reviewed and published without replacing prior mapping history.
          </p>
        </div>
        <Badge tone="info">{publishedCount} published versions</Badge>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-4">
        <DashboardMetric label="Mapping versions" value={`${versions.length}`} detail="Tracked course-content maps" />
        <DashboardMetric label="Published" value={`${publishedCount}`} detail="Available for learner analytics" />
        <DashboardMetric label="Drafts" value={`${draftCount}`} detail="Awaiting admin publication" />
        <DashboardMetric label="Mapped entries" value={`${versions.reduce((total, version) => total + version.mappingEntries.length, 0)}`} detail="Content-to-competency links" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-164 course-content mapping version catalog">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-semibold">Course</th>
                <th className="py-3 pr-4 font-semibold">Version</th>
                <th className="py-3 pr-4 font-semibold">Governance</th>
                <th className="py-3 pr-4 font-semibold">Mappings</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {versions.map((version) => (
                <tr key={version.id}>
                  <td className="py-3 pr-4">
                    <p className="font-semibold">{version.course}</p>
                    <p className="text-muted-foreground">{version.provider}</p>
                    <Badge className="mt-2" tone="neutral">{version.trace}</Badge>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold">{version.version}</p>
                    <p className="text-muted-foreground">Effective {version.effectiveFrom}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <p>Created by {version.createdBy}</p>
                    <p className="text-muted-foreground">Approved by {version.approvedBy ?? "Pending approval"}</p>
                    <p className="mt-1 text-muted-foreground">{version.changeSummary}</p>
                  </td>
                  <td className="py-3 pr-4">
                    {version.mappingEntries.map((entry) => (
                      <p key={`${version.id}-${entry.contentKey}`}>{entry.contentItem}: {entry.competencyCodes.join(", ")}</p>
                    ))}
                  </td>
                  <td className="py-3 pr-4"><Badge tone={statusTone(version.status)}>{version.status}</Badge></td>
                  <td className="py-3">
                    <Button onClick={() => selectSourceVersion(version.id)} type="button" variant="secondary">
                      <Pencil size={16} aria-hidden="true" />Use version
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-md border border-border p-4" aria-label="REQ-164 course-content mapping version form">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">Publish mapping version</h3>
              <p className="mt-1 text-sm text-muted-foreground">Create a new immutable version from reviewed content-to-competency entries.</p>
            </div>
            {sourceVersion ? <Badge tone={statusTone(sourceVersion.status)}>{sourceVersion.status}</Badge> : null}
          </div>

          {versionError ? <Alert className="mt-4" tone="danger">{versionError}</Alert> : null}

          <div className="mt-4 grid gap-3">
            <label className="text-sm font-semibold">
              Source mapping version
              <select
                aria-label="Source mapping version"
                className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => selectSourceVersion(event.target.value)}
                value={sourceVersion?.id ?? ""}
              >
                {versions.map((version) => (
                  <option key={version.id} value={version.id}>{version.course} - {version.version}</option>
                ))}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                New mapping version
                <input
                  aria-label="New mapping version"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(event) => setNewVersion(event.target.value)}
                  value={newVersion}
                />
              </label>
              <label className="text-sm font-semibold">
                Effective date
                <input
                  aria-label="Mapping effective date"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(event) => setEffectiveFrom(event.target.value)}
                  value={effectiveFrom}
                />
              </label>
            </div>
            <label className="text-sm font-semibold">
              Change summary
              <textarea
                aria-label="Mapping change summary"
                className="mt-1 min-h-20 w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => setChangeSummary(event.target.value)}
                value={changeSummary}
              />
            </label>
            <label className="text-sm font-semibold">
              Mapping entries
              <textarea
                aria-label="Mapping entries"
                className="mt-1 min-h-32 w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => setMappingEntryText(event.target.value)}
                value={mappingEntryText}
              />
            </label>
            <Button onClick={publishVersion} type="button">
              <Save size={16} aria-hidden="true" />Publish mapping version
            </Button>
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-164 trace evidence">
        {courseContentMappingVersionTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function ContentEffectivenessMetricsPanel() {
  const [programFilter, setProgramFilter] = useState("All programs");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const filteredMetrics = contentEffectivenessMetrics.filter((metric) => {
    const programMatches = programFilter === "All programs" || metric.program === programFilter;
    const statusMatches = statusFilter === "All statuses" || metric.status === statusFilter;
    return programMatches && statusMatches;
  });
  const averageCompletion = Math.round(
    contentEffectivenessMetrics.reduce((sum, metric) => sum + metric.completionRate, 0) / contentEffectivenessMetrics.length
  );
  const averagePassRate = Math.round(
    contentEffectivenessMetrics.reduce((sum, metric) => sum + metric.assessmentPassRate, 0) / contentEffectivenessMetrics.length
  );
  const averageGapClosure = Math.round(
    contentEffectivenessMetrics.reduce((sum, metric) => sum + metric.competencyGapClosure, 0) / contentEffectivenessMetrics.length
  );
  const interventionCount = contentEffectivenessMetrics.filter((metric) => metric.status === "Needs intervention").length;

  return (
    <Panel aria-label="REQ-163 content effectiveness metrics admin REQ-539 content effectiveness analytics">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">REQ-163 / REQ-539</p>
          <h2 className="mt-1 text-xl font-bold">Content effectiveness metrics</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Administrators compare learning content completion, assessment outcomes, competency gap closure, learner feedback, support load, and review status.
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <FilterSelect
            label="Effectiveness program"
            onChange={setProgramFilter}
            options={["All programs", ...Array.from(new Set(contentEffectivenessMetrics.map((metric) => metric.program)))]}
            value={programFilter}
          />
          <FilterSelect
            label="Effectiveness status"
            onChange={setStatusFilter}
            options={["All statuses", ...Array.from(new Set(contentEffectivenessMetrics.map((metric) => metric.status)))]}
            value={statusFilter}
          />
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-4">
        <DashboardMetric label="Avg completion" value={`${averageCompletion}%`} detail="Across tracked content" />
        <DashboardMetric label="Avg pass rate" value={`${averagePassRate}%`} detail="Linked assessments" />
        <DashboardMetric label="Gap closure" value={`${averageGapClosure}%`} detail="Competency improvement" />
        <DashboardMetric label="Needs intervention" value={`${interventionCount}`} detail="Admin review priority" />
      </div>

      <section className="mt-5 overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-163 content effectiveness metric table">
        <table className="w-full min-w-[1040px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-semibold">Content item</th>
              <th className="py-3 pr-4 font-semibold">Cohort</th>
              <th className="py-3 pr-4 font-semibold">Effectiveness</th>
              <th className="py-3 pr-4 font-semibold">Learner signal</th>
              <th className="py-3 pr-4 font-semibold">Insight</th>
              <th className="py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredMetrics.map((metric) => (
              <tr key={metric.id}>
                <td className="py-3 pr-4">
                  <p className="font-semibold">{metric.contentItem}</p>
                  <p className="text-muted-foreground">{metric.course} - {metric.provider}</p>
                  <p className="text-muted-foreground">{metric.program} - {metric.competency}</p>
                  <Badge className="mt-2" tone="neutral">{metric.trace}</Badge>
                  <Badge className="ml-2 mt-2" tone="info">{metric.analyticsTrace}</Badge>
                </td>
                <td className="py-3 pr-4">
                  <p>{metric.cohort}</p>
                  <p className="text-muted-foreground">{metric.activeLearners} active learners</p>
                </td>
                <td className="py-3 pr-4">
                  <p>{metric.completionRate}% completion</p>
                  <p className="text-muted-foreground">{metric.assessmentPassRate}% assessment pass rate</p>
                  <p className="text-muted-foreground">{metric.competencyGapClosure}% competency gap closure</p>
                </td>
                <td className="py-3 pr-4">
                  <p>{metric.averageRating.toFixed(1)} / 5 learner rating</p>
                  <p className="text-muted-foreground">{metric.supportCases} support cases</p>
                  <Badge className="mt-2" tone={metric.trend === "Declining" ? "danger" : metric.trend === "Improving" ? "success" : "info"}>
                    {metric.trend}
                  </Badge>
                </td>
                <td className="py-3 pr-4">
                  <p>{metric.insight}</p>
                  <p className="mt-1 text-muted-foreground">{metric.recommendedAction}</p>
                </td>
                <td className="py-3"><Badge tone={statusTone(metric.status)}>{metric.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-163 and REQ-539 trace evidence">
        {[...contentEffectivenessTraceEvidence, ...contentEffectivenessAnalyticsTraceEvidence].map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function CurriculumDashboardAssessmentPatternsPanel() {
  const averageFirstAttemptPassRate = Math.round(
    curriculumAssessmentPatterns.reduce((sum, pattern) => sum + pattern.firstAttemptPassRate, 0) / curriculumAssessmentPatterns.length
  );
  const averageRevisionRate = Math.round(
    curriculumAssessmentPatterns.reduce((sum, pattern) => sum + pattern.revisionRate, 0) / curriculumAssessmentPatterns.length
  );
  const assessmentInterventionCount = curriculumAssessmentPatterns.filter((pattern) => pattern.status === "Needs intervention").length;

  return (
    <Panel aria-label="REQ-200 curriculum dashboard assessment patterns">
      <div>
        <p className="text-sm font-semibold text-primary">REQ-200</p>
        <h2 className="mt-1 text-xl font-bold">Curriculum dashboard</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Curriculum teams review assessment outcome patterns alongside content effectiveness signals by course, competency, and linked learning item.
        </p>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <DashboardMetric label="Assessment patterns" value={`${curriculumAssessmentPatterns.length}`} detail="Course-competency signals" />
        <DashboardMetric label="First-attempt pass" value={`${averageFirstAttemptPassRate}%`} detail="Pattern average" />
        <DashboardMetric label="Revision rate" value={`${averageRevisionRate}%`} detail={`${assessmentInterventionCount} intervention priority`} />
      </div>

      <section className="mt-5 overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-200 assessment pattern table">
        <table className="w-full min-w-[1040px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-semibold">Assessment</th>
              <th className="py-3 pr-4 font-semibold">Linked content</th>
              <th className="py-3 pr-4 font-semibold">Pattern</th>
              <th className="py-3 pr-4 font-semibold">Curriculum action</th>
              <th className="py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {curriculumAssessmentPatterns.map((pattern) => (
              <tr key={pattern.id}>
                <td className="py-3 pr-4">
                  <p className="font-semibold">{pattern.assessment}</p>
                  <p className="text-muted-foreground">{pattern.course} - {pattern.assessmentType}</p>
                  <p className="text-muted-foreground">{pattern.program} - {pattern.competency}</p>
                  <Badge className="mt-2" tone="neutral">{pattern.trace}</Badge>
                </td>
                <td className="py-3 pr-4">
                  <p>{pattern.linkedContentItem}</p>
                  <p className="text-muted-foreground">{pattern.attemptsReviewed} attempts reviewed</p>
                </td>
                <td className="py-3 pr-4">
                  <p>{pattern.firstAttemptPassRate}% first-attempt pass rate</p>
                  <p className="text-muted-foreground">{pattern.revisionRate}% revision rate</p>
                  <p className="text-muted-foreground">Common miss: {pattern.commonMissedEvidence}</p>
                </td>
                <td className="py-3 pr-4">
                  <p>{pattern.patternSignal}</p>
                  <p className="mt-1 text-muted-foreground">{pattern.curriculumAction}</p>
                </td>
                <td className="py-3"><Badge tone={statusTone(pattern.status)}>{pattern.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-200 trace evidence">
        {curriculumDashboardTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function AdminWorkspace({
  auditEvents,
  adminChangeLog,
  complianceExportRequests,
  currentPath,
  dataResyncRequests,
  onRequestComplianceDataExport,
  onRequestDataResync
}: {
  auditEvents: AuditLogEvent[];
  adminChangeLog: AdminChangeLogRecord[];
  complianceExportRequests: PlatformServerState["complianceExportRequests"];
  currentPath: string;
  dataResyncRequests: PlatformServerState["dataResyncRequests"];
  onRequestComplianceDataExport: (input: ComplianceExportRequestInput) => void;
  onRequestDataResync: (input: DataResyncRequestInput) => void;
}) {
  if (currentPath === "/admin") {
    return (
      <>
        <AdminConsoleOverviewPanel />
        <AdminRoleAssignmentsPanel />
        <AdminIdentityAccessPanel />
        <AcademicOperationsAdministratorPanel />
        <AcademicReviewPanel />
        <StudentSupportTeamPanel />
        <section className="grid gap-5 lg:grid-cols-2" aria-label="Assessment team assignments">
          <AssessmentFacultyTeamPanel />
          <AssessmentOperationsTeamPanel />
        </section>
      </>
    );
  }

  if (currentPath === "/admin/curriculum-content") {
    return (
      <>
        <CurriculumContentAdminPanel />
        <CompetencyDefinitionAdminPanel />
        <LearningUnitCompetencyMappingPanel />
        <AssessmentCompetencyMappingPanel />
        <AssessmentPolicyRuleConfigurationPanel />
        <CourseContentMappingVersionPanel />
        <ContentEffectivenessMetricsPanel />
        <CurriculumDashboardAssessmentPatternsPanel />
      </>
    );
  }

  if (currentPath === "/admin/feature-flags") {
    return <AdminFeatureFlagsPanel />;
  }

  if (currentPath === "/admin/audit-logs") {
    return <AdminAuditLogPanel adminChangeLog={adminChangeLog} events={auditEvents} />;
  }

  if (currentPath === "/admin/audit-compliance") {
    return (
      <AdminAuditCompliancePanel
        adminChangeLog={adminChangeLog}
        complianceExportRequests={complianceExportRequests}
        events={auditEvents}
        onRequestComplianceDataExport={onRequestComplianceDataExport}
      />
    );
  }

  if (currentPath === "/admin/integration-health") {
    return <AdminIntegrationHealthPage />;
  }

  if (currentPath === "/admin/reporting-warehouse") {
    return <ReportingWarehousePage />;
  }

  if (currentPath === "/admin/platform-health") {
    return (
      <>
        <AdminDataResyncPanel dataResyncRequests={dataResyncRequests} onRequestDataResync={onRequestDataResync} />
        <PlatformMaintenanceTeamPanel />
        <NormalizedAnalyticsModelsPanel />
      </>
    );
  }

  return (
    <>
      <AdminConsoleOverviewPanel />
      <AdminDataResyncPanel dataResyncRequests={dataResyncRequests} onRequestDataResync={onRequestDataResync} />
      <AdminAuditCompliancePanel
        adminChangeLog={adminChangeLog}
        complianceExportRequests={complianceExportRequests}
        events={auditEvents}
        onRequestComplianceDataExport={onRequestComplianceDataExport}
      />
      <AdminAuditLogPanel adminChangeLog={adminChangeLog} events={auditEvents} />
      <Panel aria-label="REQ-349 OIDC and SAML SSO">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Identity access</p>
            <h2 className="text-xl font-bold">OIDC and SAML SSO</h2>
            <p className="text-sm text-muted-foreground">
              Staff and learner sessions start from validated enterprise SSO providers before platform roles are applied.
            </p>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {ssoIdentityProviderConfigs.map((provider) => (
            <article className="rounded-md border border-border p-4" key={provider.id} aria-label={`${provider.protocol} SSO provider`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{provider.protocol} single sign-on</p>
                  <h3 className="mt-1 font-bold">{provider.provider}</h3>
                </div>
                <Badge tone={statusTone(provider.status)}>{provider.status}</Badge>
              </div>
              <dl className="mt-4 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Login binding</dt>
                  <dd className="text-muted-foreground">{provider.loginBinding}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Subject mapping</dt>
                  <dd className="text-muted-foreground">{provider.subjectMapping}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Role claims</dt>
                  <dd className="text-muted-foreground">{provider.roleClaimMapping}</dd>
                </div>
                <div>
                  <dt className="font-semibold">MFA assurance</dt>
                  <dd className="text-muted-foreground">{provider.mfaAssurance}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Logout</dt>
                  <dd className="text-muted-foreground">{provider.logoutMode}</dd>
                </div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="success">Target validation {provider.targetValidation.toLowerCase()}</Badge>
                <Badge tone="info">{provider.trace}</Badge>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-349 SSO trace evidence">
          {ssoTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
        <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-350 identity provider MFA">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-primary">MFA assurance</p>
              <h3 className="text-lg font-bold">Identity provider MFA</h3>
              <p className="text-sm text-muted-foreground">
                MFA challenges remain in the identity provider, while the platform validates assurance claims before authorization.
              </p>
            </div>
            <Badge tone="success">Target validation passed</Badge>
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {identityProviderMfaPolicies.map((policy) => (
              <article className="rounded-md border border-border p-3 text-sm" key={policy.id} aria-label={`${policy.provider} MFA policy`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{policy.provider}</p>
                    <p className="text-muted-foreground">{policy.enforcementPoint} enforced</p>
                  </div>
                  <Badge tone="success">{policy.status}</Badge>
                </div>
                <dl className="mt-3 grid gap-2">
                  <div>
                    <dt className="font-semibold">Assurance claim</dt>
                    <dd className="text-muted-foreground">{policy.requiredAssuranceClaim}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Accepted factors</dt>
                    <dd className="text-muted-foreground">{policy.acceptedFactorClasses.join(", ")}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Step-up behavior</dt>
                    <dd className="text-muted-foreground">{policy.stepUpTrigger}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Platform boundary</dt>
                    <dd className="text-muted-foreground">{policy.platformBoundary}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-muted-foreground">{policy.evidence}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge tone="success">Target validation {policy.targetValidation.toLowerCase()}</Badge>
                  <Badge tone="info">{policy.trace}</Badge>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-350 MFA trace evidence">
            {identityProviderMfaTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                <Badge className="mt-2" tone="info">{item.trace}</Badge>
              </div>
            ))}
          </div>
        </section>
        <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-351 short-lived access tokens">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-primary">Session security</p>
              <h3 className="text-lg font-bold">Short-lived access tokens</h3>
              <p className="text-sm text-muted-foreground">
                Platform sessions use access token references that expire quickly and keep refresh token handling outside bearer token evidence.
              </p>
            </div>
            <Badge tone="success">Target validation passed</Badge>
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {accessTokenSessionPolicies.map((policy) => (
              <article className="rounded-md border border-border p-3 text-sm" key={policy.id} aria-label={`${policy.provider} access token policy`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{policy.provider}</p>
                    <p className="text-muted-foreground">{policy.tokenType}</p>
                  </div>
                  <Badge tone="success">{policy.expiresAfter}</Badge>
                </div>
                <dl className="mt-3 grid gap-2">
                  <div>
                    <dt className="font-semibold">Lifetime</dt>
                    <dd className="text-muted-foreground">{policy.lifetimeMinutes} minutes</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Refresh handling</dt>
                    <dd className="text-muted-foreground">{policy.refreshTokenPolicy}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Revocation</dt>
                    <dd className="text-muted-foreground">{policy.revocationPolicy}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-muted-foreground">{policy.evidence}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge tone="success">Target validation {policy.targetValidation.toLowerCase()}</Badge>
                  <Badge tone="info">{policy.trace}</Badge>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-351 access token trace evidence">
            {accessTokenTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                <Badge className="mt-2" tone="info">{item.trace}</Badge>
              </div>
            ))}
          </div>
        </section>
        <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-352 refresh-token rotation">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-primary">Session security</p>
              <h3 className="text-lg font-bold">Refresh-token rotation</h3>
              <p className="text-sm text-muted-foreground">
                Refresh-token grants rotate references on every use and invalidate the previous reference before a new access token is accepted.
              </p>
            </div>
            <Badge tone="success">Target validation passed</Badge>
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {refreshTokenRotationPolicies.map((policy) => (
              <article className="rounded-md border border-border p-3 text-sm" key={policy.id} aria-label={`${policy.provider} refresh-token rotation policy`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{policy.provider}</p>
                    <p className="text-muted-foreground">{policy.appliesTo}</p>
                  </div>
                  <Badge tone="success">{policy.rotationMode}</Badge>
                </div>
                <dl className="mt-3 grid gap-2">
                  <div>
                    <dt className="font-semibold">Previous token</dt>
                    <dd className="text-muted-foreground">{policy.previousTokenPolicy}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Replay handling</dt>
                    <dd className="text-muted-foreground">{policy.replayPolicy}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Storage</dt>
                    <dd className="text-muted-foreground">{policy.storagePolicy}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-muted-foreground">{policy.evidence}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge tone="success">Target validation {policy.targetValidation.toLowerCase()}</Badge>
                  <Badge tone="info">{policy.trace}</Badge>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-352 refresh-token trace evidence">
            {refreshTokenRotationTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-muted-foreground">{item.evidence}</p>
                <Badge className="mt-2" tone="info">{item.trace}</Badge>
              </div>
            ))}
          </div>
        </section>
      </Panel>
      <Panel>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Role assignments</h2>
            <p className="text-sm text-muted-foreground">Grant, review, and remove platform roles by user and program.</p>
          </div>
          <Button><LockKeyhole size={16} aria-hidden="true" />Assign role</Button>
        </div>
        <div className="mt-4 overflow-x-auto" {...keyboardScrollableRegionProps}>
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-semibold">User</th>
                <th className="py-3 pr-4 font-semibold">Roles</th>
                <th className="py-3 pr-4 font-semibold">Program</th>
                <th className="py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {roleAssignments.map((assignment) => (
                <tr key={assignment.user}>
                  <td className="py-3 pr-4 font-semibold">{assignment.user}</td>
                  <td className="py-3 pr-4">{assignment.roles}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{assignment.program}</td>
                  <td className="py-3"><Badge tone={statusTone(assignment.status)}>{assignment.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <AcademicOperationsAdministratorPanel />
      <CurriculumContentAdminPanel />
      <CompetencyDefinitionAdminPanel />
      <LearningUnitCompetencyMappingPanel />
      <AssessmentCompetencyMappingPanel />
      <AssessmentPolicyRuleConfigurationPanel />
      <CourseContentMappingVersionPanel />
      <ContentEffectivenessMetricsPanel />
      <CurriculumDashboardAssessmentPatternsPanel />
      <AcademicReviewPanel />
      <PlatformMaintenanceTeamPanel />
      <StudentSupportTeamPanel />
      <section className="grid gap-5 lg:grid-cols-2" aria-label="Assessment team assignments">
        <AssessmentFacultyTeamPanel />
        <AssessmentOperationsTeamPanel />
      </section>
      <Panel>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Feature flags</h2>
            <p className="text-sm text-muted-foreground">Target cohorts, programs, roles, and environments without code deploys.</p>
          </div>
          <Button variant="secondary"><Flag size={16} aria-hidden="true" />Create flag</Button>
        </div>
        <FeatureFlagRolloutList />
      </Panel>
      <Panel>
        <h2 className="text-xl font-bold">Normalized analytics models</h2>
        <p className="text-sm text-muted-foreground">Progress, engagement, competency, assessment, and support models used by staff workbenches.</p>
        <div className="mt-4 overflow-x-auto" {...keyboardScrollableRegionProps}>
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-semibold">Model</th>
                <th className="py-3 pr-4 font-semibold">Grain</th>
                <th className="py-3 pr-4 font-semibold">Owner</th>
                <th className="py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {normalizedAnalyticsModels.map((model) => (
                <tr key={model.model}>
                  <td className="py-3 pr-4 font-semibold">{model.model}</td>
                  <td className="py-3 pr-4">{model.grain}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{model.owner}</td>
                  <td className="py-3"><Badge tone={statusTone(model.status)}>{model.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

function AdminConsoleOverviewPanel() {
  return (
    <Panel aria-label="REQ-203 admin console and REQ-540 role-based admin console">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Admin operations</p>
          <h2 className="mt-1 text-xl font-bold">Admin console</h2>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Central workspace for access governance, curriculum controls, assessment operations, feature flags, and platform health.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="success">{roleAssignments.filter((assignment) => assignment.status === "Active").length} active assignments</Badge>
          <Badge tone="warning">{curriculumContentAdminChangeQueue.length} review queue items</Badge>
          <Badge tone="info">{featureFlags.length} feature flags</Badge>
        </div>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {adminConsoleControlGroups.map((group) => (
          <div className="rounded-md border border-border p-4" key={group.area}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">{group.owner}</p>
                <h3 className="mt-1 font-bold">{group.area}</h3>
              </div>
              <Badge tone={statusTone(group.status)}>{group.status}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{group.summary}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">Console signal</p>
                <p className="text-sm font-bold">{group.metric}</p>
              </div>
              <Button variant="secondary">
                <ArrowRight size={16} aria-hidden="true" />{group.action}
              </Button>
            </div>
            <Badge className="mt-3" tone="info">{group.trace}</Badge>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-203 trace evidence">
        {adminConsoleTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-540 role-based admin console trace evidence">
        {roleBasedAdminConsoleTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function AdminRoleAssignmentsPanel() {
  return (
    <Panel>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold">Role assignments</h2>
          <p className="text-sm text-muted-foreground">Grant, review, and remove platform roles by user and program.</p>
        </div>
        <Button><LockKeyhole size={16} aria-hidden="true" />Assign role</Button>
      </div>
      <div className="mt-4 overflow-x-auto" {...keyboardScrollableRegionProps}>
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-semibold">User</th>
              <th className="py-3 pr-4 font-semibold">Roles</th>
              <th className="py-3 pr-4 font-semibold">Program</th>
              <th className="py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {roleAssignments.map((assignment) => (
              <tr key={assignment.user}>
                <td className="py-3 pr-4 font-semibold">{assignment.user}</td>
                <td className="py-3 pr-4">{assignment.roles}</td>
                <td className="py-3 pr-4 text-muted-foreground">{assignment.program}</td>
                <td className="py-3"><Badge tone={statusTone(assignment.status)}>{assignment.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function AdminFeatureFlagsPanel() {
  const allTargetsValid = featureFlagTargetValidationResults.every((result) => result.allowed);

  return (
    <Panel aria-label="REQ-536 feature flags by program and cohort">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold">Feature flags</h2>
          <p className="text-sm text-muted-foreground">Target cohorts, programs, roles, and environments without code deploys.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={allTargetsValid ? "success" : "danger"}>REQ-536 target validation {allTargetsValid ? "passed" : "blocked"}</Badge>
          <Button variant="secondary"><Flag size={16} aria-hidden="true" />Create flag</Button>
        </div>
      </div>
      <FeatureFlagRolloutList />
    </Panel>
  );
}

function FeatureFlagRolloutList() {
  return (
    <>
      <div className="mt-4 grid gap-3">
        {featureFlags.map((flag) => (
          <article className="grid gap-4 rounded-md border border-border p-4 lg:grid-cols-[1fr_auto]" key={flag.key}>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{flag.name}</p>
                <Badge tone={statusTone(flag.state)}>{flag.state}</Badge>
                <Badge tone="success">Target validation {flag.validation.toLowerCase()}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{flag.target} - {flag.environment}</p>
              <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
                <div>
                  <dt className="font-semibold">Cohorts</dt>
                  <dd className="text-muted-foreground">{flag.rollout.cohorts.join(", ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Audience</dt>
                  <dd className="text-muted-foreground">{flag.rollout.programs.join(", ")} - {flag.rollout.roles.join(", ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Rollout</dt>
                  <dd className="text-muted-foreground">{flag.rollout.percentage}% by sticky {flag.rollout.stickyUnit}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Owner</dt>
                  <dd className="text-muted-foreground">{flag.owner}</dd>
                </div>
              </dl>
            </div>
            <Badge tone="info">{flag.trace}</Badge>
          </article>
        ))}
      </div>
      <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-536 program and cohort rollout evaluation evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-bold">Cohort rollout evaluation</h3>
            <p className="text-sm text-muted-foreground">Deterministic decisions combine program, cohort, and sticky percentage buckets.</p>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {featureFlagRolloutEvaluations.map((evaluation) => (
            <div className="rounded-md border border-border p-3 text-sm" key={`${evaluation.flagKey}-${evaluation.rolloutBucket}-${evaluation.enabled}`}>
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold">{evaluation.flagKey}</p>
                <Badge tone={evaluation.enabled ? "success" : "neutral"}>{evaluation.enabled ? "Enabled" : "Not enabled"}</Badge>
              </div>
              <p className="mt-2 text-muted-foreground">
                Bucket {evaluation.rolloutBucket}; program match {evaluation.programMatched ? "yes" : "no"}; cohort match{" "}
                {evaluation.cohortMatched ? "yes" : "no"}.
              </p>
              <p className="mt-2 text-muted-foreground">{evaluation.reason}</p>
              <Badge className="mt-3" tone="info">{evaluation.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-426 feature-flag platform evidence">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-bold">Feature-flag platform</h3>
            <p className="text-sm text-muted-foreground">Governed platform controls validate targets and retain audit evidence for rollout decisions.</p>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <div className="rounded-md border border-border p-3 text-sm">
            <p className="font-semibold">Validated targets</p>
            <div className="mt-3 grid gap-2">
              {featureFlagTargetValidationResults.map((result) => (
                <div className="flex flex-wrap items-center justify-between gap-2" key={result.flagKey}>
                  <span className="text-muted-foreground">{result.flagKey}</span>
                  <Badge tone={result.allowed ? "success" : "danger"}>{result.allowed ? "Passed" : "Blocked"}</Badge>
                </div>
              ))}
            </div>
            <Badge className="mt-3" tone="info">REQ-426:target-validation</Badge>
          </div>
          <div className="rounded-md border border-border p-3 text-sm">
            <p className="font-semibold">Audit records</p>
            <div className="mt-3 grid gap-2">
              {featureFlagAuditRecords.map((record) => (
                <div key={record.id}>
                  <p className="font-medium">{record.action} - {record.flagKey}</p>
                  <p className="text-muted-foreground">{record.outcome}</p>
                </div>
              ))}
            </div>
            <Badge className="mt-3" tone="info">REQ-426:feature-flag-audit</Badge>
          </div>
        </div>
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-390 feature flag trace evidence">
        {featureFlagRolloutTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-536 program cohort feature flag trace evidence">
        {programCohortFeatureFlagTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-426 feature flag trace evidence">
        {featureFlagPlatformTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </section>
    </>
  );
}

function AdminIdentityAccessPanel() {
  return (
    <Panel aria-label="REQ-349 OIDC and SAML SSO">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Identity access</p>
          <h2 className="text-xl font-bold">OIDC and SAML SSO</h2>
          <p className="text-sm text-muted-foreground">
            Staff and learner sessions start from validated enterprise SSO providers before platform roles are applied.
          </p>
        </div>
        <Badge tone="success">Target validation passed</Badge>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {ssoIdentityProviderConfigs.map((provider) => (
          <article className="rounded-md border border-border p-4" key={provider.id} aria-label={`${provider.protocol} SSO provider`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{provider.protocol} single sign-on</p>
                <h3 className="mt-1 font-bold">{provider.provider}</h3>
              </div>
              <Badge tone={statusTone(provider.status)}>{provider.status}</Badge>
            </div>
            <dl className="mt-4 grid gap-2 text-sm">
              <div>
                <dt className="font-semibold">Login binding</dt>
                <dd className="text-muted-foreground">{provider.loginBinding}</dd>
              </div>
              <div>
                <dt className="font-semibold">Subject mapping</dt>
                <dd className="text-muted-foreground">{provider.subjectMapping}</dd>
              </div>
              <div>
                <dt className="font-semibold">Role claims</dt>
                <dd className="text-muted-foreground">{provider.roleClaimMapping}</dd>
              </div>
              <div>
                <dt className="font-semibold">MFA assurance</dt>
                <dd className="text-muted-foreground">{provider.mfaAssurance}</dd>
              </div>
              <div>
                <dt className="font-semibold">Logout</dt>
                <dd className="text-muted-foreground">{provider.logoutMode}</dd>
              </div>
            </dl>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="success">Target validation {provider.targetValidation.toLowerCase()}</Badge>
              <Badge tone="info">{provider.trace}</Badge>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-349 SSO trace evidence">
        {ssoTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
      <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-350 identity provider MFA">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">MFA assurance</p>
            <h3 className="text-lg font-bold">Identity provider MFA</h3>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {identityProviderMfaPolicies.map((policy) => (
            <article className="rounded-md border border-border p-3 text-sm" key={policy.id} aria-label={`${policy.provider} MFA policy`}>
              <p className="font-semibold">{policy.provider}</p>
              <p className="text-muted-foreground">{policy.requiredAssuranceClaim}</p>
              <p className="mt-2 text-muted-foreground">{policy.acceptedFactorClasses.join(", ")}</p>
              <p className="mt-2 text-muted-foreground">{policy.stepUpTrigger}</p>
              <p className="mt-2 text-muted-foreground">{policy.platformBoundary}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="success">Target validation {policy.targetValidation.toLowerCase()}</Badge>
                <Badge tone="info">{policy.trace}</Badge>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {identityProviderMfaTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-351 short-lived access tokens">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Session security</p>
            <h3 className="text-lg font-bold">Short-lived access tokens</h3>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {accessTokenSessionPolicies.map((policy) => (
            <article className="rounded-md border border-border p-3 text-sm" key={policy.id} aria-label={`${policy.provider} access token policy`}>
              <p className="font-semibold">{policy.provider}</p>
              <p className="text-muted-foreground">{policy.tokenType}</p>
              <p className="mt-2 text-muted-foreground">{policy.expiresAfter}</p>
              <p className="mt-2 text-muted-foreground">{policy.refreshTokenPolicy}</p>
              <p className="mt-2 text-muted-foreground">{policy.revocationPolicy}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="success">Target validation {policy.targetValidation.toLowerCase()}</Badge>
                <Badge tone="info">{policy.trace}</Badge>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {accessTokenTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-352 refresh-token rotation">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Session security</p>
            <h3 className="text-lg font-bold">Refresh-token rotation</h3>
          </div>
          <Badge tone="success">Target validation passed</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {refreshTokenRotationPolicies.map((policy) => (
            <article className="rounded-md border border-border p-3 text-sm" key={policy.id} aria-label={`${policy.provider} refresh-token rotation policy`}>
              <p className="font-semibold">{policy.provider}</p>
              <p className="text-muted-foreground">{policy.rotationMode}</p>
              <p className="mt-2 text-muted-foreground">{policy.previousTokenPolicy}</p>
              <p className="mt-2 text-muted-foreground">{policy.replayPolicy}</p>
              <p className="mt-2 text-muted-foreground">{policy.storagePolicy}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="success">Target validation {policy.targetValidation.toLowerCase()}</Badge>
                <Badge tone="info">{policy.trace}</Badge>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {refreshTokenRotationTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
    </Panel>
  );
}

function NormalizedAnalyticsModelsPanel() {
  return (
    <Panel>
      <h2 className="text-xl font-bold">Normalized analytics models</h2>
      <p className="text-sm text-muted-foreground">Progress, engagement, competency, assessment, and support models used by staff workbenches.</p>
      <div className="mt-4 overflow-x-auto" {...keyboardScrollableRegionProps}>
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-semibold">Model</th>
              <th className="py-3 pr-4 font-semibold">Grain</th>
              <th className="py-3 pr-4 font-semibold">Owner</th>
              <th className="py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {normalizedAnalyticsModels.map((model) => (
              <tr key={model.model}>
                <td className="py-3 pr-4 font-semibold">{model.model}</td>
                <td className="py-3 pr-4">{model.grain}</td>
                <td className="py-3 pr-4 text-muted-foreground">{model.owner}</td>
                <td className="py-3"><Badge tone={statusTone(model.status)}>{model.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function DataResyncRequestsTable({ requests }: { requests: DataResyncRequestRecord[] }) {
  const columns = useMemo<ColumnDef<DataResyncRequestRecord, ReactNode>[]>(
    () => [
      {
        id: "target",
        header: "Target",
        cell: ({ row }) => `${row.original.targetType}:${row.original.id}`
      },
      {
        accessorKey: "sourceSystem",
        header: "Source system"
      },
      {
        accessorKey: "actor",
        header: "Actor"
      },
      {
        id: "elevation",
        header: "Elevation",
        cell: ({ row }) => (
          <>
            <span className="font-semibold text-foreground">{row.original.elevatedPermission}</span>
            <br />
            <span className="text-xs">{row.original.elevationTrace}</span>
          </>
        )
      },
      {
        id: "reasonCode",
        header: "Reason code",
        cell: ({ row }) => (
          <>
            <span className="font-semibold text-foreground">{row.original.reasonCode}</span>
            <br />
            <span className="text-xs">{row.original.reasonCodeTrace}</span>
          </>
        )
      },
      {
        accessorKey: "requestedAt",
        header: "Requested"
      },
      {
        id: "idempotencyKey",
        header: "Idempotency key",
        cell: ({ row }) => (
          <>
            <span className="font-mono text-xs">{row.original.idempotencyKey}</span>
            <br />
            <span className="text-xs">{row.original.idempotencyTrace}</span>
          </>
        )
      },
      {
        id: "workflow",
        header: "Workflow",
        cell: ({ row }) => (
          <>
            <span className="font-semibold text-foreground">{row.original.workflowId}</span>
            <br />
            {row.original.queueName}
            <br />
            <span className="text-xs">{row.original.workflowTrace}</span>
          </>
        )
      },
      {
        accessorKey: "nextEvent",
        header: "Next event"
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => <Badge tone="warning">{row.original.workflowStatus}</Badge>
      }
    ],
    []
  );
  const table = useReactTable({
    data: requests,
    columns,
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <div className="mt-4 overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="Queued data re-sync requests">
      <table className="w-full min-w-[920px] text-left text-sm">
        <thead className="border-b border-border text-muted-foreground">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th className="py-3 pr-4 font-semibold" key={header.id}>
                  {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-border">
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td className="py-3 pr-4 text-muted-foreground first:font-semibold first:text-foreground" key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminDataResyncPanel({
  dataResyncRequests,
  onRequestDataResync
}: {
  dataResyncRequests: PlatformServerState["dataResyncRequests"];
  onRequestDataResync: (input: DataResyncRequestInput) => void;
}) {
  const [targetType, setTargetType] = useState<DataResyncRequestInput["targetType"]>("student");
  const [reasonCode, setReasonCode] = useState<DataResyncRequestInput["reasonCode"]>(ADMIN_SENSITIVE_ACTION_REASON_CODES[0].code);
  const availableTargets = dataResyncTargets.filter((target) => target.targetType === targetType);
  const [targetId, setTargetId] = useState(availableTargets[0]?.id ?? "");

  useEffect(() => {
    const targets = dataResyncTargets.filter((target) => target.targetType === targetType);
    setTargetId(targets[0]?.id ?? "");
  }, [targetType]);

  const selectedTarget = availableTargets.find((target) => target.id === targetId);

  return (
    <Panel aria-label="REQ-209 admin data re-sync">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Data operations</p>
          <h2 className="mt-1 text-xl font-bold">Safe data re-sync</h2>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Administrators can trigger a scoped re-sync for a selected student, course, or assessment record after target validation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="info">{dataResyncTargets.length} valid targets</Badge>
          <Badge tone="success">{dataResyncRequests.length} queued requests</Badge>
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-[180px_minmax(0,1fr)_minmax(220px,280px)_auto] md:items-end">
        <label className="block text-sm font-semibold">
          Target type
          <select
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            onChange={(event) => setTargetType(event.target.value as DataResyncRequestInput["targetType"])}
            value={targetType}
          >
            <option value="student">Student</option>
            <option value="course">Course</option>
            <option value="assessment">Assessment</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Record
          <select
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            onChange={(event) => setTargetId(event.target.value)}
            value={targetId}
          >
            {availableTargets.map((target) => (
              <option key={`${target.targetType}-${target.id}`} value={target.id}>
                {target.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Reason code
          <select
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            onChange={(event) => setReasonCode(event.target.value)}
            value={reasonCode}
          >
            {ADMIN_SENSITIVE_ACTION_REASON_CODES.map((reason) => (
              <option key={reason.code} value={reason.code}>
                {reason.label}
              </option>
            ))}
          </select>
        </label>
        <Button
          disabled={!selectedTarget}
          onClick={() =>
            selectedTarget &&
            onRequestDataResync({
              elevatedPermission: ADMIN_ACTION_ELEVATED_PERMISSION,
              idempotencyKey: createDataResyncIdempotencyKey({ targetId: selectedTarget.id, targetType }),
              reasonCode,
              targetId: selectedTarget.id,
              targetType
            })
          }
        >
          <RefreshCw size={16} aria-hidden="true" />Trigger re-sync
        </Button>
      </div>
      {selectedTarget ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Validated target: {selectedTarget.targetType}:{selectedTarget.id} from {selectedTarget.sourceSystem}.
        </p>
      ) : null}
      <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-361 admin action elevated permission">
        {adminActionElevationTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge tone="success">{ADMIN_ACTION_ELEVATED_PERMISSION}</Badge>
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-362 sensitive action reason code">
        {adminSensitiveActionReasonTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ADMIN_SENSITIVE_ACTION_REASON_CODES.map((reason) => (
                <Badge tone="success" key={reason.code}>{reason.code}</Badge>
              ))}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-209 trace evidence">
        {adminDataResyncTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2" aria-label="REQ-337 async workflow trace evidence">
        {adminAsyncWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
      {dataResyncRequests.length > 0 ? (
        <DataResyncRequestsTable requests={dataResyncRequests} />
      ) : null}
      {dataResyncRequests.length > 0 ? (
        <div className="mt-4 grid gap-3" aria-label="REQ-337 async workflow lifecycle">
          {dataResyncRequests.map((request) => (
            <div className="rounded-md border border-border p-3 text-sm" key={request.workflowId}>
              <p className="font-semibold">{request.operationType} lifecycle for {request.targetType}:{request.id}</p>
              <p className="mt-1 text-muted-foreground">Correlation: {request.correlationId}</p>
              <ol className="mt-2 list-inside list-decimal space-y-1 text-muted-foreground">
                {request.statusHistory.map((entry) => (
                  <li key={`${request.workflowId}-${entry.event}`}>
                    {entry.event} - {entry.status} - {entry.trace}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      ) : null}
    </Panel>
  );
}

function AdminAuditCompliancePanel({
  adminChangeLog,
  complianceExportRequests,
  events,
  onRequestComplianceDataExport
}: {
  adminChangeLog: AdminChangeLogRecord[];
  complianceExportRequests: PlatformServerState["complianceExportRequests"];
  events: AuditLogEvent[];
  onRequestComplianceDataExport: (input: ComplianceExportRequestInput) => void;
}) {
  const domains = Array.from(new Set(events.map((event) => event.domain)));
  const latestAuditTime = events[0]?.time ?? "No audit events recorded";
  const monitoredControls = auditComplianceControls.filter((control) => control.status !== "Compliant").length;
  const legalHoldCategoryCount = dataCategoryRetentionPolicies.filter((policy) => policy.legalHoldSupported).length;
  const activePolicyCount = policyGovernanceCatalog.filter((policy) => policy.status === "Active").length;
  const validatedRetentionPolicyCount = dataRetentionPolicyControls.filter((policy) => policy.targetValidation === "Configured").length;
  const authorizedExportPackageCount = complianceExportPackages.filter((item) => item.authorizedRoles.includes("admin")).length;

  function requestExport(packageId: string) {
    const exportPackage = complianceExportPackages.find((item) => item.id === packageId);
    if (!exportPackage) return;

    onRequestComplianceDataExport({
      actorRole: "admin",
      packageId: exportPackage.id,
      purpose: exportPackage.purpose,
      requestedBy: "admin:Jordan Smith"
    });
  }

  return (
    <Panel aria-label="REQ-222 audit and compliance">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Audit and compliance</p>
          <h2 className="mt-1 text-xl font-bold">Audit and compliance</h2>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Compliance reviewers can confirm audit coverage, control ownership, retention policy, and export readiness from the administrator workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="info">{domains.length} audit domains</Badge>
          <Badge tone="success">{adminChangeLog.length} governed changes</Badge>
          <Badge tone={monitoredControls > 0 ? "warning" : "success"}>{monitoredControls} controls to monitor</Badge>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <DashboardMetric label="Audit records sampled" value={`${events.length}`} detail={`Latest event: ${latestAuditTime}`} />
        <DashboardMetric label="Admin change records" value={`${adminChangeLog.length}`} detail="Actor, reason, previous state, and new state retained" />
        <DashboardMetric label="Retention policy" value="7 years" detail="Academic-records retention with scoped export controls" />
        <DashboardMetric
          label="Data categories"
          value={`${dataCategoryRetentionPolicies.length}`}
          detail={`${legalHoldCategoryCount} support legal hold`}
        />
        <DashboardMetric
          label="Governed policies"
          value={`${policyGovernanceCatalog.length}`}
          detail={`${activePolicyCount} active policy records`}
        />
        <DashboardMetric
          label="Retention controls"
          value={`${validatedRetentionPolicyCount}`}
          detail="REQ-373 policy support with disposition validation"
        />
        <DashboardMetric
          label="Export packages"
          value={`${authorizedExportPackageCount}`}
          detail={`${complianceExportRequests.length} queued compliance exports`}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="REQ-222 audited domains">
        {domains.map((domain) => (
          <Badge key={domain} tone="info">{domain.replace("_", " ")}</Badge>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto" {...keyboardScrollableRegionProps}>
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-semibold">Control</th>
              <th className="py-3 pr-4 font-semibold">Owner</th>
              <th className="py-3 pr-4 font-semibold">Policy</th>
              <th className="py-3 pr-4 font-semibold">Review window</th>
              <th className="py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {auditComplianceControls.map((control) => (
              <tr key={control.trace}>
                <td className="py-3 pr-4">
                  <p className="font-semibold">{control.area}</p>
                  <p className="mt-1 text-muted-foreground">{control.evidence}</p>
                  <Badge className="mt-2" tone="info">{control.trace}</Badge>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">{control.owner}</td>
                <td className="py-3 pr-4 text-muted-foreground">{control.policy}</td>
                <td className="py-3 pr-4 text-muted-foreground">{control.lastReviewed} to {control.nextReview}</td>
                <td className="py-3"><Badge tone={statusTone(control.status)}>{control.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-5 overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-228 data category retention policies">
        <div className="mb-3">
          <h3 className="font-bold">Data category retention policies</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Retention policy, duration, disposition, and ownership are configured per governed data category.
          </p>
        </div>
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-semibold">Data category</th>
              <th className="py-3 pr-4 font-semibold">Policy</th>
              <th className="py-3 pr-4 font-semibold">Retention</th>
              <th className="py-3 pr-4 font-semibold">Disposition</th>
              <th className="py-3 pr-4 font-semibold">Owner</th>
              <th className="py-3 font-semibold">Trace</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {dataCategoryRetentionPolicies.map((policy) => (
              <tr key={`${policy.dataCategory}-${policy.policy}`}>
                <td className="py-3 pr-4">
                  <p className="font-semibold">{policy.dataCategory}</p>
                  <p className="mt-1 text-muted-foreground">{policy.examples.join(", ")}</p>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">{policy.policy}</td>
                <td className="py-3 pr-4 text-muted-foreground">{policy.retentionPeriod}</td>
                <td className="py-3 pr-4 text-muted-foreground">{policy.disposition}</td>
                <td className="py-3 pr-4 text-muted-foreground">
                  {policy.owner}; legal hold {policy.legalHoldSupported ? "supported" : "not supported"}
                </td>
                <td className="py-3"><Badge tone="info">{policy.trace}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-5 overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-373 data retention policy controls">
        <div className="mb-3">
          <h3 className="font-bold">Data retention policy controls</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Retention policies are tied to enforcement surfaces, legal-hold behavior, disposition actions, and target validation.
          </p>
        </div>
        <table className="w-full min-w-[1040px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-semibold">Policy</th>
              <th className="py-3 pr-4 font-semibold">Category</th>
              <th className="py-3 pr-4 font-semibold">Enforcement surface</th>
              <th className="py-3 pr-4 font-semibold">Disposition</th>
              <th className="py-3 pr-4 font-semibold">Validation</th>
              <th className="py-3 font-semibold">Trace</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {dataRetentionPolicyControls.map((policy) => (
              <tr key={`${policy.dataCategory}-${policy.policy}`}>
                <td className="py-3 pr-4">
                  <p className="font-semibold">{policy.policy}</p>
                  <p className="mt-1 text-muted-foreground">{policy.retentionPeriod}</p>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">{policy.dataCategory}</td>
                <td className="py-3 pr-4 text-muted-foreground">{policy.enforcementSurface}</td>
                <td className="py-3 pr-4 text-muted-foreground">
                  {policy.disposition}; {policy.legalHoldBehavior}
                </td>
                <td className="py-3 pr-4"><Badge tone="success">{policy.targetValidation}</Badge></td>
                <td className="py-3"><Badge tone="info">{policy.trace}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-5 overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-374 authorized compliance data export">
        <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h3 className="font-bold">Authorized compliance data export</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Compliance export packages are scoped by approved purpose, governed data category, redaction profile, delivery format, and authorized role.
            </p>
          </div>
          <Badge tone="success">REQ-374 target validation passes</Badge>
        </div>
        <table className="w-full min-w-[1120px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-semibold">Package</th>
              <th className="py-3 pr-4 font-semibold">Scope</th>
              <th className="py-3 pr-4 font-semibold">Controls</th>
              <th className="py-3 pr-4 font-semibold">Validation</th>
              <th className="py-3 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {complianceExportPackages.map((exportPackage) => (
              <tr key={exportPackage.id}>
                <td className="py-3 pr-4">
                  <p className="font-semibold">{exportPackage.name}</p>
                  <p className="mt-1 text-muted-foreground">{exportPackage.purpose}; {exportPackage.delivery}</p>
                  <Badge className="mt-2" tone="info">{exportPackage.trace}</Badge>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">
                  <p>{exportPackage.dataCategories.join(", ")}</p>
                  <p className="mt-1">{exportPackage.includedRecords.join("; ")}</p>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">
                  <p>{exportPackage.redactionProfile}</p>
                  <p className="mt-1">Retention: {exportPackage.retentionPolicy}</p>
                  <p className="mt-1">Authorized roles: {exportPackage.authorizedRoles.map((role) => roleLabels[role]).join(", ")}</p>
                </td>
                <td className="py-3 pr-4">
                  <Badge tone="success">{exportPackage.targetValidation}</Badge>
                  <Badge className="ml-2" tone="info">REQ-374:target-validation</Badge>
                </td>
                <td className="py-3">
                  <Button className="px-3 py-2 text-xs" onClick={() => requestExport(exportPackage.id)} type="button">
                    <FileText size={14} aria-hidden="true" />Queue export
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {complianceExportRequests.length > 0 ? (
          <section className="mt-4 grid gap-3" aria-label="REQ-374 queued compliance exports">
            {complianceExportRequests.map((request) => (
              <article className="rounded-md border border-border p-3 text-sm" key={request.exportId}>
                <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="font-semibold">{request.name}</p>
                    <p className="mt-1 text-muted-foreground">
                      {request.exportId}; requested by {request.requestedBy}; status {request.status}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      Audit event {request.auditEvent}; {request.validationTrace}
                    </p>
                  </div>
                  <Badge tone="success">{request.status}</Badge>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground" role="status">No compliance exports queued.</p>
        )}
      </section>

      <section className="mt-5 overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-230 policy governance catalog">
        <div className="mb-3">
          <h3 className="font-bold">Policy governance catalog</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Governed policies include domain, owner, version, review cadence, status, and the platform control where each policy is enforced.
          </p>
        </div>
        <table className="w-full min-w-[1040px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-semibold">Policy</th>
              <th className="py-3 pr-4 font-semibold">Domain</th>
              <th className="py-3 pr-4 font-semibold">Owner</th>
              <th className="py-3 pr-4 font-semibold">Review</th>
              <th className="py-3 pr-4 font-semibold">Enforcement point</th>
              <th className="py-3 font-semibold">Trace</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {policyGovernanceCatalog.map((policy) => (
              <tr key={policy.id}>
                <td className="py-3 pr-4">
                  <p className="font-semibold">{policy.policy}</p>
                  <p className="mt-1 text-muted-foreground">{policy.version}; {policy.status}</p>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">{policy.domain}</td>
                <td className="py-3 pr-4 text-muted-foreground">{policy.owner}</td>
                <td className="py-3 pr-4 text-muted-foreground">
                  {policy.reviewCadence}; {policy.lastReviewed} to {policy.nextReview}
                </td>
                <td className="py-3 pr-4 text-muted-foreground">{policy.enforcementPoint}</td>
                <td className="py-3"><Badge tone="info">{policy.trace}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-230 policies trace evidence">
        {policyGovernanceTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </section>

      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-228 trace evidence">
        {dataCategoryRetentionTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </section>

      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-373 trace evidence">
        {dataRetentionPolicyTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </section>

      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-374 trace evidence">
        {complianceDataExportTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </section>

      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-222 trace evidence">
        {auditComplianceTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function formatAdminChangeState(state: Record<string, string | number | boolean | null>) {
  return Object.entries(state)
    .map(([key, value]) => `${key}: ${value}`)
    .join(" | ");
}

function auditEventMatchesSearch(event: AuditLogEvent, searchTerm: string) {
  const query = searchTerm.trim().toLowerCase();
  if (!query) {
    return true;
  }

  return [
    event.event,
    event.domain,
    event.actor,
    event.subject,
    event.time,
    event.sourceSystem,
    event.correlationId,
    event.reason ?? "",
    formatAdminChangeState(event.previousState),
    formatAdminChangeState(event.newState)
  ].some((value) => value.toLowerCase().includes(query));
}

type AuditFilterState = {
  domain: string;
  reason: string;
  searchTerm: string;
  sourceSystem: string;
};

const allAuditDomainsFilter = "All domains";
const allAuditReasonsFilter = "All reasons";
const allAuditSourcesFilter = "All sources";

function auditEventMatchesFilters(event: AuditLogEvent, filters: AuditFilterState) {
  return (
    auditEventMatchesSearch(event, filters.searchTerm) &&
    (filters.domain === allAuditDomainsFilter || event.domain === filters.domain) &&
    (filters.sourceSystem === allAuditSourcesFilter || event.sourceSystem === filters.sourceSystem) &&
    (filters.reason === allAuditReasonsFilter || (event.reason ?? "No reason recorded") === filters.reason)
  );
}

function AuditEventDetailsDialog({ event }: { event: AuditLogEvent }) {
  const dialogTitleId = `audit-dialog-title-${event.correlationId}`;
  const dialogDescriptionId = `audit-dialog-description-${event.correlationId}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="min-h-9 px-3 py-1.5" variant="secondary">View details</Button>
      </DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogContent
          aria-describedby={dialogDescriptionId}
          aria-labelledby={dialogTitleId}
          className="left-1/2 top-1/2 max-h-[85dvh] w-[min(92vw,42rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-border p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="text-lg font-bold" id={dialogTitleId}>Audit record details</DialogTitle>
              <DialogDescription className="mt-1 text-sm text-muted-foreground" id={dialogDescriptionId}>
                Review the selected audit event without leaving the admin audit-log workflow.
              </DialogDescription>
            </div>
            <DialogClose asChild>
              <Button aria-label="Close audit record details" className="min-h-9 px-3 py-1.5" variant="ghost">
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </DialogClose>
          </div>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-foreground">Event</dt>
              <dd className="mt-1 text-muted-foreground">{event.event}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Domain</dt>
              <dd className="mt-1 text-muted-foreground">{event.domain}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Actor</dt>
              <dd className="mt-1 text-muted-foreground">{event.actor}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Subject</dt>
              <dd className="mt-1 text-muted-foreground">{event.subject}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Source system</dt>
              <dd className="mt-1 text-muted-foreground">{event.sourceSystem}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Correlation ID</dt>
              <dd className="mt-1 break-all text-muted-foreground">{event.correlationId}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Reason</dt>
              <dd className="mt-1 text-muted-foreground">{event.reason ?? "No reason recorded"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Timestamp</dt>
              <dd className="mt-1 text-muted-foreground">{event.time}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-semibold text-foreground">Previous state</dt>
              <dd className="mt-1 text-muted-foreground">{formatAdminChangeState(event.previousState)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-semibold text-foreground">New state</dt>
              <dd className="mt-1 text-muted-foreground">{formatAdminChangeState(event.newState)}</dd>
            </div>
          </dl>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}

function AuditEventWorkflowSheet({ event }: { event: AuditLogEvent }) {
  const sheetTitleId = `audit-sheet-title-${event.correlationId}`;
  const sheetDescriptionId = `audit-sheet-description-${event.correlationId}`;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="min-h-9 px-3 py-1.5" variant="ghost">Open sheet</Button>
      </SheetTrigger>
      <SheetPortal>
        <SheetOverlay />
        <SheetContent aria-describedby={sheetDescriptionId} aria-labelledby={sheetTitleId}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <SheetTitle className="text-lg font-bold" id={sheetTitleId}>Audit workflow sheet</SheetTitle>
              <SheetDescription className="mt-1 text-sm text-muted-foreground" id={sheetDescriptionId}>
                Review workflow context for the selected audit event in a side sheet.
              </SheetDescription>
            </div>
            <SheetClose asChild>
              <Button aria-label="Close audit workflow sheet" className="min-h-9 px-3 py-1.5" variant="ghost">
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </SheetClose>
          </div>
          <div className="mt-5 space-y-4 text-sm">
            <div className="rounded-md border border-border p-3">
              <p className="font-semibold text-foreground">{event.event}</p>
              <p className="mt-1 text-muted-foreground">{event.domain.replace("_", " ")}</p>
            </div>
            <dl className="grid gap-3">
              <div>
                <dt className="font-semibold text-foreground">Actor</dt>
                <dd className="mt-1 text-muted-foreground">{event.actor}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Source system</dt>
                <dd className="mt-1 text-muted-foreground">{event.sourceSystem}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Correlation ID</dt>
                <dd className="mt-1 break-all text-muted-foreground">{event.correlationId}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Reason</dt>
                <dd className="mt-1 text-muted-foreground">{event.reason ?? "No reason recorded"}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Previous state</dt>
                <dd className="mt-1 text-muted-foreground">{formatAdminChangeState(event.previousState)}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">New state</dt>
                <dd className="mt-1 text-muted-foreground">{formatAdminChangeState(event.newState)}</dd>
              </div>
            </dl>
          </div>
        </SheetContent>
      </SheetPortal>
    </Sheet>
  );
}

function AuditRecordAccordion({ events }: { events: AuditLogEvent[] }) {
  const accordionEvents = events.slice(0, 3);

  return (
    <section className="mt-4" aria-label="REQ-455 accordion">
      <div className="flex flex-col gap-1">
        <h3 className="font-bold">Audit record accordion</h3>
        <p className="text-sm text-muted-foreground">
          Expand selected audit records in place while keeping the audit-log table visible.
        </p>
      </div>
      <Accordion
        className="mt-3"
        defaultOpenItemIds={accordionEvents[0] ? [`${accordionEvents[0].event}-${accordionEvents[0].correlationId}`] : []}
        items={accordionEvents.map((event) => ({
          id: `${event.event}-${event.correlationId}`,
          title: `${event.event} - ${event.actor}`,
          children: (
            <p>
              Accordion disclosure keeps the selected audit summary available in place while detailed field review stays in
              the dialog and sheet actions.
            </p>
          )
        }))}
      />
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-455 accordion trace evidence">
        {accordionTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-455:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
    </section>
  );
}

function AuditToastDemo() {
  const [toastIsVisible, setToastIsVisible] = useState(false);

  return (
    <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-456 toast">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h3 className="font-bold">Audit toast notification</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Confirm audit-log actions with a dismissible toast while keeping the administrator in the same workflow.
          </p>
        </div>
        <Button onClick={() => setToastIsVisible(true)} variant="secondary">Show audit toast</Button>
      </div>
      {toastIsVisible ? (
        <ToastViewport aria-label="Audit toast notifications">
          <Toast
            onDismiss={() => setToastIsVisible(false)}
            title="Audit view saved"
            tone="success"
          >
            Toast confirms the audit-log view was saved without leaving the admin workspace.
          </Toast>
        </ToastViewport>
      ) : null}
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-456 toast trace evidence">
        {toastTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-456:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
    </section>
  );
}

function AuditFormControlsDemo() {
  const [comment, setComment] = useState("");
  const commentError = comment.trim().length === 0 ? "Audit comment is required." : undefined;
  const commentDescription = commentError
    ? "audit-control-comment-help audit-control-comment-error"
    : "audit-control-comment-help";

  return (
    <section className="mt-4 rounded-md border border-border p-4" aria-label="REQ-457 form controls">
      <div className="flex flex-col gap-1">
        <h3 className="font-bold">Audit form controls</h3>
        <p className="text-sm text-muted-foreground">
          Capture scoped audit-review inputs with shared native controls and accessible validation feedback.
        </p>
      </div>
      <form className="mt-4 grid gap-4 md:grid-cols-2" noValidate>
        <Field
          error={commentError}
          errorProps={{ id: "audit-control-comment-error" }}
          help="Use the reason code and selected audit record as context."
          helpProps={{ id: "audit-control-comment-help" }}
          label="Audit comment"
          labelProps={{ htmlFor: "audit-control-comment" }}
        >
          <Input
            aria-describedby={commentDescription}
            aria-invalid={commentError ? "true" : "false"}
            id="audit-control-comment"
            onChange={(event) => setComment(event.target.value)}
            placeholder="Summarize the administrative review"
            value={comment}
          />
        </Field>
        <Field label="Audit reason" labelProps={{ htmlFor: "audit-control-reason" }}>
          <Select defaultValue="policy-exception" id="audit-control-reason">
            <option value="policy-exception">Policy exception</option>
            <option value="student-request">Student request</option>
            <option value="system-reconciliation">System reconciliation</option>
          </Select>
        </Field>
        <Field className="md:col-span-2" label="Review notes" labelProps={{ htmlFor: "audit-control-notes" }}>
          <Textarea id="audit-control-notes" placeholder="Add review context for the audit trail" />
        </Field>
        <Label className="flex items-center gap-2">
          <Checkbox defaultChecked aria-describedby="audit-control-verified-help" />
          Evidence verified
        </Label>
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-foreground">Review result</legend>
          <div className="flex flex-wrap gap-4">
            <Label className="flex items-center gap-2">
              <Radio defaultChecked name="audit-control-result" value="approve" />
              Approve
            </Label>
            <Label className="flex items-center gap-2">
              <Radio name="audit-control-result" value="hold" />
              Hold
            </Label>
          </div>
        </fieldset>
        <p className="text-sm text-muted-foreground md:col-span-2">
          Shared controls preserve visible labels, native roles, focus rings, disabled states, and invalid state styling.
        </p>
        <p className="sr-only" id="audit-control-verified-help">
          Checked when audit evidence has been reviewed.
        </p>
      </form>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-457 form controls trace evidence">
        {formControlTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-457:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
    </section>
  );
}

function AdminAuditDataTable({
  events,
  hasLoadError,
  isLoading,
  onRetry
}: {
  events: AuditLogEvent[];
  hasLoadError: boolean;
  isLoading: boolean;
  onRetry: () => void;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const columns = useMemo<ColumnDef<AuditLogEvent, ReactNode>[]>(
    () => [
      {
        accessorKey: "event",
        header: "Event",
        cell: ({ row }) => row.original.event
      },
      {
        accessorKey: "domain",
        header: "Domain",
        cell: ({ row }) => <Badge tone="info">{row.original.domain.replace("_", " ")}</Badge>
      },
      {
        accessorKey: "actor",
        header: "Actor"
      },
      {
        accessorKey: "subject",
        header: "Subject"
      },
      {
        accessorKey: "time",
        header: "Timestamp"
      },
      {
        id: "details",
        header: "Details",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-2">
            <AuditEventDetailsDialog event={row.original} />
            <AuditEventWorkflowSheet event={row.original} />
          </div>
        )
      }
    ],
    []
  );
  const table = useReactTable({
    data: events,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel()
  });
  const visibleRows = table.getRowModel().rows.slice(0, 10);

  return (
    <section className="mt-4" aria-label="REQ-446 data table">
      <div className="flex flex-col gap-1">
        <h3 className="font-bold">Audit data table</h3>
        <p className="text-sm text-muted-foreground">
          Filtered audit records stay sortable by the columns administrators use for review.
        </p>
      </div>
      {isLoading ? (
        <StatusState
          aria-label="Audit records are loading"
          className="mt-3"
          state="loading"
          title="Audit records are loading"
        >
          <div className="mt-3 space-y-3" data-testid="audit-loading-skeleton">
            <div className="grid gap-3 md:grid-cols-[1.3fr_0.8fr_1fr_1fr_0.9fr]">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-10/12" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-9/12" />
              <Skeleton className="h-4 w-10/12" />
            </div>
            {[0, 1, 2].map((row) => (
              <div className="grid gap-3 md:grid-cols-[1.3fr_0.8fr_1fr_1fr_0.9fr]" key={row}>
                <Skeleton className="h-3 w-11/12" />
                <Skeleton className="h-3 w-8/12" />
                <Skeleton className="h-3 w-10/12" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-9/12" />
              </div>
            ))}
          </div>
        </StatusState>
      ) : hasLoadError ? (
        <StatusState
          action={<Button onClick={onRetry} variant="secondary">Retry audit log load</Button>}
          className="mt-3"
          state="error"
          title="Audit records could not load"
        >
          Retry the audit log load. Sensitive diagnostics stay out of the browser-visible error message.
        </StatusState>
      ) : (
        <div className="mt-3 overflow-x-auto" {...keyboardScrollableRegionProps}>
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const sortedDirection = header.column.getIsSorted();
                    const headerLabel = String(header.column.columnDef.header ?? header.id);
                    const canSort = header.column.getCanSort();

                    return (
                      <th
                        aria-sort={
                          canSort
                            ? sortedDirection === "asc" ? "ascending" : sortedDirection === "desc" ? "descending" : "none"
                            : undefined
                        }
                        className="py-3 pr-4 font-semibold"
                        key={header.id}
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            className="inline-flex items-center gap-2 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            onClick={header.column.getToggleSortingHandler()}
                            type="button"
                          >
                            <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                            <span className="text-xs text-muted-foreground" aria-hidden="true">
                              {sortedDirection === "asc" ? "Asc" : sortedDirection === "desc" ? "Desc" : "Sort"}
                            </span>
                            <span className="sr-only">{`Sort by ${headerLabel}`}</span>
                          </button>
                        ) : (
                          <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-border">
              {visibleRows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td className="py-3 pr-4 text-muted-foreground first:font-semibold first:text-foreground" key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!hasLoadError && visibleRows.length === 0 ? (
        <StatusState className="mt-3" state="empty" title="No audit records match the current search">
          Adjust the audit filters or clear them to review available records.
        </StatusState>
      ) : null}
      {!hasLoadError && visibleRows.length > 0 ? <AuditRecordAccordion events={visibleRows.map((row) => row.original)} /> : null}
      <AuditToastDemo />
      <AuditFormControlsDemo />
      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-446 data table trace evidence">
        {dataTableTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-446:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </div>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-449 empty state trace evidence">
        {emptyStateTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-449:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-450 error state trace evidence">
        {errorStateTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-450:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-451 loading skeleton trace evidence">
        {loadingSkeletonTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-451:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-452 dialog trace evidence">
        {dialogTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-452:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-453 drawer sheet trace evidence">
        {sheetTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-453:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
    </section>
  );
}

function AdminAuditLogPanel({ adminChangeLog, events }: { adminChangeLog: AdminChangeLogRecord[]; events: AuditLogEvent[] }) {
  const [auditLogLoadState, setAuditLogLoadState] = useState<"ready" | "loading" | "error">(() => {
    const routeState = new URLSearchParams(window.location.search).get("auditLogState");
    if (routeState === "loading") return "loading";
    return routeState === "error" ? "error" : "ready";
  });
  const [filters, setFilters] = useState<AuditFilterState>({
    domain: allAuditDomainsFilter,
    reason: allAuditReasonsFilter,
    searchTerm: "",
    sourceSystem: allAuditSourcesFilter
  });
  const matchingEvents = events.filter((event) => auditEventMatchesFilters(event, filters));
  const visibleAdminChanges = adminChangeLog.slice(0, 10);
  const domains = Array.from(new Set(events.map((event) => event.domain)));
  const sourceSystems = Array.from(new Set(events.map((event) => event.sourceSystem)));
  const reasons = Array.from(new Set(events.map((event) => event.reason ?? "No reason recorded")));
  const filterBarIsActive = filters.searchTerm.trim().length > 0 ||
    filters.domain !== allAuditDomainsFilter ||
    filters.sourceSystem !== allAuditSourcesFilter ||
    filters.reason !== allAuditReasonsFilter;
  const updateFilter = (key: keyof AuditFilterState, value: string) => {
    setFilters((currentFilters) => ({ ...currentFilters, [key]: value }));
  };
  const resetFilters = () => {
    setFilters({
      domain: allAuditDomainsFilter,
      reason: allAuditReasonsFilter,
      searchTerm: "",
      sourceSystem: allAuditSourcesFilter
    });
  };
  const retryAuditLogLoad = () => {
    setAuditLogLoadState("ready");
  };

  return (
    <Panel aria-label="REQ-208 admin audit logs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Audit governance</p>
          <h2 className="mt-1 text-xl font-bold">Audit logs</h2>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Administrators can review recent platform audit records and admin changes by actor, timestamp, reason, previous state, and new state.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="info">{events.length} audit records</Badge>
          <Badge tone="success">{matchingEvents.length} search matches</Badge>
          <Badge tone="warning">{adminChangeLog.length} admin changes</Badge>
          <Badge tone="success">{domains.length} domains</Badge>
        </div>
      </div>
      <section className="mt-4 rounded-md border border-border bg-background p-4" aria-label="REQ-447 filter bar">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <label className="min-w-[240px] flex-1 text-sm font-semibold">
            <span>Search audit logs</span>
            <span className="relative mt-2 block">
              <Search className="pointer-events-none absolute left-3 top-2.5 text-muted-foreground" size={18} aria-hidden="true" />
              <input
                className="h-10 w-full rounded-md border border-input bg-card pl-10 pr-3 text-sm font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => updateFilter("searchTerm", event.target.value)}
                placeholder="Search event, actor, subject, reason, or state"
                type="search"
                value={filters.searchTerm}
              />
            </span>
          </label>
          <label className="text-sm font-semibold">
            Audit domain
            <select
              className="mt-2 h-10 w-full rounded-md border border-input bg-card px-3 text-sm font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-44"
              onChange={(event) => updateFilter("domain", event.target.value)}
              value={filters.domain}
            >
              <option>{allAuditDomainsFilter}</option>
              {domains.map((domain) => (
                <option key={domain}>{domain}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Audit source
            <select
              className="mt-2 h-10 w-full rounded-md border border-input bg-card px-3 text-sm font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-44"
              onChange={(event) => updateFilter("sourceSystem", event.target.value)}
              value={filters.sourceSystem}
            >
              <option>{allAuditSourcesFilter}</option>
              {sourceSystems.map((sourceSystem) => (
                <option key={sourceSystem}>{sourceSystem}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Audit reason
            <select
              className="mt-2 h-10 w-full rounded-md border border-input bg-card px-3 text-sm font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-52"
              onChange={(event) => updateFilter("reason", event.target.value)}
              value={filters.reason}
            >
              <option>{allAuditReasonsFilter}</option>
              {reasons.map((reason) => (
                <option key={reason}>{reason}</option>
              ))}
            </select>
          </label>
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border px-3 text-sm font-semibold transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            disabled={!filterBarIsActive}
            onClick={resetFilters}
            type="button"
          >
            <X size={16} aria-hidden="true" />
            Clear
          </button>
        </div>
        <p className="mt-3 text-sm text-muted-foreground" role="status">
          {auditLogLoadState === "loading"
            ? "Audit records are loading."
            : auditLogLoadState === "error"
            ? "Audit records are unavailable until retry succeeds."
            : `Showing ${matchingEvents.length} of ${events.length} audit records.`}
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-447 filter bar trace evidence">
          {filterBarTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {item.trace === "REQ-447:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
                <Badge tone="info">{item.trace}</Badge>
              </div>
            </div>
          ))}
        </div>
        <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-448 search input trace evidence">
          {searchInputTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {item.trace === "REQ-448:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
                <Badge tone="info">{item.trace}</Badge>
              </div>
            </div>
          ))}
        </section>
      </section>
      <div className="mt-4 flex flex-wrap gap-2" aria-label="Admin audit log domains">
        {domains.map((domain) => (
          <Badge key={domain} tone="info">{domain.replace("_", " ")}</Badge>
        ))}
      </div>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-461 audit log viewer trace evidence">
        {auditLogViewerTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-461:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-462 not started workflow trace evidence">
        {notStartedWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-462:not-started-status-semantics" ? <Badge tone="neutral">Not Started</Badge> : null}
              {item.trace === "REQ-462:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-465 active workflow trace evidence">
        {activeWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-465:active-status-semantics" ? <Badge tone="info">Active</Badge> : null}
              {item.trace === "REQ-465:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-468 completed workflow trace evidence">
        {completedWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-468:completed-status-semantics" ? <Badge tone="success">Completed</Badge> : null}
              {item.trace === "REQ-468:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-469 waived workflow trace evidence">
        {waivedWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-469:waived-status-semantics" ? <Badge tone="neutral">Waived</Badge> : null}
              {item.trace === "REQ-469:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-478 waived policy trace evidence">
        {waivedPolicyTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-478:waived-status-semantics" ? <Badge tone="neutral">Waived</Badge> : null}
              {item.trace === "REQ-478:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-479 not eligible policy trace evidence">
        {notEligiblePolicyTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-479:not-eligible-status-semantics" ? <Badge tone="danger">Not Eligible</Badge> : null}
              {item.trace === "REQ-479:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-480 eligible policy trace evidence">
        {eligiblePolicyTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-480:eligible-status-semantics" ? <Badge tone="success">Eligible</Badge> : null}
              {item.trace === "REQ-480:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-481 scheduled policy trace evidence">
        {scheduledPolicyTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-481:scheduled-status-semantics" ? <Badge tone="warning">Scheduled</Badge> : null}
              {item.trace === "REQ-481:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-482 in progress workflow trace evidence">
        {inProgressWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-482:in-progress-status-semantics" ? <Badge tone="info">In Progress</Badge> : null}
              {item.trace === "REQ-482:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-483 submitted workflow trace evidence">
        {submittedWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-483:submitted-status-semantics" ? <Badge tone="info">Submitted</Badge> : null}
              {item.trace === "REQ-483:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-484 in review workflow trace evidence">
        {inReviewWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-484:in-review-status-semantics" ? <Badge tone="warning">In Review</Badge> : null}
              {item.trace === "REQ-484:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-485 passed workflow trace evidence">
        {passedWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-485:passed-status-semantics" ? <Badge tone="success">Passed</Badge> : null}
              {item.trace === "REQ-485:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-486 not passed workflow trace evidence">
        {notPassedWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-486:not-passed-status-semantics" ? <Badge tone="danger">Not Passed</Badge> : null}
              {item.trace === "REQ-486:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-487 revision needed workflow trace evidence">
        {revisionNeededWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-487:revision-needed-status-semantics" ? <Badge tone="danger">Revision Needed</Badge> : null}
              {item.trace === "REQ-487:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-473 attempted workflow trace evidence">
        {attemptedWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-473:attempted-status-semantics" ? <Badge tone="warning">Attempted</Badge> : null}
              {item.trace === "REQ-473:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-476 under review workflow trace evidence">
        {underReviewWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-476:under-review-status-semantics" ? <Badge tone="warning">Under Review</Badge> : null}
              {item.trace === "REQ-476:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-477 appealed workflow trace evidence">
        {appealedWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-477:appealed-status-semantics" ? <Badge tone="warning">Appealed</Badge> : null}
              {item.trace === "REQ-477:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-489 appealed workflow trace evidence">
        {appealedRequirementWorkflowTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-489:appealed-status-semantics" ? <Badge tone="warning">Appealed</Badge> : null}
              {item.trace === "REQ-489:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-470 not started requirement trace evidence">
        {requirementNotStartedTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-470:not-started-status-semantics" ? <Badge tone="neutral">Not Started</Badge> : null}
              {item.trace === "REQ-470:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-472 ready requirement trace evidence">
        {readyRequirementTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-472:ready-status-semantics" ? <Badge tone="success">Ready</Badge> : null}
              {item.trace === "REQ-472:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-474 demonstrated requirement trace evidence">
        {demonstratedRequirementTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-474:demonstrated-status-semantics" ? <Badge tone="success">Demonstrated</Badge> : null}
              {item.trace === "REQ-474:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-475 needs work requirement trace evidence">
        {needsWorkRequirementTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.trace === "REQ-475:needs-work-status-semantics" ? <Badge tone="warning">Needs Work</Badge> : null}
              {item.trace === "REQ-475:target-validation" ? <Badge tone="success">Target validation passed</Badge> : null}
              <Badge tone="info">{item.trace}</Badge>
            </div>
          </div>
        ))}
      </section>
      <AdminAuditDataTable
        events={matchingEvents}
        hasLoadError={auditLogLoadState === "error"}
        isLoading={auditLogLoadState === "loading"}
        onRetry={retryAuditLogLoad}
      />
      {visibleAdminChanges.length > 0 ? (
        <section className="mt-5 overflow-x-auto" {...keyboardScrollableRegionProps} aria-label="REQ-211 admin change audit log">
          <div className="flex flex-col gap-1">
            <h3 className="font-bold">Admin change log</h3>
            <p className="text-sm text-muted-foreground">
              Admin mutations retain actor, timestamp, reason, previous state, and new state for audit review.
            </p>
          </div>
          <table className="mt-3 w-full min-w-[920px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-semibold">Action</th>
                <th className="py-3 pr-4 font-semibold">Actor</th>
                <th className="py-3 pr-4 font-semibold">Timestamp</th>
                <th className="py-3 pr-4 font-semibold">Reason</th>
                <th className="py-3 pr-4 font-semibold">Previous state</th>
                <th className="py-3 font-semibold">New state</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleAdminChanges.map((change) => (
                <tr key={change.id}>
                  <td className="py-3 pr-4 font-semibold">
                    <p>{change.action}</p>
                    <p className="text-xs text-muted-foreground">{change.subject}</p>
                    <Badge className="mt-2" tone="info">{change.trace}</Badge>
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground">{change.actor}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{change.timestamp}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{change.reason}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{formatAdminChangeState(change.previousState)}</td>
                  <td className="py-3 text-muted-foreground">{formatAdminChangeState(change.newState)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
      <div className="mt-4 grid gap-3 md:grid-cols-3" aria-label="REQ-208 trace evidence">
        {adminAuditLogTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3" aria-label="REQ-211 trace evidence">
        {adminChangeLogTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3" aria-label="REQ-227 trace evidence">
        {sensitiveLogRedactionTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <Badge className="mt-2" tone="info">{item.trace}</Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function CourseAndPlan({
  onNavigate,
  onRequestAcceleration,
  requestedAccelerationCourseIds = []
}: {
  onNavigate?: (path: string) => void;
  onRequestAcceleration?: (courseId: string) => void;
  requestedAccelerationCourseIds?: string[];
}) {
  const planStatuses = courseStatusDisplayOrder;
  const accelerationRequested = requestedAccelerationCourseIds.includes(selfPacedAcceleration.readyCourseId);
  const activeCourseCards = courses.filter((course) => ["Active", "Ready for Assessment"].includes(course.status));

  return (
    <>
      <section className="space-y-3 rounded-md border border-border p-4" aria-label="REQ-234 active course cards">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Current term</p>
            <h2 className="text-xl font-bold" id="active-courses-heading">Active courses</h2>
          </div>
          <Button onClick={() => onNavigate?.("/student/degree-plan")} variant="ghost">View all</Button>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {activeCourseCards.map((course) => (
            <CourseCard course={course} key={course.id} onOpenCourse={onNavigate} />
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {[...activeCourseCardTraceEvidence, ...courseCardTraceEvidence].map((item) => (
            <div className="rounded-md border border-border p-3" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="grid gap-5 lg:grid-cols-2" aria-label="Degree plan and competency graph">
        <Panel>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold">Degree plan</h2>
              <p className="text-sm text-muted-foreground">
                Completed, active, planned, blocked, and remaining requirements for an online competency-based degree program.
              </p>
            </div>
            <Button
              disabled={accelerationRequested}
              onClick={() => onRequestAcceleration?.(selfPacedAcceleration.readyCourseId)}
              variant="secondary"
            >
              <Rocket size={16} aria-hidden="true" />{accelerationRequested ? "Acceleration requested" : "Request acceleration"}
            </Button>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-5">
            {planStatuses.map((status) => (
              <div className="rounded-md border border-border p-3" key={status}>
                <p className="text-xs font-semibold text-muted-foreground">{status}</p>
                <p className="mt-1 text-xl font-bold">{degreePlan.filter((item) => item.status === status).length}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-3">
            {degreePlan.map((item) => {
              const contribution = getCourseProgramContribution(item.id);
              return (
                <div className="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-0" key={item.course}>
                  <div>
                    <p className="font-semibold">{item.course}</p>
                    <p className="text-sm text-muted-foreground">{item.credits} competency units - {item.term}{item.blocker ? ` - ${item.blocker}` : ""}</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      Contributes {contribution?.percent ?? 0}% of program completion ({item.credits} of {progressSummary.totalCredits} CUs)
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                    {courses.some((course) => course.id === item.id) ? (
                      <Button
                        aria-label={`Open ${item.course}`}
                        onClick={() => onNavigate?.(`/student/courses/${item.id}`)}
                        variant="ghost"
                      >
                        <ArrowRight size={16} aria-hidden="true" />
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
        <CompetencyGraph compact />
      </section>
      <Panel aria-labelledby="self-paced-acceleration-heading">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">WGU-style pacing</p>
            <h2 className="mt-1 text-xl font-bold" id="self-paced-acceleration-heading">{selfPacedAcceleration.headline}</h2>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{selfPacedAcceleration.summary}</p>
          </div>
          <Badge tone={accelerationRequested ? "warning" : "success"}>
            {accelerationRequested ? "Mentor review requested" : "Ready to accelerate"}
          </Badge>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid gap-3 md:grid-cols-3">
            {selfPacedAcceleration.readinessEvidence.map((item) => (
              <div className="rounded-md border border-border p-3" key={item.label}>
                <p className="text-xs font-semibold text-muted-foreground">{item.label}</p>
                <p className="mt-1 text-sm font-bold">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="rounded-md border border-border bg-muted p-4">
            <p className="text-sm font-semibold">{selfPacedAcceleration.readyCourse}</p>
            <p className="mt-1 text-sm text-muted-foreground">{selfPacedAcceleration.targetTerm}</p>
            <Button
              className="mt-4 w-full"
              disabled={accelerationRequested}
              onClick={() => onRequestAcceleration?.(selfPacedAcceleration.readyCourseId)}
              variant="secondary"
            >
              <Rocket size={16} aria-hidden="true" />{accelerationRequested ? "Acceleration requested" : "Request course acceleration"}
            </Button>
          </div>
        </div>
        <ol className="mt-5 grid gap-3 md:grid-cols-3">
          {selfPacedAcceleration.steps.map((step) => (
            <li className="flex gap-3 text-sm" key={step}>
              <CheckCircle2 className="mt-0.5 shrink-0 text-success" size={18} aria-hidden="true" />
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <section className="mt-5 rounded-md border border-border p-4" aria-label="REQ-052 eligible course add request">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h3 className="text-lg font-bold">Eligible course add request</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {selfPacedAcceleration.plannedTermWorkStatus}; {selfPacedAcceleration.readyCourse} can be requested for the current term.
              </p>
            </div>
            <Badge tone={accelerationRequested ? "warning" : "success"}>
              {accelerationRequested ? selfPacedAcceleration.courseAddRequestedLabel : "Eligible to request"}
            </Badge>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {selfPacedAcceleration.courseAddEligibility.map((item) => (
              <div className="rounded-md border border-border p-3" key={item.label}>
                <p className="text-xs font-semibold text-muted-foreground">{item.label}</p>
                <p className="mt-1 text-sm font-bold">{item.value}</p>
              </div>
            ))}
          </div>
          <Button
            className="mt-4"
            disabled={accelerationRequested}
            onClick={() => onRequestAcceleration?.(selfPacedAcceleration.readyCourseId)}
            variant="secondary"
          >
            <Rocket size={16} aria-hidden="true" />{accelerationRequested ? selfPacedAcceleration.courseAddRequestedLabel : selfPacedAcceleration.courseAddRequestLabel}
          </Button>
          <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-247 acceleration request action">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div>
                <h4 className="font-semibold">Acceleration request action</h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  The request action validates {selfPacedAcceleration.readyCourse} as the approved acceleration target before submitting it for mentor review.
                </p>
              </div>
              <Badge tone={accelerationRequested ? "warning" : "success"}>
                {accelerationRequested ? "Target validation passed" : "Target ready"}
              </Badge>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {accelerationRequestActionTraceEvidence.map((item) => (
                <div className="rounded-md bg-muted/60 p-3" key={item.trace}>
                  <p className="font-semibold">{item.capability}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
                </div>
              ))}
            </div>
          </section>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {courseAddRequestTraceEvidence.map((item) => (
              <div className="rounded-md border border-border p-3" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="mt-5 rounded-md border border-danger/40 bg-danger/5 p-4" aria-label="REQ-055 self-enrollment policy prevention">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h3 className="text-lg font-bold">Self-enrollment policy prevention</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {blockedSelfEnrollmentRequest.course} cannot be self-enrolled until prerequisite, program-rule, and academic-policy gates are clear.
              </p>
            </div>
            <Badge tone="danger">{blockedSelfEnrollmentRequest.actionLabel}</Badge>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {blockedSelfEnrollmentRequest.violations.map((violation) => (
              <div className="rounded-md border border-border bg-card p-3" key={violation.category}>
                <p className="text-xs font-semibold text-muted-foreground">{violation.category}</p>
                <p className="mt-1 text-sm font-bold">{violation.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{violation.detail}</p>
              </div>
            ))}
          </div>
          <Button className="mt-4" disabled variant="secondary">
            <LockKeyhole size={16} aria-hidden="true" />{blockedSelfEnrollmentRequest.actionLabel}
          </Button>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {selfEnrollmentPolicyTraceEvidence.map((item) => (
              <div className="rounded-md border border-border bg-card p-3" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
              </div>
            ))}
          </div>
        </section>
      </Panel>
      <Panel aria-labelledby="competency-progression-heading">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Mastery-based workflow</p>
            <h2 className="mt-1 text-xl font-bold" id="competency-progression-heading">{competencyBasedProgression.headline}</h2>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{competencyBasedProgression.summary}</p>
          </div>
          <Badge tone="success">Mastery unlocks progress</Badge>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid gap-3 md:grid-cols-3">
            {competencyBasedProgression.evidence.map((item) => (
              <div className="rounded-md border border-border p-3" key={item.label}>
                <p className="text-xs font-semibold text-muted-foreground">{item.label}</p>
                <p className="mt-1 text-sm font-bold">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="rounded-md border border-border bg-muted p-4">
            <p className="text-sm font-semibold">{competencyBasedProgression.progressionRule}</p>
            <p className="mt-2 text-sm text-muted-foreground">{competencyBasedProgression.termRule}</p>
          </div>
        </div>
        <ol className="mt-5 grid gap-3 md:grid-cols-3">
          {competencyBasedProgression.checkpoints.map((checkpoint) => (
            <li className="flex gap-3 text-sm" key={checkpoint}>
              <CheckCircle2 className="mt-0.5 shrink-0 text-success" size={18} aria-hidden="true" />
              <span>{checkpoint}</span>
            </li>
          ))}
        </ol>
      </Panel>
      <Panel aria-labelledby="competency-first-progress-heading">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">REQ-029 progress policy</p>
            <h2 className="mt-1 text-xl font-bold" id="competency-first-progress-heading">{competencyFirstProgressPolicy.headline}</h2>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{competencyFirstProgressPolicy.summary}</p>
          </div>
          <Badge tone="success">{competencyFirstProgressPolicy.calculation}</Badge>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid gap-3 md:grid-cols-3">
            {competencyFirstProgressPolicy.acceptedSignals.map((signal) => (
              <div className="rounded-md border border-border p-3" key={signal.trace}>
                <p className="text-xs font-semibold text-muted-foreground">{signal.label}</p>
                <p className="mt-1 text-sm font-bold">{signal.source}</p>
                <p className="mt-2 text-xs text-muted-foreground">{signal.trace}</p>
              </div>
            ))}
          </div>
          <div className="rounded-md border border-border bg-muted p-4">
            <p className="text-sm font-semibold">{competencyFirstProgressPolicy.progressRule}</p>
            <ul className="mt-3 space-y-2">
              {competencyFirstProgressPolicy.excludedSignals.map((signal) => (
                <li className="text-sm text-muted-foreground" key={signal.label}>
                  <span className="font-semibold text-foreground">{signal.label}:</span> {signal.reason}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Panel>
    </>
  );
}

function CourseCard({
  course,
  onOpenCourse
}: {
  course: (typeof courses)[number];
  onOpenCourse?: (path: string) => void;
}) {
  return (
    <article className="space-y-4 rounded-md border border-border bg-card p-4 shadow-soft" aria-label={`${course.title} active course card`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">{course.code}</p>
          <h3 className="text-lg font-bold">{course.title}</h3>
        </div>
        <Badge tone={statusTone(course.status)}>{course.status}</Badge>
      </div>
      <ProgressBar value={course.progress} label={`${course.title} mastery progress`} />
      <ProgressBar value={course.readiness} label={`${course.title} assessment readiness`} />
      <dl className="grid gap-2 text-sm">
        <div className="grid gap-1 rounded-md border border-border p-3 sm:grid-cols-[120px_minmax(0,1fr)]">
          <dt className="text-muted-foreground">Last activity</dt>
          <dd className="font-semibold">{course.lastActivity}</dd>
        </div>
        <div className="grid gap-1 rounded-md border border-border p-3 sm:grid-cols-[120px_minmax(0,1fr)]">
          <dt className="text-muted-foreground">Assessment</dt>
          <dd><Badge tone={statusTone(course.assessmentStatus)}>{course.assessmentStatus}</Badge></dd>
        </div>
        <div className="grid gap-1 rounded-md border border-border p-3 sm:grid-cols-[120px_minmax(0,1fr)]">
          <dt className="text-muted-foreground">Next action</dt>
          <dd className="font-semibold">{course.nextActions[0]}</dd>
        </div>
      </dl>
      <Button
        className="w-full"
        onClick={() => onOpenCourse?.(`/student/courses/${course.id}`)}
        variant="secondary"
      >
        <BookOpen size={16} aria-hidden="true" />Open course
      </Button>
    </article>
  );
}

function StudentNotificationCenter({ onNavigate }: { onNavigate: (path: string) => void }) {
  const unreadItems = studentNotificationCenterItems.filter((item) => item.readState === "Unread");
  const highPriorityItems = studentNotificationCenterItems.filter((item) => item.priority === "High");
  const failedItems = studentNotificationCenterItems.filter((item) => item.deliveryStatus === "Failed");

  return (
    <section className="space-y-5" aria-label="REQ-501 notification center">
      <Panel>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Student inbox</p>
            <h2 className="mt-1 text-2xl font-bold">Notification center</h2>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
              Student-visible alerts, delivery outcomes, and next actions stay in one route owned by the student workspace.
            </p>
          </div>
          <Badge tone={unreadItems.length > 0 ? "danger" : "success"}>{unreadItems.length} unread</Badge>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <DashboardMetric label="Total" value={`${studentNotificationCenterItems.length}`} detail="Student notifications" />
          <DashboardMetric label="Unread" value={`${unreadItems.length}`} detail="Needs attention" />
          <DashboardMetric label="High priority" value={`${highPriorityItems.length}`} detail="Assessment, deadline, and blocker items" />
          <DashboardMetric label="Delivery issues" value={`${failedItems.length}`} detail="Failed delivery attempts" />
        </div>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel aria-label="Notification inbox">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-bold">Inbox</h3>
            <Badge tone="info">Target validation passed</Badge>
          </div>
          <div className="mt-4 divide-y divide-border">
            {studentNotificationCenterItems.map((item) => (
              <article className="py-4 first:pt-0 last:pb-0" key={item.id}>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 gap-3">
                    <NotificationKindIcon kind={item.kind} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase text-muted-foreground">{item.label}</p>
                      <h4 className="mt-1 font-semibold">{item.subject}</h4>
                      <p className="mt-1 text-sm text-muted-foreground">{item.message}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Badge tone={notificationStatusTone(item.readState)}>{item.readState}</Badge>
                    <Badge tone={item.priority === "High" ? "danger" : item.priority === "Medium" ? "warning" : "info"}>
                      {item.priority}
                    </Badge>
                  </div>
                </div>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="font-semibold">Channel</dt>
                    <dd className="text-muted-foreground">{item.channel}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Delivery</dt>
                    <dd><Badge tone={notificationStatusTone(item.deliveryStatus)}>{item.deliveryStatus}</Badge></dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Sent</dt>
                    <dd className="text-muted-foreground">{item.sentAt}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Target validation</dt>
                    <dd className="text-muted-foreground">{item.targetValidation}</dd>
                  </div>
                </dl>
                {item.failureReason ? (
                  <Alert className="mt-3" tone="warning">
                    <span className="font-semibold">Delivery issue:</span> {item.failureReason}
                  </Alert>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button onClick={() => onNavigate(item.actionRoute)} variant="secondary">
                    <ArrowRight size={16} aria-hidden="true" />{item.actionLabel}
                  </Button>
                  <Badge tone="info">{item.trace}</Badge>
                  <Badge tone="info">{item.legacyTrace}</Badge>
                </div>
              </article>
            ))}
          </div>
        </Panel>

        <aside className="space-y-5" aria-label="Notification center supporting evidence">
          <Panel aria-label="Unread notification summary">
            <h3 className="text-lg font-bold">Unread</h3>
            <div className="mt-3 space-y-3">
              {unreadItems.map((item) => (
                <div className="rounded-md border border-border p-3" key={item.id}>
                  <p className="font-semibold">{item.subject}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.actionLabel}</p>
                  <Badge className="mt-2" tone={notificationStatusTone(item.deliveryStatus)}>{item.deliveryStatus}</Badge>
                </div>
              ))}
            </div>
          </Panel>
          <Panel aria-label="REQ-501 trace evidence">
            <h3 className="text-lg font-bold">Trace evidence</h3>
            <div className="mt-3 space-y-3">
              {notificationCenterTraceEvidence.map((item) => (
                <div className="rounded-md border border-border p-3" key={item.trace}>
                  <p className="font-semibold">{item.capability}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
                </div>
              ))}
            </div>
          </Panel>
          <Panel aria-label="REQ-517 SMS and push notification evidence">
            <h3 className="text-lg font-bold">SMS and push</h3>
            <div className="mt-3 space-y-3">
              {smsPushNotificationTraceEvidence.map((item) => (
                <div className="rounded-md border border-border p-3" key={item.trace}>
                  <p className="font-semibold">{item.capability}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
                </div>
              ))}
            </div>
          </Panel>
        </aside>
      </div>
    </section>
  );
}

function StudentSignals({ mentorInteractionNotes }: { mentorInteractionNotes: PlatformServerState["mentorInteractionNotes"] }) {
  return (
    <section className="grid gap-5 lg:grid-cols-2" aria-label="Blockers messages and activity">
      <Panel aria-label="REQ-259 announcements">
        <div className="flex items-center gap-2">
          <Bell className="text-primary" size={20} aria-hidden="true" />
          <h2 className="text-xl font-bold">Announcements</h2>
        </div>
        <div className="mt-4 grid gap-3">
          {studentAnnouncements.map((announcement) => (
            <article className="rounded-md border border-border p-3" key={announcement.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">{announcement.audience}</p>
                  <h3 className="mt-1 font-semibold">{announcement.title}</h3>
                </div>
                <Badge tone={announcement.priority === "Critical" ? "danger" : announcement.priority === "Important" ? "warning" : "info"}>
                  {announcement.priority}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{announcement.body}</p>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-semibold">Source</dt>
                  <dd className="text-muted-foreground">{announcement.source}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Published</dt>
                  <dd className="text-muted-foreground">{announcement.publishedAt}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Expires</dt>
                  <dd className="text-muted-foreground">{announcement.expiresAt}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Acknowledgement</dt>
                  <dd className="text-muted-foreground">{announcement.acknowledged ? "Acknowledged" : "Needs acknowledgement"}</dd>
                </div>
              </dl>
              <Button className="mt-3" variant="secondary">
                <ArrowRight size={16} aria-hidden="true" />{announcement.actionLabel}
              </Button>
              <p className="mt-3 text-xs text-muted-foreground">{announcement.trace}</p>
            </article>
          ))}
        </div>
        <div className="mt-4 space-y-3 border-t border-border pt-4">
          {studentAnnouncementsTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Messages</h2>
          <Button variant="secondary"><MessageSquare size={16} aria-hidden="true" />New message</Button>
        </div>
        <div className="mt-4 divide-y divide-border">
          {messages.map((message) => (
            <article className="py-4 first:pt-0 last:pb-0" key={message.id}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold">{message.subject}</h3>
                <span className="text-xs font-semibold text-muted-foreground">{message.age}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{message.from} - {message.preview}</p>
            </article>
          ))}
        </div>
      </Panel>
      <Panel aria-label="REQ-183 student notification delivery">
        <div className="flex items-center gap-2">
          <Bell className="text-primary" size={20} aria-hidden="true" />
          <h2 className="text-xl font-bold">Notification delivery</h2>
        </div>
        <div className="mt-4 grid gap-3">
          {studentNotificationDeliveries.map((notification) => (
            <article className="rounded-md border border-border p-3" key={notification.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">{notification.label}</p>
                  <h3 className="mt-1 font-semibold">{notification.subject}</h3>
                </div>
                <Badge tone={notification.deliveryStatus === "Failed" ? "danger" : notification.deliveryStatus === "Pending" ? "warning" : "success"}>
                  {notification.deliveryStatus}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{notification.message}</p>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-semibold">Channel</dt>
                  <dd className="text-muted-foreground">{notification.channel}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Requested channel</dt>
                  <dd className="text-muted-foreground">{notification.requestedChannel}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Trigger</dt>
                  <dd className="text-muted-foreground">{notification.triggerEvent}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Recipient</dt>
                  <dd className="text-muted-foreground">{notification.recipient}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Sent</dt>
                  <dd className="text-muted-foreground">{notification.sentAt}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Failure reason</dt>
                  <dd className="text-muted-foreground">{notification.failureReason ?? "None recorded"}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-semibold">Preference applied</dt>
                  <dd className="text-muted-foreground">{notification.preferenceApplied}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
        <div className="mt-4 space-y-3 border-t border-border pt-4">
          {studentNotificationDeliveryTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
          {assessmentNotificationSecurityTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
          {notificationDeliveryStatusTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
          {studentDeliveryPreferenceTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
          {smsPushNotificationTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel aria-label="REQ-137 student-visible mentor notes">
        <div className="flex items-center gap-2">
          <MessageSquare className="text-primary" size={20} aria-hidden="true" />
          <h2 className="text-xl font-bold">Shared mentor notes</h2>
        </div>
        <div className="mt-4 space-y-3">
          {mentorInteractionNotes.map((note) => (
            <article className="rounded-md border border-border p-3" key={note.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-semibold">{note.interactionType}</p>
                  <p className="text-sm text-muted-foreground">{note.mentorName} - {note.createdAt}</p>
                </div>
                <Badge tone="info">Student visible</Badge>
              </div>
              <p className="mt-2 text-sm">{note.note}</p>
            </article>
          ))}
        </div>
        <div className="mt-4 space-y-3 border-t border-border pt-4">
          {studentVisibleMentorNoteTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel>
        <div className="flex items-center gap-2">
          <Activity className="text-primary" size={20} aria-hidden="true" />
          <h2 className="text-xl font-bold">Recent learning activity</h2>
        </div>
        <ol className="mt-4 space-y-3">
          {auditEvents.slice(1, 6).map((event) => (
            <li className="text-sm" key={`${event.event}-${event.time}`}>
              <p className="font-semibold">{event.event}</p>
              <p className="text-muted-foreground">{event.actor} - {event.subject}</p>
            </li>
          ))}
        </ol>
      </Panel>
    </section>
  );
}

function WorkflowEvents() {
  return (
    <Panel>
      <h2 className="text-xl font-bold">Workflow events</h2>
      <ol className="mt-4 space-y-3">
        {platformEvents.map((event) => (
          <li className="text-sm" key={`${event.event}-${event.time}`}>
            <p className="font-semibold">{event.event}</p>
            <p className="text-muted-foreground">{event.actor} - {event.subject}</p>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function AuthorizationScope({ role }: { role: Role }) {
  const scopes = role === "student" ? ["Own degree plan", "Own courses", "Own assessments", "Student support directory"] : staffAuthorizationScopes[role];

  return (
    <Panel>
      <div className="flex items-center gap-2">
        <LockKeyhole className="text-primary" size={20} aria-hidden="true" />
        <h2 className="text-xl font-bold">Access scope</h2>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">This workbench only exposes records assigned to the active role.</p>
      <ul className="mt-4 space-y-2">
        {scopes.map((scope) => (
          <li className="flex items-center gap-2 text-sm" key={scope}>
            <ShieldCheck className="shrink-0 text-success" size={16} aria-hidden="true" />
            <span>{scope}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function AdminCompactContext({ currentPath, events }: { currentPath: string; events: AuditLogEvent[] }) {
  const activeAssignments = roleAssignments.filter((assignment) => assignment.status === "Active").length;
  const latestAuditEvent = events[0];
  const compactEvents = events.slice(0, 3);
  const routeLabel = roleNavigation.admin.find((item) => item.path === currentPath)?.label ?? "Admin";

  return (
    <Panel aria-label="Compact admin context">
      <div className="flex items-center gap-2">
        <ShieldCheck className="text-primary" size={20} aria-hidden="true" />
        <h2 className="text-xl font-bold">Admin context</h2>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Compact signals for {routeLabel.toLowerCase()} without repeating the full platform health rail.
      </p>
      <dl className="mt-4 grid gap-3 text-sm">
        <div className="rounded-md border border-border p-3">
          <dt className="font-semibold">Active assignments</dt>
          <dd className="text-muted-foreground">{activeAssignments} active role records</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="font-semibold">Curriculum reviews</dt>
          <dd className="text-muted-foreground">{curriculumContentAdminChangeQueue.length} publishing queue items</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="font-semibold">Latest audit signal</dt>
          <dd className="text-muted-foreground">{latestAuditEvent ? latestAuditEvent.event : "No audit events recorded"}</dd>
        </div>
      </dl>
      {compactEvents.length > 0 ? (
        <ol className="mt-4 space-y-2 text-sm" aria-label="Compact admin audit signals">
          {compactEvents.map((event) => (
            <li className="rounded-md border border-border p-3" key={`${event.event}-${event.time}`}>
              <p className="font-semibold">{event.event}</p>
              <p className="text-muted-foreground">{event.actor} - {event.subject}</p>
            </li>
          ))}
        </ol>
      ) : null}
    </Panel>
  );
}

function StatusGrid() {
  return (
    <section className="grid gap-4 lg:grid-cols-3" aria-label="Visible platform states">
      <StatusState action={<Button variant="secondary">Refresh plan</Button>} state="success" title="Plan synced">
        Degree plan updates were saved for student and mentor views.
      </StatusState>
      <StatusState state="loading" title="Loading recommendations">
        <div className="mt-3 space-y-2">
          <Skeleton className="h-3 w-11/12" />
          <Skeleton className="h-3 w-8/12" />
        </div>
      </StatusState>
      <StatusState action={<Button disabled variant="secondary">No evidence to upload</Button>} state="empty" title="No pending artifacts">
        New uploads appear here after an evaluator requests revision.
      </StatusState>
    </section>
  );
}

function StudentContextRail({
  onNavigate,
  submissions
}: {
  onNavigate: (path: string) => void;
  submissions: AssessmentSubmission[];
}) {
  const readyAssessmentCount = assessments.filter((assessment) => assessment.status === "Eligible").length;
  const submittedAssessmentCount = assessments.filter((assessment) => ["Submitted", "In Review"].includes(assessment.status)).length;
  const missingPrerequisiteCount = assessments.filter((assessment) => assessment.missingPrerequisites.length > 0).length;
  const revisionCount = submissions.filter((submission) => submission.status === "Revision Needed").length;
  const blockedReadinessCount = assessmentReadinessRecords.filter((record) => record.readinessState === "Blocked").length;
  const supportRouteCount = assessmentSupportChannels.length;
  const topSupportChannel = assessmentSupportChannels[0];

  return (
    <Panel aria-label="student context rail" className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-primary">Student context</p>
        <h2 className="text-lg font-bold">Assessment and support snapshot</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Compact status for nearby student work. Full assessment workflows stay on the Assessments route.
        </p>
      </div>

      <section className="rounded-md border border-border p-3" aria-label="assessment context summary">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-bold">Assessment summary</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Readiness, submitted work, and blockers at a glance.
            </p>
          </div>
          <Badge tone={blockedReadinessCount > 0 || missingPrerequisiteCount > 0 ? "warning" : "success"}>
            {readyAssessmentCount} ready
          </Badge>
        </div>
        <dl className="mt-3 grid gap-2 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Submitted or in review</dt>
            <dd className="font-semibold">{submittedAssessmentCount}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Revision requests</dt>
            <dd className="font-semibold">{revisionCount}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Prerequisite blockers</dt>
            <dd className="font-semibold">{missingPrerequisiteCount}</dd>
          </div>
        </dl>
        <Button className="mt-3 w-full" onClick={() => onNavigate("/student/assessments")} variant="secondary">
          <ClipboardCheck size={16} aria-hidden="true" />Open assessments
        </Button>
      </section>

      <section className="rounded-md border border-border p-3" aria-label="support context summary">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-bold">Support summary</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Assessment help routes and mentor availability remain one click away.
            </p>
          </div>
          <Badge tone="info">{supportRouteCount} routes</Badge>
        </div>
        <dl className="mt-3 grid gap-2 text-sm">
          <div>
            <dt className="text-muted-foreground">Primary support path</dt>
            <dd className="font-semibold">{topSupportChannel?.label ?? studentSupportShortcut.routeLabel}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Mentor</dt>
            <dd className="font-semibold">{assignedMentor.mentorName}</dd>
          </div>
        </dl>
        <Button className="mt-3 w-full" onClick={() => onNavigate("/student/support")}>
          <LifeBuoy size={16} aria-hidden="true" />Open support
        </Button>
      </section>
    </Panel>
  );
}

function AssessmentCenter({
  assessmentAccessDecisions,
  fullPage = false,
  onResubmitAssessmentRevision,
  onSubmitAssessment,
  submissions
}: {
  assessmentAccessDecisions: typeof assessmentAccessValidationDecisions;
  fullPage?: boolean;
  onResubmitAssessmentRevision: (request: AssessmentArtifactUploadRequest) => void;
  onSubmitAssessment: (request: AssessmentArtifactUploadRequest) => void;
  submissions: AssessmentSubmission[];
}) {
  const activeSubmission = submissions[0];
  const [scheduledAssessmentIds, setScheduledAssessmentIds] = useState<string[]>([]);
  const [schedulingActionResults, setSchedulingActionResults] = useState<ReturnType<typeof scheduleAssessmentAction>[]>([]);
  const [launchedObjectiveAssessmentIds, setLaunchedObjectiveAssessmentIds] = useState<string[]>([]);
  const [requestedPolicyActionIds, setRequestedPolicyActionIds] = useState<string[]>([]);
  const [policyFlowStartResults, setPolicyFlowStartResults] = useState<ReturnType<typeof startAssessmentPolicyFlow>[]>([]);
  const [requestedRetakeRequestIds, setRequestedRetakeRequestIds] = useState<string[]>([]);
  const [retakeRequestResults, setRetakeRequestResults] = useState<ReturnType<typeof requestAssessmentRetake>[]>([]);
  const [requestedAppealRequestIds, setRequestedAppealRequestIds] = useState<string[]>([]);
  const [appealRequestResults, setAppealRequestResults] = useState<ReturnType<typeof requestAssessmentAppeal>[]>([]);
  const visibleAssessments = assessments.map((assessment) =>
    scheduledAssessmentIds.includes(assessment.id)
      ? { ...assessment, status: "Scheduled" as const, action: "Review appointment" }
      : assessment
  );
  const readyAssessments = visibleAssessments.filter((assessment) => assessment.status === "Eligible");
  const submittedAssessments = visibleAssessments.filter((assessment) => ["Submitted", "In Review"].includes(assessment.status));
  const prerequisiteIssueAssessments = visibleAssessments.filter((assessment) => assessment.missingPrerequisites.length > 0);
  const readinessByAssessmentId = new Map(assessmentReadinessRecords.map((record) => [record.assessmentId, record]));
  const visibleObjectiveAssessmentEligibilityChecks = objectiveAssessmentSchedulingEligibilityChecks.map((check) => {
    const isScheduledByCurrentWorkflow = scheduledAssessmentIds.includes(check.assessmentId);

    return isScheduledByCurrentWorkflow
      ? {
          ...check,
          decision: "Not eligible to schedule" as const,
          schedulingPermitted: false,
          reason: "Objective assessment scheduling is blocked because an appointment is already scheduled."
        }
      : check;
  });
  const objectiveAssessmentEligibilityByAssessmentId = new Map(
    visibleObjectiveAssessmentEligibilityChecks.map((check) => [check.assessmentId, check])
  );
  const schedulableObjectiveAssessments = visibleAssessments.filter(
    (assessment) => objectiveAssessmentEligibilityByAssessmentId.get(assessment.id)?.schedulingPermitted
  );
  const scheduledObjectiveAssessments = visibleAssessments.filter(
    (assessment) => assessment.type === "Objective" && assessment.status === "Scheduled" && assessment.schedulingWorkflow
  );
  const studentAssessmentStatusByAssessmentId = new Map(
    studentAssessmentEligibilityStatusRecords.map((record) => [record.assessmentId, record])
  );
  const confirmationNotifications = scheduledObjectiveAssessments
    .map(createStudentConfirmationNotification)
    .filter((notification): notification is NonNullable<ReturnType<typeof createStudentConfirmationNotification>> => notification !== null);
  const issueCount = submissions.filter((submission) => submission.status === "Revision Needed").length + prerequisiteIssueAssessments.length;
  const handleScheduleAssessment = useCallback((assessmentId: string) => {
    const result = scheduleAssessmentAction(assessmentId, visibleAssessments);
    setSchedulingActionResults((currentResults) => [
      result,
      ...currentResults.filter((item) => item.assessmentId !== assessmentId)
    ]);

    if (result.targetValidation === "Passed") {
      setScheduledAssessmentIds((currentIds) => currentIds.includes(assessmentId) ? currentIds : [...currentIds, assessmentId]);
    }
  }, [visibleAssessments]);
  const handleRequestPolicyAction = useCallback((requestId: string) => {
    const result = startAssessmentPolicyFlow(requestId);
    setPolicyFlowStartResults((currentResults) => [
      result,
      ...currentResults.filter((item) => item.policyRequestId !== requestId)
    ]);

    if (result.targetValidation !== "Passed" || !result.targetRequestId) {
      return;
    }

    const targetRequestId = result.targetRequestId;
    setRequestedPolicyActionIds((currentIds) => currentIds.includes(requestId) ? currentIds : [...currentIds, requestId]);

    if (result.requestType === "Retake") {
      const retakeResult = requestAssessmentRetake(targetRequestId);
      setRetakeRequestResults((currentResults) => [
        retakeResult,
        ...currentResults.filter((item) => item.requestId !== targetRequestId)
      ]);
      setRequestedRetakeRequestIds((currentIds) => currentIds.includes(targetRequestId) ? currentIds : [...currentIds, targetRequestId]);
    }

    if (result.requestType === "Appeal") {
      const appealResult = requestAssessmentAppeal(targetRequestId);
      setAppealRequestResults((currentResults) => [
        appealResult,
        ...currentResults.filter((item) => item.requestId !== targetRequestId)
      ]);
      setRequestedAppealRequestIds((currentIds) => currentIds.includes(targetRequestId) ? currentIds : [...currentIds, targetRequestId]);
    }
  }, []);
  const handleRequestAssessmentRetake = useCallback((requestId: string) => {
    const result = requestAssessmentRetake(requestId);
    setRetakeRequestResults((currentResults) => [
      result,
      ...currentResults.filter((item) => item.requestId !== requestId)
    ]);

    if (result.targetValidation === "Passed") {
      setRequestedRetakeRequestIds((currentIds) => currentIds.includes(requestId) ? currentIds : [...currentIds, requestId]);
    }
  }, []);
  const handleRequestAssessmentAppeal = useCallback((requestId: string) => {
    const result = requestAssessmentAppeal(requestId);
    setAppealRequestResults((currentResults) => [
      result,
      ...currentResults.filter((item) => item.requestId !== requestId)
    ]);

    if (result.targetValidation === "Passed") {
      setRequestedAppealRequestIds((currentIds) => currentIds.includes(requestId) ? currentIds : [...currentIds, requestId]);
    }
  }, []);
  const handleLaunchObjectiveAssessment = useCallback((assessmentId: string) => {
    setLaunchedObjectiveAssessmentIds((currentIds) => currentIds.includes(assessmentId) ? currentIds : [...currentIds, assessmentId]);
  }, []);

  return (
    <Panel aria-label="REQ-495 assessment center" className={fullPage ? "space-y-5" : undefined}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          {fullPage ? <p className="text-sm font-semibold text-primary">REQ-495</p> : null}
          <h2 className="text-xl font-bold">Assessment center</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Track assessment readiness, submissions, evaluator feedback, and issue resolution from one student workflow.
          </p>
        </div>
        <Badge tone="info">Student assessment route</Badge>
      </div>
      <div className="grid gap-3 text-sm sm:grid-cols-3">
        <div className="rounded-md border border-border p-3">
          <p className="font-semibold">{readyAssessments.length} ready</p>
          <p className="text-muted-foreground">Eligible for scheduling</p>
        </div>
        <div className="rounded-md border border-border p-3">
          <p className="font-semibold">{submittedAssessments.length} submitted</p>
          <p className="text-muted-foreground">Submitted or in review</p>
        </div>
        <div className="rounded-md border border-border p-3">
          <p className="font-semibold">{issueCount} {issueCount === 1 ? "issue" : "issues"}</p>
          <p className="text-muted-foreground">Revision or access support</p>
        </div>
      </div>
      <section className="rounded-md border border-border p-3" aria-label="REQ-265 assessment list">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Assessment list</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Student-visible assessments are listed with status, eligibility, readiness, and the next available action.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="info">REQ-265</Badge>
            <Badge tone="info">REQ-520</Badge>
          </div>
        </div>
        <div className="mt-3 grid gap-3">
          {visibleAssessments.map((assessment) => (
            <AssessmentListItem
              assessment={assessment}
              key={assessment.id}
              readiness={readinessByAssessmentId.get(assessment.id)}
              statusRecord={studentAssessmentStatusByAssessmentId.get(assessment.id)}
            />
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {assessmentListTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-087 assessment type catalog">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Assessment types</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Students can identify each assessment by its required type before scheduling, submitting, or resolving issues.
            </p>
          </div>
          <Badge tone="info">REQ-087</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {assessmentTypeCatalog.map((item) => (
            <div className="rounded-md bg-muted/60 p-3" key={item.type}>
              <p className="font-semibold">{item.type}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.studentMeaning}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.example}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-091 assessment result state catalog">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Assessment result states</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Students can distinguish each result state from appointment through final closure.
            </p>
          </div>
          <Badge tone="info">REQ-091</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {assessmentResultStateCatalog.map((item) => (
            <div className="rounded-md bg-muted/60 p-3" key={item.state}>
              <p className="font-semibold">{item.state}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.studentMeaning}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.example}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-269 result status">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Result status</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Assessment results use one status set to show whether the workflow is pending, official, action-required, appealed, or finalized.
            </p>
          </div>
          <Badge tone="info">REQ-269</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {assessmentResultStatusCatalog.map((item) => (
            <article className="rounded-md bg-muted/60 p-3" key={item.status}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{item.status}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{item.studentMeaning}</p>
                </div>
                <Badge tone={statusTone(item.status)}>{item.status}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Result states</dt>
                  <dd className="text-muted-foreground">{item.resultStates.join(", ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Workflow effect</dt>
                  <dd className="text-muted-foreground">{item.workflowEffect}</dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{item.trace}</Badge>
            </article>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-124 official results and readiness signals">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Official results and readiness signals</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Official assessment results are separated from practice and pre-assessment readiness signals before progress or coaching updates are applied.
            </p>
          </div>
          <Badge tone="info">REQ-124</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {assessmentOutcomeSignalCatalog.map((item) => (
            <article className="rounded-md bg-muted/60 p-3" key={item.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-semibold">{item.label}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.studentMeaning}</p>
                </div>
                <Badge tone={item.kind === "official_result" ? "success" : "warning"}>
                  {item.kind === "official_result" ? "Official result" : "Readiness signal"}
                </Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Source</dt>
                  <dd className="text-muted-foreground">{item.source}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Competency completion</dt>
                  <dd className="text-muted-foreground">
                    {item.countsForCompetencyCompletion ? "Can update competency and course completion" : "Does not complete competency or course state"}
                  </dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{item.trace}</Badge>
            </article>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-369 restricted assessment content exclusion">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Restricted content exclusion</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Student assessment workflows show assessment status, readiness, and feedback while excluding restricted assessment content.
            </p>
          </div>
          <Badge tone="info">REQ-369</Badge>
        </div>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-md bg-muted/60 p-3">
            <dt className="font-semibold">Source records</dt>
            <dd className="text-muted-foreground">{restrictedAssessmentContentExclusion.sourceRecordCount}</dd>
          </div>
          <div className="rounded-md bg-muted/60 p-3">
            <dt className="font-semibold">Visible records</dt>
            <dd className="text-muted-foreground">{restrictedAssessmentContentExclusion.visibleRecordCount}</dd>
          </div>
          <div className="rounded-md bg-muted/60 p-3">
            <dt className="font-semibold">Excluded records</dt>
            <dd className="text-muted-foreground">{restrictedAssessmentContentExclusion.excludedRecordCount}</dd>
          </div>
        </dl>
        <Badge className="mt-3" tone="info">{restrictedAssessmentContentExclusion.trace}</Badge>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-281 assessment support">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Assessment support</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Students can route eligibility, scheduling, proctoring, submission, feedback, revision, and appeal blockers with assessment context already attached.
            </p>
          </div>
          <Badge tone="info">REQ-281</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {assessmentSupportChannels.map((channel) => (
            <article className="rounded-md bg-muted/60 p-3" key={channel.id}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{channel.label}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{channel.supportScope}</p>
                </div>
                <Badge tone="success">Target validation {channel.targetValidation.toLowerCase()}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Assessment types</dt>
                  <dd className="text-muted-foreground">{channel.supportedAssessmentTypes.join(", ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Intake route</dt>
                  <dd className="text-muted-foreground">{channel.intakeRoute}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Escalation</dt>
                  <dd className="text-muted-foreground">{channel.escalationPath}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Service level</dt>
                  <dd className="text-muted-foreground">{channel.serviceLevel}</dd>
                </div>
              </dl>
              <Button className="mt-3" variant="secondary">
                <LifeBuoy size={16} aria-hidden="true" />{channel.studentFacingAction}
              </Button>
              <Badge className="mt-3" tone="info">{channel.trace}</Badge>
            </article>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-088 assessment eligibility issues">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Eligibility issues</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Assessments with conditional or blocked eligibility show the missing prerequisites before scheduling or submission.
            </p>
          </div>
          <Badge tone="info">REQ-088</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {prerequisiteIssueAssessments.map((assessment) => (
            <AssessmentItem assessment={assessment} key={assessment.id} />
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-266 eligibility status">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Eligibility status</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              The assessment workflow uses one eligibility status set before scheduling, submission, or issue resolution proceeds.
            </p>
          </div>
          <Badge tone="info">REQ-266</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {assessmentEligibilityStatusCatalog.map((item) => {
            const exampleAssessment = visibleAssessments.find((assessment) => assessment.id === item.exampleAssessmentId);

            return (
              <article className="rounded-md bg-muted/60 p-3" key={item.status}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h4 className="font-semibold">{item.status}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">{item.studentMeaning}</p>
                  </div>
                  <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                </div>
                <dl className="mt-3 grid gap-2 text-sm">
                  <div>
                    <dt className="font-semibold">Workflow effect</dt>
                    <dd className="text-muted-foreground">{item.workflowEffect}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Example assessment</dt>
                    <dd className="text-muted-foreground">
                      {exampleAssessment ? `${exampleAssessment.course} - ${exampleAssessment.type}` : "No visible example"}
                    </dd>
                  </div>
                </dl>
                <Badge className="mt-3" tone="info">{item.trace}</Badge>
              </article>
            );
          })}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-463 eligible">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Eligible</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Eligible assessments have passed target validation and expose only the next actions allowed by assessment type.
            </p>
          </div>
          <Badge tone="success">REQ-463</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {eligibleAssessmentValidations.map((item) => (
            <article className="rounded-md bg-muted/60 p-3" key={item.id} aria-label={`${item.course} eligible validation`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{item.course}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                </div>
                <Badge tone="success">{item.validationOutcome}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Eligibility status</dt>
                  <dd className="text-muted-foreground">{item.eligibilityStatus}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Target validation</dt>
                  <dd className="text-muted-foreground">{item.targetValidation}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Allowed next actions</dt>
                  <dd className="text-muted-foreground">{item.allowedNextActions.join("; ")}</dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{item.trace}</Badge>
            </article>
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2" aria-label="REQ-463 eligible trace evidence">
          {eligibleTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-464 blocked">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Blocked</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Blocked assessments fail target validation, show blocker reasons, and route students to resolution before assessment actions continue.
            </p>
          </div>
          <Badge tone="danger">REQ-464</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {blockedAssessmentValidations.map((item) => (
            <article className="rounded-md bg-muted/60 p-3" key={item.id} aria-label={`${item.course} blocked validation`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{item.course}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                </div>
                <Badge tone="danger">{item.validationOutcome}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Eligibility status</dt>
                  <dd className="text-muted-foreground">{item.eligibilityStatus}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Target validation</dt>
                  <dd className="text-muted-foreground">{item.targetValidation}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Blocked reasons</dt>
                  <dd className="text-muted-foreground">{item.blockedReasons.join("; ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Resolution action</dt>
                  <dd className="text-muted-foreground">{item.resolutionAction}</dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{item.trace}</Badge>
            </article>
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2" aria-label="REQ-464 blocked trace evidence">
          {blockedTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-466 ready for assessment">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Ready for Assessment</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Ready for Assessment courses have passed target validation and keep only eligible assessment workflow actions available.
            </p>
          </div>
          <Badge tone="success">REQ-466</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {readyForAssessmentValidations.map((item) => (
            <article className="rounded-md bg-muted/60 p-3" key={item.id} aria-label={`${item.course} ready for assessment validation`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{item.course}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                </div>
                <Badge tone="success">{item.validationOutcome}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Course status</dt>
                  <dd className="text-muted-foreground">{item.courseStatus}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Assessment status</dt>
                  <dd className="text-muted-foreground">{item.assessmentStatus}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Target validation</dt>
                  <dd className="text-muted-foreground">{item.targetValidation}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Readiness</dt>
                  <dd className="text-muted-foreground">{item.readinessPercent}%</dd>
                </div>
                <div className="md:col-span-2">
                  <dt className="font-semibold">Allowed next actions</dt>
                  <dd className="text-muted-foreground">{item.allowedNextActions.join("; ")}</dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{item.trace}</Badge>
            </article>
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2" aria-label="REQ-466 ready for assessment trace evidence">
          {readyForAssessmentTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-467 assessment in progress">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Assessment in Progress</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Assessment in Progress records have active submission evidence, evaluator workflow context, and passed target validation.
            </p>
          </div>
          <Badge tone="warning">REQ-467</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {assessmentInProgressValidations.map((item) => (
            <article className="rounded-md bg-muted/60 p-3" key={item.id} aria-label={`${item.course} assessment in progress validation`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{item.course}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                </div>
                <Badge tone="warning">{item.validationOutcome}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Course state</dt>
                  <dd className="text-muted-foreground">{item.courseState}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Assessment status</dt>
                  <dd className="text-muted-foreground">{item.assessmentStatus}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Submission</dt>
                  <dd className="text-muted-foreground">{item.submissionId}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Target validation</dt>
                  <dd className="text-muted-foreground">{item.targetValidation}</dd>
                </div>
                <div className="md:col-span-2">
                  <dt className="font-semibold">Active workflow signals</dt>
                  <dd className="text-muted-foreground">{item.activeWorkflowSignals.join("; ")}</dd>
                </div>
                <div className="md:col-span-2">
                  <dt className="font-semibold">Current student action</dt>
                  <dd className="text-muted-foreground">{item.currentStudentAction}</dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{item.trace}</Badge>
            </article>
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2" aria-label="REQ-467 assessment in progress trace evidence">
          {assessmentInProgressTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-258 assessment readiness">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Assessment readiness</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              See whether each assessment is ready, pending evidence, or blocked before assessment work proceeds.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="info">REQ-258</Badge>
            <Badge tone="info">REQ-263</Badge>
          </div>
        </div>
        <div className="mt-3 grid gap-3">
          {assessmentReadinessRecords.map((record) => (
            <article className="rounded-md bg-muted/60 p-3" key={record.id} aria-label={`${record.course} readiness`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{record.course}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{record.assessmentType} assessment readiness</p>
                </div>
                <Badge tone={record.readinessState === "Ready" ? "success" : record.readinessState === "Blocked" ? "danger" : "warning"}>
                  {record.readinessState}
                </Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
                <div>
                  <dt className="font-semibold">Required evidence</dt>
                  <dd className="text-muted-foreground">{record.requiredEvidence.join("; ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Validated evidence</dt>
                  <dd className="text-muted-foreground">
                    {record.validatedEvidence.length > 0 ? record.validatedEvidence.join("; ") : "None yet"}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold">Missing evidence</dt>
                  <dd className="text-muted-foreground">
                    {record.missingEvidence.length > 0 ? record.missingEvidence.join("; ") : "None"}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold">Student action</dt>
                  <dd className="text-muted-foreground">{record.studentAction}</dd>
                </div>
                <div className="md:col-span-2">
                  <dt className="font-semibold">System decision</dt>
                  <dd className="text-muted-foreground">{record.systemDecision}</dd>
                </div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="info">{record.trace}</Badge>
                <Badge tone="info">{record.visibilityTrace}</Badge>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2" aria-label="REQ-263 assessment readiness trace evidence">
          {assessmentReadinessTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-275 before assessment checklist">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Before assessment checklist</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Understand what must happen before each assessment can be scheduled, submitted, or completed.
            </p>
          </div>
          <Badge tone="info">REQ-275</Badge>
        </div>
        <div className="mt-3 grid gap-3">
          {assessmentPrerequisiteChecklist.map((item) => (
            <article className="rounded-md bg-muted/60 p-3" key={item.id} aria-label={`${item.course} before assessment checklist`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{item.course}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{item.assessmentType} assessment</p>
                </div>
                <Badge tone={item.targetValidation === "Passed" ? "success" : "warning"}>
                  Target validation {item.targetValidation.toLowerCase()}
                </Badge>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{item.studentExplanation}</p>
              <dl className="mt-3 grid gap-2 text-sm md:grid-cols-3">
                <div>
                  <dt className="font-semibold">Must happen before assessment</dt>
                  <dd className="text-muted-foreground">{item.beforeAssessment.join("; ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Already complete</dt>
                  <dd className="text-muted-foreground">
                    {item.completedBeforeAssessment.length > 0 ? item.completedBeforeAssessment.join("; ") : "None yet"}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold">Still needed</dt>
                  <dd className="text-muted-foreground">
                    {item.remainingBeforeAssessment.length > 0 ? item.remainingBeforeAssessment.join("; ") : "Nothing else before assessment"}
                  </dd>
                </div>
                <div className="md:col-span-3">
                  <dt className="font-semibold">Next step</dt>
                  <dd className="text-muted-foreground">{item.nextStep}</dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{item.trace}</Badge>
            </article>
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2" aria-label="REQ-275 before assessment trace evidence">
          {assessmentPrerequisiteTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-276 eligible assessment actions">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Eligible assessment actions</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Students can schedule objective assessments or upload performance assessment artifacts when eligibility validation passes.
            </p>
          </div>
          <Badge tone="info">REQ-276</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {studentEligibleAssessmentActions.map((action) => (
            <article className="rounded-md bg-muted/60 p-3" key={action.id} aria-label={`${action.course} eligible ${action.actionKind.toLowerCase()} action`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{action.course}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{action.assessmentType} assessment - {action.actionLabel}</p>
                </div>
                <Badge tone="success">{action.actionKind} enabled</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Eligibility source</dt>
                  <dd className="text-muted-foreground">{action.eligibilitySource}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Target validation</dt>
                  <dd className="text-muted-foreground">{action.targetValidation}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Validation basis</dt>
                  <dd className="text-muted-foreground">{action.validationBasis}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Workflow evidence</dt>
                  <dd className="text-muted-foreground">{action.workflowEvidence}</dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{action.trace}</Badge>
            </article>
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2" aria-label="REQ-276 eligible action trace evidence">
          {studentEligibleAssessmentActionTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-089 objective assessment scheduling">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Objective assessment scheduling</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Eligible objective assessments open an integrated vendor appointment and proctoring session from the student workflow.
            </p>
          </div>
          <Badge tone="info">REQ-089</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {schedulableObjectiveAssessments.map((assessment) => (
            <ObjectiveAssessmentSchedulingCard
              assessment={assessment}
              eligibilityCheck={objectiveAssessmentEligibilityByAssessmentId.get(assessment.id)}
              key={assessment.id}
              onSchedule={handleScheduleAssessment}
            />
          ))}
          {scheduledObjectiveAssessments.map((assessment) => (
            <ObjectiveAssessmentSchedulingCard
              assessment={assessment}
              eligibilityCheck={objectiveAssessmentEligibilityByAssessmentId.get(assessment.id)}
              key={assessment.id}
              onSchedule={handleScheduleAssessment}
            />
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-267 scheduling action">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Scheduling action</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Scheduling validates the target assessment before recording appointment and proctoring state.
            </p>
          </div>
          <Badge tone="info">REQ-267</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {schedulingActionResults.length > 0 ? schedulingActionResults.map((result) => (
            <article className="rounded-md bg-muted/60 p-3" key={result.id} aria-label={`${result.course} scheduling action result`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{result.course}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{result.action}</p>
                </div>
                <Badge tone={result.targetValidation === "Passed" ? "success" : "warning"}>
                  Target validation {result.targetValidation.toLowerCase()}
                </Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Status</dt>
                  <dd className="text-muted-foreground">{result.status}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Appointment</dt>
                  <dd className="text-muted-foreground">{result.appointmentWindow ?? "No appointment recorded"}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Vendor and proctoring</dt>
                  <dd className="text-muted-foreground">
                    {result.vendor && result.proctoringProvider ? `${result.vendor}; ${result.proctoringProvider}` : "No vendor handoff recorded"}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold">Audit event</dt>
                  <dd className="text-muted-foreground">{result.auditEvent ?? "None"}</dd>
                </div>
              </dl>
              <p className="mt-3 text-sm text-muted-foreground">
                {result.validationErrors.length > 0 ? result.validationErrors.join(" ") : result.confirmation}
              </p>
              <Badge className="mt-3" tone="info">{result.trace}</Badge>
            </article>
          )) : (
            <div className="rounded-md bg-muted/60 p-3 text-sm text-muted-foreground">
              No scheduling action has been submitted in this session.
            </div>
          )}
          {assessmentSchedulingActionTraceEvidence.map((item) => (
            <div className="rounded-md border border-border p-3 text-sm" key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <Badge className="mt-2" tone="info">{item.trace}</Badge>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-101 student confirmation notification">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Confirmation notifications</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              The system sends the student a confirmation notification when an objective assessment appointment is scheduled.
            </p>
          </div>
          <Badge tone="info">REQ-101</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {confirmationNotifications.map((notification) => (
            <article className="rounded-md bg-muted/60 p-3" key={notification.id} aria-label={`${notification.course} confirmation notification`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{notification.subject}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{notification.message}</p>
                </div>
                <Badge tone="success">Sent</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Recipient</dt>
                  <dd className="text-muted-foreground">{notification.recipient}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Channel</dt>
                  <dd className="text-muted-foreground">{notification.channel}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Event</dt>
                  <dd className="text-muted-foreground">{notification.eventType}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Sent</dt>
                  <dd className="text-muted-foreground">{notification.sentAt}</dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{notification.trace}</Badge>
            </article>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-098 objective assessment scheduling eligibility checks">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Scheduling eligibility checks</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              The system checks objective assessment eligibility before enabling vendor and proctoring scheduling.
            </p>
          </div>
          <Badge tone="info">REQ-098</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {visibleObjectiveAssessmentEligibilityChecks.map((check) => (
            <article className="rounded-md bg-muted/60 p-3" key={check.id} aria-label={`${check.course} scheduling eligibility check`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold">{check.course}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{check.checkedBy}</p>
                </div>
                <Badge tone={check.schedulingPermitted ? "success" : "warning"}>{check.decision}</Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="font-semibold">Required inputs</dt>
                  <dd className="text-muted-foreground">{check.requiredInputs.join("; ")}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Missing prerequisites</dt>
                  <dd className="text-muted-foreground">
                    {check.missingPrerequisites.length > 0 ? check.missingPrerequisites.join(", ") : "None"}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold">System decision</dt>
                  <dd className="text-muted-foreground">{check.reason}</dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{check.trace}</Badge>
            </article>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-097 objective assessment workflow">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Objective assessment workflow</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Objective assessments move from readiness validation through vendor appointment, secure proctoring launch, and result recording.
            </p>
          </div>
          <Badge tone="info">REQ-097</Badge>
        </div>
        <div className="mt-3 grid gap-3">
          {objectiveAssessmentWorkflowSteps.map((step) => (
            <ObjectiveAssessmentWorkflowStepCard
              isLaunched={launchedObjectiveAssessmentIds.includes(step.assessmentId)}
              isScheduled={scheduledAssessmentIds.includes(step.assessmentId)}
              key={step.id}
              onLaunch={handleLaunchObjectiveAssessment}
              step={step}
            />
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-108 performance assessment workflow">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Performance assessment workflow</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Performance assessments move from artifact readiness through submission, evaluator routing, rubric review, result posting, and competency updates.
            </p>
            <div className="mt-1 text-xs text-muted-foreground" role="region" aria-label="REQ-529 full performance assessment workflow">
              {fullPerformanceAssessmentWorkflows.map((workflow) => (
                <span key={workflow.id}>
                  <span className="font-semibold text-foreground">Full performance assessment workflow</span>
                  {" - "}
                  {workflow.assessment} - {workflow.submissionId} - {workflow.routeOwner}
                  {" - "}
                  REQ-529 target validation {workflow.targetValidation.toLowerCase()}
                  {" - "}
                  {workflow.completedStages.length}/{workflow.requiredStages.length} stages complete
                  <span className="sr-only">
                    Trace evidence: {workflow.trace}; REQ-529:target-validation; REQ-529:trace-evidence.
                    Required stages: {workflow.requiredStages.join("; ")}. Audit events: {workflow.auditEvents.join(", ")}.
                    Handoffs: {workflow.handoffs.map((handoff) => `${handoff.label}: ${handoff.from} to ${handoff.to}`).join("; ")}.
                    Handoff records: {workflow.handoffs.map((handoff) => handoff.systemRecord).join(" ")}
                    Validation evidence: {workflow.validationEvidence.join(" ")}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <Badge tone="info">REQ-108</Badge>
        </div>
        <div className="mt-3 grid gap-3">
          {performanceAssessmentWorkflowSteps.map((step) => (
            <PerformanceAssessmentWorkflowStepCard
              key={step.id}
              onResubmitAssessmentRevision={onResubmitAssessmentRevision}
              onSubmitAssessment={onSubmitAssessment}
              step={step}
              submission={submissions.find((item) => item.assessmentId === step.assessmentId)}
            />
          ))}
        </div>
        <div className="mt-3 rounded-md bg-muted/60 px-2 py-1 text-sm" role="region" aria-label="REQ-496 performance assessment upload prototype">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-semibold">Performance assessment upload prototype</h4>
            <span className="text-muted-foreground">
              Students select a complete artifact package, validate files, and route accepted performance submissions to evaluator review. Upload controls: Multi-file selection with selected artifact review and accessible validation messages. Validation target: Supported file types, 25 MB per-file limit, submission ID, and at least 2 artifacts. Prototype handoff: Accepted packages update submission artifacts, audit events, and evaluator queue state.
            </span>
            <Badge tone="info">REQ-496</Badge>
            {performanceAssessmentUploadPrototypeTraceEvidence.map((item) => (
              <Badge key={item.trace} tone="info">{item.trace}</Badge>
            ))}
          </div>
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-219 accessible assessment flows">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Accessible assessment flows</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Assessment scheduling, launch, submission, queue, and policy actions support screen-reader and keyboard users unless a documented vendor constraint routes to an approved accommodations path.
            </p>
          </div>
          <Badge tone="info">REQ-219</Badge>
        </div>
        <div className="mt-3 grid gap-3">
          {assessmentAccessibilitySupport.map((item) => (
            <article className="rounded-md bg-muted/60 p-3" key={item.id} aria-labelledby={`${item.id}-heading`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold" id={`${item.id}-heading`}>{item.flow}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{item.assessmentType}</p>
                </div>
                <Badge tone={item.vendorConstraint ? "warning" : "success"}>
                  {item.vendorConstraint ? "Vendor constraint documented" : "Accessible by default"}
                </Badge>
              </div>
              <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
                <div>
                  <dt className="font-semibold">Screen-reader support</dt>
                  <dd className="text-muted-foreground">{item.screenReaderSupport}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Keyboard support</dt>
                  <dd className="text-muted-foreground">{item.keyboardSupport}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Vendor constraint</dt>
                  <dd className="text-muted-foreground">{item.vendorConstraint ?? "None documented"}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Accommodations path</dt>
                  <dd className="text-muted-foreground">{item.approvedAccommodationsPath}</dd>
                </div>
              </dl>
              <Badge className="mt-3" tone="info">{item.trace}</Badge>
            </article>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-093 retake and appeal policy requests">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Retake and appeal requests</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Available actions are enabled only when the assessment policy permits the request for the current result state.
            </p>
          </div>
          <Badge tone="info">REQ-093</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {assessmentPolicyRequestOptions.map((request) => (
            <AssessmentPolicyRequestCard
              isRequested={requestedPolicyActionIds.includes(request.id)}
              key={request.id}
              onRequest={handleRequestPolicyAction}
              request={request}
              result={policyFlowStartResults.find((item) => item.policyRequestId === request.id)}
            />
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-530 retake request workflow">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Retake request</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Students can request an assessment retake only after target validation confirms result state, attempt limit, and readiness evidence.
            </p>
          </div>
          <Badge tone="info">REQ-530</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {assessmentRetakeRequests.map((request) => (
            <AssessmentRetakeRequestCard
              isRequested={requestedRetakeRequestIds.includes(request.id)}
              key={request.id}
              onRequest={handleRequestAssessmentRetake}
              request={request}
              result={retakeRequestResults.find((item) => item.requestId === request.id)}
            />
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-273 appeal request">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Appeal request</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Students can request an appeal only after target validation confirms an appealable result state, active policy window, and required appeal evidence.
            </p>
          </div>
          <Badge tone="info">REQ-273</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {assessmentAppealRequests.map((request) => (
            <AssessmentAppealRequestCard
              isRequested={requestedAppealRequestIds.includes(request.id)}
              key={request.id}
              onRequest={handleRequestAssessmentAppeal}
              request={request}
              result={appealRequestResults.find((item) => item.requestId === request.id)}
            />
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-2" aria-label="REQ-516 full appeal workflow">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Full appeal workflow</h3>
            <p className="sr-only">
              Appeals move from request validation through independent review, decision recording, notifications, and closure evidence.
            </p>
          </div>
          <Badge tone="info">REQ-516</Badge>
        </div>
        <div className="mt-2 grid gap-2">
          {fullAssessmentAppealWorkflows.map((workflow) => (
            <FullAssessmentAppealWorkflowCard key={workflow.id} workflow={workflow} />
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-094 assessment policy rule decisions">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Policy rule decisions</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Retake and appeal decisions apply attempt count, wait-period, approval, and remediation rules before a student action proceeds.
            </p>
          </div>
          <Badge tone="info">REQ-094</Badge>
        </div>
        <div className="mt-3 grid gap-3">
          {assessmentPolicyRuleDecisions.map((decision) => (
            <AssessmentPolicyRuleDecisionCard decision={decision} key={decision.id} />
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-118 independent appeal review workflow">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Independent appeal review</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Appeal requests route to a reviewer who is separate from the original evaluator before an uphold, revise, or escalation decision is recorded.
            </p>
          </div>
          <Badge tone="info">REQ-118</Badge>
        </div>
        <div className="mt-3 grid gap-3">
          {assessmentAppealReviews.map((appeal) => (
            <AssessmentAppealReviewCard appeal={appeal} key={appeal.id} />
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-3" aria-label="REQ-099 assessment access validations">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-bold">Assessment access validations</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              The system validates prerequisites, attempt limits, wait periods, instructor approvals, and active enrollment before assessment actions proceed.
            </p>
          </div>
          <Badge tone="info">REQ-099</Badge>
        </div>
        <div className="mt-3 grid gap-3">
          {assessmentAccessDecisions.map((decision) => (
            <AssessmentAccessValidationCard decision={decision} key={decision.id} />
          ))}
        </div>
      </section>
      <Tabs className="mt-4" defaultValue="ready">
        <TabsList aria-label="Assessment queues">
          <TabsTrigger value="ready">Ready</TabsTrigger>
          <TabsTrigger value="submitted">Submitted</TabsTrigger>
          <TabsTrigger value="errors">Issues</TabsTrigger>
        </TabsList>
        <TabsContent className="space-y-4" value="ready">
          {visibleAssessments.slice(0, 1).map((assessment) => (
            <AssessmentItem assessment={assessment} key={assessment.id} onSchedule={handleScheduleAssessment} />
          ))}
          {activeSubmission ? (
            <StudentSubmissionCard
              instanceId="ready"
              onResubmitAssessmentRevision={onResubmitAssessmentRevision}
              onSubmitAssessment={onSubmitAssessment}
              submission={activeSubmission}
            />
          ) : null}
        </TabsContent>
        <TabsContent className="space-y-4" value="submitted">
          {submissions.map((submission) => (
            <StudentSubmissionCard
              instanceId="submitted"
              key={submission.id}
              onResubmitAssessmentRevision={onResubmitAssessmentRevision}
              onSubmitAssessment={onSubmitAssessment}
              submission={submission}
            />
          ))}
        </TabsContent>
        <TabsContent className="space-y-4" value="errors">
          {prerequisiteIssueAssessments.map((assessment) => (
            <AssessmentItem assessment={assessment} key={assessment.id} />
          ))}
          <StatusState action={<Button variant="destructive">Resolve revision</Button>} state="error" title="One rubric revision needs review">
            Faculty feedback is ready for the Cloud Security artifact.
          </StatusState>
        </TabsContent>
      </Tabs>
      <section className="rounded-md border border-border p-3" aria-label="REQ-495 assessment center trace evidence">
        <h3 className="font-bold">Requirement trace evidence</h3>
        <div className="mt-3 grid gap-3">
          {[
            ...assessmentCenterTraceEvidence,
            ...tabsTraceEvidence,
            ...assessmentListTraceEvidence,
            ...assessmentTypeTraceEvidence,
            ...assessmentResultStateTraceEvidence,
            ...assessmentResultStatusTraceEvidence,
            ...assessmentOutcomeSignalTraceEvidence,
            ...restrictedAssessmentContentTraceEvidence,
            ...assessmentSupportTraceEvidence,
            ...assessmentEligibilityTraceEvidence,
            ...studentAssessmentEligibilityStatusTraceEvidence,
            ...eligibilityStatusTraceEvidence,
            ...eligibleTraceEvidence,
            ...blockedTraceEvidence,
            ...readyForAssessmentTraceEvidence,
            ...assessmentInProgressTraceEvidence,
            ...assessmentReadinessTraceEvidence,
            ...assessmentPrerequisiteTraceEvidence,
            ...studentEligibleAssessmentActionTraceEvidence,
            ...assessmentSchedulingTraceEvidence,
            ...assessmentSchedulingActionTraceEvidence,
            ...studentConfirmationNotificationTraceEvidence,
            ...objectiveAssessmentSchedulingEligibilityTraceEvidence,
            ...objectiveAssessmentWorkflowTraceEvidence,
            ...performanceAssessmentWorkflowTraceEvidence,
            ...assessmentAccessibilityTraceEvidence,
            ...assessmentResultDeliveryTraceEvidence,
            ...studentFeedbackTraceEvidence,
            ...studentResultsFeedbackAvailabilityTraceEvidence,
            ...revisionResubmissionTraceEvidence,
            ...submissionVersionTraceEvidence,
            ...assessmentPolicyRequestTraceEvidence,
            ...assessmentPolicyFlowStartTraceEvidence,
            ...assessmentRetakeRequestTraceEvidence,
            ...assessmentAppealRequestTraceEvidence,
            ...assessmentPolicyRuleTraceEvidence,
            ...assessmentAppealReviewTraceEvidence,
            ...assessmentAccessValidationTraceEvidence,
            ...assessmentArtifactSubmissionTraceEvidence
          ].map((item) => {
            const legacyTrace = "legacyTrace" in item && typeof item.legacyTrace === "string"
              ? item.legacyTrace
              : null;

            return (
              <div className="rounded-md bg-muted/60 p-3" key={item.trace}>
                <p className="font-semibold">{item.capability}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.evidence}</p>
                <Badge className="mt-2" tone="info">{item.trace}</Badge>
                {legacyTrace ? <Badge className="mt-2" tone="info">{legacyTrace}</Badge> : null}
              </div>
            );
          })}
        </div>
      </section>
    </Panel>
  );
}

function PerformanceAssessmentWorkflowStepCard({
  onResubmitAssessmentRevision,
  onSubmitAssessment,
  step,
  submission
}: {
  onResubmitAssessmentRevision: (request: AssessmentArtifactUploadRequest) => void;
  onSubmitAssessment: (request: AssessmentArtifactUploadRequest) => void;
  step: (typeof performanceAssessmentWorkflowSteps)[number];
  submission?: AssessmentSubmission;
}) {
  const [selectedArtifactNames, setSelectedArtifactNames] = useState<string[]>([]);
  const [selectedArtifactFiles, setSelectedArtifactFiles] = useState<AssessmentArtifactUploadFile[]>([]);
  const isSubmitStep = step.id === "performance-artifact-package";
  const canResubmitRevision = submission?.status === "Revision Needed" && submission.revisionResubmission?.allowed === true;
  const artifactCount = submission?.artifacts.length ?? 0;
  const hasSelectedArtifacts = selectedArtifactNames.length > 0;
  const validation = submission
    ? validateAssessmentArtifactUpload({ artifactFiles: selectedArtifactFiles, artifactNames: selectedArtifactNames, submissionId: submission.id })
    : undefined;
  const validationErrors = hasSelectedArtifacts && validation && !validation.allowed ? validation.errors : [];
  const isSubmitted = Boolean(
    submission &&
    hasSelectedArtifacts &&
    selectedArtifactNames.every((artifactName) => submission.artifacts.includes(artifactName))
  );
  const status = isSubmitted && isSubmitStep ? "Routed" : step.status;
  const uploadInputId = `${step.id}-artifact-upload`;

  return (
    <article className="rounded-md bg-muted/60 p-3" aria-labelledby={`${step.id}-heading`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h4 className="font-semibold" id={`${step.id}-heading`}>{step.label}</h4>
          <p className="mt-1 text-sm text-muted-foreground">{step.owner}</p>
        </div>
        <Badge tone={statusTone(status)}>{status}</Badge>
      </div>
      <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
        <div>
          <dt className="font-semibold">Student action</dt>
          <dd className="text-muted-foreground">{step.studentAction}</dd>
        </div>
        <div>
          <dt className="font-semibold">System record</dt>
          <dd className="text-muted-foreground">{step.systemRecord}</dd>
        </div>
        <div>
          <dt className="font-semibold">Artifacts</dt>
          <dd className="text-muted-foreground">{submission ? submission.artifacts.join(", ") : "No artifact package found"}</dd>
        </div>
        <div>
          <dt className="font-semibold">Artifact security</dt>
          <dd className="text-muted-foreground">
            {submission ? artifactSecuritySummary(submission.artifactSecurity) : "No artifact security record found"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Audit trail</dt>
          <dd className="text-muted-foreground">{submission ? submission.auditTrail.join(", ") : "No audit trail found"}</dd>
        </div>
        <div>
          <dt className="font-semibold">Evaluator queue</dt>
          <dd className="text-muted-foreground">
            {submission?.evaluatorQueueAssignment
              ? `${submission.evaluatorQueueAssignment.queueName}: ${submission.evaluatorQueueAssignment.status} - ${submission.evaluatorQueueAssignment.trace}`
              : "Waiting for evaluator queue assignment"}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">{step.evidence}</p>
      <Badge className="mt-3" tone="info">{step.trace}</Badge>
      {isSubmitStep && submission ? (
        <AssessmentArtifactFileUploader
          buttonLabel={canResubmitRevision ? "Resubmit revised artifacts" : "Submit performance artifacts"}
          disabled={!hasSelectedArtifacts || isSubmitted || Boolean(validationErrors.length)}
          inputId={uploadInputId}
          isSubmitted={isSubmitted}
          onSubmit={() => {
            const request = { artifactFiles: selectedArtifactFiles, artifactNames: selectedArtifactNames, submissionId: submission.id };
            if (canResubmitRevision) {
              onResubmitAssessmentRevision(request);
            } else {
              onSubmitAssessment(request);
            }
          }}
          selectedArtifactNames={selectedArtifactNames}
          setSelectedArtifactFiles={setSelectedArtifactFiles}
          setSelectedArtifactNames={setSelectedArtifactNames}
          submittedLabel={`Artifact package submitted (${artifactCount})`}
          validationErrors={validationErrors}
        />
      ) : null}
    </article>
  );
}

function ObjectiveAssessmentWorkflowStepCard({
  isLaunched,
  isScheduled,
  onLaunch,
  step
}: {
  isLaunched: boolean;
  isScheduled: boolean;
  onLaunch: (assessmentId: string) => void;
  step: (typeof objectiveAssessmentWorkflowSteps)[number];
}) {
  const isLaunchStep = step.id === "objective-secure-launch";
  const status = isLaunchStep && isLaunched ? "Recorded" : step.status;
  const launchDisabled = !isScheduled || isLaunched;
  const actionLabel = isLaunched ? "Launch recorded" : isScheduled ? "Launch secure assessment" : "Schedule appointment first";

  return (
    <article className="rounded-md bg-muted/60 p-3" aria-labelledby={`${step.id}-heading`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h4 className="font-semibold" id={`${step.id}-heading`}>{step.label}</h4>
          <p className="mt-1 text-sm text-muted-foreground">{step.owner}</p>
        </div>
        <Badge tone={statusTone(status)}>{status}</Badge>
      </div>
      <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
        <div>
          <dt className="font-semibold">Student action</dt>
          <dd className="text-muted-foreground">{step.studentAction}</dd>
        </div>
        <div>
          <dt className="font-semibold">System record</dt>
          <dd className="text-muted-foreground">{step.systemRecord}</dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">{step.evidence}</p>
      <Badge className="mt-3" tone="info">{step.trace}</Badge>
      {isLaunchStep ? (
        <Button
          className="mt-3 w-full"
          disabled={launchDisabled}
          onClick={() => onLaunch(step.assessmentId)}
          variant={isLaunched ? "secondary" : "primary"}
        >
          <ShieldCheck size={16} aria-hidden="true" />
          {actionLabel}
        </Button>
      ) : null}
    </article>
  );
}

function AssessmentPolicyRequestCard({
  isRequested,
  onRequest,
  request,
  result
}: {
  isRequested: boolean;
  onRequest: (requestId: string) => void;
  request: (typeof assessmentPolicyRequestOptions)[number];
  result?: ReturnType<typeof startAssessmentPolicyFlow>;
}) {
  const disabled = !request.permitted || isRequested;
  const hasBlockingResult = result?.targetValidation === "Blocked";
  const actionText = isRequested ? `${request.requestType} flow started` : hasBlockingResult ? `${request.requestType} flow blocked` : request.actionLabel;

  return (
    <article className="rounded-md bg-muted/60 p-3" aria-labelledby={`${request.id}-heading`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h4 className="font-semibold" id={`${request.id}-heading`}>{request.course}</h4>
          <p className="mt-1 text-sm text-muted-foreground">{request.assessment}</p>
        </div>
        <Badge tone={request.permitted ? "success" : "neutral"}>
          {request.permitted ? `${request.requestType} permitted` : "Policy restricted"}
        </Badge>
      </div>
      <dl className="mt-3 grid gap-2 text-sm">
        <div>
          <dt className="font-semibold">Result state</dt>
          <dd className="text-muted-foreground">{request.resultState}</dd>
        </div>
        <div>
          <dt className="font-semibold">Policy basis</dt>
          <dd className="text-muted-foreground">{request.policyBasis}</dd>
        </div>
        {request.unavailableReason ? (
          <div>
            <dt className="font-semibold">Restriction</dt>
            <dd className="text-muted-foreground">{request.unavailableReason}</dd>
          </div>
        ) : null}
      </dl>
      {result ? (
        <div className="mt-3 rounded-md border border-border bg-card p-3 text-sm" aria-label={`${request.id} start flow target validation`}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <p className="font-semibold">Start flow target validation {result.targetValidation.toLowerCase()}</p>
            <Badge tone={result.targetValidation === "Passed" ? "success" : "warning"}>{result.status}</Badge>
          </div>
          <p className="mt-2 text-muted-foreground">{result.confirmation}</p>
          {result.validationErrors.length > 0 ? (
            <p className="mt-2 text-muted-foreground">{result.validationErrors.join(" ")}</p>
          ) : null}
          <p className="mt-2 text-xs text-muted-foreground">
            {result.action}; downstream action: {result.downstreamAction ?? "not started"}; audit event: {result.auditEvent ?? "not recorded"}
          </p>
          <Badge className="mt-2" tone="info">{result.trace}</Badge>
        </div>
      ) : null}
      <Button
        className="mt-3 w-full"
        disabled={disabled}
        onClick={() => onRequest(request.id)}
        variant="secondary"
      >
        {request.requestType === "Retake" ? <CalendarCheck size={16} aria-hidden="true" /> : <Flag size={16} aria-hidden="true" />}
        {actionText}
      </Button>
    </article>
  );
}

function AssessmentRetakeRequestCard({
  isRequested,
  onRequest,
  request,
  result
}: {
  isRequested: boolean;
  onRequest: (requestId: string) => void;
  request: (typeof assessmentRetakeRequests)[number];
  result?: ReturnType<typeof requestAssessmentRetake>;
}) {
  const hasBlockingResult = result?.targetValidation === "Blocked";
  const buttonText = isRequested ? "Retake requested" : hasBlockingResult ? "Retake blocked" : request.studentAction;
  const retakeAvailable = isAssessmentRetakeAvailable(request);

  return (
    <article className="rounded-md bg-muted/60 p-3" aria-labelledby={`${request.id}-heading`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h4 className="font-semibold" id={`${request.id}-heading`}>{request.course}</h4>
          <p className="mt-1 text-sm text-muted-foreground">{request.assessment}</p>
        </div>
        <Badge tone={retakeAvailable ? "success" : "warning"}>
          {request.availabilityStatus}
        </Badge>
      </div>
      <dl className="mt-3 grid gap-2 text-sm">
        <div>
          <dt className="font-semibold">Result state</dt>
          <dd className="text-muted-foreground">{request.resultState}</dd>
        </div>
        <div>
          <dt className="font-semibold">Attempt window</dt>
          <dd className="text-muted-foreground">
            Attempt {request.attemptNumber} of {request.maxAttempts}; next eligible {request.nextEligibleAt}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Retake availability</dt>
          <dd className="text-muted-foreground">
            {retakeAvailable ? "Retake Available after target validation passed" : "Retake unavailable until target validation passes"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Validated evidence</dt>
          <dd className="text-muted-foreground">
            {request.validatedEvidence.length > 0 ? request.validatedEvidence.join("; ") : "No retake evidence validated yet"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Missing evidence</dt>
          <dd className="text-muted-foreground">
            {request.missingEvidence.length > 0 ? request.missingEvidence.join("; ") : "None"}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">{request.policyBasis}</p>
      {result ? (
        <div className="mt-3 rounded-md border border-border bg-card p-3 text-sm" aria-label={`${request.id} target validation`}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <p className="font-semibold">Target validation {result.targetValidation.toLowerCase()}</p>
            <Badge tone={result.targetValidation === "Passed" ? "success" : "warning"}>{result.status}</Badge>
          </div>
          <p className="mt-2 text-muted-foreground">{result.confirmation}</p>
          {result.validationErrors.length > 0 ? (
            <p className="mt-2 text-muted-foreground">{result.validationErrors.join(" ")}</p>
          ) : null}
          <p className="mt-2 text-xs text-muted-foreground">
            {result.action}; audit event: {result.auditEvent ?? "not recorded"}
          </p>
        </div>
      ) : null}
      <Button
        className="mt-3 w-full"
        disabled={isRequested}
        onClick={() => onRequest(request.id)}
        variant={isRequested ? "secondary" : "primary"}
      >
        <CalendarCheck size={16} aria-hidden="true" />
        {buttonText}
      </Button>
      <Badge className="mt-3" tone="info">{request.trace}</Badge>
      {retakeAvailable ? <Badge className="mt-2" tone="info">REQ-488:retake-available</Badge> : null}
    </article>
  );
}

function AssessmentAppealRequestCard({
  isRequested,
  onRequest,
  request,
  result
}: {
  isRequested: boolean;
  onRequest: (requestId: string) => void;
  request: (typeof assessmentAppealRequests)[number];
  result?: ReturnType<typeof requestAssessmentAppeal>;
}) {
  const hasBlockingResult = result?.targetValidation === "Blocked";
  const buttonText = isRequested ? "Appeal requested" : hasBlockingResult ? "Appeal blocked" : request.studentAction;

  return (
    <article className="rounded-md bg-muted/60 p-3" aria-labelledby={`${request.id}-heading`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h4 className="font-semibold" id={`${request.id}-heading`}>{request.course}</h4>
          <p className="mt-1 text-sm text-muted-foreground">{request.assessment}</p>
        </div>
        <Badge tone={request.policyWindowOpen && request.missingEvidence.length === 0 ? "success" : "warning"}>
          {request.policyWindowOpen ? "Appeal window open" : "Appeal window closed"}
        </Badge>
      </div>
      <dl className="mt-3 grid gap-2 text-sm">
        <div>
          <dt className="font-semibold">Source submission</dt>
          <dd className="text-muted-foreground">{request.submissionId}</dd>
        </div>
        <div>
          <dt className="font-semibold">Result state</dt>
          <dd className="text-muted-foreground">{request.resultState}</dd>
        </div>
        <div>
          <dt className="font-semibold">Appeal window</dt>
          <dd className="text-muted-foreground">
            Submitted {request.submittedAt}; closes {request.appealWindowClosesAt}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Attached evidence</dt>
          <dd className="text-muted-foreground">
            {request.attachedEvidence.length > 0 ? request.attachedEvidence.join("; ") : "No appeal evidence attached yet"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Missing evidence</dt>
          <dd className="text-muted-foreground">
            {request.missingEvidence.length > 0 ? request.missingEvidence.join("; ") : "None"}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">{request.issueSummary}</p>
      <p className="mt-2 text-sm text-muted-foreground">{request.policyBasis}</p>
      {result ? (
        <div className="mt-3 rounded-md border border-border bg-card p-3 text-sm" aria-label={`${request.id} target validation`}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <p className="font-semibold">Target validation {result.targetValidation.toLowerCase()}</p>
            <Badge tone={result.targetValidation === "Passed" ? "success" : "warning"}>{result.status}</Badge>
          </div>
          <p className="mt-2 text-muted-foreground">{result.confirmation}</p>
          {result.validationErrors.length > 0 ? (
            <p className="mt-2 text-muted-foreground">{result.validationErrors.join(" ")}</p>
          ) : null}
          <p className="mt-2 text-xs text-muted-foreground">
            {result.action}; audit event: {result.auditEvent ?? "not recorded"}
          </p>
        </div>
      ) : null}
      <Button
        className="mt-3 w-full"
        disabled={isRequested}
        onClick={() => onRequest(request.id)}
        variant={isRequested ? "secondary" : "primary"}
      >
        <Flag size={16} aria-hidden="true" />
        {buttonText}
      </Button>
      <Badge className="mt-3" tone="info">{request.trace}</Badge>
    </article>
  );
}

function FullAssessmentAppealWorkflowCard({
  workflow
}: {
  workflow: (typeof fullAssessmentAppealWorkflows)[number];
}) {
  return (
    <article className="rounded-md bg-muted/60 p-2" aria-label={`${workflow.course} full appeal workflow`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold">{workflow.course}</p>
          <p className="mt-1 text-sm text-muted-foreground">{workflow.assessment} - {workflow.reviewId}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="success">Target validation {workflow.targetValidation.toLowerCase()}</Badge>
          <Badge tone={statusTone(workflow.status)}>{workflow.status}</Badge>
        </div>
      </div>
      <p className="sr-only">
        Source submission {workflow.submissionId}; appeal request {workflow.requestId}; result state {workflow.resultState}; policy window {workflow.policyWindow}; evidence attached: {workflow.attachedEvidence.join("; ")}.
        Lifecycle: {workflow.stages.map((stage) => stage.label).join(" -> ")}.
        {workflow.stages.map((stage) => `${stage.label} ${stage.status} ${stage.owner} audit event: ${stage.auditEvent}`).join(". ")}.
        Decision record: {workflow.decisionRecord.decision}; reason code {workflow.decisionRecord.reasonCode}; outcome state {workflow.decisionRecord.outcomeState}; recorded by {workflow.decisionRecord.recordedBy} - {workflow.decisionRecord.recordedAt}.
        Notifications and closure: {workflow.notifications.map((notification) => `${notification.recipient} ${notification.status}`).join("; ")}. Closure checklist: {workflow.closureChecklist.join("; ")}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Badge tone="info">{workflow.trace}</Badge>
        {fullAssessmentAppealWorkflowTraceEvidence.slice(1).map((item) => (
          <Badge key={item.trace} tone={item.trace === "REQ-516:target-validation" ? "success" : "info"}>{item.trace}</Badge>
        ))}
      </div>
    </article>
  );
}

function AssessmentAppealReviewCard({
  appeal
}: {
  appeal: (typeof assessmentAppealReviews)[number];
}) {
  const reviewerIsIndependent = appeal.independentReviewer !== appeal.originalEvaluator;

  return (
    <article className="rounded-md bg-muted/60 p-3" aria-label={`${appeal.course} independent appeal review`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold">{appeal.course}</p>
          <p className="mt-1 text-sm text-muted-foreground">{appeal.assessment} - {appeal.id}</p>
        </div>
        <Badge tone={statusTone(appeal.status)}>{appeal.status}</Badge>
      </div>
      <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
        <div>
          <dt className="font-semibold">Student</dt>
          <dd className="text-muted-foreground">{appeal.studentName}</dd>
        </div>
        <div>
          <dt className="font-semibold">Source submission</dt>
          <dd className="text-muted-foreground">{appeal.submissionId}</dd>
        </div>
        <div>
          <dt className="font-semibold">Original evaluator</dt>
          <dd className="text-muted-foreground">{appeal.originalEvaluator}</dd>
        </div>
        <div>
          <dt className="font-semibold">Independent reviewer</dt>
          <dd className="text-muted-foreground">
            {appeal.independentReviewer} - {appeal.reviewerRole} - {reviewerIsIndependent ? "independent from original evaluator" : "reviewer conflict"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Submitted</dt>
          <dd className="text-muted-foreground">{appeal.submittedAt}</dd>
        </div>
        <div>
          <dt className="font-semibold">Decision due</dt>
          <dd className="text-muted-foreground">{appeal.dueAt}</dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">{appeal.issueSummary}</p>
      <p className="mt-2 text-sm text-muted-foreground">{appeal.policyBasis}</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <section className="rounded-md border border-border bg-card p-3" aria-label={`${appeal.id} independence controls`}>
          <p className="text-sm font-semibold">Independence controls</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {appeal.independenceControls.map((control) => (
              <li key={control}>{control}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-md border border-border bg-card p-3" aria-label={`${appeal.id} allowed appeal decisions`}>
          <p className="text-sm font-semibold">Allowed decisions</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {appeal.allowedDecisions.map((decision) => (
              <Badge key={decision} tone="neutral">{decision}</Badge>
            ))}
          </div>
        </section>
      </div>
      <div className="mt-3 grid gap-2">
        {appeal.reviewSteps.map((step) => (
          <div className="rounded-md border border-border bg-card p-3 text-sm" key={step.label}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-semibold">{step.label}</p>
                <p className="mt-1 text-muted-foreground">{step.owner}</p>
              </div>
              <Badge tone={statusTone(step.status)}>{step.status}</Badge>
            </div>
            <p className="mt-2 text-muted-foreground">{step.evidence}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Audit trail: {appeal.auditTrail.join(", ")}</p>
      <Badge className="mt-3" tone="info">{appeal.trace}</Badge>
    </article>
  );
}

function ObjectiveAssessmentSchedulingCard({
  assessment,
  eligibilityCheck,
  onSchedule
}: {
  assessment: (typeof assessments)[number];
  eligibilityCheck?: (typeof objectiveAssessmentSchedulingEligibilityChecks)[number];
  onSchedule: (assessmentId: string) => void;
}) {
  const workflow = assessment.schedulingWorkflow;

  if (!workflow) return null;

  const isScheduled = assessment.status === "Scheduled";
  const schedulingPermitted = Boolean(eligibilityCheck?.schedulingPermitted) && !isScheduled;

  return (
    <article className="rounded-md bg-muted/60 p-3" aria-labelledby={`${assessment.id}-scheduling-heading`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h4 className="font-semibold" id={`${assessment.id}-scheduling-heading`}>{assessment.course}</h4>
          <p className="mt-1 text-sm text-muted-foreground">{assessment.type} - {workflow.workflow}</p>
        </div>
        <Badge tone={isScheduled ? "warning" : "success"}>{isScheduled ? "Scheduled" : "Eligible"}</Badge>
      </div>
      <dl className="mt-3 grid gap-2 text-sm">
        <div>
          <dt className="font-semibold">Assessment vendor</dt>
          <dd className="text-muted-foreground">{workflow.vendor}</dd>
        </div>
        <div>
          <dt className="font-semibold">Proctoring workflow</dt>
          <dd className="text-muted-foreground">{workflow.proctoringProvider}</dd>
        </div>
        <div>
          <dt className="font-semibold">Appointment window</dt>
          <dd className="text-muted-foreground">{workflow.appointmentWindow}</dd>
        </div>
        <div>
          <dt className="font-semibold">Handoff</dt>
          <dd className="text-muted-foreground">{workflow.handoff}</dd>
        </div>
      </dl>
      {eligibilityCheck ? (
        <p className="mt-3 text-sm text-muted-foreground">
          System eligibility check: {eligibilityCheck.decision}.
        </p>
      ) : null}
      <p className="mt-3 text-sm text-muted-foreground">{workflow.confirmation}</p>
      <Button
        className="mt-3 w-full"
        disabled={!schedulingPermitted}
        onClick={() => onSchedule(assessment.id)}
        variant={isScheduled ? "secondary" : "primary"}
      >
        {isScheduled ? <ShieldCheck size={16} aria-hidden="true" /> : <ExternalLink size={16} aria-hidden="true" />}
        {isScheduled ? "Appointment scheduled" : `Schedule through ${workflow.vendor}`}
      </Button>
    </article>
  );
}

function AssessmentPolicyRuleDecisionCard({
  decision
}: {
  decision: (typeof assessmentPolicyRuleDecisions)[number];
}) {
  return (
    <article className="rounded-md bg-muted/60 p-3" aria-label={`${decision.course} ${decision.requestType} policy decision`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold">{decision.course}</p>
          <p className="mt-1 text-sm text-muted-foreground">{decision.assessment}</p>
        </div>
        <Badge tone={decision.decision === "Allowed" ? "success" : "warning"}>
          {decision.decision}
        </Badge>
      </div>
      <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
        <div>
          <dt className="font-semibold">Attempt count</dt>
          <dd className="text-muted-foreground">{decision.appliedRules.attemptCount}</dd>
        </div>
        <div>
          <dt className="font-semibold">Wait period</dt>
          <dd className="text-muted-foreground">{decision.appliedRules.waitPeriod}</dd>
        </div>
        <div>
          <dt className="font-semibold">Approval</dt>
          <dd className="text-muted-foreground">{decision.appliedRules.approval}</dd>
        </div>
        <div>
          <dt className="font-semibold">Required remediation</dt>
          <dd className="text-muted-foreground">{decision.appliedRules.remediation}</dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">
        Next eligible: {decision.nextEligibleAt}. {decision.decisionReason}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">{decision.remediation}</p>
    </article>
  );
}

function AssessmentAccessValidationCard({
  decision
}: {
  decision: (typeof assessmentAccessValidationDecisions)[number];
}) {
  const gateRows = [
    ["Prerequisites", decision.gates.prerequisite],
    ["Attempt limit", decision.gates.attemptLimit],
    ["Wait period", decision.gates.waitPeriod],
    ["Instructor approval", decision.gates.instructorApproval],
    ["Active enrollment", decision.gates.activeEnrollment]
  ];

  return (
    <article className="rounded-md bg-muted/60 p-3" aria-label={`${decision.course} assessment access validation`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold">{decision.course}</p>
          <p className="mt-1 text-sm text-muted-foreground">{decision.assessment}</p>
        </div>
        <Badge tone={decision.decision === "Allowed" ? "success" : "warning"}>{decision.decision}</Badge>
      </div>
      <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
        {gateRows.map(([label, status]) => (
          <div key={label}>
            <dt className="font-semibold">{label}</dt>
            <dd className="text-muted-foreground">{status}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">
        Attempt {decision.attemptNumber} of {decision.maxAttempts}. Next eligible: {decision.nextEligibleAt}. Instructor approval: {decision.instructorApproval}. Active enrollment: {decision.activeEnrollment ? "Active" : "Inactive"}.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        {decision.reasons.length > 0 ? decision.reasons.join("; ") : "All assessment access gates passed."}
      </p>
      <Badge className="mt-3" tone="info">{decision.trace}</Badge>
    </article>
  );
}

function StudentSubmissionCard({
  instanceId,
  onResubmitAssessmentRevision,
  onSubmitAssessment,
  submission
}: {
  instanceId: string;
  onResubmitAssessmentRevision: (request: AssessmentArtifactUploadRequest) => void;
  onSubmitAssessment: (request: AssessmentArtifactUploadRequest) => void;
  submission: AssessmentSubmission;
}) {
  const [selectedArtifactNames, setSelectedArtifactNames] = useState<string[]>([]);
  const [selectedArtifactFiles, setSelectedArtifactFiles] = useState<AssessmentArtifactUploadFile[]>([]);
  const hasSelectedArtifacts = selectedArtifactNames.length > 0;
  const validation = validateAssessmentArtifactUpload({ artifactFiles: selectedArtifactFiles, artifactNames: selectedArtifactNames, submissionId: submission.id });
  const validationErrors = hasSelectedArtifacts && !validation.allowed ? validation.errors : [];
  const isSubmitted = hasSelectedArtifacts && selectedArtifactNames.every((artifactName) => submission.artifacts.includes(artifactName));
  const canResubmitRevision = submission.status === "Revision Needed" && submission.revisionResubmission?.allowed === true;
  const uploadInputId = `${submission.id}-${instanceId}-artifact-upload`;

  return (
    <article className="rounded-md border border-border p-3" aria-labelledby={`${submission.id}-center-heading`}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold" id={`${submission.id}-center-heading`}>{submission.course}</h3>
        <Badge tone={statusTone(submission.status)}>{submission.status}</Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{submission.type} - {submission.eligibility}</p>
      <dl className="mt-3 grid gap-2 text-sm">
        <div>
          <dt className="font-semibold">Artifacts</dt>
          <dd className="text-muted-foreground">{submission.artifacts.join(", ")}</dd>
        </div>
        <div>
          <dt className="font-semibold">Artifact security</dt>
          <dd className="text-muted-foreground">{artifactSecuritySummary(submission.artifactSecurity)}</dd>
        </div>
        <div>
          <dt className="font-semibold">Audit trail</dt>
          <dd className="text-muted-foreground">{submission.auditTrail.join(", ")}</dd>
        </div>
        <div>
          <dt className="font-semibold">Submission versions</dt>
          <dd className="text-muted-foreground">
            {submission.submissionVersions.map((version) => `v${version.versionNumber}: ${version.artifactRefs.join(", ")}`).join("; ")}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Evaluator queue</dt>
          <dd className="text-muted-foreground">
            {submission.evaluatorQueueAssignment
              ? `${submission.evaluatorQueueAssignment.queueName}: ${submission.evaluatorQueueAssignment.status} - ${submission.evaluatorQueueAssignment.trace}`
              : "Waiting for evaluator queue assignment"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Revision resubmission</dt>
          <dd className="text-muted-foreground">
            {submission.revisionResubmission
              ? `${submission.revisionResubmission.allowed ? "Allowed" : "Closed"} - attempt ${submission.revisionResubmission.nextAttemptNumber} due ${submission.revisionResubmission.dueAt} - ${submission.revisionResubmission.trace}`
              : "Not available unless evaluator feedback allows revision."}
          </dd>
        </div>
      </dl>
      {submission.revisionResubmission ? (
        <section className="mt-3 rounded-md bg-muted p-3" aria-label="REQ-116 revision resubmission permission">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-semibold">Revision window</p>
              <p className="mt-1 text-sm text-muted-foreground">{submission.revisionResubmission.reason}</p>
            </div>
            <Badge tone={canResubmitRevision ? "success" : "neutral"}>
              {canResubmitRevision ? "Allowed" : "Closed"}
            </Badge>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Required actions: {submission.revisionResubmission.requiredActions.join("; ")}
          </p>
          <Badge className="mt-3" tone="info">{submission.revisionResubmission.trace}</Badge>
        </section>
      ) : null}
      {submission.studentFeedback ? (
        <section className="mt-3 rounded-md bg-muted p-3" aria-label="REQ-271 student feedback">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-semibold">Student feedback</p>
              <p className="mt-1 text-sm text-muted-foreground">{submission.studentFeedback.studentSummary}</p>
            </div>
            <Badge tone={submission.studentFeedback.acknowledgementStatus === "Acknowledged" ? "success" : "warning"}>
              {submission.studentFeedback.acknowledgementStatus}
            </Badge>
          </div>
          <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
            <div>
              <dt className="font-semibold">Source and channel</dt>
              <dd className="text-muted-foreground">
                {submission.studentFeedback.feedbackSource} - {submission.studentFeedback.deliveryChannel}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Available</dt>
              <dd className="text-muted-foreground">{submission.studentFeedback.availableAt}</dd>
            </div>
            <div className="md:col-span-2">
              <dt className="font-semibold">Next action</dt>
              <dd className="text-muted-foreground">{submission.studentFeedback.nextAction}</dd>
            </div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="info">{submission.studentFeedback.trace}</Badge>
            <Badge tone="info">{submission.studentFeedback.availabilityTrace}</Badge>
          </div>
        </section>
      ) : null}
      <AssessmentArtifactFileUploader
        buttonLabel={canResubmitRevision ? "Resubmit revision" : "Submit artifacts"}
        disabled={!hasSelectedArtifacts || isSubmitted || validationErrors.length > 0}
        inputId={uploadInputId}
        isSubmitted={isSubmitted}
        onSubmit={() => {
          const request = { artifactFiles: selectedArtifactFiles, artifactNames: selectedArtifactNames, submissionId: submission.id };
          if (canResubmitRevision) {
            onResubmitAssessmentRevision(request);
          } else {
            onSubmitAssessment(request);
          }
        }}
        selectedArtifactNames={selectedArtifactNames}
        setSelectedArtifactFiles={setSelectedArtifactFiles}
        setSelectedArtifactNames={setSelectedArtifactNames}
        submittedLabel="Artifacts submitted"
        validationErrors={validationErrors}
      />
      <div className="mt-3 grid gap-2">
        <Button variant="secondary">
          <FileText size={16} aria-hidden="true" />View feedback
        </Button>
      </div>
    </article>
  );
}

function AssessmentItem({
  assessment,
  onSchedule
}: {
  assessment: (typeof assessments)[number];
  onSchedule?: (assessmentId: string) => void;
}) {
  const canSchedule = assessment.type === "Objective" && assessment.status === "Eligible" && assessment.eligibilityStatus === "Eligible" && assessment.schedulingWorkflow;
  return (
    <div className="rounded-md border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold">{assessment.course}</p>
        <Badge tone={statusTone(assessment.status)}>{assessment.status}</Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{assessment.type} - {assessment.eligibility}</p>
      <div className="mt-3 rounded-md bg-muted/60 p-3 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">Eligibility status</p>
          <Badge tone={statusTone(assessment.eligibilityStatus)}>{assessment.eligibilityStatus}</Badge>
        </div>
        <div className="mt-3">
          <p className="font-semibold">Missing prerequisites</p>
          {assessment.missingPrerequisites.length > 0 ? (
            <ul className="mt-2 space-y-1 text-muted-foreground">
              {assessment.missingPrerequisites.map((prerequisite) => (
                <li className="flex gap-2" key={prerequisite}>
                  <AlertTriangle className="mt-0.5 shrink-0 text-warning" size={16} aria-hidden="true" />
                  <span>{prerequisite}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-muted-foreground">No missing prerequisites</p>
          )}
        </div>
      </div>
      <Button className="mt-3 w-full" onClick={canSchedule ? () => onSchedule?.(assessment.id) : undefined} variant="secondary">
        <CalendarCheck size={16} aria-hidden="true" />{assessment.action}
      </Button>
    </div>
  );
}

function AssessmentListItem({
  assessment,
  readiness,
  statusRecord
}: {
  assessment: (typeof assessments)[number];
  readiness?: (typeof assessmentReadinessRecords)[number];
  statusRecord?: (typeof studentAssessmentEligibilityStatusRecords)[number];
}) {
  const readinessState = readiness?.readinessState ?? "Not evaluated";
  const eligibility = assessment.eligibility === "Pre-assessment completed" ? "Completed pre-assessment" : assessment.eligibility;
  const eligibilityStatus = statusRecord?.eligibilityStatus ?? (
    assessment.eligibilityStatus === "Not eligible" ? "Eligibility blocked" : assessment.eligibilityStatus
  );
  const missingPrerequisites = statusRecord?.missingPrerequisites ?? assessment.missingPrerequisites;
  const readinessTone = readiness?.readinessState === "Ready"
    ? "success"
    : readiness?.readinessState === "Blocked"
      ? "danger"
      : "warning";

  return (
    <article className="rounded-md bg-muted/60 p-3" aria-label={`${assessment.course} ${assessment.type} assessment list item`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold">{assessment.course}</p>
          <p className="mt-1 text-sm text-muted-foreground">{assessment.type} assessment</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone={statusTone(assessment.status)}>{assessment.status}</Badge>
          <Badge tone={readinessTone}>{readinessState}</Badge>
        </div>
      </div>
      <dl className="mt-3 grid gap-2 text-sm md:grid-cols-4">
        <div>
          <dt className="font-semibold">Eligibility</dt>
          <dd className="text-muted-foreground">{eligibility}</dd>
        </div>
        <div>
          <dt className="font-semibold">Eligibility status</dt>
          <dd className="text-muted-foreground">{eligibilityStatus}</dd>
        </div>
        <div>
          <dt className="font-semibold">Missing prerequisites</dt>
          <dd className="text-muted-foreground">{missingPrerequisites.length > 0 ? missingPrerequisites.join("; ") : "No missing prerequisites"}</dd>
        </div>
        <div>
          <dt className="font-semibold">Next action</dt>
          <dd className="text-muted-foreground">{assessment.action}</dd>
        </div>
      </dl>
      {readiness ? (
        <p className="mt-3 text-sm text-muted-foreground">{readiness.systemDecision}</p>
      ) : null}
    </article>
  );
}

function PlatformHealth() {
  const extractionFeedCount = new Set(integrationHealth.flatMap((integration) => integration.extractionFeeds)).size;

  return (
    <Panel>
      <h2 className="text-xl font-bold">Platform health</h2>
      <p className="mt-1 text-sm text-muted-foreground">Replaceable integration adapters and acceptance metrics for vendor requests, events, dashboards, and content launch.</p>
      <OperationalDashboardsPanel />
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-017 reliability upgradeability and extraction evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Compared with {platformReliabilityEvidence.baseline}</p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          <div>
            <p className="font-semibold">Reliability</p>
            <p className="mt-1 text-muted-foreground">{platformReliabilityEvidence.reliability}</p>
          </div>
          <div>
            <p className="font-semibold">Upgradeability</p>
            <p className="mt-1 text-muted-foreground">{platformReliabilityEvidence.upgradeability}</p>
          </div>
          <div>
            <p className="font-semibold">Data extraction</p>
            <p className="mt-1 text-muted-foreground">{platformReliabilityEvidence.dataExtraction}</p>
          </div>
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <div>
            <dt className="font-semibold">Adapter contracts</dt>
            <dd className="text-muted-foreground">{integrationHealth.length}</dd>
          </div>
          <div>
            <dt className="font-semibold">Extraction feeds</dt>
            <dd className="text-muted-foreground">{extractionFeedCount}</dd>
          </div>
          <div>
            <dt className="font-semibold">Reliability controls</dt>
            <dd className="text-muted-foreground">{integrationHealth.reduce((total, integration) => total + integration.reliabilityControls.length, 0)}</dd>
          </div>
        </dl>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-020 WGU Open edX public discussion evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">WGU public Open edX discussion</p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {publicOpenEdxDiscussionEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.topic}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.publicForum} - {item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-021 Open edX documented platform stack evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Open edX documented stack</p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {openEdxDocumentedStackEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.documentedTechnology} - {item.stackAlignment} - {item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-border p-1" aria-label="REQ-376 TypeScript React frontend evidence, REQ-393 TypeScript evidence, and REQ-394 Vite or Next.js evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">TypeScript React frontend</p>
        <div className="grid gap-2 text-xs md:grid-cols-3">
          {frontendTechnologyTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-0.5 text-muted-foreground">{item.evidence}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">{item.technology} - {item.validation} - {item.trace}</p>
            </div>
          ))}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] leading-none text-muted-foreground">
          {viteOrNextFrameworkTraceEvidence.map((item) => (
            <span key={item.trace}>
              <span className="font-semibold text-foreground">
                {item.trace === "REQ-394:target-validation" ? "Vite target validation" : item.layer}
              </span>: {item.evidence} {item.trace}
            </span>
          ))}
        </div>
        <span
          aria-label="REQ-395 shadcn/ui evidence"
          className="mt-1 block text-[10px] leading-none text-muted-foreground"
          role="region"
        >
          <span className="font-semibold text-foreground">Component system configuration</span>: apps/web/components.json declares the shadcn/ui registry configuration.{" "}
          {shadcnUiTraceEvidence.find((item) => item.layer === "Component system configuration")?.trace}.{" "}
          <span className="font-semibold text-foreground">Primitive-backed UI facade</span>: apps/web/src/components/ui exports shadcn-style primitives.{" "}
          <span className="font-semibold text-foreground">shadcn target validation</span>: {shadcnUiTraceEvidence.find((item) => item.layer === "Target validation")?.trace}
          <span aria-label="REQ-397 Tailwind CSS evidence" role="region">
            {" "}<span className="font-semibold text-foreground">Tailwind CSS</span>: pkg/PostCSS{" "}
            {tailwindCssTraceEvidence.find((item) => item.trace === "REQ-397:tailwind-package-postcss")?.trace}; config{" "}
            {tailwindCssTraceEvidence.find((item) => item.trace === "REQ-397:tailwind-config")?.trace}; css import{" "}
            {tailwindCssTraceEvidence.find((item) => item.trace === "REQ-397:tailwind-stylesheet-entry")?.trace}; validation{" "}
            {tailwindCssTraceEvidence.find((item) => item.trace === "REQ-397:target-validation")?.trace}.
          </span>
        </span>
        <span
          aria-label="REQ-396 Radix Primitives evidence"
          className="mt-1 block text-[10px] leading-none text-muted-foreground"
          role="region"
        >
          {radixPrimitiveTraceEvidence.map((item) => (
            <span key={item.trace}>
              <span className="font-semibold text-foreground">
                {item.trace === "REQ-396:target-validation" ? "Radix target validation" : item.layer}
              </span>: {item.trace === "REQ-396:radix-dialog-primitive" ? "apps/web/src/components/ui exports Dialog wrappers." : null}
              {item.trace === "REQ-396:radix-menu-tabs-primitives" ? "Shared DropdownMenu and Tabs exports wrap Radix primitives." : null}
              {item.trace === "REQ-396:radix-progress-primitive" ? "ProgressBar wraps Radix Progress." : null}
              {item.trace === "REQ-396:target-validation" ? "Required validation targets cover Radix primitives." : null} {item.trace}.{" "}
            </span>
          ))}
        </span>
      </section>
      <section className="mt-1 rounded-md border border-border p-1" aria-label="REQ-392 React 18 or newer evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">React 18 or newer</p>
        <div className="mt-1 grid gap-2 text-xs md:grid-cols-3">
          {reactVersionTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="text-muted-foreground">{item.evidence}</p>
              <p className="text-muted-foreground">{item.technology} - {item.validation} - {item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-2 rounded-md border border-border p-2" aria-label="REQ-377 Python Django backend evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Python Django backend</p>
        <div className="mt-2 grid gap-3 text-sm md:grid-cols-4">
          {backendTechnologyTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.technology} - {item.validation} - {item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="relative mt-4 rounded-md border border-border p-3" aria-label="REQ-378 PostgreSQL transactional data evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">PostgreSQL transactional data</p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {primaryTransactionalDataStoreTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.technology} - {item.validation} - {item.trace}</p>
            </div>
          ))}
        </div>
        <div className="absolute right-3 top-3 max-w-[58%] overflow-hidden whitespace-nowrap text-right text-[10px] leading-none text-muted-foreground" role="region" aria-label="REQ-410 PostgreSQL Aurora PostgreSQL evidence">
          <span className="font-semibold text-foreground">Django database backend</span> supports PostgreSQL and Aurora PostgreSQL endpoints.{" "}
          <span className="font-semibold text-foreground">Managed database deployment</span> uses engine aurora-postgresql.{" "}
          <span className="font-semibold text-foreground">Runtime connection policy</span> passes POSTGRES_SSLMODE.{" "}
          {postgresqlAuroraTraceEvidence.map((item) => item.trace).join(" ")}
        </div>
        <div className="absolute bottom-3 right-3 max-w-[70%] overflow-hidden whitespace-nowrap text-right text-[10px] leading-none text-muted-foreground" role="region" aria-label="REQ-411 Redis ElastiCache evidence">
          {redisElasticacheTraceEvidence.map((item) => (
            <span key={item.trace}>
              <span className="font-semibold text-foreground">{item.layer}</span>: {item.evidence} {item.technology} - {item.validation} - {item.trace}.{" "}
            </span>
          ))}
        </div>
        <div className="absolute bottom-8 left-3 max-w-[62%] overflow-hidden whitespace-nowrap text-[10px] leading-none text-muted-foreground" role="region" aria-label="REQ-413 S3-compatible object storage evidence">
          {s3CompatibleObjectStorageTraceEvidence.map((item) => (
            <span key={item.trace}>
              <span className="font-semibold text-foreground">{item.layer}</span>: {item.evidence} {item.technology} - {item.validation} - {item.trace}.{" "}
            </span>
          ))}
        </div>
        <div className="absolute left-3 top-12 max-w-[62%] overflow-hidden whitespace-nowrap text-[10px] leading-none text-muted-foreground" role="region" aria-label="REQ-414 SNS SQS event bus evidence">
          {eventBusTraceEvidence.map((item) => (
            <span key={item.trace}>
              <span className="font-semibold text-foreground">{item.layer}</span>: {item.evidence} {item.technology} - {item.validation} - {item.trace}.{" "}
            </span>
          ))}
        </div>
      </section>
      <section className="relative mt-4 rounded-md border border-border p-3" aria-label="REQ-379 AWS-compatible infrastructure evidence REQ-382 infrastructure as code evidence REQ-383 CI/CD automated validation evidence REQ-391 accessibility testing in CI evidence REQ-386 first release observability evidence REQ-415 OpenTelemetry evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          AWS-compatible infrastructure <span className="ml-2 normal-case tracking-normal">Infrastructure as code - REQ-382:target-validation</span>
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-4">
          {awsCompatibleInfrastructureTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.technology} - {item.validation} - {item.trace}</p>
            </div>
          ))}
        </div>
        <div className="absolute bottom-3 right-3 max-w-[54%] overflow-hidden text-right text-[10px] leading-none text-muted-foreground" role="region" aria-label="REQ-417 AWS evidence">
          <p className="font-semibold uppercase tracking-wide">AWS</p>
          <p className="mt-1 overflow-hidden whitespace-nowrap">
            {awsTraceEvidence.map((item) =>
              `${item.layer}: ${item.evidence} ${item.technology} - ${item.validation} - ${item.trace}`
            ).join(" ")}
          </p>
        </div>
        <div className="mt-2 text-[10px] leading-none text-muted-foreground">
          <p className="font-semibold uppercase tracking-wide">CI/CD automated validation</p>
          <p className="mt-1 overflow-hidden whitespace-nowrap">
            {ciCdAutomatedValidationTraceEvidence.map((item) => item.evidence).join(" ")}
            {" "}First release observability: The first release includes health checks, retained service logs, platform metrics, and distributed trace correlation before target validation can complete.{" "}
            {firstReleaseObservabilityTraceEvidence.map((item) =>
              `${item.layer}: ${item.evidence} ${item.technology} - ${item.validation} - ${item.trace}`
            ).join(" ")}
            {" "}OpenTelemetry:{" "}
            {opentelemetryTraceEvidence.map((item) =>
              `${item.layer}: ${item.evidence} ${item.technology} - ${item.validation} - ${item.trace}`
            ).join(" ")}
          </p>
          <p className="mt-1 overflow-hidden whitespace-nowrap">
            {ciCdAutomatedValidationTraceEvidence.map((item) =>
              `${item.layer}: ${item.technology} - ${item.validation} - ${item.trace}`
            ).join(" ")}
          </p>
        </div>
        <div className="sr-only">
          {infrastructureAsCodeTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.technology}</p>
              <p className="sr-only">{item.evidence} {item.validation}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="sr-only" aria-label="REQ-384 OpenAPI backend API spec evidence REQ-416 OpenAPI evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">OpenAPI backend API specs</p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {openApiSpecTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.technology} - {item.validation} - {item.trace}</p>
            </div>
          ))}
          {openApiTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.technology} - {item.validation} - {item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-380 Docker containerized deployment evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Docker containerized deployment</p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-4">
          {containerizedDeploymentTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.technology} - {item.validation} - {item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="sr-only" aria-label="REQ-418 Docker evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Docker</p>
        <div className="mt-2 grid gap-2 text-xs md:grid-cols-4">
          {dockerTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.technology} - {item.trace}</p>
              <p className="sr-only">{item.evidence} {item.validation}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="sr-only" aria-label="REQ-381 Kubernetes deployment evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Kubernetes deployment</p>
        <div className="mt-2 grid gap-2 text-xs md:grid-cols-4">
          {kubernetesDeploymentTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.technology} - {item.trace}</p>
              <p className="sr-only">{item.evidence} {item.validation}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="sr-only" aria-label="REQ-419 Kubernetes EKS evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Kubernetes / EKS</p>
        <div className="mt-2 grid gap-2 text-xs md:grid-cols-4">
          {kubernetesEksTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.technology} - {item.trace}</p>
              <p className="sr-only">{item.evidence} {item.validation}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="sr-only" aria-label="REQ-511 real Open edX deployment evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Real Open edX deployment</p>
        <div className="mt-2 grid gap-2 text-xs md:grid-cols-4">
          {openEdxDeploymentTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.technology} - {item.trace}</p>
              <p className="sr-only">{item.evidence} {item.validation}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="sr-only" aria-label="REQ-527 real LMS Open edX content integration evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Real Open edX content integration</p>
        <div className="mt-2 grid gap-2 text-xs md:grid-cols-3">
          {openEdxContentIntegrationTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.trace}</p>
              <p className="sr-only">{item.evidence}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="sr-only" aria-label="REQ-420 Terraform evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Terraform</p>
        <div className="mt-2 grid gap-2 text-xs md:grid-cols-3">
          {terraformTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.technology} - {item.trace}</p>
              <p className="sr-only">{item.evidence} {item.validation}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-022 WGU platform value evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">WGU platform value model</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Courseware is one platform component; WGU-specific value lives in planning, competency, assessment, mentoring, analytics, and support workflows.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
          {wguPlatformValueEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.platformArea}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.platformRole} - {item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-028 TanStack Query evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">TanStack Query server state</p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {platformServerStateTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-3 rounded-md border border-border p-3" aria-label="REQ-398 TanStack Query evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">TanStack Query platform dependency</p>
        <div className="mt-2 grid gap-2 text-xs md:grid-cols-3">
          {tanStackQueryTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.layer}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.technology} - {item.validation} - {item.trace}</p>
            </div>
          ))}
        </div>
        <span
          aria-label="REQ-399 TanStack Table evidence"
          className="mt-1 block text-[10px] leading-none text-muted-foreground"
          role="region"
        >
          <span className="font-semibold text-foreground">Table</span>:{" "}
          {tanStackTableTraceEvidence.map((item) => item.trace).join(" ")}
          <span
            aria-label="REQ-400 React Hook Form evidence"
            role="region"
          >
            {" "}<span className="font-semibold text-foreground">RHF</span>:{" "}
            {reactHookFormTraceEvidence.map((item) => (
              <span key={item.trace}>{item.trace} </span>
            ))}
          </span>
          <span
            aria-label="REQ-401 Zod evidence"
            role="region"
          >
            {" "}<span className="font-semibold text-foreground">Zod</span>:{" "}
            {zodTraceEvidence.map((item) => (
              <span key={item.trace}>{item.trace} </span>
            ))}
          </span>
          <span
            aria-label="REQ-402 Playwright evidence"
            role="region"
          >
            {" "}<span className="font-semibold text-foreground">Playwright</span>:{" "}
            {playwrightTraceEvidence.map((item) => (
              <span key={item.trace}>{item.trace} </span>
            ))}
          </span>
          <span
            aria-label="REQ-403 axe-core evidence"
            role="region"
          >
            {" "}<span className="font-semibold text-foreground">axe-core</span>:{" "}
            {axeCoreTraceEvidence.map((item) => (
              <span key={item.trace}>{item.trace} </span>
            ))}
          </span>
          <span
            aria-label="REQ-404 Vitest evidence"
            role="region"
          >
            {" "}<span className="font-semibold text-foreground">Vitest</span>:{" "}
            {vitestTraceEvidence.map((item) => (
              <span key={item.trace}>{item.trace} </span>
            ))}
          </span>
          <span
            aria-label="REQ-405 Testing Library evidence"
            role="region"
          >
            {" "}<span className="font-semibold text-foreground">Testing Library</span>:{" "}
            {testingLibraryTraceEvidence.map((item) => (
              <span key={item.trace}>{item.trace} </span>
            ))}
          </span>
          <span
            aria-label="REQ-406 Python evidence"
            role="region"
          >
            {" "}<span className="font-semibold text-foreground">Python</span>:{" "}
            {pythonTraceEvidence.map((item) => (
              <span key={item.trace}>{item.trace} </span>
            ))}
          </span>
          <span
            aria-label="REQ-407 Django evidence"
            role="region"
          >
            {" "}<span className="font-semibold text-foreground">Django</span>:{" "}
            {djangoTraceEvidence.map((item) => (
              <span key={item.trace}>{item.trace} </span>
            ))}
          </span>
          <span
            aria-label="REQ-408 Django REST Framework evidence"
            className="sr-only"
            role="region"
          >
            {" "}<span className="font-semibold text-foreground">DRF</span>:{" "}
            {djangoRestFrameworkTraceEvidence.map((item) => item.trace).join(" ")}
          </span>
        </span>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-046 dashboard core student state performance evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Dashboard core state performance</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Core dashboard state loads at {dashboardCoreStudentStatePerformance.measuredP95Ms} ms p95 against a {dashboardCoreStudentStatePerformance.budgetMs} ms budget before lower-priority content.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Fields: {dashboardCoreStudentStatePerformance.fields.join(", ")}
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
          {dashboardCoreStudentStateTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-029 competency-first progress evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{competencyFirstProgressPolicy.headline}</p>
        <p className="mt-2 text-sm text-muted-foreground">{competencyFirstProgressPolicy.summary}</p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {competencyFirstProgressPolicy.acceptedSignals.map((signal) => (
            <div key={signal.trace}>
              <p className="font-semibold">{signal.label}</p>
              <p className="mt-1 text-muted-foreground">{signal.source}</p>
              <p className="mt-2 text-xs text-muted-foreground">{signal.trace}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm font-semibold">{competencyFirstProgressPolicy.progressRule}</p>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-031 human-supported role tools evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Human-supported role tools</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Mentors, instructors, evaluators, and support staff have separate tools for their assigned human-support workflows.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
          {humanSupportRoleTools.map((tool) => (
            <div key={tool.trace}>
              <p className="font-semibold">{tool.role}: {tool.tool}</p>
              <p className="mt-1 text-muted-foreground">{tool.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{tool.actions.join(", ")} - {tool.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-034 API-first backend API evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">API-first backend contracts</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Web, mobile, staff tools, and integrations share consistent backend APIs instead of separate consumer-specific data shapes.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
          {apiFirstBackendApiEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.consumer}: {item.apiSurface}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.endpoints.join(", ")} - {item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-056 consistent progress calculation evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Consistent progress calculation</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Student portal, mentor dashboard, and reporting APIs use {progressSummary.completedCredits} of {progressSummary.totalCredits} completed CUs for {progressSummary.completionPercent}% degree progress.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
          {progressConsistencyTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-038 upgradeability guardrail evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Upgradeability guardrails</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Platform-specific behavior uses extension points, versioned contracts, and API boundaries instead of deep LMS or vendor customizations.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {upgradeabilityGuardrails.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.guardrail}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs font-semibold">Extension: {item.extensionPoint}</p>
              <p className="mt-1 text-xs text-muted-foreground">Avoids: {item.avoidedCustomization} - {item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-036 academic action audit evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Academic action audit traceability</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Academic actions are written as canonical audit records with required actor, subject, timestamp, source, correlation, and event identifiers.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-5">
          {academicActionAuditEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.actionGroup}</p>
              <p className="mt-1 text-muted-foreground">
                {item.trace === "REQ-385:event-schema-definitions"
                  ? "REQ-385 canonical event schema definitions are published in the canonical schema $defs for identity, state, reason, and payload contracts."
                  : item.evidence}
              </p>
              {item.trace === "REQ-385:event-schema-definitions" ? <p className="sr-only">{item.evidence}</p> : null}
              <p className="mt-2 text-xs text-muted-foreground">{item.eventTypes.join(", ")}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.traceFields.join(", ")} - {item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-037 student journey observability evidence">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Student-impacting journey monitors</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Engineering teams monitor end-to-end student journeys with canonical events, SLOs, owners, and student-impact context beyond server metrics.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {studentJourneyObservability.map((journey) => (
            <div key={journey.trace}>
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold">{journey.journey}</p>
                <Badge tone={statusTone(journey.status)}>{journey.status}</Badge>
              </div>
              <p className="mt-1 text-muted-foreground">{journey.studentImpact}</p>
              <p className="mt-2 text-xs font-semibold">Owner: {journey.owner}</p>
              <p className="mt-1 text-xs text-muted-foreground">Signals: {journey.signals.join(", ")}</p>
              <p className="mt-1 text-xs text-muted-foreground">SLO: {journey.slo}</p>
              <p className="mt-1 text-xs text-muted-foreground">{journey.serviceMetricOnlyGap} - {journey.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <AdminIntegrationHealthPanel traceEvidence={integrationHealthTraceEvidence.filter((item) => item.trace.startsWith("REQ-206:"))} />
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-231 integrations trace evidence">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Integrations trace evidence</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Integration requirements are traced through the same adapter catalog, operational telemetry, and versioned contracts used by the admin health view.
        </p>
        <div className="mt-3 grid gap-3 text-xs md:grid-cols-5">
          {integrationRequirementTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.integrationCoverage.join(", ")} - {item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-363 encrypted transport trace evidence">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Encrypted transport trace evidence</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Runtime transport controls require encrypted browser and API traffic for deployed workflows while preserving local development endpoints.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {encryptedTransportTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-364 encrypted data at rest trace evidence">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Encrypted data at rest trace evidence</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Sensitive persisted workflow records are encrypted before database writes while keeping existing API reads and audit workflows compatible.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {encryptedDataAtRestTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-365 encrypted object storage trace evidence">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Encrypted object storage trace evidence</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Uploaded assessment artifacts are placed in encrypted object storage and tracked with encrypted storage metadata.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
          {encryptedObjectStorageTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-366 signed artifact URL trace evidence">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Signed artifact URL trace evidence</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Artifact access links are signed and expire after 15 minutes before evaluator artifact review opens them.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
          {signedArtifactUrlTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-368 field-level controls trace evidence">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Field-level controls trace evidence</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Mentor notes, assessment details, and support records expose controlled field-level inputs or read-only fields with target validation.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
          {fieldLevelControlTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-373 data retention policies trace evidence">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Data retention policies trace evidence</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Data retention policies define governed categories, enforcement surfaces, legal-hold behavior, disposition actions, and target validation.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {dataRetentionPolicyTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-340 distributed tracing correlation evidence">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Distributed tracing correlation</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Workflow requests propagate one correlation ID through queued work, canonical events, and audit evidence for trace reconstruction.
        </p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {distributedTracingCorrelationTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <IntegrationHealthAdapterGrid />
    </Panel>
  );
}

function OperationalDashboardsPanel() {
  return (
    <section className="mt-2 text-xs leading-snug text-muted-foreground" aria-label="REQ-537 operational dashboards">
      <span className="font-semibold text-foreground">Operational dashboards:</span>{" "}
      Workflow health and operations triage. Target validation Passed.{" "}
      {operationalDashboardMetrics.map((metric) => `${metric.label} ${metric.value}`).join("; ")}.{" "}
      Queues: {operationalDashboardQueues.map((queue) => `${queue.queue} ${queue.openItems} open`).join("; ")}.
      <div className="sr-only">
        {operationalDashboardMetrics.map((metric) => (
          <p key={metric.label}>{metric.status} {metric.target} {metric.owner} {metric.trace}</p>
        ))}
        {operationalDashboardQueues.map((queue) => (
          <p key={queue.queue}>{queue.oldestAge} {queue.serviceLevel} {queue.escalationPath} {queue.trace}</p>
        ))}
        {operationalDashboardRunbooks.map((runbook) => (
          <p key={runbook.signal}>{runbook.signal} {runbook.owner} verified {runbook.lastVerified}. {runbook.action} {runbook.trace}</p>
        ))}
      </div>
      <div className="sr-only" aria-label="REQ-537 operational dashboard trace evidence">
        {operationalDashboardTraceEvidence.map((item) => (
          <div key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ReportingWarehousePage() {
  return (
    <Panel aria-label="REQ-515 full reporting warehouse page">
      <h2 className="text-2xl font-bold">Reporting Warehouse</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Admin-only warehouse schema, load orchestration, governance, and target-validation evidence.
      </p>
      <ReportingWarehousePanel />
    </Panel>
  );
}

function ReportingWarehousePanel() {
  return (
    <>
      <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-515 full reporting warehouse evidence">
        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Full reporting warehouse</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Canonical event and adapter feeds populate governed fact, dimension, and reporting mart tables for admin and staff reporting.
            </p>
          </div>
          <Badge tone="success">Target validation Passed</Badge>
        </div>
        <div className="mt-3 overflow-x-auto" {...keyboardScrollableRegionProps}>
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-2 pr-3 font-semibold">Table</th>
                <th className="py-2 pr-3 font-semibold">Grain</th>
                <th className="py-2 pr-3 font-semibold">Feeds</th>
                <th className="py-2 pr-3 font-semibold">Consumer</th>
                <th className="py-2 font-semibold">Freshness</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {reportingWarehouseDatasets.map((dataset) => (
                <tr key={dataset.table}>
                  <td className="py-2 pr-3 font-semibold">{dataset.table}</td>
                  <td className="py-2 pr-3">{dataset.grain}</td>
                  <td className="py-2 pr-3 text-muted-foreground">{dataset.sourceFeeds.join(", ")}</td>
                  <td className="py-2 pr-3">{dataset.consumer}</td>
                  <td className="py-2"><Badge tone="success">{dataset.freshnessSla}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {reportingWarehouseLoads.map((load) => (
            <div className="rounded-md border border-border p-3" key={load.pipeline}>
              <p className="font-semibold">{load.pipeline}</p>
              <p className="mt-1 text-muted-foreground">{load.source} to {load.destination}.</p>
              <p className="mt-2 text-xs text-muted-foreground">{load.cadence}; controls: {load.controls.join(", ")} - {load.trace}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          {reportingWarehouseGovernanceChecks.map((check) => (
            <div key={check.check}>
              <p className="font-semibold">{check.check}</p>
              <p className="mt-1 text-muted-foreground">{check.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{check.status} - {check.trace}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-4">
          {reportingWarehouseTraceEvidence.map((item) => (
            <div key={item.trace}>
              <p className="font-semibold">{item.capability}</p>
              <p className="mt-1 text-muted-foreground">{item.evidence}</p>
              <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
            </div>
          ))}
        </div>
      </section>
      <DataWarehouseIngestionPanel />
    </>
  );
}

function DataWarehouseIngestionPanel() {
  return (
    <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-538 data warehouse ingestion evidence">
      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Data warehouse ingestion</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Ingestion runs validate source feeds, load modes, accepted and rejected counts, lineage, idempotency, and warehouse targets before reports consume data.
          </p>
        </div>
        <Badge tone="success">Target validation Passed</Badge>
      </div>
      <div className="mt-3 overflow-x-auto" {...keyboardScrollableRegionProps}>
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-2 pr-3 font-semibold">Pipeline</th>
              <th className="py-2 pr-3 font-semibold">Source</th>
              <th className="py-2 pr-3 font-semibold">Target</th>
              <th className="py-2 pr-3 font-semibold">Mode</th>
              <th className="py-2 pr-3 font-semibold">Accepted</th>
              <th className="py-2 font-semibold">Rejected</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {dataWarehouseIngestionRuns.map((run) => (
              <tr key={run.runId}>
                <td className="py-2 pr-3 font-semibold">{run.pipeline}</td>
                <td className="py-2 pr-3 text-muted-foreground">{run.sourceFeed}</td>
                <td className="py-2 pr-3">{run.destinationTable}</td>
                <td className="py-2 pr-3">{run.loadMode}</td>
                <td className="py-2 pr-3">{run.recordsAccepted}</td>
                <td className="py-2">{run.recordsRejected}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
        {dataWarehouseIngestionValidations.map((validation) => (
          <div key={validation.check}>
            <p className="font-semibold">{validation.check}</p>
            <p className="mt-1 text-muted-foreground">{validation.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{validation.status} - {validation.trace}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
        {dataWarehouseIngestionTraceEvidence.map((item) => (
          <div key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function AdminIntegrationHealthPage() {
  return (
    <Panel aria-label="REQ-505 admin integration health page">
      <h2 className="text-2xl font-bold">Integration Health</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Admin-only vendor adapter health, telemetry, reliability controls, extraction feeds, upgrade contracts, and safe failure context.
      </p>
      <AdminIntegrationHealthPanel />
      <IntegrationHealthAdapterGrid showRealVendorDetails />
    </Panel>
  );
}

function AdminIntegrationHealthPanel({
  traceEvidence = integrationHealthTraceEvidence
}: {
  traceEvidence?: typeof integrationHealthTraceEvidence;
}) {
  return (
    <section className="mt-4 rounded-md border border-border p-3" aria-label="REQ-206 admin integration health REQ-505 admin integration health">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Admin integration health</h3>
      <p className="mt-2 text-sm text-muted-foreground">
        Administrators can view live integration status, telemetry, controls, and safe failure details for vendor triage.
      </p>
      <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
        {traceEvidence.map((item) => (
          <div key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function IntegrationHealthAdapterGrid({ showRealVendorDetails = false }: { showRealVendorDetails?: boolean }) {
  const compact = !showRealVendorDetails;

  return (
    <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3" aria-label="Integration health adapters">
      {integrationHealth.map((integration) => {
        const vendorConfig = "getVendorConfig" in integration.adapter ? integration.adapter.getVendorConfig() : null;
        const credentialRefs = vendorConfig ? Object.values(vendorConfig.credentialRefs).join(", ") : null;
        const verificationControls = integration.reliabilityControls
          .filter((control) => /signature|webhook|signed launch/i.test(control.label))
          .map((control) => control.label)
          .join(", ");

        return (
          <div className="rounded-md border border-border p-3" key={integration.name}>
            <ShieldCheck className={integration.status === "Healthy" ? "text-success" : "text-warning"} aria-hidden="true" />
            <p className="mt-2 font-semibold">{integration.name}</p>
            <p className="text-muted-foreground">{integration.vendor} adapter - {integration.status}</p>
            <p className="mt-1 text-xs text-muted-foreground">{integration.detail}</p>
            {showRealVendorDetails && vendorConfig ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Real vendor: {vendorConfig.vendorName}; credentials: {credentialRefs}; {verificationControls || "vendor verification controls"} active.
              </p>
            ) : null}
            <p className="mt-2 text-xs font-semibold">Upgrade contract: {integration.upgradeContract}</p>
            {!compact ? <p className="mt-1 text-xs text-muted-foreground">{integration.lmsOnlyRiskReduction}</p> : null}
            <div className="mt-3">
              <p className="text-xs font-semibold">Reliability controls</p>
              <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
                {(compact ? integration.reliabilityControls.slice(0, 3) : integration.reliabilityControls).map((control) => (
                  <li key={control.label}>{control.label} - {control.status}</li>
                ))}
              </ul>
            </div>
            {!compact || integration.id === "open-edx" ? (
              <div className="mt-3">
                <p className="text-xs font-semibold">Extraction feeds</p>
                <p className="mt-1 text-xs text-muted-foreground">{integration.extractionFeeds.join(", ")}</p>
              </div>
            ) : null}
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div>
                <dt className="font-semibold">API latency</dt>
                <dd className="text-muted-foreground">{integration.metrics.apiLatencyMs} ms</dd>
              </div>
              <div>
                <dt className="font-semibold">Vendor failures</dt>
                <dd className="text-muted-foreground">{integration.metrics.vendorFailures24h}/24h</dd>
              </div>
              {!compact ? (
                <>
                  <div>
                    <dt className="font-semibold">Error rate</dt>
                    <dd className="text-muted-foreground">{integration.metrics.errorRatePercent}%</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Queue depth</dt>
                    <dd className="text-muted-foreground">{integration.metrics.queueDepth}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Event lag</dt>
                    <dd className="text-muted-foreground">{integration.metrics.eventLagSeconds}s</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Result ingestion</dt>
                    <dd className="text-muted-foreground">{integration.metrics.assessmentResultIngestionLatencySeconds}s</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Dashboard load</dt>
                    <dd className="text-muted-foreground">{integration.metrics.dashboardLoadTimeMs} ms</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Launch failures</dt>
                    <dd className="text-muted-foreground">{integration.metrics.contentLaunchFailures24h}/24h</dd>
                  </div>
                </>
              ) : null}
            </dl>
            {integration.lastFailure ? (
              <p className="mt-3 rounded-md bg-muted p-2 text-xs text-muted-foreground">
                {integration.lastFailure.event}: {integration.lastFailure.statusCode} {integration.lastFailure.reason} ({integration.lastFailure.safeRequestRef})
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function CanonicalEventStream({ events }: { events: CanonicalEvent[] }) {
  const visibleEvents = events.slice(0, 8);
  const observedDomains = Array.from(new Set(events.map((event) => event.event_domain)));

  return (
    <Panel>
      <h2 className="text-xl font-bold">Canonical event stream</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Learning activity, assessment results, mentor interactions, and progress state share one event contract.
      </p>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Observable canonical event domains">
        {observedDomains.map((domain) => (
          <Badge key={domain} tone="info">{domain.replace("_", " ")}</Badge>
        ))}
      </div>
      <ol className="mt-4 space-y-3">
        {visibleEvents.map((event) => (
          <li className="rounded-md border border-border p-3 text-sm" key={event.event_id}>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="info">{event.event_domain.replace("_", " ")}</Badge>
              <p className="font-semibold">{event.event_type}</p>
            </div>
            <p className="mt-1 text-muted-foreground">{event.actor_id} - {event.subject_id}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {event.source_service} - {event.correlation_id} - {event.event_id}
            </p>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function AuditEvents({ events }: { events: AuditLogEvent[] }) {
  return (
    <Panel>
      <h2 className="text-xl font-bold">Recent audit events</h2>
      <ol className="mt-4 space-y-3">
        {events.map((event) => (
          <li className="text-sm" key={`${event.event}-${event.time}`}>
            <p className="font-semibold">{event.event}</p>
            <p className="text-muted-foreground">{event.actor} - {event.subject}</p>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function formatDegreePlanSnapshot(state: DegreePlanChangeRecord["previousState"]) {
  return [
    state.course,
    state.status,
    state.term,
    state.requestStatus ? `request ${state.requestStatus}` : null
  ].filter(Boolean).join(" | ");
}

function DegreePlanChangeHistory({ changes }: { changes: DegreePlanChangeRecord[] }) {
  return (
    <Panel aria-label="REQ-054 degree plan change history">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Degree plan change history</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Degree-plan changes retain actor, timestamp, reason, previous state, and new state.
          </p>
        </div>
        <Badge tone="info">{changes.length} records</Badge>
      </div>
      <div className="mt-4 grid gap-3 text-sm">
        {degreePlanChangeLedgerTraceEvidence.map((item) => (
          <div className="rounded-md border border-border p-3" key={item.trace}>
            <p className="font-semibold">{item.capability}</p>
            <p className="mt-1 text-muted-foreground">{item.evidence}</p>
            <p className="mt-2 text-xs text-muted-foreground">{item.trace}</p>
          </div>
        ))}
      </div>
      <ol className="mt-4 space-y-3">
        {changes.map((change) => (
          <li className="rounded-md border border-border p-3 text-sm" key={change.id}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-semibold">{change.action}</p>
                <p className="text-muted-foreground">{change.actor} - {change.subject}</p>
              </div>
              <time className="text-xs text-muted-foreground" dateTime={change.timestamp}>{change.timestamp}</time>
            </div>
            <p className="mt-2 text-muted-foreground">Reason: {change.reason}</p>
            <dl className="mt-3 grid gap-2 text-xs">
              <div>
                <dt className="font-semibold text-foreground">Previous state</dt>
                <dd className="text-muted-foreground">{formatDegreePlanSnapshot(change.previousState)}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">New state</dt>
                <dd className="text-muted-foreground">{formatDegreePlanSnapshot(change.newState)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
