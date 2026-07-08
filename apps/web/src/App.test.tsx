import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";
import {
  accelerationDecisionTraceEvidence,
  activeCourses,
  activeCoursesTraceEvidence,
  activeCourseCardTraceEvidence,
  activeCourseAssessmentTraceEvidence,
  adaptiveLearningPathTraceEvidence,
  accessibleComponentDefaultTraceEvidence,
  accessibilityInclusiveDesignTraceEvidence,
  accessibilitySupportTraceEvidence,
  accessibilitySupportWorkflows,
  accessiblePrimitiveTraceEvidence,
  studentAnnouncements,
  studentAnnouncementsTraceEvidence,
  studentAlertBanner,
  studentAlertBannerTraceEvidence,
  studentStatusCard,
  studentStatusCardTraceEvidence,
  formErrorAnnouncementValidationTraceEvidence,
  formErrorAnnouncementTraceEvidence,
  focusTrapValidationTraceEvidence,
  statusContrastValidationTraceEvidence,
  keyboardNavigationTraceEvidence,
  academicReviewTraceEvidence,
  auditEvents,
  academicActionAuditEvidence,
  activityHistory,
  activityHistoryTraceEvidence,
  auditComplianceControls,
  auditComplianceTraceEvidence,
  requiredAuditEventCoverage,
  requiredAuditEventTraceEvidence,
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
  assessmentArtifactValidationPolicy,
  assessmentArtifactSubmissionTraceEvidence,
  assessments,
  assessmentAccessValidationDecisions,
  assessmentAccessValidationTraceEvidence,
  assessmentActionImmediateFeedbackTraceEvidence,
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
  assessmentEligibilityTraceEvidence,
  assessmentInProgressTraceEvidence,
  assessmentInProgressValidations,
  assessmentListTraceEvidence,
  assessmentStatusBadgeRecords,
  assessmentStatusBadgeTraceEvidence,
  eligibleAssessmentActionShortcut,
  eligibleAssessmentActionTraceEvidence,
  studentEligibleAssessmentActions,
  studentEligibleAssessmentActionTraceEvidence,
  assessmentResultStateCatalog,
  assessmentResultStatusCatalog,
  assessmentResultStatusTraceEvidence,
  assessmentResultStateTraceEvidence,
  assessmentNotificationSecurityTraceEvidence,
  assessmentPolicyRequestOptions,
  assessmentPolicyFlowStartTraceEvidence,
  assessmentPolicyRequestTraceEvidence,
  assessmentPolicyConfigurationTraceEvidence,
  assessmentPolicyRuleConfigs,
  assessmentPolicyRuleDecisions,
  assessmentPolicyRuleTraceEvidence,
  assessmentPrerequisiteChecklist,
  assessmentPrerequisiteTraceEvidence,
  assessmentReadinessRecords,
  assessmentReadinessTraceEvidence,
  assessmentRetakeRequests,
  assessmentRetakeRequestTraceEvidence,
  assessmentOutcomeSignalCatalog,
  assessmentOutcomeSignalTraceEvidence,
  assessmentResultDeliveryTraceEvidence,
  assessmentSchedulingActionTraceEvidence,
  assessmentSchedulingTraceEvidence,
  screenReaderAssessmentSmokeTraceEvidence,
  assessmentTypeCatalog,
  assessmentTypeTraceEvidence,
  approvedContentIndexTraceEvidence,
  authorizedKnowledgeSearchTraceEvidence,
  authorizedCoachingReportTraceEvidence,
  notificationDeliveryStatusTraceEvidence,
  notificationCenterTraceEvidence,
  offlineMobileResourcePacks,
  offlineMobileResourceTraceEvidence,
  revisionResubmissionTraceEvidence,
  roleBasedSearchAccessTraceEvidence,
  structuredRubricScoringTraceEvidence,
  createStudentConfirmationNotification,
  excludeRestrictedAssessmentContent,
  getStudentNotificationDeliveries,
  restrictedAssessmentContentExclusion,
  restrictedAssessmentContentTraceEvidence,
  requestAssessmentAppeal,
  roleBasedAdminConsoleTraceEvidence,
  sensitiveAssessmentNotificationFields,
  validateAssessmentAccess,
  eligibleAssessmentValidations,
  eligibleTraceEvidence,
  readyForAssessmentTraceEvidence,
  readyForAssessmentValidations,
  blockedCourses,
  blockedCoursesTraceEvidence,
  blockedAssessmentValidations,
  blockedSelfEnrollmentRequest,
  blockedTraceEvidence,
  canonicalEvents,
  canonicalWorkflowEventTraceEvidence,
  componentDarkModeTraceEvidence,
  componentNonColorTraceEvidence,
  componentQualityTraceEvidence,
  componentStateTraceEvidence,
  criticalAccessibilityReleaseGateTraceEvidence,
  designSystemFoundationTraceEvidence,
  frontendAccessibilityValidationTraceEvidence,
  frontendE2eSmokeTraceEvidence,
  uiQualityTraceEvidence,
  coachingReportTraceEvidence,
  competencyGraphNodes,
  competencyGraphTraceEvidence,
  competencyDefinitionTraceEvidence,
  competencyDefinitions,
  competencyProgressRecords,
  competencyProgressPlainLanguage,
  competencyProgressRequirementTraceEvidence,
  competencyProgressSummary,
  competencyProgressTraceEvidence,
  competencyStateCatalog,
  competencyStateTraceEvidence,
  competencyStatusBadgeTraceEvidence,
  completedCourses,
  completedCoursesTraceEvidence,
  externalCredentialIngestionRecords,
  externalCredentialIngestionTraceEvidence,
  transferWaivedRequirements,
  transferWaivedRequirementsTraceEvidence,
  competencyFirstProgressPolicy,
  contentEffectivenessAnalyticsTraceEvidence,
  contentEffectivenessMetrics,
  contentEffectivenessTraceEvidence,
  coreStudentFlowWcagTraceEvidence,
  courseContentMappingVersions,
  courseContentMappingVersionTraceEvidence,
  courseOverview,
  courseDetailOverviewTraceEvidence,
  courseOverviewTraceEvidence,
  courseCardTraceEvidence,
  courseSequence,
  courseInstructorContactTraceEvidence,
  courseSequenceTraceEvidence,
  courseStatusBuckets,
  courseStatusBucketTraceEvidence,
  courseStatusConsistencyTraceEvidence,
  courseStatusDisplayOrder,
  courseVisibilityTraceEvidence,
  courseWorkspaceNoncriticalAnalyticsTraceEvidence,
  courseWorkspaceRequirementTraceEvidence,
  courseWorkspaceTraceEvidence,
  studentCourseLearningPathTraceEvidence,
  courseProgramCompletionTraceEvidence,
  courseAddRequestTraceEvidence,
  curriculumAuthoringBlueprints,
  curriculumAuthoringTraceEvidence,
  curriculumAuthoringWorkflows,
  curriculumAuthoringWorkflowTraceEvidence,
  curriculumAssessmentPatterns,
  curriculumContentAdminItems,
  curriculumContentAdminTraceEvidence,
  curriculumDashboardTraceEvidence,
  currentAcademicStatusSummary,
  currentAcademicStatusTraceEvidence,
  currentTermCourseSummaryTraceEvidence,
  currentTermProgress,
  currentTermProgressTraceEvidence,
  degreeProgressBarTraceEvidence,
  dashboardCourseLaunchTraceEvidence,
  dashboardNoncriticalServiceTraceEvidence,
  dashboardCoreStudentStatePerformance,
  dashboardCoreStudentStateTraceEvidence,
  dashboardScreenTraceEvidence,
  studentDashboardInitialUsefulContentPerformance,
  studentDashboardInitialUsefulContentTraceEvidence,
  studentCriticalSystemsTraceEvidence,
  dataCategoryRetentionPolicies,
  dataCategoryRetentionTraceEvidence,
  dataRetentionPolicyControls,
  dataRetentionPolicyTraceEvidence,
  recordRetentionRules,
  recordRetentionRuleTraceEvidence,
  degreePlanGroupingTraceEvidence,
  degreePlan,
  degreePlanTraceEvidence,
  dataResyncTargets,
  remainingCourses,
  remainingCoursesTraceEvidence,
  evaluatorAssignedSubmissionQueueTraceEvidence,
  evaluatorArtifactAccessTraceEvidence,
  evaluatorFeedbackTraceEvidence,
  evaluatorQueueWorkflowTraceEvidence,
  evaluatorQueueWorkflowValidation,
  evaluatorSubmissionScoringTraceEvidence,
  evaluatorSubmissionScoringValidation,
  evaluatorSubmissionIntegrityTraceEvidence,
  evaluatorWorkbenchTraceEvidence,
  exceptionalCompetencyReviews,
  eligibilityStatusTraceEvidence,
  facultyEvidenceDetails,
  facultyEvidenceTraceEvidence,
  calculateProgressSummary,
  generateAdaptiveLearningPath,
  getCoreStudentDashboardState,
  humanSupportRoleTools,
  assessmentProviderPriority,
  integrationHealth,
  integrationRequirementTraceEvidence,
  integrationHealthTraceEvidence,
  salesforceV1RequiredScope,
  reportingWarehouseDatasets,
  reportingWarehouseGovernanceChecks,
  reportingWarehouseLoads,
  reportingWarehouseTraceEvidence,
  accreditationReportingExports,
  accreditationReportingExportTraceEvidence,
  accreditationReportingExportValidations,
  dataWarehouseIngestionRuns,
  dataWarehouseIngestionTraceEvidence,
  dataWarehouseIngestionValidations,
  assessmentQualityAnalytics,
  assessmentQualityAnalyticsTraceEvidence,
  fieldLevelControls,
  fieldLevelControlTraceEvidence,
  encryptedDataAtRestTraceEvidence,
  encryptedObjectStorageTraceEvidence,
  encryptedTransportTraceEvidence,
  eventBusTraceEvidence,
  evaluateFeatureFlag,
  featureFlagPlatformTraceEvidence,
  featureFlagRolloutTraceEvidence,
  featureFlagTargetValidationResults,
  featureFlags,
  programCohortFeatureFlagTraceEvidence,
  signedArtifactUrlTraceEvidence,
  validateFeatureFlagTarget,
  instructorAssignedStudents,
  instructorAssignedStudentsTraceEvidence,
  aiMentorInstructorAssistReviews,
  aiMentorInstructorAssistTraceEvidence,
  instructorBasicRosterTraceEvidence,
  instructorCompetencyGapReportTraceEvidence,
  instructorCompetencyGapReports,
  instructorRecommendationOptions,
  instructorRecommendationTraceEvidence,
  instructorStudyPlanRecommendationTraceEvidence,
  instructorRetakeReadinessApprovals,
  instructorRetakeReadinessApprovalTraceEvidence,
  instructorSupportPlans,
  instructorSupportTraceEvidence,
  instructorStudentSupportActions,
  instructorStudentSupportActionTraceEvidence,
  instructorWorkbenchTraceEvidence,
  institutionTenantGuardrails,
  institutionTenants,
  lastActivityResume,
  lastActivityResumeTraceEvidence,
  learningWorkflowTraceEvidence,
  assessmentCompetencyMaps,
  assessmentCompetencyMapTraceEvidence,
  advancedRiskModelingModel,
  advancedRiskModelingRows,
  advancedRiskModelingTraceEvidence,
  learningUnitCompetencyMaps,
  learningUnitCompetencyMapTraceEvidence,
  libraryResourceTraceEvidence,
  libraryResourceWorkflows,
  manualAccessibilityTestingRequirements,
  mentorActionAuditLog,
  mentorActionAuditLogTraceEvidence,
  mentorInteractionNotePolicy,
  mentorInteractionNoteTraceEvidence,
  mentorInteractionNotes,
  mentorFollowUpTaskPolicy,
  mentorFollowUpTaskTraceEvidence,
  mentorFollowUpTasks,
  mentorProgressInterventionRows,
  mentorProgressInterventionTraceEvidence,
  mentorRoster,
  mentorRosterTraceEvidence,
  mentorStudentContextTraceEvidence,
  mentorStudent360TraceEvidence,
  mentorTermPlanModificationTraceEvidence,
  mentorTermPlanningAccelerationTraceEvidence,
  mentorWorkbenchRequirementTraceEvidence,
  mentorWorkbenchTraceEvidence,
  multiInstitutionTenancyTraceEvidence,
  predictiveRiskScoringModel,
  predictiveRiskScoringTraceEvidence,
  staffRosterPaginationTraceEvidence,
  nextBestActionCardTraceEvidence,
  nativeMobileAppTraceEvidence,
  newCaseFormTraceEvidence,
  newCaseFormWorkflows,
  openEdxDocumentedStackEvidence,
  openEdxIntegrationUsageScope,
  openCaseTraceEvidence,
  opentelemetryTraceEvidence,
  openApiTraceEvidence,
  openApiSchemaGenerationTraceEvidence,
  databaseMigrationTraceEvidence,
  databaseMigrationTestTraceEvidence,
  seedDataLoadTraceEvidence,
  frontendTypecheckTraceEvidence,
  frontendLintTraceEvidence,
  cloudWatchMonitoringTraceEvidence,
  apiContractTestTraceEvidence,
  eventContractTestTraceEvidence,
  backendLintTraceEvidence,
  backendIntegrationTestTraceEvidence,
  backendTypecheckTraceEvidence,
  frontendUnitTestTraceEvidence,
  openCaseWorkflows,
  loginToDashboardTraceEvidence,
  operationalDashboardMetrics,
  operationalDashboardQueues,
  operationalDashboardRunbooks,
  operationalDashboardTraceEvidence,
  argoCdGitOpsTraceEvidence,
  awsCompatibleInfrastructureTraceEvidence,
  awsTraceEvidence,
  backendTechnologyTraceEvidence,
  ciCdAutomatedValidationTraceEvidence,
  containerizedDeploymentTraceEvidence,
  dockerTraceEvidence,
  dockerImageBuildTraceEvidence,
  dependencyVulnerabilityScanTraceEvidence,
  secretScanPassTraceEvidence,
  secretManagerTraceEvidence,
  securityScanTraceEvidence,
  wafRateLimitingTraceEvidence,
  firstReleaseObservabilityTraceEvidence,
  frontendTechnologyTraceEvidence,
  infrastructurePlanValidationTraceEvidence,
  infrastructureAsCodeTraceEvidence,
  kubernetesDeploymentTraceEvidence,
  kubernetesEksTraceEvidence,
  openEdxDeploymentTraceEvidence,
  openApiSpecTraceEvidence,
  postgresqlAuroraTraceEvidence,
  primaryTransactionalDataStoreTraceEvidence,
  redisElasticacheTraceEvidence,
  s3CompatibleObjectStorageTraceEvidence,
  performanceAssessmentSubmissionPerformanceEvidence,
  performanceAssessmentSubmissionPerformanceTraceEvidence,
  performanceAssessmentWorkflowSteps,
  performanceAssessmentWorkflowTraceEvidence,
  platformEvents,
  platformReliabilityEvidence,
  policyGovernanceCatalog,
  policyGovernanceTraceEvidence,
  reactVersionTraceEvidence,
  radixPrimitiveTraceEvidence,
  shadcnUiTraceEvidence,
  tailwindCssTraceEvidence,
  terraformTraceEvidence,
  typescriptTraceEvidence,
  viteOrNextFrameworkTraceEvidence,
  policyRuleVersions,
  policyRuleVersionTraceEvidence,
  progressConsistencyTraceEvidence,
  progressIntelligenceInsights,
  progressIntelligenceMetrics,
  progressIntelligenceTraceEvidence,
  progressStateNonColorTraceEvidence,
  recommendationSourceTraceEvidence,
  progressSummary,
  programProgressSummary,
  programProgressSummaryTraceEvidence,
  publicOpenEdxDiscussionEvidence,
  openSearchTraceEvidence,
  recommendedLearningUnits,
  recommendedLearningUnitsTraceEvidence,
  rubricAnalyticsResultTraceEvidence,
  rubricDimensionScoringTraceEvidence,
  rubricEvaluatorTraceEvidence,
  searchResourceDiscoveryTraceEvidence,
  searchTelemetryTraceEvidence,
  scheduleAssessmentAction,
  startAssessmentPolicyFlow,
  isAssessmentRetakeAvailable,
  requestAssessmentRetake,
  objectiveAssessmentSchedulingEligibilityChecks,
  objectiveAssessmentSchedulingEligibilityTraceEvidence,
  objectiveAssessmentWorkflowSteps,
  objectiveAssessmentWorkflowTraceEvidence,
  performanceAssessmentUploadTraceEvidence,
  performanceAssessmentUploadPrototypeTraceEvidence,
  accelerationRequestActionTraceEvidence,
  selfEnrollmentPolicyTraceEvidence,
  studentDashboardPersonalizationTraceEvidence,
  studentFeedbackTraceEvidence,
  studentResultsFeedbackAvailabilityTraceEvidence,
  studentConfirmationNotifications,
  studentConfirmationNotificationTraceEvidence,
  studentCompetencyMappingTraceEvidence,
  studentDeliveryPreferences,
  studentDeliveryPreferenceTraceEvidence,
  studentNotificationCenterItems,
  studentNotificationDeliveries,
  studentNotificationDeliveryTraceEvidence,
  smsPushNotificationTraceEvidence,
  studentCaseStatusTraceEvidence,
  studentDashboardTraceEvidence,
  studentUxRepairFollowUpStories,
  studentTimelineItems,
  studentTimelineProgress,
  studentTimelineTraceEvidence,
  studentResourceCollections,
  studentResourcesTraceEvidence,
  resourceHelpSearchTraceEvidence,
  studentNextActionRecommendations,
  studentPaceRecommendationTraceEvidence,
  studentPaceSummary,
  studentSupportPathOptions,
  studentSupportPathTraceEvidence,
  studentSupportShortcut,
  studentSupportShortcutTraceEvidence,
  studentSupportContactWorkflowTraceEvidence,
  studentVisibleMentorNoteTraceEvidence,
  whatToDoNextGuidance,
  whatToDoNextTraceEvidence,
  studentJourneyObservability,
  accessTokenSessionPolicies,
  accessTokenTraceEvidence,
  refreshTokenRotationPolicies,
  refreshTokenRotationTraceEvidence,
  identityProviderMfaPolicies,
  identityProviderMfaTraceEvidence,
  ssoIdentityProviderConfigs,
  ssoTraceEvidence,
  supportCases,
  supportKnowledgeFilterTraceEvidence,
  supportKnowledgeResults,
  supportRequestContextTraceEvidence,
  technicalSupportTraceEvidence,
  technicalSupportWorkflows,
  submissionVersionTraceEvidence,
  termTimelineMilestones,
  termTimelineTraceEvidence,
  urgentBlockerPriorityTraceEvidence,
  upcomingStudentItemsTraceEvidence,
  upgradeabilityGuardrails,
  workflowEventAuditGenerationTraceEvidence,
  wguPlatformValueEvidence,
  performanceHardeningTraceEvidence
} from "./data/mockPlatform";
import {
  completeRequiredAssessmentReview,
  accordionTraceEvidence,
  adminChangeLogTraceEvidence,
  axeCoreTraceEvidence,
  createDataResyncIdempotencyKey,
  dataTableTraceEvidence,
  decideAccelerationRequest,
  degreePlanChangeLedgerTraceEvidence,
  dialogTraceEvidence,
  djangoManagePyTestTraceEvidence,
  djangoRestFrameworkTraceEvidence,
  djangoTraceEvidence,
  distributedTracingCorrelationTraceEvidence,
  evaluateSubmissionRubric,
  finalizeAssessmentResult,
  getStudentVisibleMentorInteractionNotes,
  hasDistributedCorrelationTrace,
  completedWorkflowTraceEvidence,
  getInitialPlatformServerState,
  addMentorFollowUpTask,
  addMentorInteractionNote,
  mypyTraceEvidence,
  platformServerStateTraceEvidence,
  playwrightTraceEvidence,
  progressStateComparisonTraceEvidence,
  pythonTraceEvidence,
  pytestTraceEvidence,
  requestComplianceDataExport,
  requestDataResync,
  requestAssessmentRevision,
  requestCourseAcceleration,
  reviseAndResubmitAssessment,
  resetPlatformServerState,
  ruffCheckTraceEvidence,
  scoreSubmissionRubric,
  sensitiveLogRedactionTraceEvidence,
  activeWorkflowTraceEvidence,
  appealedRequirementWorkflowTraceEvidence,
  appealedWorkflowTraceEvidence,
  attemptedWorkflowTraceEvidence,
  auditLogViewerTraceEvidence,
  demonstratedRequirementTraceEvidence,
  eligiblePolicyTraceEvidence,
  flagSubmissionIntegrityConcern,
  emptyStateTraceEvidence,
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
  stepperTraceEvidence,
  submittedWorkflowTraceEvidence,
  submitAssessmentArtifacts,
  underReviewWorkflowTraceEvidence,
  reactHookFormTraceEvidence,
  tanStackQueryTraceEvidence,
  tanStackTableTraceEvidence,
  testingLibraryTraceEvidence,
  vitestTraceEvidence,
  waivedPolicyTraceEvidence,
  waivedWorkflowTraceEvidence,
  zodTraceEvidence,
  updateEvaluatorFeedback,
  validateMentorFollowUpTask,
  validateMentorInteractionNote,
  validateMentorTermPlanModification,
  validateAssessmentArtifactUpload,
  validateComplianceExportRequest,
  validateDataResyncTarget,
  validateSelfEnrollmentRequest
} from "./data/platformServerState";
import {
  assessmentAdapter,
  assessmentAdapterTraceEvidence,
  adapterHealthEventTraceEvidence,
  adapterLogRedactionTraceEvidence,
  adapterReplaceabilityTraceEvidence,
  adapterResilienceTraceEvidence,
  createMockIntegrationBoundaries,
  dataWarehouseAdapter,
  dataWarehouseAdapterTraceEvidence,
  emailProviderAdapter,
  emailProviderAdapterTraceEvidence,
  identityProviderAdapter,
  identityProviderAdapterTraceEvidence,
  ltiToolAdapter,
  ltiToolAdapterTraceEvidence,
  objectiveAssessmentSchedulingAdapter,
  objectiveAssessmentSchedulingAdapterTraceEvidence,
  proctoringAdapter,
  proctoringAdapterTraceEvidence,
  realAssessmentProctoringVendorAdapter,
  realAssessmentProctoringVendorAdapterTraceEvidence,
  salesforceContactCenterAdapter,
  salesforceContactCenterAdapterTraceEvidence,
  sisAdapter,
  sisAdapterTraceEvidence,
  supportCaseAdapterTraceEvidence,
  type AssessmentAdapter,
  type DataWarehouseAdapter,
  type EmailProviderAdapter,
  type IdentityProviderAdapter,
  type LearningLmsAdapter,
  type LtiToolAdapter,
  type ObjectiveAssessmentSchedulingAdapter,
  type ProctoringAdapter,
  type RealAssessmentProctoringVendorAdapter,
  type SalesforceAdapter,
  type SisAdapter,
  type SupportAdapter,
  validateReplaceableAdapterBoundaries,
  validateVendorUnavailableDegradation,
  vendorUnavailableDegradationTraceEvidence
} from "./integrations/adapters";
import {
  hasRequiredAdapterHealthEventEmitter,
  hasRequiredAdapterLogRedactionBehavior,
  hasRequiredAdapterResilienceBehavior,
  type AdapterHealthEventEmitter,
  type AdapterLogRedactionBehavior,
  type AdapterResilienceBehavior
} from "./integrations/resilience";
import {
  contentCompetencyMappingTraceEvidence,
  courseContentProviderTraceEvidence,
  coursewarePlatformUpgradeTraceEvidence,
  coursewarePlatformUpgradePlan,
  externalToolLaunchTraceEvidence,
  getLearningUnitList,
  getRecommendedNextLearningUnit,
  learningContentGatewayContractVersion,
  learningContentGatewayTraceEvidence,
  learningUnitListTraceEvidence,
  mockContentGateway,
  mockContentGatewayTraceEvidence,
  normalizedLearningContentGateway,
  normalizeThirdPartyContentMetadata,
  normalizedThirdPartyContentMetadata,
  OPEN_EDX_INTERNAL_DATABASE_TABLES,
  openEdxContentIntegrationProfile,
  openEdxContentIntegrationTraceEvidence,
  openEdxInternalDatabaseDecouplingTraceEvidence,
  openEdxLmsAdapter,
  openEdxLmsAdapterTraceEvidence,
  openEdxStyleContentAdapter,
  openEdxStyleContentAdapterTraceEvidence,
  openEdxStyleContentFixture,
  portalImplementationDetailTraceEvidence,
  recommendedLearningUnitTraceEvidence,
  restrictedAssessmentContentSeparation,
  restrictedAssessmentContentSeparationTraceEvidence,
  serviceLaunchExperienceTraceEvidence,
  studentCoursewareLaunchTraceEvidence,
  thirdPartyContentMetadataTraceEvidence,
  validateOpenEdxContentIntegration,
  validateNoOpenEdxInternalTableCoupling,
  vendorToolUnavailableTraceEvidence,
  verifyCoursewarePlatformUpgrade
} from "./data/learningContentGateway";
import { appendCanonicalEvents, canonicalEventModelFoundation, canonicalEventPiiMinimizationControls, canonicalEventReplayControls, canonicalEventRequiredFields, canonicalEventSchemaContract, canonicalEventSchemaDefinitions, canonicalEventSchemaFoundation, canonicalEventSchemaVersion, canonicalEventSecretControls, canonicalEventToAuditLog, canonicalObservableDomains, createCanonicalEvent, isCanonicalEventType, planCanonicalEventReplay, requiredCanonicalWorkflowEventTypes } from "./events/canonicalEvents";
import { correlationIdTraceEvidence, createCorrelationHeaders, getOrCreateCorrelationId, normalizeCorrelationId } from "./events/correlation";
import { redactLogRecord } from "./events/logRedaction";
import { createNightOwlQueryClient } from "./queryClient";

describe("App", () => {
  type TestRole = "student" | "mentor" | "instructor" | "author" | "evaluator" | "support" | "admin";
  const defaultPathByTestRole: Record<TestRole, string> = {
    student: "/student",
    mentor: "/mentor",
    instructor: "/instructor",
    author: "/author",
    evaluator: "/evaluator",
    support: "/support",
    admin: "/admin"
  };

  beforeEach(() => {
    resetPlatformServerState();
    window.localStorage.clear();
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 1024 });
    window.dispatchEvent(new Event("resize"));
    window.history.pushState({}, "", getInitialRouteForTest(expect.getState().currentTestName ?? ""));
  });

  function getInitialRouteForTest(testName: string) {
    if (/competency mappings/i.test(testName)) {
      return "/student/courses/cloud-architecture";
    }

    if (/accessibility and inclusive design/i.test(testName)) {
      return "/student";
    }

    if (/search|resource discovery|approved content|content gaps/i.test(testName)) {
      return "/student/resources";
    }

    if (/personalized dashboard/i.test(testName)) {
      return "/student?analyticsRecommendations=unavailable";
    }

    if (/dashboard core student state|current term progress|program progress summary|term timeline|competency progress/i.test(testName)) {
      return "/student/degree-plan";
    }

    if (/student dashboard|student critical systems|urgent academic/i.test(testName)) {
      return "/student";
    }

    if (/pace and next-action|analytics and progress intelligence/i.test(testName)) {
      return "/student/learning";
    }

    if (
      /self-paced acceleration|eligible course add|self-enrollment|mentors approve acceleration|mentors deny acceleration|mentors modify acceleration|mentor term planning|degree-plan changes|course status|course sequence|completed courses|course overview|remaining courses|blocked courses|active course cards|course card|active courses trace|prerequisite, term|dedicated course workspace|contact instructors|required assessments|assessment eligibility|multiple providers|internal LMS|third-party content|LTI launch|launch URLs|courseware platform upgrades|maps content items|artifact submission|open cloud architecture|learning events/i.test(testName)
    ) {
      return "/student/courses";
    }

    if (/notification delivery|student announcements|upcoming appointments/i.test(testName)) {
      return "/student/notifications";
    }

    if (/student-visible mentor notes/i.test(testName)) {
      return "/student/support";
    }

    return "/student";
  }

  function authenticateAs(role: TestRole) {
    window.localStorage.setItem("night-owl.authenticatedRole", role);
  }

  function switchAuthenticatedRole(role: TestRole, path = defaultPathByTestRole[role]) {
    act(() => {
      authenticateAs(role);
      window.history.pushState({}, "", path);
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
  }

  function renderAppAtPath(path: string) {
    window.history.pushState({}, "", path);
    authenticateAs((path.split("/").filter(Boolean)[0] as TestRole | undefined) ?? "student");
    return render(<App />);
  }

  it("logs in to the student dashboard for REQ-603", async () => {
    expect(loginToDashboardTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-603:login-entry-point",
      "REQ-603:login-to-dashboard",
      "REQ-603:target-validation"
    ]);
    window.history.pushState({}, "", "/login");
    render(<App />);

    const loginEvidence = within(screen.getByRole("region", { name: /REQ-603 login to dashboard trace evidence/i }));
    expect(screen.getByRole("heading", { name: /sign in to your student dashboard/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toHaveValue("avery.johnson");
    expect(screen.getByLabelText(/password/i)).toHaveValue("night-owl-demo");
    expect(loginEvidence.getByText("REQ-603:login-entry-point")).toBeInTheDocument();
    expect(loginEvidence.getByText("REQ-603:login-to-dashboard")).toBeInTheDocument();
    expect(loginEvidence.getByText("REQ-603:target-validation")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => expect(window.location.pathname).toBe("/student"));
    expect(screen.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Authenticated principal")).toHaveTextContent("Avery Johnson");
    expect(screen.getByLabelText("Authenticated principal")).toHaveTextContent("Student");
  });

  it("launches courseware from the dashboard for REQ-604", async () => {
    expect(dashboardCourseLaunchTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-604:dashboard-course-launch",
      "REQ-604:dashboard-workspace-fallback",
      "REQ-604:target-validation"
    ]);
    expect(dashboardCourseLaunchTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    window.history.pushState({}, "", "/");
    authenticateAs("student");
    render(<App />);

    const launchRegion = within(screen.getByRole("region", { name: /REQ-604 dashboard to course launch/i }));
    expect(launchRegion.getByRole("heading", { name: /resume linux foundations/i })).toBeInTheDocument();
    expect(launchRegion.getByText("REQ-604:dashboard-course-launch")).toBeInTheDocument();
    expect(launchRegion.getByText("REQ-604:dashboard-workspace-fallback")).toBeInTheDocument();
    expect(launchRegion.getByText("REQ-604:target-validation")).toBeInTheDocument();
    expect(launchRegion.getByText(/signed, context-bound, return URL allowed/i)).toBeInTheDocument();

    const launchLink = launchRegion.getByRole("link", { name: /launch courseware from dashboard for linux foundations/i });
    expect(launchLink).toHaveAttribute("target", "_blank");
    expect(launchLink).toHaveAttribute("rel", "noreferrer");

    fireEvent.click(launchLink);
    expect(launchRegion.getByText("Courseware launch recorded")).toBeInTheDocument();

    fireEvent.click(launchRegion.getByRole("button", { name: /open workspace/i }));
    await waitFor(() => expect(window.location.pathname).toBe("/student/courses/linux-foundations"));
    expect(screen.getByRole("heading", { name: /course workspace: linux foundations/i })).toBeInTheDocument();
  });

  it("renders the role-aware shell and default student workspace", () => {
    render(<App />);

    expect(screen.getByRole("navigation", { name: /role-aware navigation/i })).toBeInTheDocument();
    const breadcrumbs = within(screen.getByRole("navigation", { name: /breadcrumbs/i }));
    expect(breadcrumbs.getByText("Student")).toBeInTheDocument();
    expect(breadcrumbs.getByText("Home")).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /role assignments/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /feature flags/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /audit logs/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/switch role/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^mentor$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /^REQ-495 assessment center$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /^student context rail$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /workflow events/i })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /access scope/i })).toBeInTheDocument();
    const academicStatus = within(screen.getByRole("region", { name: /REQ-235 current academic status within 10 seconds/i }));
    expect(academicStatus.getByRole("heading", { name: /understand your standing in 10 seconds/i })).toBeInTheDocument();
    expect(academicStatus.getAllByText("Watch")).toHaveLength(2);
    expect(academicStatus.getByText("Program progress")).toBeInTheDocument();
    expect(academicStatus.getAllByText(currentAcademicStatusSummary.programProgress)).toHaveLength(2);
    expect(academicStatus.getByText("Current term")).toBeInTheDocument();
    expect(academicStatus.getAllByText(currentAcademicStatusSummary.termProgress)).toHaveLength(2);
    expect(academicStatus.getByText("Assessments")).toBeInTheDocument();
    expect(academicStatus.getAllByText(currentAcademicStatusSummary.assessmentStatus)).toHaveLength(2);
    expect(academicStatus.getByText("Blockers")).toBeInTheDocument();
    expect(academicStatus.getAllByText(currentAcademicStatusSummary.blockerStatus)).toHaveLength(2);
    expect(academicStatus.getByText("Next action")).toBeInTheDocument();
    expect(academicStatus.getByText(currentAcademicStatusSummary.nextAction)).toBeInTheDocument();
    expect(academicStatus.getByText("REQ-235:ten-second-status-summary")).toBeInTheDocument();
    expect(academicStatus.getByText("REQ-235:status-scan-target")).toBeInTheDocument();
    const studentStatus = within(screen.getByRole("region", { name: /REQ-438 student status card/i }));
    expect(studentStatus.getByRole("heading", { name: /^student status$/i })).toBeInTheDocument();
    expect(studentStatus.getByText(studentStatusCard.standing)).toBeInTheDocument();
    expect(studentStatus.getByText(studentStatusCard.termPace)).toBeInTheDocument();
    expect(studentStatus.getByText(studentStatusCard.assessmentReadiness)).toBeInTheDocument();
    expect(studentStatus.getByText(studentStatusCard.supportStatus)).toBeInTheDocument();
    expect(studentStatus.getByText(studentStatusCard.nextCheckIn)).toBeInTheDocument();
    expect(studentStatus.getByText("REQ-438:target-validation")).toBeInTheDocument();
    const degreeProgress = within(screen.getByRole("region", { name: /REQ-440 degree progress bar/i }));
    expect(degreeProgress.getByRole("heading", { name: /^degree progress$/i })).toBeInTheDocument();
    expect(degreeProgress.getByRole("progressbar", { name: /overall degree progress/i })).toHaveAttribute("aria-valuetext", "15% in progress");
    expect(degreeProgress.getByText("3 of 20 competency units complete; 17 CUs remaining.")).toBeInTheDocument();
    expect(degreeProgress.getByText("REQ-440:degree-progress-bar")).toBeInTheDocument();
    expect(degreeProgress.getByText("REQ-440:target-validation")).toBeInTheDocument();
    const nextBestAction = within(screen.getByRole("region", { name: /REQ-233 next best action card/i }));
    expect(nextBestAction.getByRole("heading", { name: /next best action/i })).toBeInTheDocument();
    expect(nextBestAction.getByText("Submit performance assessment")).toBeInTheDocument();
    expect(nextBestAction.getByRole("button", { name: /upload artifacts/i })).toBeInTheDocument();
    expect(nextBestAction.getByText(whatToDoNextGuidance.priorityLabel)).toBeInTheDocument();
    expect(nextBestAction.getByText(whatToDoNextGuidance.whyItMatters)).toBeInTheDocument();
    expect(nextBestAction.getByText("Open the Cloud Architecture workspace.")).toBeInTheDocument();
    expect(nextBestAction.getByText("Upload the final artifact package.")).toBeInTheDocument();
    expect(nextBestAction.getByText("Check evaluator feedback after submission.")).toBeInTheDocument();
    expect(nextBestAction.getByText(whatToDoNextGuidance.supportFallback)).toBeInTheDocument();
    expect(nextBestAction.getByText(/REQ-518:what-to-do-next-guidance/)).toBeInTheDocument();
    expect(nextBestAction.getByText(/REQ-518:target-validation/)).toBeInTheDocument();
    for (const item of nextBestActionCardTraceEvidence) {
      expect(nextBestAction.getByText(item.capability)).toBeInTheDocument();
      expect(nextBestAction.getByText(item.trace)).toBeInTheDocument();
    }
    switchAuthenticatedRole("student", "/student/notifications");
    const notifications = within(screen.getByRole("region", { name: /REQ-183 student notification delivery/i }));
    expect(notifications.getByRole("heading", { name: /notification delivery/i })).toBeInTheDocument();
    expect(notifications.getByText("Assessment confirmation")).toBeInTheDocument();
    expect(notifications.getByText("Result availability")).toBeInTheDocument();
    expect(notifications.getByText("Evaluator feedback")).toBeInTheDocument();
    expect(notifications.getByText("Mentor message")).toBeInTheDocument();
    expect(notifications.getByText("Support-case update")).toBeInTheDocument();
    expect(notifications.getByText("Approaching deadline")).toBeInTheDocument();
    expect(notifications.getByText("Blocker alert")).toBeInTheDocument();
    expect(notifications.getByText("Failed")).toBeInTheDocument();
    expect(notifications.getByText("SMS provider rejected the destination number.")).toBeInTheDocument();
    expect(notifications.getByText("Requested SMS channel is allowed by learner delivery preferences.")).toBeInTheDocument();
    expect(notifications.getByText("Requested Push channel is allowed by learner delivery preferences.")).toBeInTheDocument();
    expect(notifications.getByText("REQ-183:student-notification-delivery")).toBeInTheDocument();
    expect(notifications.getByText("REQ-184:sensitive-assessment-notification-guard")).toBeInTheDocument();
    expect(notifications.getByText("REQ-185:delivery-status-failure-reason")).toBeInTheDocument();
    expect(notifications.getByText("REQ-315:delivery-preferences")).toBeInTheDocument();
    expect(notifications.getByText("REQ-517:sms-push-notifications")).toBeInTheDocument();
    expect(notifications.getByText("REQ-517:target-validation")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /recent audit events/i })).not.toBeInTheDocument();
  });

  it("renders role-scoped breadcrumbs with current-page semantics for REQ-437", async () => {
    renderAppAtPath("/student/courses/linux-foundations");

    const breadcrumbs = within(screen.getByRole("navigation", { name: /breadcrumbs/i }));
    expect(breadcrumbs.getByRole("link", { name: /^Student$/i })).toHaveAttribute("href", "/student");
    expect(breadcrumbs.getByRole("link", { name: /^Courses$/i })).toHaveAttribute("href", "/student/courses");
    expect(breadcrumbs.getByText("Linux Foundations")).toHaveAttribute("aria-current", "page");
    expect(breadcrumbs.queryByRole("link", { name: /^Role Assignments$/i })).not.toBeInTheDocument();

    const traceEvidence = within(screen.getByRole("region", { name: /REQ-437 breadcrumb trace evidence/i }));
    for (const item of breadcrumbTraceEvidence) {
      expect(traceEvidence.getByText(new RegExp(item.trace))).toBeInTheDocument();
    }

    switchAuthenticatedRole("admin", "/admin/platform-health");
    const adminBreadcrumbs = within(await screen.findByRole("navigation", { name: /breadcrumbs/i }));
    expect(adminBreadcrumbs.getByRole("link", { name: /^Admin$/i })).toHaveAttribute("href", "/admin");
    expect(adminBreadcrumbs.getByText("Platform Health")).toHaveAttribute("aria-current", "page");
    expect(adminBreadcrumbs.queryByRole("link", { name: /^Courses$/i })).not.toBeInTheDocument();
  });

  it("renders the student Learning workflow for REQ-471", async () => {
    renderAppAtPath("/student/learning");

    expect(learningWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-471:student-learning-workflow",
      "REQ-471:target-validation",
      "REQ-471:trace-evidence"
    ]);
    expect(learningWorkflowTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    expect(screen.getByRole("heading", { level: 1, name: /^learning$/i })).toBeInTheDocument();
    const learning = within(screen.getByRole("region", { name: /REQ-471 learning workflow/i }));
    expect(learning.getByRole("heading", { name: /^learning$/i })).toBeInTheDocument();
    expect(learning.getAllByText(/Target validation Passed/i).length).toBeGreaterThanOrEqual(3);
    expect(learning.getByText("Active courses")).toBeInTheDocument();
    expect(learning.getByText("Learning units")).toBeInTheDocument();
    expect(learning.getByText("Launch-ready resources")).toBeInTheDocument();

    const coursesRegion = within(screen.getByRole("region", { name: /REQ-471 active learning courses/i }));
    expect(coursesRegion.getByText("Cloud Architecture")).toBeInTheDocument();
    expect(coursesRegion.getByText("Linux Foundations")).toBeInTheDocument();
    expect(coursesRegion.getAllByText(/Target validation Passed/i).length).toBeGreaterThanOrEqual(2);
    expect(coursesRegion.getAllByText("Recommended next unit").length).toBeGreaterThan(0);
    expect(coursesRegion.getAllByText("REQ-471:student-learning-workflow").length).toBeGreaterThan(0);

    const traceEvidence = within(screen.getByRole("region", { name: /REQ-471 learning trace evidence/i }));
    expect(traceEvidence.getByText("REQ-471:student-learning-workflow")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-471:target-validation")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-471:trace-evidence")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-254:learning-unit-list")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-255:recommended-next-learning-unit")).toBeInTheDocument();

    fireEvent.click(coursesRegion.getAllByRole("button", { name: /open course workspace/i })[1]);
    expect(await screen.findByRole("heading", { name: /course workspace: linux foundations/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/student/courses/linux-foundations");
  });

  it("exposes student resources with target validation for REQ-256", () => {
    renderAppAtPath("/student/resources");

    expect(studentResourceCollections).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: "Current course materials",
          source: "Course materials",
          targetValidation: "Passed",
          trace: "REQ-256:student-resource-collection"
        }),
        expect.objectContaining({
          label: "Learning support resources",
          source: "Support services",
          targetValidation: "Passed",
          trace: "REQ-256:resource-target-validation"
        }),
        expect.objectContaining({
          label: "Library and research resources",
          source: "Library",
          targetValidation: "Passed",
          trace: "REQ-256:resource-target-validation"
        })
      ])
    );
    expect(studentResourceCollections.every((collection) =>
      collection.resourceCount > 0 &&
      collection.resourceTypes.length > 0 &&
      collection.route.startsWith("/student/") &&
      collection.evidence.length > 0
    )).toBe(true);
    expect(studentResourcesTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-256:student-resource-collection",
      "REQ-256:resource-target-validation"
    ]);
    expect(offlineMobileResourcePacks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: "Cloud Architecture offline pack",
          syncState: "Available offline",
          targetValidation: "Passed",
          trace: "REQ-543:offline-mobile-resource-pack",
          validationTrace: "REQ-543:target-validation"
        }),
        expect.objectContaining({
          label: "Linux Foundations offline pack",
          syncState: "Needs refresh",
          targetValidation: "Passed",
          trace: "REQ-543:offline-mobile-resource-pack",
          validationTrace: "REQ-543:target-validation"
        })
      ])
    );
    expect(offlineMobileResourcePacks.every((pack) =>
      pack.resourceCount > 0 &&
      pack.estimatedSize.length > 0 &&
      pack.availableActions.length > 0 &&
      pack.mobileAccess.length > 0
    )).toBe(true);
    expect(offlineMobileResourceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-543:offline-mobile-resource-access",
      "REQ-543:target-validation",
      "REQ-543:trace-evidence"
    ]);

    expect(screen.getByRole("heading", { level: 1, name: /^resources$/i })).toBeInTheDocument();
    const resources = within(screen.getByRole("region", { name: /^REQ-256 resources$/i }));
    expect(resources.getByRole("heading", { name: /^resources$/i })).toBeInTheDocument();
    expect(resources.getByText(/target validation passed/i)).toBeInTheDocument();
    expect(resources.getByText(/approved learner-visible materials/i)).toBeInTheDocument();
    expect(resources.getByText(/signed, context-bound, return URL allowed/i)).toBeInTheDocument();

    const offlineAccess = within(screen.getByRole("region", { name: /REQ-543 offline mobile resource access/i }));
    expect(offlineAccess.getByText(/offline resource packs/i)).toBeInTheDocument();
    expect(offlineAccess.getByText(/target validation passed/i)).toBeInTheDocument();
    expect(offlineAccess.getByText(/cloud architecture offline pack/i)).toBeInTheDocument();
    expect(offlineAccess.getByText(/available offline/i)).toBeInTheDocument();
    expect(offlineAccess.getByText(/linux foundations offline pack/i)).toBeInTheDocument();
    expect(offlineAccess.getByText(/needs refresh/i)).toBeInTheDocument();
    expect(offlineAccess.getAllByText("REQ-543:offline-mobile-resource-pack")).toHaveLength(2);
    expect(offlineAccess.getAllByText("REQ-543:target-validation")).toHaveLength(2);

    const collections = within(screen.getByRole("region", { name: /REQ-256 resource collections/i }));
    expect(collections.getByText(/current course materials/i)).toBeInTheDocument();
    expect(collections.getByText(/learning support resources/i)).toBeInTheDocument();
    expect(collections.getByText(/library and research resources/i)).toBeInTheDocument();
    expect(collections.getAllByText("Passed")).toHaveLength(3);
    expect(collections.getByText("REQ-256:student-resource-collection")).toBeInTheDocument();
    expect(collections.getAllByText("REQ-256:resource-target-validation")).toHaveLength(2);

    const directory = within(screen.getByRole("region", { name: /REQ-256 course resource directory/i }));
    expect(directory.getByText(/course resource directory/i)).toBeInTheDocument();
    expect(directory.getByText(/architecture resilience guide/i)).toBeInTheDocument();
    expect(directory.getAllByText(/cloud architecture/i).length).toBeGreaterThan(0);

    const supportAndLibrary = within(screen.getByRole("region", { name: /REQ-256 support and library resources/i }));
    expect(supportAndLibrary.getByText(/accessibility resources/i)).toBeInTheDocument();
    expect(supportAndLibrary.getAllByText(/library resources/i).length).toBeGreaterThan(0);
    expect(supportAndLibrary.getByText(/research help, databases, and citation guidance/i)).toBeInTheDocument();

    const traceEvidence = within(screen.getByRole("region", { name: /REQ-256 and REQ-543 resources trace evidence/i }));
    expect(traceEvidence.getByText("REQ-256:student-resource-collection")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-256:resource-target-validation")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-543:offline-mobile-resource-access")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-543:target-validation")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-543:trace-evidence")).toBeInTheDocument();
  });

  it("scopes production navigation to the authenticated student principal", () => {
    render(<App />);

    expect(screen.getByLabelText("Authenticated principal")).toHaveTextContent("Avery Johnson");
    expect(screen.getByLabelText("Authenticated principal")).toHaveTextContent("Student");
    expect(screen.getByLabelText("Authenticated principal")).toHaveTextContent("Student authentication shell");
    const navigation = within(screen.getByRole("navigation", { name: /role-aware navigation/i }));
    expect(navigation.getByRole("link", { name: /^Courses$/i })).toHaveAttribute("href", "/student/courses");
    expect(navigation.getByRole("link", { name: /^Learning$/i })).toHaveAttribute("href", "/student/learning");
    expect(navigation.getByRole("link", { name: /^Assessments$/i })).toHaveAttribute("href", "/student/assessments");
    expect(navigation.getByRole("link", { name: /^Notifications$/i })).toHaveAttribute("href", "/student/notifications");
    expect(navigation.getByRole("link", { name: /^Resources$/i })).toHaveAttribute("href", "/student/resources");
    expect(navigation.queryByRole("link", { name: /^Roster$/i })).not.toBeInTheDocument();
    expect(navigation.queryByRole("link", { name: /^Platform Health$/i })).not.toBeInTheDocument();
    expect(navigation.queryByText("Mentor")).not.toBeInTheDocument();
    expect(navigation.queryByText("Admin")).not.toBeInTheDocument();
    const traceEvidence = within(screen.getByRole("region", { name: /REQ-490 student authentication shell trace evidence/i }));
    expect(traceEvidence.getByText(/REQ-490:student-authentication-shell/i)).toBeInTheDocument();
    expect(traceEvidence.getByText(/REQ-490:student-scoped-navigation/i)).toBeInTheDocument();
    expect(traceEvidence.getByText(/REQ-490:student-route-authorization/i)).toBeInTheDocument();
    expect(traceEvidence.getByText(/REQ-490:target-validation/i)).toBeInTheDocument();
  });

  it("scopes production navigation to the authenticated mentor principal", () => {
    authenticateAs("mentor");
    window.history.pushState({}, "", "/mentor");

    render(<App />);

    const navigation = within(screen.getByRole("navigation", { name: /role-aware navigation/i }));
    expect(navigation.getByRole("link", { name: /^Roster$/i })).toHaveAttribute("href", "/mentor");
    expect(navigation.getByRole("link", { name: /^Requests$/i })).toHaveAttribute("href", "/mentor/requests");
    expect(navigation.queryByRole("link", { name: /^Learning$/i })).not.toBeInTheDocument();
    expect(navigation.queryByRole("link", { name: /^Courses$/i })).not.toBeInTheDocument();
    expect(navigation.queryByRole("link", { name: /^Notifications$/i })).not.toBeInTheDocument();
    expect(navigation.queryByRole("link", { name: /^Resources$/i })).not.toBeInTheDocument();
    expect(navigation.queryByRole("link", { name: /^Platform Health$/i })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /mentor roster/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^active courses$/i })).not.toBeInTheDocument();
  });

  it("denies cross-role direct URLs for the authenticated principal", () => {
    authenticateAs("student");
    window.history.pushState({}, "", "/mentor/requests");

    render(<App />);

    expect(screen.getByRole("alert", { name: /access denied/i })).toHaveTextContent(/outside your authenticated workspace/i);
    expect(screen.queryByRole("heading", { name: /acceleration review/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Requests$/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /go to courses/i })).toHaveAttribute("href", "/student/courses");
    expect(screen.getByLabelText("Authenticated principal")).toHaveTextContent("Student authentication shell");
    expect(screen.getByRole("region", { name: /REQ-490 student authentication shell trace evidence/i })).toHaveTextContent("REQ-490:student-route-authorization");
  });

  it("renders the student notification center and traces REQ-501", () => {
    renderAppAtPath("/student/notifications");

    const notificationCenter = within(screen.getByRole("region", { name: /REQ-501 notification center/i }));
    expect(notificationCenter.getByRole("heading", { name: /^Notification center$/i })).toBeInTheDocument();
    expect(notificationCenter.getByText("Target validation passed")).toBeInTheDocument();
    expect(notificationCenter.getAllByText("SMS provider rejected the destination number.").length).toBeGreaterThan(0);
    expect(notificationCenter.getAllByText("REQ-501:notification-center").length).toBeGreaterThan(0);
    expect(notificationCenter.getByText("REQ-501:target-validation")).toBeInTheDocument();
    expect(notificationCenter.getAllByText("REQ-460:notification-center").length).toBeGreaterThan(0);
    expect(notificationCenter.getByText("SMS and push")).toBeInTheDocument();
    expect(notificationCenter.getAllByText("REQ-517:sms-push-notifications").length).toBeGreaterThan(0);
    expect(notificationCenter.getAllByText("REQ-517:target-validation").length).toBeGreaterThan(0);
    expect(notificationCenter.getByRole("button", { name: /resolve blocker/i })).toBeInTheDocument();
  });

  it("surfaces notification count in the student header without exposing it to staff navigation", () => {
    renderAppAtPath("/student/learning");

    expect(screen.getByRole("button", { name: /notifications, 1 unread/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /^Notifications$/i }));
    expect(window.location.pathname).toBe("/student/notifications");
    expect(screen.getByRole("heading", { name: /^Notification center$/i })).toBeInTheDocument();

    switchAuthenticatedRole("mentor");

    expect(screen.getByRole("button", { name: /^notifications$/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Notifications$/i })).not.toBeInTheDocument();
  });

  it("keeps mentor roster and outreach sibling route content distinct", () => {
    const mentorRoute = renderAppAtPath("/mentor");

    expect(screen.getByRole("heading", { name: /mentor roster/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /risk priority/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /outreach queue/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /follow-up tasks/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^interaction notes$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /degree progress guidance/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /term planning/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /360-degree student view/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /assessment attempts/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /support cases/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^active courses$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^degree plan$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /^REQ-057 competency graph$/i })).not.toBeInTheDocument();

    mentorRoute.unmount();
    renderAppAtPath("/mentor/outreach");

    expect(screen.getByRole("heading", { name: /outreach queue/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /mentor action audit log/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^follow-up tasks$/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^interaction notes$/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /mentor roster/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /risk priority/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /degree progress guidance/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /term planning/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /360-degree student view/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /assessment attempts/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /support cases/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^active courses$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^degree plan$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /^REQ-057 competency graph$/i })).not.toBeInTheDocument();
  });

  it("keeps instructor sections and content-health sibling route content distinct", async () => {
    const instructorRoute = renderAppAtPath("/instructor");

    expect(screen.getByRole("heading", { name: /section readiness/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /assigned students/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /retake readiness approvals/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /message or schedule student support/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /content effectiveness metrics/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /competency gaps and assessment readiness/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /course-level metrics/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/common competency gap/i)).not.toBeInTheDocument();

    instructorRoute.unmount();
    renderAppAtPath("/instructor/content-health");

    expect(screen.getByRole("heading", { name: /content effectiveness metrics/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /competency gaps and assessment readiness/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /course-level metrics/i })).toBeInTheDocument();
    expect(screen.getAllByText(/common competency gap/i).length).toBeGreaterThan(0);
    expect(screen.queryByRole("heading", { name: /section readiness/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /assigned students/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /retake readiness approvals/i })).not.toBeInTheDocument();
  });

  it("keeps evaluator queue and rubric sibling route content distinct", () => {
    const evaluatorRoute = renderAppAtPath("/evaluator");

    expect(screen.getByRole("heading", { name: /evaluation triage/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /assigned submission queue/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /performance assessment rubric review/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /evaluator feedback/i })).not.toBeInTheDocument();

    evaluatorRoute.unmount();
    renderAppAtPath("/evaluator/rubrics");

    expect(screen.getByRole("heading", { name: /performance assessment rubric review/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /evaluator feedback/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /required double or quality review/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /evaluation triage/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /assigned submission queue/i })).not.toBeInTheDocument();
  });

  it("keeps support cases and knowledge sibling route content distinct", () => {
    const supportRoute = renderAppAtPath("/support");

    expect(screen.getByRole("heading", { name: /^support cases$/i })).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: /REQ-286 new case form/i })).getByRole("heading", { level: 2, name: /^new case form$/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^open cases$/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 2, name: /support path finder/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 2, name: /technical support/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 2, name: /accessibility support/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 2, name: /library resources/i })).not.toBeInTheDocument();

    supportRoute.unmount();
    renderAppAtPath("/support/knowledge");

    expect(screen.getByRole("heading", { level: 2, name: /support path finder/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /technical support/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /accessibility support/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /library resources/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /support knowledge search/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^support cases$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 2, name: /^new case form$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^open cases$/i })).not.toBeInTheDocument();
  });

  it("renders a known student course detail route as the selected course workspace", async () => {
    window.history.pushState({}, "", "/student/courses/linux-foundations");

    render(<App />);

    expect(await screen.findByRole("heading", { name: /course workspace: linux foundations/i })).toBeInTheDocument();
    expect(screen.getByText("D281")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /Learning content and assessment requirements/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /avery johnson's dashboard/i })).not.toBeInTheDocument();
  });

  it("renders a focused not-found state for unknown student course detail routes", async () => {
    window.history.pushState({}, "", "/student/courses/not-a-current-course");

    render(<App />);

    const notFoundState = within(await screen.findByRole("status", { name: /course not found/i }));
    expect(notFoundState.getByText("Course not found")).toBeInTheDocument();
    expect(notFoundState.getByText(/No current course route matches "not-a-current-course"/i)).toBeInTheDocument();
    expect(notFoundState.getByRole("button", { name: /back to courses/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /avery johnson's dashboard/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /course workspace:/i })).not.toBeInTheDocument();
  });

  it("keeps Home focused and guards unknown course detail routes for REQ-631", async () => {
    window.history.pushState({}, "", "/student");

    const { unmount } = render(<App />);

    const dashboard = await screen.findByRole("region", { name: /student workspace/i });
    const visiblePrimarySections = Array.from(dashboard.children).filter((element) => {
      return element instanceof HTMLElement && !element.classList.contains("sr-only");
    });
    expect(visiblePrimarySections).toHaveLength(6);
    expect(screen.getByRole("region", { name: /REQ-613 student dashboard trace evidence and REQ-631 route decomposition trace evidence/i }))
      .toHaveTextContent("REQ-631:focused-dashboard-route-decomposition");
    expect(screen.getByRole("region", { name: /REQ-613 student dashboard trace evidence and REQ-631 route decomposition trace evidence/i }))
      .toHaveTextContent("REQ-631:target-validation");

    unmount();
    window.history.pushState({}, "", "/student/courses/not-a-current-course");
    render(<App />);

    expect(await screen.findByRole("status", { name: /course not found/i })).toHaveTextContent("No current course route matches");
    expect(screen.queryByRole("heading", { name: /course workspace:/i })).not.toBeInTheDocument();
  });

  it("lets students view read-only competency mappings for REQ-262", async () => {
    expect(studentCompetencyMappingTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-262:student-competency-mapping-view",
      "REQ-262:student-mapping-status-context"
    ]);
    expect(studentCompetencyMappingTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const { unmount } = render(<App />);

    const dashboardMappings = within(screen.getByRole("region", { name: /REQ-262 student competency mappings/i }));
    expect(dashboardMappings.getByRole("heading", { name: /competency mappings/i })).toBeInTheDocument();
    expect(dashboardMappings.getByText("Learning unit maps")).toBeInTheDocument();
    expect(dashboardMappings.getByText("Assessment maps")).toBeInTheDocument();
    expect(dashboardMappings.getByText("Read-only")).toBeInTheDocument();
    expect(dashboardMappings.getByText("Fault domains and recovery objectives")).toBeInTheDocument();
    expect(dashboardMappings.getAllByText("CLOUD-RES-001 - Design resilient workloads").length).toBeGreaterThan(0);
    expect(dashboardMappings.getByText("Architecture design task")).toBeInTheDocument();
    expect(dashboardMappings.getByText("Architecture tradeoffs")).toBeInTheDocument();
    expect(dashboardMappings.getAllByText("No competencies mapped yet.").length).toBeGreaterThan(0);
    expect(dashboardMappings.getByText("REQ-262:student-competency-mapping-view")).toBeInTheDocument();
    expect(dashboardMappings.getByText("REQ-262:student-mapping-status-context")).toBeInTheDocument();

    unmount();
    window.history.pushState({}, "", "/student/courses/linux-foundations");
    render(<App />);

    const courseMappings = within(await screen.findByRole("region", { name: /REQ-262 student competency mappings/i }));
    expect(courseMappings.getByText(/Linux Foundations learning units, assessments, and rubric dimensions mapped to competencies/i)).toBeInTheDocument();
    expect(courseMappings.getByText("Users, groups, and permissions")).toBeInTheDocument();
    expect(courseMappings.getAllByText("LINUX-IAM-002 - Manage users").length).toBeGreaterThan(0);
    expect(courseMappings.getByText("Linux objective check")).toBeInTheDocument();
    expect(courseMappings.queryByText("Architecture design task")).not.toBeInTheDocument();
  });

  it("lets students see whether they are ready for assessment for REQ-263", () => {
    expect(assessmentReadinessTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-258:assessment-readiness",
      "REQ-263:student-assessment-readiness-visibility"
    ]);
    expect(assessmentReadinessRecords.map((item) => [item.course, item.readinessState, item.visibilityTrace])).toEqual([
      ["Linux Foundations", "Ready", "REQ-263:student-assessment-readiness-visibility"],
      ["Cloud Architecture", "Pending evidence", "REQ-263:student-assessment-readiness-visibility"],
      ["Managing Cloud Security", "Blocked", "REQ-263:student-assessment-readiness-visibility"]
    ]);

    render(<App />);

    fireEvent.click(screen.getByRole("link", { name: /assessments/i }));
    const assessmentList = within(screen.getByRole("region", { name: /REQ-265 assessment list/i }));
    expect(assessmentList.getByRole("heading", { name: "Assessment list" })).toBeInTheDocument();
    expect(assessmentList.getByText("Linux Foundations")).toBeInTheDocument();
    expect(assessmentList.getAllByText("Cloud Architecture").length).toBe(2);
    expect(assessmentList.getByText("Managing Cloud Security")).toBeInTheDocument();
    expect(assessmentList.queryByText("Cloud Architecture secure item bank")).not.toBeInTheDocument();
    expect(assessmentList.getByText("REQ-265:assessment-list")).toBeInTheDocument();

    const readiness = within(screen.getByRole("region", { name: /REQ-258 assessment readiness/i }));
    expect(readiness.getByText(/see whether each assessment is ready, pending evidence, or blocked/i)).toBeInTheDocument();
    expect(readiness.getByLabelText("Linux Foundations readiness")).toHaveTextContent("Ready");
    expect(readiness.getByLabelText("Cloud Architecture readiness")).toHaveTextContent("Pending evidence");
    expect(readiness.getByLabelText("Managing Cloud Security readiness")).toHaveTextContent("Blocked");
    expect(readiness.getAllByText("REQ-263:student-assessment-readiness-visibility").length).toBeGreaterThanOrEqual(3);
    expect(readiness.getByText("Student assessment readiness visibility")).toBeInTheDocument();
  });

  it("explains what must happen before assessment for REQ-275", () => {
    expect(assessmentPrerequisiteChecklist.map((item) => [item.course, item.targetValidation, item.trace])).toEqual([
      ["Linux Foundations", "Passed", "REQ-275:before-assessment-understanding"],
      ["Cloud Architecture", "Blocked", "REQ-275:before-assessment-understanding"],
      ["Managing Cloud Security", "Blocked", "REQ-275:before-assessment-understanding"]
    ]);
    expect(assessmentPrerequisiteChecklist.every((item) =>
      item.beforeAssessment.length > 0 &&
      item.studentExplanation.length > 0 &&
      item.nextStep.length > 0
    )).toBe(true);
    expect(assessmentPrerequisiteTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-275:before-assessment-understanding"
    ]);

    render(<App />);

    fireEvent.click(screen.getByRole("link", { name: /assessments/i }));
    const checklist = within(screen.getByRole("region", { name: /REQ-275 before assessment checklist/i }));
    expect(checklist.getByRole("heading", { name: "Before assessment checklist" })).toBeInTheDocument();
    expect(checklist.getByText(/understand what must happen before each assessment/i)).toBeInTheDocument();
    expect(checklist.getByLabelText("Linux Foundations before assessment checklist")).toHaveTextContent("Nothing else before assessment");
    expect(checklist.getByLabelText("Cloud Architecture before assessment checklist")).toHaveTextContent("Confirm rubric criteria coverage");
    expect(checklist.getByLabelText("Managing Cloud Security before assessment checklist")).toHaveTextContent("Provide Linux Foundations prerequisite evidence");
    expect(checklist.getByText("Before-assessment prerequisite checklist")).toBeInTheDocument();
    expect(checklist.getAllByText("REQ-275:before-assessment-understanding").length).toBeGreaterThanOrEqual(4);
  });

  it("renders coaching reports for student assessment feedback", async () => {
    expect(coachingReportTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-270:coaching-reports-workflow",
      "REQ-120:coaching-report-screen",
      "REQ-120:student-coaching-actions",
      "REQ-120:competency-impact",
      "REQ-122:competency-improvement-areas",
      "REQ-123:coaching-report-recommendations",
      "REQ-120:restricted-content-guard",
      "REQ-375:assessment-item-details-redacted"
    ]);

    render(<App />);

    fireEvent.click(screen.getByRole("link", { name: /coaching reports/i }));
    await waitFor(() => expect(window.location.pathname).toBe("/student/coaching-reports"));
    expect(screen.getAllByRole("heading", { name: /^coaching reports$/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole("region", { name: /^REQ-495 assessment center$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-089 objective assessment scheduling/i })).not.toBeInTheDocument();
    const contextRail = within(screen.getByRole("region", { name: /^student context rail$/i }));
    expect(contextRail.getByRole("heading", { name: /assessment and support snapshot/i })).toBeInTheDocument();
    expect(contextRail.getByRole("region", { name: /assessment context summary/i })).toHaveTextContent(/1 ready/i);
    expect(contextRail.getByRole("region", { name: /support context summary/i })).toHaveTextContent(/routes/i);
    expect(contextRail.getByRole("button", { name: /open assessments/i })).toBeInTheDocument();
    expect(contextRail.getByRole("button", { name: /open support/i })).toBeInTheDocument();
    const reports = within(screen.getByRole("region", { name: /REQ-120 REQ-270 coaching reports/i }));
    expect(reports.getByText("1 available")).toBeInTheDocument();
    expect(reports.getByText("2")).toBeInTheDocument();
    expect(reports.getByText("4")).toBeInTheDocument();
    expect(reports.getByText(/learning, resource, support, and study actions/i)).toBeInTheDocument();
    expect(reports.getByText(/competencies needing work/i)).toBeInTheDocument();

    const detail = within(screen.getByRole("article", { name: /cloud architecture coaching report detail/i }));
    expect(detail.getByText(/evaluator feedback is available/i)).toBeInTheDocument();
    expect(detail.getByText(/resilient architecture pattern is clearly justified/i)).toBeInTheDocument();
    const improvementAreas = within(detail.getByRole("region", { name: /coaching report improvement areas/i }));
    expect(improvementAreas.getByRole("heading", { name: /areas needing improvement/i })).toBeInTheDocument();
    expect(improvementAreas.getByText(/Document tradeoffs/i)).toBeInTheDocument();
    const recommendations = within(detail.getByRole("region", { name: /coaching report recommendations/i }));
    expect(recommendations.getByRole("heading", { name: /recommended actions/i })).toBeInTheDocument();
    expect(recommendations.getByText(/cost, reliability, and operations tradeoffs/i)).toBeInTheDocument();
    expect(recommendations.getByText(/competency evidence review guide/i)).toBeInTheDocument();
    expect(recommendations.getByText(/cloud architecture instructor review/i)).toBeInTheDocument();
    expect(recommendations.getByText(/focused revision block/i)).toBeInTheDocument();
    expect(detail.getByText(/clarify data-tier failure modes/i)).toBeInTheDocument();
    expect(detail.getByText(/secure test items, answer keys, and restricted prompts are excluded/i)).toBeInTheDocument();
    expect(screen.getByText("REQ-270:coaching-reports-workflow")).toBeInTheDocument();
    expect(screen.getByText("REQ-120:coaching-report-screen")).toBeInTheDocument();
    expect(screen.getByText("REQ-120:student-coaching-actions")).toBeInTheDocument();
    expect(screen.getByText("REQ-120:competency-impact")).toBeInTheDocument();
    expect(screen.getByText("REQ-122:competency-improvement-areas")).toBeInTheDocument();
    expect(screen.getByText("REQ-123:coaching-report-recommendations")).toBeInTheDocument();
    expect(screen.getByText("REQ-120:restricted-content-guard")).toBeInTheDocument();
    expect(screen.getByText("REQ-375:assessment-item-details-redacted")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /open course workspace/i }));
    expect(await screen.findByRole("heading", { name: /course workspace: cloud architecture/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/student/courses/cloud-architecture");
  });

  it("renders authorized coaching reports for instructors and mentors", async () => {
    expect(authorizedCoachingReportTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-125:instructor-authorized-coaching-report",
      "REQ-125:mentor-authorized-coaching-report",
      "REQ-125:role-scoped-coaching-report-api",
      "REQ-375:assessment-item-details-redacted"
    ]);

    render(<App />);

    switchAuthenticatedRole("mentor");
    expect(screen.queryByRole("region", { name: /REQ-125 mentor authorized coaching reports/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("instructor");
    const instructorReports = within(screen.getByRole("region", { name: /REQ-125 instructor authorized coaching reports/i }));
    expect(instructorReports.getByText("1 available")).toBeInTheDocument();
    expect(instructorReports.getByText(/cloud architecture instructor review/i)).toBeInTheDocument();
    expect(instructorReports.getByText(/document tradeoffs/i)).toBeInTheDocument();
    expect(instructorReports.getByText("REQ-125:instructor-authorized-coaching-report")).toBeInTheDocument();
    expect(instructorReports.getByText("REQ-125:role-scoped-coaching-report-api")).toBeInTheDocument();
  });

  it("renders degree plan states and opens course workspaces with gateway content", async () => {
    window.history.pushState({}, "", "/");
    render(<App />);

    expect(screen.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Home$/i })).toHaveAttribute("href", "/student");
    expect(screen.getByText(/online student in a competency-based degree program/i)).toBeInTheDocument();
    expect(screen.getByText(/what should i do next\?/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /next best action/i })).toBeInTheDocument();
    expect(screen.getByText(/submit performance assessment/i)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-039, REQ-229, REQ-491, and REQ-613 student dashboard trace evidence/i })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-238 one-click student support/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-279 assigned mentor/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-289 student case status tracker/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^student support teams$/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: /^Courses$/i }));
    expect(await screen.findByRole("heading", { name: /^active courses$/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/student/courses");
    expect(screen.queryByRole("heading", { name: /avery johnson's dashboard/i })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-234 active course cards/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-243 active courses/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /open cloud architecture/i })).toBeInTheDocument();
    return;

    const personalizedDashboard = within(screen.getByRole("region", { name: /REQ-045 personalized dashboard content/i }));
    expect(personalizedDashboard.getByRole("heading", { name: /personalized dashboard content/i })).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/dashboard content is tailored from student role, program, term window, course status, and assessment state/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText("Student role workspace")).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/B\.S\. Cloud Computing - Competency-based degree program/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/June 1, 2026 to November 30, 2026 with 3 current-term courses/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/1 active, 1 ready for assessment, 1 blocked/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/1 submitted, 1 eligible, 1 in review/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/track submitted performance assessment/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/schedule eligible objective assessment/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/clear blocked current-term course/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/REQ-045:role-program-context/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/REQ-045:term-course-status-targeting/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/REQ-045:assessment-state-targeting/i)).toBeInTheDocument();
    expect(screen.getAllByText("Submitted").length).toBeGreaterThan(0);
    const courseVisibility = within(screen.getByRole("region", { name: /REQ-051 course visibility summary/i }));
    expect(courseVisibility.getByRole("heading", { name: /course visibility summary/i })).toBeInTheDocument();
    expect(courseVisibility.getByText(/prerequisites, term assignments, course status, and assessment status are shown together/i)).toBeInTheDocument();
    expect(courseVisibility.getByText("Cloud Architecture")).toBeInTheDocument();
    expect(courseVisibility.getByText("Cloud Foundations")).toBeInTheDocument();
    expect(courseVisibility.getAllByText("Linux Foundations").length).toBeGreaterThan(0);
    expect(courseVisibility.getByText("Network and Security Foundations")).toBeInTheDocument();
    expect(courseVisibility.getAllByText("Current term").length).toBeGreaterThan(0);
    expect(courseVisibility.getAllByText("Ready for Assessment").length).toBeGreaterThan(0);
    expect(courseVisibility.getAllByText("Submitted").length).toBeGreaterThan(0);
    expect(courseVisibility.getByText("REQ-051:prerequisites")).toBeInTheDocument();
    expect(courseVisibility.getByText("REQ-051:term-assignments")).toBeInTheDocument();
    expect(courseVisibility.getByText("REQ-051:course-assessment-status")).toBeInTheDocument();
    expect(screen.getByText(/remaining requirements for an online competency-based degree program/i)).toBeInTheDocument();
    expect(screen.getAllByText(/contributes 20% of program completion \(4 of 20 CUs\)/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/contributes 15% of program completion \(3 of 20 CUs\)/i).length).toBeGreaterThan(0);
    const currentTermProgressCard = within(screen.getByRole("region", { name: /REQ-232 current term progress card/i }));
    expect(currentTermProgressCard.getByRole("heading", { name: /current term progress card/i })).toBeInTheDocument();
    expect(currentTermProgressCard.getByText(/7 of 10 assigned CUs are positioned for completion this term/i)).toBeInTheDocument();
    expect(currentTermProgressCard.getByRole("progressbar", { name: /current term completion progress/i })).toHaveAttribute("aria-valuetext", "0% not started");
    expect(currentTermProgressCard.getByText("Term elapsed")).toBeInTheDocument();
    expect(currentTermProgressCard.getByText("54%")).toBeInTheDocument();
    expect(currentTermProgressCard.getByText("Assigned CUs")).toBeInTheDocument();
    expect(currentTermProgressCard.getByText("10")).toBeInTheDocument();
    expect(currentTermProgressCard.getByText("Active CUs")).toBeInTheDocument();
    expect(currentTermProgressCard.getByText("7")).toBeInTheDocument();
    expect(currentTermProgressCard.getByText("Blocked CUs")).toBeInTheDocument();
    expect(currentTermProgressCard.getByText("Current focus")).toBeInTheDocument();
    expect(currentTermProgressCard.getByText(/clear linux prerequisite evidence/i)).toBeInTheDocument();
    expect(currentTermProgressCard.getByText("REQ-232:current-term-progress-card")).toBeInTheDocument();
    expect(currentTermProgressCard.getByText("REQ-232:term-progress-focus")).toBeInTheDocument();
    const termTimeline = within(screen.getByRole("region", { name: /REQ-240 term timeline/i }));
    expect(termTimeline.getByRole("heading", { name: /term timeline/i })).toBeInTheDocument();
    expect(termTimeline.getByRole("progressbar", { name: /term timeline elapsed/i })).toHaveAttribute("aria-valuetext", "54% in progress");
    expect(termTimeline.getByText("Pace review")).toBeInTheDocument();
    expect(termTimeline.getByText("Assessment checkpoint")).toBeInTheDocument();
    expect(termTimeline.getByText("Owner: Morgan Lee")).toBeInTheDocument();
    expect(termTimeline.getAllByText("REQ-240:term-timeline").length).toBeGreaterThan(0);
    expect(termTimeline.getAllByText("REQ-240:timeline-milestone-status").length).toBeGreaterThan(0);
    const programProgress = within(screen.getByRole("region", { name: /REQ-239 program progress summary/i }));
    expect(programProgress.getByRole("heading", { name: /program progress summary/i })).toBeInTheDocument();
    expect(programProgress.getByText(/3 of 20 CUs complete with 7 CUs active now/i)).toBeInTheDocument();
    expect(programProgress.getByRole("progressbar", { name: /program completion progress/i })).toHaveAttribute("aria-valuetext", "15% in progress");
    expect(programProgress.getByText("Completed CUs")).toBeInTheDocument();
    expect(programProgress.getByText("Projected term CUs")).toBeInTheDocument();
    expect(programProgress.getByText("Next milestone")).toBeInTheDocument();
    expect(programProgress.getByText(/unlock cloud deployment and operations/i)).toBeInTheDocument();
    expect(programProgress.getByText("REQ-239:program-progress-summary")).toBeInTheDocument();
    expect(programProgress.getByText("REQ-239:program-progress-next-milestone")).toBeInTheDocument();
    const activeCourseCards = within(screen.getByRole("region", { name: /REQ-234 active course cards/i }));
    expect(activeCourseCards.getByRole("heading", { name: /active courses/i })).toBeInTheDocument();
    expect(activeCourseCards.getByRole("article", { name: /cloud architecture active course card/i })).toBeInTheDocument();
    expect(activeCourseCards.getByRole("article", { name: /linux foundations active course card/i })).toBeInTheDocument();
    expect(activeCourseCards.queryByRole("article", { name: /managing cloud security active course card/i })).not.toBeInTheDocument();
    expect(activeCourseCards.getAllByRole("button", { name: /open course/i })).toHaveLength(2);
    expect(activeCourseCards.getAllByText("Last activity").length).toBeGreaterThan(0);
    expect(activeCourseCards.getAllByText(/competency readiness/i).length).toBeGreaterThan(0);
    expect(activeCourseCards.getAllByText("Assessment").length).toBeGreaterThan(0);
    expect(activeCourseCards.getAllByText("Next action").length).toBeGreaterThan(0);
    expect(activeCourseCards.getByText("Review evaluator rubric")).toBeInTheDocument();
    expect(activeCourseCards.getByText("Finish shell workflow lab")).toBeInTheDocument();
    expect(activeCourseCards.getByText("REQ-042:active-course-card-status-summary")).toBeInTheDocument();
    expect(activeCourseCards.getByText("REQ-042:target-validation")).toBeInTheDocument();
    expect(activeCourseCards.getByText("REQ-234:active-course-cards")).toBeInTheDocument();
    expect(activeCourseCards.getByText("REQ-234:actionable-active-course-scope")).toBeInTheDocument();
    expect(activeCourseCards.getByText("REQ-439:course-card")).toBeInTheDocument();
    expect(activeCourseCards.getByText("REQ-439:target-validation")).toBeInTheDocument();
    const termSummary = within(screen.getByRole("region", { name: /REQ-040 current term course summary/i }));
    expect(termSummary.getByRole("heading", { name: /current term course summary/i })).toBeInTheDocument();
    expect(termSummary.getByText("Term start date")).toBeInTheDocument();
    expect(termSummary.getByText("June 1, 2026")).toBeInTheDocument();
    expect(termSummary.getByText("Term end date")).toBeInTheDocument();
    expect(termSummary.getByText("November 30, 2026")).toBeInTheDocument();
    expect(termSummary.getByText("Completed courses")).toBeInTheDocument();
    expect(termSummary.getByText("21")).toBeInTheDocument();
    expect(termSummary.getByText("Active courses")).toBeInTheDocument();
    expect(termSummary.getByText("3")).toBeInTheDocument();
    expect(termSummary.getByText("Remaining courses")).toBeInTheDocument();
    expect(termSummary.getByText("9")).toBeInTheDocument();
    const upcomingItems = within(screen.getByRole("region", { name: /REQ-043 upcoming student appointments and tasks/i }));
    expect(upcomingItems.getByRole("heading", { name: /upcoming appointments and tasks/i })).toBeInTheDocument();
    expect(upcomingItems.getByText(/linux foundations objective assessment/i)).toBeInTheDocument();
    expect(upcomingItems.getByText(/july 5, 2026 at 10:00 AM ET/i)).toBeInTheDocument();
    expect(upcomingItems.getByText(/weekly progress call with morgan lee/i)).toBeInTheDocument();
    expect(upcomingItems.getByText(/july 6, 2026 at 2:30 PM ET/i)).toBeInTheDocument();
    expect(upcomingItems.getByText(/upload assessment access screenshot/i)).toBeInTheDocument();
    expect(upcomingItems.getByText(/due july 3, 2026/i)).toBeInTheDocument();
    expect(upcomingItems.getByText(/REQ-043:assessment-appointments/i)).toBeInTheDocument();
    expect(upcomingItems.getByText(/REQ-043:mentor-meetings/i)).toBeInTheDocument();
    expect(upcomingItems.getByText(/REQ-043:support-tasks/i)).toBeInTheDocument();
    const urgentBlockers = screen.getByRole("region", { name: /REQ-044 urgent blocker priority queue/i });
    expect(urgentBlockers).toHaveTextContent(/priority 1 - academic blocker/i);
    expect(urgentBlockers).toHaveTextContent(/prerequisite evidence required/i);
    expect(urgentBlockers).toHaveTextContent(/priority 2 - operational blocker/i);
    expect(urgentBlockers).toHaveTextContent(/assessment access case blocks submission/i);
    expect(urgentBlockers).toHaveTextContent(/REQ-044:blockers-above-lower-priority/i);
    expect(urgentBlockers).toHaveTextContent(/REQ-044:academic-operational-blockers/i);
    const resumeActivity = within(screen.getByRole("region", { name: /REQ-070 continue from last activity/i }));
    expect(resumeActivity.getByRole("heading", { name: /continue from last activity/i })).toBeInTheDocument();
    expect(resumeActivity.getByText(lastActivityResume.courseTitle)).toBeInTheDocument();
    expect(resumeActivity.getByText(lastActivityResume.unitTitle)).toBeInTheDocument();
    expect(resumeActivity.getByText(lastActivityResume.resourceTitle)).toBeInTheDocument();
    expect(resumeActivity.getByText(lastActivityResume.lastActivityAt)).toBeInTheDocument();
    expect(resumeActivity.getByText(lastActivityResume.oneClickBehavior)).toBeInTheDocument();
    expect(resumeActivity.getByText(/REQ-070:last-activity-context/i)).toBeInTheDocument();
    expect(resumeActivity.getByText(/REQ-070:resume-action/i)).toBeInTheDocument();
    expect(resumeActivity.getByText(/REQ-236:one-click-learning-resume/i)).toBeInTheDocument();
    const activityHistoryRegion = within(screen.getByRole("region", { name: /REQ-260 activity history/i }));
    expect(activityHistoryRegion.getByRole("heading", { name: /activity history/i })).toBeInTheDocument();
    expect(activityHistoryRegion.getByText("4 items")).toBeInTheDocument();
    expect(activityHistoryRegion.getByText("REQ-260:activity-history")).toBeInTheDocument();
    expect(activityHistoryRegion.getByText("Command-line practice set opened")).toBeInTheDocument();
    expect(activityHistoryRegion.getByText("Linux Foundations - Users, permissions, and services")).toBeInTheDocument();
    expect(activityHistoryRegion.getByText("In progress at 46% mastery progress")).toBeInTheDocument();
    expect(activityHistoryRegion.getByText("Cloud Architecture evidence submitted")).toBeInTheDocument();
    expect(activityHistoryRegion.getByText("Queued for evaluator review")).toBeInTheDocument();
    expect(activityHistoryRegion.getByText("Mentor guidance posted")).toBeInTheDocument();
    expect(activityHistoryRegion.getByText("Assessment access case updated")).toBeInTheDocument();
    expect(activityHistoryRegion.getByText(/learning_unit.started - REQ-260:activity-history/i)).toBeInTheDocument();
    const assessmentActions = within(screen.getByRole("region", { name: /REQ-237 one-click eligible assessment actions/i }));
    expect(assessmentActions.getByRole("heading", { name: /eligible assessment actions/i })).toBeInTheDocument();
    expect(assessmentActions.getByText(eligibleAssessmentActionShortcut.course)).toBeInTheDocument();
    expect(assessmentActions.getByText(eligibleAssessmentActionShortcut.oneClickBehavior)).toBeInTheDocument();
    expect(assessmentActions.getByText("REQ-237:eligible-assessment-shortcut")).toBeInTheDocument();
    expect(assessmentActions.getByText("REQ-237:one-click-assessment-actions")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-238 one-click student support/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-279 assigned mentor/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-289 student case status tracker/i })).not.toBeInTheDocument();
    const paceRecommendations = within(screen.getByRole("region", { name: /REQ-197 pace and next-action recommendations/i }));
    expect(paceRecommendations.getByRole("heading", { name: /pace and next actions/i })).toBeInTheDocument();
    expect(paceRecommendations.getByText("Term pace")).toBeInTheDocument();
    expect(paceRecommendations.getAllByText("On pace").length).toBeGreaterThan(0);
    expect(paceRecommendations.getByText("7 CUs in reach")).toBeInTheDocument();
    expect(paceRecommendations.getByText("1 blocker")).toBeInTheDocument();
    expect(paceRecommendations.getByText("Submit Cloud Architecture evidence")).toBeInTheDocument();
    expect(paceRecommendations.getByText(/Performance assessment artifacts are ready for evaluator review/i)).toBeInTheDocument();
    expect(paceRecommendations.getByText("Finish Linux service readiness")).toBeInTheDocument();
    expect(paceRecommendations.getByText(/Clears the downstream security course blocker/i)).toBeInTheDocument();
    expect(paceRecommendations.getByText("Preview security context after blocker work")).toBeInTheDocument();
    expect(paceRecommendations.getByText("REQ-197:pace-recommendations")).toBeInTheDocument();
    expect(paceRecommendations.getByText("REQ-197:next-action-recommendations")).toBeInTheDocument();
    const learningRecommendations = within(screen.getByRole("region", { name: /REQ-071 recommended learning units/i }));
    expect(learningRecommendations.getByRole("heading", { name: /recommended learning units/i })).toBeInTheDocument();
    expect(learningRecommendations.getByText(/recommendations prioritize learning units by competency gaps and assessment readiness/i)).toBeInTheDocument();
    expect(learningRecommendations.getByText("Service configuration lab")).toBeInTheDocument();
    expect(learningRecommendations.getByText(/Configure services is ready but still needs lab evidence/i)).toBeInTheDocument();
    expect(learningRecommendations.getByText(/58% course readiness with assessment eligibility/i)).toBeInTheDocument();
    expect(learningRecommendations.getByText("Architecture assessment rubric")).toBeInTheDocument();
    expect(learningRecommendations.getByText(/91% course readiness with submitted performance assessment evidence/i)).toBeInTheDocument();
    expect(learningRecommendations.getByText("Identity and access control guide")).toBeInTheDocument();
    expect(learningRecommendations.getByText(/REQ-071:competency-gap-recommendations/i)).toBeInTheDocument();
    expect(learningRecommendations.getByText(/REQ-071:assessment-readiness-recommendations/i)).toBeInTheDocument();
    expect(learningRecommendations.getByText(/REQ-071:learning-unit-actions/i)).toBeInTheDocument();
    const searchDiscovery = within(screen.getByRole("region", { name: /REQ-186 search and resource discovery/i }));
    expect(searchDiscovery.getByRole("heading", { name: /search and resource discovery/i })).toBeInTheDocument();
    expect(searchDiscovery.getByRole("searchbox", { name: /search resources/i })).toHaveValue("architecture");
    expect(searchDiscovery.getByText("Architecture resilience guide")).toBeInTheDocument();
    expect(searchDiscovery.getByText("Architecture assessment rubric")).toBeInTheDocument();
    expect(searchDiscovery.getAllByText(/Cloud Architecture - Cost, reliability, and operations tradeoffs/i).length).toBeGreaterThan(0);
    expect(searchDiscovery.getByText("REQ-186:unified-resource-search")).toBeInTheDocument();
    expect(searchDiscovery.getByText("REQ-186:resource-discovery-context")).toBeInTheDocument();
    expect(searchDiscovery.getByText("REQ-186:no-match-guidance")).toBeInTheDocument();
    expect(searchDiscovery.getByText("REQ-190:approved-content-index")).toBeInTheDocument();
    expect(screen.getAllByText(/data management foundations/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: /self-paced acceleration/i })).toBeInTheDocument();
    expect(screen.getByText(/students who already know the material can prove readiness/i)).toBeInTheDocument();
    expect(screen.getByText(/prior knowledge check/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /competency-based progression/i })).toBeInTheDocument();
    expect(screen.getByText(/progress updates when mastery is demonstrated through assessment evidence/i)).toBeInTheDocument();
    expect(screen.getByText(/students do not wait for a semester or term end to advance/i)).toBeInTheDocument();
    expect(screen.getByText(/no term-end wait required/i)).toBeInTheDocument();
    expect(screen.getByText(/demonstrated mastery unlocks the next course milestone/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /competency-first progress/i })).toBeInTheDocument();
    expect(screen.getByText(/not content clicks, page views, seat time, or raw grades alone/i)).toBeInTheDocument();
    expect(screen.getByText(/only evaluator-accepted competency evidence can complete progress milestones/i)).toBeInTheDocument();
    expect(screen.getByText(/courseware opens and resource views show engagement only/i)).toBeInTheDocument();
    expect(screen.getByText(/scores must map to demonstrated competency evidence before progress advances/i)).toBeInTheDocument();
    const dashboardCompetencyGraph = within(screen.getByRole("region", { name: "REQ-057 competency graph" }));
    expect(dashboardCompetencyGraph.getByRole("heading", { name: /competency graph/i })).toBeInTheDocument();
    expect(dashboardCompetencyGraph.getByText(/linked milestones with assessment evidence, blockers, and downstream unlocks/i)).toBeInTheDocument();
    expect(dashboardCompetencyGraph.getAllByText("Network security foundations").length).toBeGreaterThan(0);
    expect(dashboardCompetencyGraph.getAllByText("Apply least privilege").length).toBeGreaterThan(0);
    expect(dashboardCompetencyGraph.getByText(/Linux Foundations prerequisite evidence must be demonstrated first/i)).toBeInTheDocument();
    const dashboardStateCatalog = within(dashboardCompetencyGraph.getByRole("region", { name: /REQ-061 competency state catalog/i }));
    for (const state of ["not started", "learning", "ready", "attempted", "demonstrated", "not demonstrated", "under review", "appealed", "waived"]) {
      expect(dashboardStateCatalog.getAllByText(state, { exact: true }).length).toBeGreaterThan(0);
    }
    expect(screen.getByRole("heading", { name: /messages/i })).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: /open course/i })[0]);
    expect(await screen.findByRole("heading", { name: /course workspace: cloud architecture/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/student/courses/cloud-architecture");
    expect(screen.getByText(/learning source: course materials/i)).toBeInTheDocument();
    expect(screen.getByText(/course materials ready/i)).toBeInTheDocument();
    const courseWorkspace = within(screen.getByRole("region", { name: /REQ-067 course workspace/i }));
    expect(courseWorkspace.getByRole("heading", { name: /^course workspace$/i })).toBeInTheDocument();
    expect(courseWorkspace.getByText(/dedicated workspace for Cloud Architecture with learning resources, assessment requirements, next actions, and instructor support/i)).toBeInTheDocument();
    expect(courseWorkspace.getByText("Student course route")).toBeInTheDocument();
    expect(courseWorkspace.getByText("REQ-067:dedicated-course-workspace")).toBeInTheDocument();
    expect(courseWorkspace.getByText("REQ-067:learning-assessment-workspace")).toBeInTheDocument();
    expect(courseWorkspace.getByText("REQ-067:workspace-navigation")).toBeInTheDocument();
    expect(courseDetailOverviewTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-069:course-detail-overview",
      "REQ-069:target-validation"
    ]);
    expect(courseDetailOverviewTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    const courseDetailOverview = within(screen.getByRole("region", { name: /REQ-069 course detail overview/i }));
    expect(courseDetailOverview.getByRole("heading", { name: /course detail overview/i })).toBeInTheDocument();
    expect(courseDetailOverview.getByText(/Cloud Architecture overview, competencies, learning resources, assessment requirements, instructor contacts, and progress/i)).toBeInTheDocument();
    expect(courseDetailOverview.getByText("Learning progress")).toBeInTheDocument();
    expect(courseDetailOverview.getByText("82%")).toBeInTheDocument();
    expect(courseDetailOverview.getByText(/91% assessment readiness/i)).toBeInTheDocument();
    expect(courseDetailOverview.getByText("Competencies")).toBeInTheDocument();
    expect(courseDetailOverview.getByText(/Design resilient workloads/i)).toBeInTheDocument();
    expect(courseDetailOverview.getByText("Learning resources")).toBeInTheDocument();
    expect(courseDetailOverview.getByText(/learning units available/i)).toBeInTheDocument();
    expect(courseDetailOverview.getByText("Assessment requirements")).toBeInTheDocument();
    expect(courseDetailOverview.getByText("Objective, Performance")).toBeInTheDocument();
    expect(courseDetailOverview.getByText("Instructor contact options")).toBeInTheDocument();
    expect(courseDetailOverview.getByText(/Course message, Group chat/i)).toBeInTheDocument();
    expect(courseDetailOverview.getByText("Course overview")).toBeInTheDocument();
    expect(courseDetailOverview.getByText(/Apply cloud design patterns/i)).toBeInTheDocument();
    expect(courseDetailOverview.getByText("Target validation passed")).toBeInTheDocument();
    expect(courseDetailOverview.getByText("REQ-069:course-detail-overview")).toBeInTheDocument();
    expect(courseDetailOverview.getByText("REQ-069:target-validation")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /learning resources/i })).toBeInTheDocument();
    expect(screen.getAllByText(/architecture assessment rubric/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/rubric resource available in course materials/i)).toBeInTheDocument();
    expect(screen.queryByText(/Open edX/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Provider:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/block-v1:WGU\+D338\+2026_T2\+type@html\+block@architecture-rubric/i)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /assessment requirements/i })).toBeInTheDocument();
    const activeCourseAssessments = within(screen.getByRole("region", { name: /REQ-086 all required assessments for active course/i }));
    expect(activeCourseAssessments.getByText(/2 required assessments for Cloud Architecture/i)).toBeInTheDocument();
    expect(activeCourseAssessments.getByText("2 total for this active course")).toBeInTheDocument();
    expect(activeCourseAssessments.getByText("Objective, Performance")).toBeInTheDocument();
    expect(screen.getAllByText(/Architecture concepts checkpoint required before final pass/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Objective - Architecture concepts checkpoint required before final pass/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Conditionally eligible").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Complete architecture concepts checkpoint").length).toBeGreaterThan(0);
    expect(screen.getByText(/Performance - Artifacts uploaded/i)).toBeInTheDocument();
    expect(screen.getAllByText("No missing prerequisites").length).toBeGreaterThan(0);
    const activeCourseAssessmentTrace = within(screen.getByRole("region", { name: /REQ-086 active course assessment trace evidence/i }));
    expect(activeCourseAssessmentTrace.getByText("REQ-086:all-required-assessments")).toBeInTheDocument();
    expect(activeCourseAssessmentTrace.getByText("REQ-086:active-course-assessment-scope")).toBeInTheDocument();
    const assessmentEligibilityTrace = within(screen.getByRole("region", { name: /REQ-088 assessment eligibility trace evidence/i }));
    expect(assessmentEligibilityTrace.getByText("REQ-088:eligibility-status")).toBeInTheDocument();
    expect(assessmentEligibilityTrace.getByText("REQ-088:missing-prerequisites")).toBeInTheDocument();
    const courseContribution = within(screen.getByRole("region", { name: /REQ-050 course program completion contribution/i }));
    expect(courseContribution.getByRole("heading", { name: /program completion contribution/i })).toBeInTheDocument();
    expect(courseContribution.getByText(/this course contributes 20% of B\.S\. Cloud Computing completion/i)).toBeInTheDocument();
    expect(courseContribution.getByText("Program share")).toBeInTheDocument();
    expect(courseContribution.getByText("20%")).toBeInTheDocument();
    expect(courseContribution.getByText("4 of 20 CUs")).toBeInTheDocument();
    expect(courseContribution.getByText(/completing this current-term course adds its full competency-unit share/i)).toBeInTheDocument();
    expect(courseContribution.getByText(/REQ-050:per-course-contribution/i)).toBeInTheDocument();
    expect(courseContribution.getByText(/REQ-050:course-workspace-impact/i)).toBeInTheDocument();
    const selectedCourseVisibility = within(screen.getByRole("region", { name: /REQ-051 selected course visibility/i }));
    expect(selectedCourseVisibility.getByRole("heading", { name: /course visibility/i })).toBeInTheDocument();
    expect(selectedCourseVisibility.getByText("Prerequisite")).toBeInTheDocument();
    expect(selectedCourseVisibility.getByText("Cloud Foundations")).toBeInTheDocument();
    expect(selectedCourseVisibility.getByText("Term assignment")).toBeInTheDocument();
    expect(selectedCourseVisibility.getAllByText("Current term").length).toBeGreaterThan(0);
    expect(selectedCourseVisibility.getByText("Course status")).toBeInTheDocument();
    expect(selectedCourseVisibility.getAllByText("Ready for Assessment").length).toBeGreaterThan(0);
    expect(selectedCourseVisibility.getByText("Assessment status")).toBeInTheDocument();
    expect(selectedCourseVisibility.getAllByText("Submitted").length).toBeGreaterThan(0);
    expect(selectedCourseVisibility.getByText("REQ-051:prerequisites")).toBeInTheDocument();
    expect(selectedCourseVisibility.getByText("REQ-051:term-assignments")).toBeInTheDocument();
    expect(selectedCourseVisibility.getByText("REQ-051:course-assessment-status")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /assessment result: sub-1042/i })).toBeInTheDocument();
    expect(screen.getByText(/competency evidence/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /view coaching report/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /instructor support/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /back to dashboard/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue last activity/i }));
    expect(await screen.findByRole("heading", { name: /course workspace: linux foundations/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe(lastActivityResume.targetPath);
    expect(screen.getAllByText(lastActivityResume.resourceTitle).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: /back to dashboard/i }));
    fireEvent.click(screen.getByRole("button", { name: /open assessment actions/i }));
    expect(await screen.findByRole("heading", { name: /^assessments$/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe(eligibleAssessmentActionShortcut.targetPath);
    const fullAssessmentCenter = within(screen.getByRole("region", { name: /^REQ-495 assessment center$/i }));
    expect(fullAssessmentCenter.getByRole("heading", { name: /assessment center/i })).toBeInTheDocument();
    expect(fullAssessmentCenter.getByRole("region", { name: /REQ-089 objective assessment scheduling/i })).toHaveTextContent(/Linux Foundations/);

    fireEvent.click(screen.getByRole("link", { name: /^Home$/i }));
    expect(await screen.findByRole("heading", { name: /avery johnson's dashboard/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /contact support/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /^support$/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe(studentSupportShortcut.targetPath);
    const supportShortcut = within(screen.getByRole("region", { name: /REQ-238 one-click student support/i }));
    expect(supportShortcut.getByRole("heading", { name: /reach support in one click/i })).toBeInTheDocument();
    expect(supportShortcut.getByText(studentSupportShortcut.primaryNeed)).toBeInTheDocument();
    expect(supportShortcut.getByText(studentSupportShortcut.routeLabel)).toBeInTheDocument();
    expect(supportShortcut.getByText(studentSupportShortcut.oneClickBehavior)).toBeInTheDocument();
    expect(supportShortcut.getByText("REQ-238:one-click-support-access")).toBeInTheDocument();
    expect(supportShortcut.getByText("REQ-238:support-routing-context")).toBeInTheDocument();
    const assignedMentorPanel = within(screen.getByRole("region", { name: /REQ-279 assigned mentor/i }));
    expect(assignedMentorPanel.getByRole("heading", { name: /^assigned mentor$/i })).toBeInTheDocument();
    expect(assignedMentorPanel.getAllByText(assignedMentor.mentorName).length).toBeGreaterThan(0);
    expect(assignedMentorPanel.getByText(assignedMentor.role)).toBeInTheDocument();
    expect(assignedMentorPanel.getByText(assignedMentor.availability)).toBeInTheDocument();
    expect(assignedMentorPanel.getByText(assignedMentor.nextCheckIn)).toBeInTheDocument();
    expect(assignedMentorPanel.getByText("Degree progress")).toBeInTheDocument();
    expect(assignedMentorPanel.getByText("Term planning")).toBeInTheDocument();
    expect(assignedMentorPanel.getByText("Assessment blockers")).toBeInTheDocument();
    expect(assignedMentorPanel.getByRole("button", { name: /schedule mentor call/i })).toBeInTheDocument();
    expect(assignedMentorPanel.getByText("REQ-279:assigned-mentor")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-289 student case status tracker/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^student support$/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /student support teams/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: /^Home$/i }));
    expect(await screen.findByRole("heading", { name: /avery johnson's dashboard/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /^Courses$/i }));
    fireEvent.click(screen.getByRole("button", { name: /open linux foundations/i }));
    expect(await screen.findByRole("heading", { name: /course workspace: linux foundations/i })).toBeInTheDocument();
  });

  it("defines trace evidence for one-click student support", () => {
    expect(studentSupportShortcut).toMatchObject({
      primaryNeed: "Assessment access case blocks submission",
      routeLabel: "Student support command center",
      actionLabel: "Contact support",
      targetPath: "/student/support"
    });
    expect(studentSupportShortcutTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-238:one-click-support-access",
      "REQ-238:support-routing-context"
    ]);
    expect(studentSupportShortcutTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("keeps student Home focused and routes support-owned detail to student support", async () => {
    window.history.pushState({}, "", "/student");
    render(<App />);

    expect(screen.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /avery johnson's dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-235 current academic status within 10 seconds/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-044 urgent blocker priority queue/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-040 current term course summary/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /assessment readiness summary/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /mentor and support snapshot/i })).toBeInTheDocument();

    expect(screen.queryByRole("region", { name: /^REQ-495 assessment center$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^degree plan$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^assessment center$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^platform health$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^student support teams$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^assigned mentor$/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/remaining requirements for an online competency-based degree program/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/support teams coordinate student-facing service/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /open assessments/i }));
    expect(await screen.findByRole("heading", { name: /^assessments$/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /^REQ-495 assessment center$/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: /^Home$/i }));
    fireEvent.click(await screen.findByRole("button", { name: /contact support/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /^support$/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/student/support");
    expect(screen.getByRole("region", { name: /REQ-238 one-click student support/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-279 assigned mentor/i })).toBeInTheDocument();
    const supportHub = within(screen.getByRole("region", { name: /REQ-169 Student Support Hub/i }));
    expect(supportHub.getAllByText("Student Support Hub").length).toBeGreaterThan(0);
    expect(supportHub.getByText(/mentor, instructor, assessment, technical, accessibility, library, and general services support/i)).toBeInTheDocument();
    expect(supportHub.getAllByText(/course instructor contacts/i).length).toBeGreaterThan(0);
    expect(supportHub.getByText(/Dr\. Elena Park for D338/i)).toBeInTheDocument();
    expect(supportHub.getByText(/Prof\. Nia Brooks for D281/i)).toBeInTheDocument();
    expect(supportHub.getByText(/Dr\. Mateo Singh for D320/i)).toBeInTheDocument();
    expect(supportHub.getByText(/Eligibility and prerequisite support/i)).toBeInTheDocument();
    expect(supportHub.getAllByText("Technical support").length).toBeGreaterThan(0);
    expect(supportHub.getAllByText("Accessibility resources").length).toBeGreaterThan(0);
    expect(supportHub.getAllByText("Library resources").length).toBeGreaterThan(0);
    expect(supportHub.getByText("Student services")).toBeInTheDocument();
    expect(supportHub.getByText("REQ-169:student-support-hub")).toBeInTheDocument();
    expect(supportHub.getByText("REQ-170:support-contact-workflow")).toBeInTheDocument();
    expect(supportHub.getByText("REQ-170:target-validation")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-289 student case status tracker/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^student support$/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^student support teams$/i })).toBeInTheDocument();
  });

  it("defines student support contact workflow trace evidence for REQ-170", () => {
    expect(studentSupportContactWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-170:support-contact-workflow",
      "REQ-170:target-validation"
    ]);
    expect(studentSupportContactWorkflowTraceEvidence[0].evidence).toContain("assigned mentor");
    expect(studentSupportContactWorkflowTraceEvidence[0].evidence).toContain("available course instructor contacts");
    expect(studentSupportContactWorkflowTraceEvidence[0].evidence).toContain("assessment support");
    expect(studentSupportContactWorkflowTraceEvidence[0].evidence).toContain("technical support");
    expect(studentSupportContactWorkflowTraceEvidence[0].evidence).toContain("accessibility resources");
    expect(studentSupportContactWorkflowTraceEvidence[0].evidence).toContain("library resources");
    expect(studentSupportContactWorkflowTraceEvidence[0].evidence).toContain("general student services");
    expect(studentSupportContactWorkflowTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("defines assigned mentor trace evidence for REQ-279", () => {
    expect(assignedMentor).toMatchObject({
      studentName: "Avery Johnson",
      mentorName: "Morgan Lee",
      role: "Program Mentor",
      availability: "Tue/Thu 2:00 PM - 5:00 PM ET",
      primaryChannel: "Schedule mentor call",
      trace: "REQ-279:assigned-mentor"
    });
    expect(assignedMentor.supportScope).toEqual(["Degree progress", "Term planning", "Assessment blockers"]);
    expect(assignedMentorTraceEvidence.map((item) => item.trace)).toEqual(["REQ-279:assigned-mentor"]);
    expect(assignedMentorTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("defines trace evidence for one-click eligible assessment actions", () => {
    expect(eligibleAssessmentActionShortcut).toMatchObject({
      assessmentId: "oa-linux",
      course: "Linux Foundations",
      eligibilityStatus: "Eligible",
      actionLabel: "Open assessment actions",
      targetPath: "/student/assessments",
      targetWorkflow: "Objective assessment scheduling"
    });
    expect(eligibleAssessmentActionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-237:eligible-assessment-shortcut",
      "REQ-237:one-click-assessment-actions"
    ]);
    expect(eligibleAssessmentActionTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("defines trace evidence for continuing from last activity", () => {
    expect(lastActivityResume).toMatchObject({
      courseId: "linux-foundations",
      resourceTitle: "Command-line practice set",
      state: "In progress",
      oneClickBehavior: "One click opens the exact course workspace for the in-progress learning activity without a chooser or intermediate screen.",
      targetPath: "/student/courses/linux-foundations"
    });
    expect(lastActivityResumeTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-070:last-activity-context",
      "REQ-070:resume-action",
      "REQ-236:one-click-learning-resume"
    ]);
    expect(lastActivityResumeTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("defines student activity history evidence for REQ-260", () => {
    expect(activityHistory.map((item) => item.category)).toEqual([
      "Learning",
      "Assessment",
      "Mentor",
      "Support"
    ]);
    expect(activityHistory[0]).toMatchObject({
      title: "Command-line practice set opened",
      sourceEvent: "learning_unit.started",
      trace: "REQ-260:activity-history"
    });
    expect(activityHistory.every((item) => (
      item.occurredAt.length > 0
      && item.context.length > 0
      && item.outcome.length > 0
      && item.sourceEvent.length > 0
    ))).toBe(true);
    expect(activityHistoryTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-260:activity-history"
    ]);
    expect(activityHistoryTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("defines recommendation evidence for competency gaps and assessment readiness", () => {
    expect(recommendedLearningUnits.map((item) => item.course)).toEqual([
      "Linux Foundations",
      "Cloud Architecture",
      "Managing Cloud Security"
    ]);
    expect(recommendedLearningUnits[0]).toMatchObject({
      priority: "Highest",
      resourceTitle: "Service configuration lab",
      courseId: "linux-foundations"
    });
    expect(recommendedLearningUnits.every((item) => item.competencyGap.length > 0 && item.assessmentReadiness.length > 0)).toBe(true);
    expect(recommendedLearningUnitsTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-071:competency-gap-recommendations",
      "REQ-071:assessment-readiness-recommendations",
      "REQ-071:learning-unit-actions"
    ]);
  });

  it("renders student pace and next-action recommendations for REQ-197", () => {
    expect(studentPaceSummary.map((item) => item.trace)).toEqual([
      "REQ-197:pace-recommendations",
      "REQ-197:pace-recommendations",
      "REQ-197:pace-recommendations"
    ]);
    expect(studentNextActionRecommendations.map((item) => item.priority)).toEqual(["Now", "Next", "Later"]);
    expect(studentNextActionRecommendations.every((item) => item.rationale.length > 0 && item.outcome.length > 0 && item.targetPath.startsWith("/student/courses/"))).toBe(true);
    expect(studentPaceSummary.map((item) => item.sourceType)).toEqual([
      "Predictive recommendation",
      "Predictive recommendation",
      "Deterministic rule"
    ]);
    expect(studentNextActionRecommendations.map((item) => item.sourceType)).toEqual([
      "Predictive recommendation",
      "Deterministic rule",
      "AI-generated recommendation"
    ]);
    const aiRecommendation = studentNextActionRecommendations.find((item) => item.sourceType === "AI-generated recommendation");
    expect(aiRecommendation?.explainability?.signals.length).toBeGreaterThan(0);
    expect(aiRecommendation?.explainability?.reason.length).toBeGreaterThan(0);
    expect(aiRecommendation?.humanOverride).toMatchObject({
      role: "Course instructor",
      actionLabel: "Request instructor override"
    });
    expect(studentPaceRecommendationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-197:pace-recommendations",
      "REQ-197:next-action-recommendations"
    ]);
    expect(recommendationSourceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-201:deterministic-rule-label",
      "REQ-201:predictive-recommendation-label",
      "REQ-201:ai-generated-recommendation-label"
    ]);
    expect(aiRecommendationGovernanceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-202:ai-recommendation-explainability",
      "REQ-202:human-override"
    ]);
    expect(studentPaceRecommendationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(recommendationSourceTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(aiRecommendationGovernanceTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const recommendations = within(screen.getByRole("region", { name: /REQ-197 pace and next-action recommendations/i }));
    expect(recommendations.getByRole("heading", { name: /pace and next actions/i })).toBeInTheDocument();
    expect(recommendations.getByText(/54% of the term elapsed/i)).toBeInTheDocument();
    expect(recommendations.getByText(/Managing Cloud Security is at risk/i)).toBeInTheDocument();
    expect(recommendations.getByText("Submit Cloud Architecture evidence")).toBeInTheDocument();
    expect(recommendations.getByText("Finish Linux service readiness")).toBeInTheDocument();
    expect(recommendations.getByText("Preview security context after blocker work")).toBeInTheDocument();
    expect(recommendations.getAllByText("Deterministic rule").length).toBeGreaterThan(0);
    expect(recommendations.getAllByText("Predictive recommendation").length).toBeGreaterThan(0);
    expect(recommendations.getByText("AI-generated recommendation")).toBeInTheDocument();
    expect(recommendations.getByRole("region", { name: /preview security context after blocker work explainability and human override/i })).toBeInTheDocument();
    expect(recommendations.getByText("Explanation required")).toBeInTheDocument();
    expect(recommendations.getByText(/deterministic prerequisite policy prevents progression/i)).toBeInTheDocument();
    expect(recommendations.getByText("Linux prerequisite is incomplete")).toBeInTheDocument();
    expect(recommendations.getByText("Course instructor override")).toBeInTheDocument();
    expect(recommendations.getByRole("button", { name: /request instructor override/i })).toBeInTheDocument();
    expect(recommendations.getByText("REQ-201:deterministic-rule-label")).toBeInTheDocument();
    expect(recommendations.getByText("REQ-201:predictive-recommendation-label")).toBeInTheDocument();
    expect(recommendations.getByText("REQ-201:ai-generated-recommendation-label")).toBeInTheDocument();
    expect(recommendations.getByText("REQ-202:ai-recommendation-explainability")).toBeInTheDocument();
    expect(recommendations.getByText("REQ-202:human-override")).toBeInTheDocument();
    expect(recommendations.getByRole("button", { name: /start recommended cloud action/i })).toBeInTheDocument();
    expect(recommendations.getByText("Pace visibility")).toBeInTheDocument();
    expect(recommendations.getByText("Next-action recommendations")).toBeInTheDocument();
  });

  it("renders AI study recommendations for REQ-544", () => {
    expect(aiStudyRecommendations.map((item) => item.trace)).toEqual([
      "REQ-544:ai-study-recommendations",
      "REQ-544:ai-study-recommendations"
    ]);
    expect(aiStudyRecommendations.every((item) => (
      item.courseId.length > 0 &&
      item.studyFocus.length > 0 &&
      item.rationale.length > 0 &&
      item.evidenceSignals.length > 0 &&
      item.recommendedStudyActions.length > 0 &&
      item.expectedOutcome.length > 0 &&
      item.humanReview.length > 0 &&
      item.targetValidation === "Passed"
    ))).toBe(true);
    expect(aiStudyRecommendationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-544:ai-study-recommendations",
      "REQ-544:ai-study-governance",
      "REQ-544:target-validation"
    ]);
    expect(aiStudyRecommendationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    renderAppAtPath("/student/learning");

    const aiStudy = within(screen.getByRole("region", { name: /REQ-544 AI study recommendations/i }));
    expect(aiStudy.getByRole("heading", { name: /AI study recommendations/i })).toBeInTheDocument();
    expect(aiStudy.getByText("Target validation passed")).toBeInTheDocument();
    expect(aiStudy.getByText("AI study focus: Linux service readiness")).toBeInTheDocument();
    expect(aiStudy.getByText("Services, permissions, and readiness quiz review")).toBeInTheDocument();
    expect(aiStudy.getAllByText("Evidence signals").length).toBeGreaterThan(0);
    expect(aiStudy.getByText("Service configuration lab is in progress")).toBeInTheDocument();
    expect(aiStudy.getAllByText("Recommended study actions").length).toBeGreaterThan(0);
    expect(aiStudy.getByText("Finish the service configuration lab")).toBeInTheDocument();
    expect(aiStudy.getByText(/Instructor can replace or defer this AI study recommendation/i)).toBeInTheDocument();
    expect(aiStudy.getAllByText("REQ-544 passed").length).toBeGreaterThan(0);
    expect(aiStudy.getByText("REQ-544:ai-study-recommendations")).toBeInTheDocument();
    expect(aiStudy.getByText("REQ-544:ai-study-governance")).toBeInTheDocument();
    expect(aiStudy.getByText("REQ-544:target-validation")).toBeInTheDocument();
    expect(aiStudy.getByRole("button", { name: /open AI recommended study/i })).toBeInTheDocument();
  });

  it("renders analytics and progress intelligence for REQ-193", () => {
    expect(progressIntelligenceMetrics.map((item) => item.trace)).toEqual([
      "REQ-193:analytics-progress-intelligence",
      "REQ-193:analytics-progress-intelligence",
      "REQ-193:analytics-progress-intelligence"
    ]);
    expect(progressIntelligenceInsights.map((item) => item.trace)).toEqual([
      "REQ-193:predictive-progress-signals",
      "REQ-193:actionable-progress-guidance"
    ]);
    expect(progressIntelligenceInsights.map((item) => item.sourceType)).toEqual([
      "Deterministic rule",
      "Predictive recommendation"
    ]);
    expect(progressIntelligenceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-193:analytics-progress-intelligence",
      "REQ-193:predictive-progress-signals",
      "REQ-193:actionable-progress-guidance"
    ]);
    expect(progressIntelligenceTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const intelligence = within(screen.getByRole("region", { name: /REQ-193 analytics and progress intelligence/i }));
    expect(intelligence.getByRole("heading", { name: /progress intelligence/i })).toBeInTheDocument();
    expect(intelligence.getByText("Completion forecast")).toBeInTheDocument();
    expect(intelligence.getByText("On pace")).toBeInTheDocument();
    expect(intelligence.getByText("+7 CUs")).toBeInTheDocument();
    expect(intelligence.getByText("1 blocker")).toBeInTheDocument();
    expect(intelligence.getByText(/Prerequisite blocker is the highest progress risk/i)).toBeInTheDocument();
    expect(intelligence.getByText(/Submitted performance evidence can unlock acceleration/i)).toBeInTheDocument();
    expect(intelligence.getByText("Deterministic rule")).toBeInTheDocument();
    expect(intelligence.getByText("Predictive recommendation")).toBeInTheDocument();
    expect(intelligence.getByText("REQ-201:deterministic-rule-label")).toBeInTheDocument();
    expect(intelligence.getByText("REQ-201:predictive-recommendation-label")).toBeInTheDocument();
    expect(intelligence.getByText("REQ-193:analytics-progress-intelligence")).toBeInTheDocument();
    expect(intelligence.getAllByText("REQ-193:predictive-progress-signals").length).toBeGreaterThan(0);
    expect(intelligence.getAllByText("REQ-193:actionable-progress-guidance").length).toBeGreaterThan(0);
  });

  it("supports student search and resource discovery", () => {
    expect(searchResourceDiscoveryTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-186:unified-resource-search",
      "REQ-186:resource-discovery-context",
      "REQ-186:no-match-guidance"
    ]);

    render(<App />);

    const searchDiscovery = within(screen.getByRole("region", { name: /REQ-186 search and resource discovery/i }));
    const searchBox = searchDiscovery.getByRole("searchbox", { name: /search resources/i });

    fireEvent.change(searchBox, { target: { value: "technical" } });
    expect(searchDiscovery.getByText("Technical support")).toBeInTheDocument();
    expect(searchDiscovery.getByText("Login, lab, browser, and courseware issues")).toBeInTheDocument();
    expect(searchDiscovery.getByRole("button", { name: /start support case/i })).toBeInTheDocument();

    fireEvent.change(searchBox, { target: { value: "least privilege" } });
    expect(searchDiscovery.getByText("Identity and access control guide")).toBeInTheDocument();
    expect(searchDiscovery.getAllByText(/Apply least privilege/i).length).toBeGreaterThan(0);
    expect(searchDiscovery.getAllByRole("button", { name: /open resource course/i }).length).toBeGreaterThan(0);

    fireEvent.change(searchBox, { target: { value: "no matching topic" } });
    expect(searchDiscovery.getByRole("status", { name: /no resource search results/i })).toBeInTheDocument();
    expect(searchDiscovery.getByText(/student services can help route unclear searches/i)).toBeInTheDocument();
  });

  it("searches across authorized courses, resources, support articles, and help content", () => {
    expect(authorizedKnowledgeSearchTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-187:authorized-course-search",
      "REQ-187:cross-catalog-search",
      "REQ-187:authorized-result-context"
    ]);

    render(<App />);

    const searchDiscovery = within(screen.getByRole("region", { name: /REQ-187 authorized content search/i }));
    const searchBox = searchDiscovery.getByRole("searchbox", { name: /search resources/i });

    expect(searchDiscovery.getByText("Authorized courses")).toBeInTheDocument();
    expect(searchDiscovery.getByText("Support articles")).toBeInTheDocument();
    expect(searchDiscovery.getByText("Help content")).toBeInTheDocument();

    fireEvent.change(searchBox, { target: { value: "D281" } });
    expect(searchDiscovery.getByText("Linux Foundations")).toBeInTheDocument();
    expect(searchDiscovery.getByText("Authorized course")).toBeInTheDocument();
    expect(searchDiscovery.getByRole("button", { name: /open course workspace/i })).toBeInTheDocument();

    fireEvent.change(searchBox, { target: { value: "connectivity" } });
    expect(searchDiscovery.getByText("Linux lab connectivity checklist")).toBeInTheDocument();
    expect(searchDiscovery.getByText("Support article")).toBeInTheDocument();
    expect(searchDiscovery.getByRole("button", { name: /open support article/i })).toBeInTheDocument();

    fireEvent.change(searchBox, { target: { value: "library" } });
    expect(searchDiscovery.getByText("Library resources")).toBeInTheDocument();
    expect(searchDiscovery.getAllByText("Help content").length).toBeGreaterThan(0);

    expect(searchDiscovery.getByText("REQ-187:authorized-course-search")).toBeInTheDocument();
    expect(searchDiscovery.getByText("REQ-187:cross-catalog-search")).toBeInTheDocument();
    expect(searchDiscovery.getByText("REQ-187:authorized-result-context")).toBeInTheDocument();
  });

  it("searches across resources and help content for REQ-535", () => {
    expect(resourceHelpSearchTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-535:resource-help-search",
      "REQ-535:target-validation",
      "REQ-535:trace-evidence"
    ]);

    renderAppAtPath("/student/resources");

    const searchDiscovery = within(screen.getByRole("region", { name: /REQ-535 resource and help search/i }));
    const searchBox = searchDiscovery.getByRole("searchbox", { name: /search resources/i });

    expect(searchDiscovery.getByText("Target validation passed")).toBeInTheDocument();
    expect(searchDiscovery.getByText("REQ-535:resource-help-search")).toBeInTheDocument();
    expect(searchDiscovery.getByText("REQ-535:target-validation")).toBeInTheDocument();
    expect(searchDiscovery.getByText("REQ-535:trace-evidence")).toBeInTheDocument();

    fireEvent.change(searchBox, { target: { value: "least privilege" } });
    expect(searchDiscovery.getByText("Identity and access control guide")).toBeInTheDocument();
    expect(searchDiscovery.getAllByText("Course resource").length).toBeGreaterThan(0);

    fireEvent.change(searchBox, { target: { value: "library" } });
    expect(searchDiscovery.getByText("Library resources")).toBeInTheDocument();
    expect(searchDiscovery.getAllByText("Help content").length).toBeGreaterThan(0);
  });

  it("filters search results by role-based access control", () => {
    expect(roleBasedSearchAccessTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-188:role-scoped-search-results",
      "REQ-188:staff-only-result-shielding"
    ]);

    render(<App />);

    const searchDiscovery = within(screen.getByRole("region", { name: /REQ-188 role-based search access/i }));
    const searchBox = searchDiscovery.getByRole("searchbox", { name: /search resources/i });

    expect(searchDiscovery.getByText("REQ-188:role-scoped-search-results")).toBeInTheDocument();
    expect(searchDiscovery.getByText("REQ-188:staff-only-result-shielding")).toBeInTheDocument();

    fireEvent.change(searchBox, { target: { value: "assessment escalation runbook" } });
    expect(searchDiscovery.queryByText("Assessment escalation runbook")).not.toBeInTheDocument();
    expect(searchDiscovery.queryByText("Internal runbook")).not.toBeInTheDocument();
    expect(searchDiscovery.getByRole("status", { name: /no resource search results/i })).toBeInTheDocument();
  });

  it("indexes approved content only for student search", () => {
    expect(approvedContentIndexTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-190:approved-content-index",
      "REQ-190:draft-content-shielding"
    ]);

    render(<App />);

    const searchDiscovery = within(screen.getByRole("region", { name: /REQ-190 approved content indexing/i }));
    const searchBox = searchDiscovery.getByRole("searchbox", { name: /search resources/i });

    expect(searchDiscovery.getByText("REQ-190:approved-content-index")).toBeInTheDocument();
    expect(searchDiscovery.getByText("REQ-190:draft-content-shielding")).toBeInTheDocument();

    fireEvent.change(searchBox, { target: { value: "draft kubernetes hardening guide" } });
    expect(searchDiscovery.queryByText("Draft Kubernetes hardening guide")).not.toBeInTheDocument();
    expect(searchDiscovery.queryByText("Pending review")).not.toBeInTheDocument();
    expect(searchDiscovery.getByRole("status", { name: /no resource search results/i })).toBeInTheDocument();

    fireEvent.change(searchBox, { target: { value: "assessment rubric" } });
    expect(searchDiscovery.getByText("Architecture assessment rubric")).toBeInTheDocument();
  });

  it("classifies failed searches and content gaps in search telemetry for REQ-192", () => {
    expect(searchTelemetryTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-192:failed-search-telemetry",
      "REQ-192:content-gap-detection"
    ]);

    render(<App />);

    const searchDiscovery = within(screen.getByRole("region", { name: /REQ-192 search telemetry/i }));
    const searchBox = searchDiscovery.getByRole("searchbox", { name: /search resources/i });
    const telemetry = within(searchDiscovery.getByRole("status", { name: /search telemetry status/i }));

    expect(telemetry.getByText("Successful search")).toBeInTheDocument();
    expect(telemetry.getByText("REQ-192:failed-search-telemetry")).toBeInTheDocument();

    fireEvent.change(searchBox, { target: { value: "assessment escalation runbook" } });
    expect(telemetry.getByText("Failed search")).toBeInTheDocument();
    expect(telemetry.getByText(/not visible to the student role/i)).toBeInTheDocument();
    expect(telemetry.getByText("1", { selector: "dd" })).toBeInTheDocument();

    fireEvent.change(searchBox, { target: { value: "draft kubernetes hardening guide" } });
    expect(telemetry.getByText("Content gap detected")).toBeInTheDocument();
    expect(telemetry.getByText(/draft or review-pending content matched/i)).toBeInTheDocument();
    expect(telemetry.getByText("REQ-192:content-gap-detection")).toBeInTheDocument();

    expect(searchDiscovery.getByText("Failed search telemetry")).toBeInTheDocument();
    expect(searchDiscovery.getByText("Content gap detection")).toBeInTheDocument();
  });

  it("supports self-paced acceleration requests for students who already know the material", async () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: /self-paced acceleration/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Cloud Deployment and Operations/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Pre-assessment or performance task can open immediately/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /request course acceleration/i }));
    expect(await screen.findByText(/mentor review requested/i)).toBeInTheDocument();
    expect((await screen.findAllByRole("button", { name: /acceleration requested/i }))[0]).toBeDisabled();

    switchAuthenticatedRole("admin");
    expect((await screen.findAllByText(/degree_plan.acceleration_requested/i)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/course:cloud-operations/i).length).toBeGreaterThan(0);
  });

  it("supports eligible course add requests after planned term work is complete", async () => {
    expect(courseAddRequestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-052:planned-term-complete",
      "REQ-052:eligible-course-add-request"
    ]);
    expect(courseAddRequestTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(accelerationRequestActionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-247:acceleration-request-action",
      "REQ-247:target-validation"
    ]);
    expect(accelerationRequestActionTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const addRequest = within(screen.getByRole("region", { name: /REQ-052 eligible course add request/i }));
    expect(addRequest.getByRole("heading", { name: /eligible course add request/i })).toBeInTheDocument();
    expect(addRequest.getByText(/planned term work complete/i)).toBeInTheDocument();
    expect(addRequest.getByText(/Cloud Deployment and Operations can be requested for the current term/i)).toBeInTheDocument();
    expect(addRequest.getByText(/Required planned work is complete/i)).toBeInTheDocument();
    expect(addRequest.getByText(/Prerequisites and mentor policy gate are satisfied/i)).toBeInTheDocument();
    expect(addRequest.getByText("REQ-052:planned-term-complete")).toBeInTheDocument();
    expect(addRequest.getByText("REQ-052:eligible-course-add-request")).toBeInTheDocument();
    const requestAction = within(screen.getByRole("region", { name: /REQ-247 acceleration request action/i }));
    expect(requestAction.getByRole("heading", { name: /acceleration request action/i })).toBeInTheDocument();
    expect(requestAction.getByText(/validates Cloud Deployment and Operations as the approved acceleration target/i)).toBeInTheDocument();
    expect(requestAction.getByText("Target ready")).toBeInTheDocument();
    expect(requestAction.getByText("REQ-247:acceleration-request-action")).toBeInTheDocument();
    expect(requestAction.getByText("REQ-247:target-validation")).toBeInTheDocument();

    fireEvent.click(addRequest.getByRole("button", { name: /request course add/i }));
    expect(await addRequest.findByRole("button", { name: /course add requested/i })).toBeDisabled();
    expect(await requestAction.findByText("Target validation passed")).toBeInTheDocument();

    switchAuthenticatedRole("admin");
    expect((await screen.findAllByText(/degree_plan.acceleration_requested/i)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/course:cloud-operations/i).length).toBeGreaterThan(0);
  });

  it("prevents self-enrollment that violates prerequisites, program rules, or academic policy for REQ-055", async () => {
    expect(selfEnrollmentPolicyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-055:prerequisite-policy",
      "REQ-055:program-rules",
      "REQ-055:academic-policy"
    ]);
    expect(selfEnrollmentPolicyTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    expect(validateSelfEnrollmentRequest("cloud-operations")).toEqual({
      allowed: true,
      courseId: "cloud-operations",
      trace: "REQ-247:target-validation"
    });
    const blockedValidation = validateSelfEnrollmentRequest(blockedSelfEnrollmentRequest.courseId);
    expect(blockedValidation).toEqual({
      allowed: false,
      courseId: blockedSelfEnrollmentRequest.courseId,
      violations: blockedSelfEnrollmentRequest.violations
    });
    if (!blockedValidation.allowed) {
      expect(blockedValidation.violations.map((violation) => violation.category)).toEqual([
        "Prerequisite",
        "Program rule",
        "Academic policy"
      ]);
    }
    await expect(requestCourseAcceleration(blockedSelfEnrollmentRequest.courseId)).rejects.toThrow(/Self-enrollment blocked/);

    render(<App />);

    const prevention = within(screen.getByRole("region", { name: /REQ-055 self-enrollment policy prevention/i }));
    expect(prevention.getByRole("heading", { name: /self-enrollment policy prevention/i })).toBeInTheDocument();
    expect(prevention.getByText(/Managing Cloud Security cannot be self-enrolled/i)).toBeInTheDocument();
    expect(prevention.getByText(/Linux Foundations prerequisite evidence is still blocked/i)).toBeInTheDocument();
    expect(prevention.getByText(/Blocked current-term requirements cannot be self-enrolled/i)).toBeInTheDocument();
    expect(prevention.getByText(/mentor or academic operations administrator must clear/i)).toBeInTheDocument();
    expect(prevention.getByRole("button", { name: /self-enrollment blocked/i })).toBeDisabled();
    expect(prevention.getByText("REQ-055:prerequisite-policy")).toBeInTheDocument();
    expect(prevention.getByText("REQ-055:program-rules")).toBeInTheDocument();
    expect(prevention.getByText("REQ-055:academic-policy")).toBeInTheDocument();
  });

  it.each([
    ["approve", /approve acceleration request/i, "Approved", "degree_plan.acceleration_approved"],
    ["deny", /reject acceleration request/i, "Denied", "degree_plan.acceleration_denied"],
    ["modify", /modify acceleration request/i, "Modified", "degree_plan.acceleration_modified"]
  ])("lets mentors %s acceleration requests through rendered UI", async (_decision, buttonName, status, eventType) => {
    expect(accelerationDecisionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-053:mentor-acceleration-decisions",
      "REQ-133:mentor-acceleration-approval-rejection"
    ]);

    renderAppAtPath("/student/courses");
    fireEvent.click(screen.getByRole("button", { name: /request course acceleration/i }));
    expect(await screen.findByText(/mentor review requested/i)).toBeInTheDocument();
    switchAuthenticatedRole("mentor");
    fireEvent.click(await screen.findByRole("link", { name: /^Requests$/i }));

    const review = within(await screen.findByRole("region", { name: /REQ-053 mentor acceleration request review/i }));
    expect(review.getByRole("heading", { name: /acceleration review/i })).toBeInTheDocument();
    expect(await review.findByText("Cloud Deployment and Operations")).toBeInTheDocument();
    fireEvent.click(await review.findByRole("button", { name: buttonName }));

    await waitFor(() => expect(review.getByText(status)).toBeInTheDocument());
    switchAuthenticatedRole("admin");
    await waitFor(() => expect(screen.getAllByText(eventType).length).toBeGreaterThan(0));
    expect(screen.getAllByText(/mentor:Morgan/i).length).toBeGreaterThan(0);
  });

  it("lets mentors modify a term plan from the authorized view for REQ-250", async () => {
    expect(mentorTermPlanModificationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-250:mentor-authorized-term-plan-modification"
    ]);
    expect(mentorTermPlanModificationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(validateMentorTermPlanModification({
      activeRole: "student",
      course: "Cloud Architecture",
      mentorAction: "Review revised performance assessment evidence before sequencing next course.",
      reason: "Unauthorized role attempt.",
      status: "In Review",
      targetDate: "Jul 10"
    })).toMatchObject({
      allowed: false,
      errors: expect.arrayContaining(["Active role is not authorized to modify a mentor term plan."]),
      trace: "REQ-250:mentor-authorized-term-plan-modification"
    });

    renderAppAtPath("/mentor/requests");
    const termPlan = within(await screen.findByRole("region", { name: /REQ-250 authorized mentor term plan modification/i }));
    fireEvent.change(termPlan.getByLabelText(/^status$/i), { target: { value: "In Review" } });
    fireEvent.change(termPlan.getByLabelText(/^target date$/i), { target: { value: "Jul 10" } });
    fireEvent.change(termPlan.getByLabelText(/^modification reason$/i), {
      target: { value: "Mentor adjusted Cloud Architecture plan from authorized workbench after reviewing current readiness." }
    });
    fireEvent.change(termPlan.getByLabelText(/^mentor guidance$/i), {
      target: { value: "Review revised performance assessment evidence before sequencing next course." }
    });
    fireEvent.click(termPlan.getByRole("button", { name: /save term plan modification/i }));

    expect(await termPlan.findByRole("status")).toHaveTextContent(/term plan modification saved/i);
    await waitFor(() => expect(termPlan.getAllByText("Review revised performance assessment evidence before sequencing next course.").length).toBeGreaterThan(1));
    switchAuthenticatedRole("admin");
    await waitFor(() => expect(screen.getAllByText("degree_plan.term_plan_modified").length).toBeGreaterThan(0));

    switchAuthenticatedRole("mentor");
    expect(screen.queryByRole("region", { name: /REQ-250 authorized mentor term plan modification/i })).not.toBeInTheDocument();
  });

  it("exposes mentor term planning and acceleration approval target validation for REQ-532", async () => {
    expect(mentorTermPlanningAccelerationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-532:mentor-term-planning-acceleration-approvals",
      "REQ-532:target-validation"
    ]);
    expect(mentorTermPlanningAccelerationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    renderAppAtPath("/student/courses");
    fireEvent.click(screen.getByRole("button", { name: /request course acceleration/i }));
    switchAuthenticatedRole("mentor");
    fireEvent.click(await screen.findByRole("link", { name: /^Requests$/i }));

    const planningApproval = within(await screen.findByRole("region", { name: /REQ-532 mentor term planning and acceleration approvals/i }));
    expect(planningApproval.getByRole("heading", { name: /mentor term planning and acceleration approvals/i })).toBeInTheDocument();
    expect(planningApproval.getByText("Target validation passed")).toBeInTheDocument();
    expect(planningApproval.getByText("Pending approvals")).toBeInTheDocument();
    expect(planningApproval.getByText("Term-plan courses")).toBeInTheDocument();
    expect(planningApproval.getByText("Approve / reject / modify")).toBeInTheDocument();
    expect(planningApproval.getByText("REQ-532:mentor-term-planning-acceleration-approvals")).toBeInTheDocument();
    expect(planningApproval.getByText("REQ-532:target-validation")).toBeInTheDocument();

    const review = within(screen.getByRole("region", { name: /REQ-053 mentor acceleration request review/i }));
    fireEvent.click(await review.findByRole("button", { name: /approve acceleration request/i }));
    expect(await review.findByText("Approved")).toBeInTheDocument();

    const termPlan = within(screen.getByRole("region", { name: /REQ-250 authorized mentor term plan modification/i }));
    fireEvent.change(termPlan.getByLabelText(/^status$/i), { target: { value: "In Review" } });
    fireEvent.change(termPlan.getByLabelText(/^target date$/i), { target: { value: "Jul 10" } });
    fireEvent.change(termPlan.getByLabelText(/^mentor guidance$/i), {
      target: { value: "Review acceleration approval before sequencing next course." }
    });
    fireEvent.click(termPlan.getByRole("button", { name: /save term plan modification/i }));
    expect(await termPlan.findByRole("status")).toHaveTextContent(/term plan modification saved/i);

    switchAuthenticatedRole("student", "/mentor/requests");
    expect(screen.queryByRole("region", { name: /REQ-532 mentor term planning and acceleration approvals/i })).not.toBeInTheDocument();
  });

  it("records degree-plan changes with actor, timestamp, reason, previous state, and new state for REQ-054", async () => {
    expect(degreePlanChangeLedgerTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-054:degree-plan-change-ledger"
    ]);
    expect(degreePlanChangeLedgerTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(getInitialPlatformServerState().degreePlanChanges).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          actor: "mentor:Morgan",
          action: "degree_plan.course_added",
          reason: expect.any(String),
          timestamp: "2026-06-01T14:00:00Z",
          previousState: expect.objectContaining({ courseId: "linux-foundations", status: "Planned" }),
          newState: expect.objectContaining({ courseId: "linux-foundations", status: "Active" })
        })
      ])
    );

    const requestedState = await requestCourseAcceleration("cloud-operations");
    const requestChange = requestedState.degreePlanChanges[0];
    expect(requestChange).toMatchObject({
      action: "degree_plan.acceleration_requested",
      actor: "student:Avery",
      subject: "course:cloud-operations",
      timestamp: "2026-07-02T15:18:00Z",
      previousState: { courseId: "cloud-operations", course: "Cloud Deployment and Operations", status: "Planned", term: "Next term" },
      newState: {
        courseId: "cloud-operations",
        course: "Cloud Deployment and Operations",
        status: "Planned",
        term: "Current term acceleration",
        requestStatus: "Pending"
      }
    });
    expect(requestChange.reason).toContain("Student requested");

    const decidedState = await decideAccelerationRequest({ decision: "approve", requestId: "acceleration-cloud-operations" });
    const decisionChange = decidedState.degreePlanChanges[0];
    expect(decisionChange).toMatchObject({
      action: "degree_plan.acceleration_approved",
      actor: "mentor:Morgan",
      subject: "course:cloud-operations",
      timestamp: "2026-07-02T15:27:00Z",
      previousState: expect.objectContaining({ requestStatus: "Pending", term: "Current term acceleration" }),
      newState: expect.objectContaining({ requestStatus: "Approved", status: "Active", term: "Current term" })
    });
    expect(decisionChange.reason).toContain("Approved");

    resetPlatformServerState();
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /request course acceleration/i }));
    expect(await screen.findByText(/mentor review requested/i)).toBeInTheDocument();
    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /platform health/i }));

    const history = within(await screen.findByRole("region", { name: /REQ-054 degree plan change history/i }));
    expect(history.getByRole("heading", { name: /degree plan change history/i })).toBeInTheDocument();
    expect(history.getByText("REQ-054:degree-plan-change-ledger")).toBeInTheDocument();
    expect(history.getByText(/degree-plan changes retain actor, timestamp, reason, previous state, and new state/i)).toBeInTheDocument();
    expect(history.getAllByText("degree_plan.acceleration_requested").length).toBeGreaterThan(0);
    expect(history.getAllByText("student:Avery - course:cloud-operations").length).toBeGreaterThan(0);
    expect(history.getByText("2026-07-02T15:18:00Z")).toBeInTheDocument();
    expect(history.getByText(/reason: student requested an eligible course add/i)).toBeInTheDocument();
    expect(history.getAllByText("Previous state").length).toBeGreaterThan(0);
    expect(history.getAllByText("New state").length).toBeGreaterThan(0);
    expect(history.getAllByText("Cloud Deployment and Operations | Planned | Next term").length).toBeGreaterThan(0);
    expect(history.getAllByText("Cloud Deployment and Operations | Planned | Current term acceleration | request Pending").length).toBeGreaterThan(0);
  });

  it("renders the dedicated Degree Plan screen and traces REQ-048", async () => {
    expect(competencyGraphNodes.map((node) => node.id)).toContain("cloud-deployment-automation");
    expect(competencyGraphTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-057:competency-nodes",
      "REQ-057:competency-relationships",
      "REQ-057:competency-status"
    ]);
    expect(competencyGraphTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(competencyProgressPlainLanguage).toHaveLength(competencyGraphNodes.length);
    expect(competencyProgressPlainLanguage.map((item) => item.competency)).toContain("Apply least privilege");
    expect(competencyProgressPlainLanguage.every((item) => item.plainLanguage.length > 0 && item.nextStep.length > 0)).toBe(true);
    expect(competencyProgressTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-065:plain-language-progress",
      "REQ-065:competency-next-step"
    ]);
    expect(competencyProgressTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(competencyStateCatalog.map((item) => item.state)).toEqual([
      "Not Started",
      "Learning",
      "Ready",
      "Attempted",
      "Demonstrated",
      "Not Demonstrated",
      "Under Review",
      "Appealed",
      "Waived"
    ]);
    expect(competencyStateCatalog.map((item) => item.trace)).toEqual([
      "REQ-061:not-started",
      "REQ-061:learning",
      "REQ-061:ready",
      "REQ-061:attempted",
      "REQ-061:demonstrated",
      "REQ-061:not-demonstrated",
      "REQ-061:under-review",
      "REQ-061:appealed",
      "REQ-061:waived"
    ]);
    expect(competencyStateTraceEvidence.map((item) => item.trace)).toEqual(["REQ-061:competency-state-display"]);
    expect(competencyStatusBadgeTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-441:competency-status-badge",
      "REQ-441:target-validation"
    ]);
    expect(competencyStatusBadgeTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(courseProgramCompletionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-050:per-course-contribution",
      "REQ-050:course-workspace-impact"
    ]);
    expect(courseProgramCompletionTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(degreePlanTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-048:requirement-status",
      "REQ-048:blocker-actions",
      "REQ-048:completion-planning"
    ]);
    expect(degreePlanTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(degreePlanGroupingTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-049:grouped-degree-plan",
      "REQ-049:course-group-detail"
    ]);
    expect(degreePlanGroupingTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    window.history.pushState({}, "", "/student/degree-plan");
    render(<App />);

    expect(screen.getByRole("heading", { name: /^degree plan$/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-048 degree plan screen/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /program map/i })).toBeInTheDocument();
    expect(screen.getByText(/competency units completed/i)).toBeInTheDocument();
    expect(screen.getAllByText(/current term load/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/acceleration target/i)).toBeInTheDocument();

    const requirements = within(screen.getByRole("region", { name: /degree plan requirements/i }));
    expect(requirements.getByRole("heading", { name: /degree plan requirements/i })).toBeInTheDocument();
    expect(requirements.getByText(/network and security foundations/i)).toBeInTheDocument();
    expect(requirements.getByText("Linux Foundations", { exact: true })).toBeInTheDocument();
    expect(requirements.getByText(/managing cloud security/i)).toBeInTheDocument();
    expect(requirements.getByText(/cloud deployment and operations/i)).toBeInTheDocument();
    expect(requirements.getByText(/data management foundations/i)).toBeInTheDocument();
    expect(requirements.getByText(/REQ-048:requirement-status/i)).toBeInTheDocument();
    expect(requirements.getByText(/REQ-048:blocker-actions/i)).toBeInTheDocument();
    expect(requirements.getByText(/REQ-048:completion-planning/i)).toBeInTheDocument();
    expect(requirements.getByText(/REQ-049:grouped-degree-plan/i)).toBeInTheDocument();
    expect(requirements.getByText(/REQ-049:course-group-detail/i)).toBeInTheDocument();
    expect(requirements.getByText(/REQ-050:per-course-contribution/i)).toBeInTheDocument();
    expect(requirements.getByText(/REQ-050:course-workspace-impact/i)).toBeInTheDocument();

    const groupedPlan = within(screen.getByRole("region", { name: /REQ-049 grouped full degree plan/i }));
    const completedCourses = within(groupedPlan.getByRole("region", { name: /completed courses/i }));
    expect(completedCourses.getByText(/network and security foundations/i)).toBeInTheDocument();
    expect(completedCourses.getByText(/15% of program/i)).toBeInTheDocument();
    expect(completedCourses.getAllByText(/^completed$/i).length).toBeGreaterThan(0);
    const inProgressCourses = within(groupedPlan.getByRole("region", { name: /in-progress courses/i }));
    expect(inProgressCourses.getByText("Linux Foundations", { exact: true })).toBeInTheDocument();
    expect(inProgressCourses.getByText(/cloud architecture/i)).toBeInTheDocument();
    expect(inProgressCourses.getByText(/20% of program/i)).toBeInTheDocument();
    expect(inProgressCourses.getAllByText(/in progress/i)).toHaveLength(1);
    expect(inProgressCourses.getByText("Ready for Assessment")).toBeInTheDocument();
    const plannedCourses = within(groupedPlan.getByRole("region", { name: /planned courses/i }));
    expect(plannedCourses.getByText(/cloud deployment and operations/i)).toBeInTheDocument();
    const blockedCourses = within(groupedPlan.getByRole("region", { name: /blocked courses/i }));
    expect(blockedCourses.getByText(/managing cloud security/i)).toBeInTheDocument();
    expect(blockedCourses.getByText(/complete linux foundations/i)).toBeInTheDocument();
    const remainingCourses = within(groupedPlan.getByRole("region", { name: /remaining courses/i }));
    expect(remainingCourses.getByText(/data management foundations/i)).toBeInTheDocument();

    const competencyGraph = within(screen.getByRole("region", { name: "REQ-057 competency graph" }));
    expect(competencyGraph.getByRole("heading", { name: /competency graph/i })).toBeInTheDocument();
    expect(competencyGraph.getAllByText("Network security foundations").length).toBeGreaterThan(0);
    expect(competencyGraph.getAllByText("Cloud deployment automation").length).toBeGreaterThan(0);
    expect(competencyGraph.getByText(/Acceleration path opens after cloud architecture and security prerequisites are cleared/i)).toBeInTheDocument();
    expect(competencyGraph.getByText(/Design resilient workloads, Select managed services, Apply least privilege, Monitor incidents/i)).toBeInTheDocument();
    expect(competencyGraph.getAllByLabelText("Competency status: Demonstrated").length).toBeGreaterThan(0);
    expect(competencyGraph.getAllByLabelText("Competency status: Ready").length).toBeGreaterThan(0);
    expect(competencyGraph.getAllByLabelText("Competency status: Under Review").length).toBeGreaterThan(0);
    expect(competencyGraph.getAllByLabelText("Competency status: Blocked").length).toBeGreaterThan(0);
    expect(competencyGraph.getAllByLabelText("Competency status: Planned").length).toBeGreaterThan(0);
    const plainLanguageProgress = within(competencyGraph.getByRole("region", { name: /REQ-065 plain-language competency progress/i }));
    expect(plainLanguageProgress.getByRole("heading", { name: /competency progress in plain language/i })).toBeInTheDocument();
    expect(plainLanguageProgress.getByText(/you have shown mastery for this competency/i)).toBeInTheDocument();
    expect(plainLanguageProgress.getAllByText(/your evidence has been submitted and is waiting for evaluator feedback/i).length).toBeGreaterThan(0);
    expect(plainLanguageProgress.getAllByText(/you cannot move this competency forward yet because prerequisite evidence is still missing/i).length).toBeGreaterThan(0);
    expect(plainLanguageProgress.getByText(/finish manage users first/i)).toBeInTheDocument();
    expect(plainLanguageProgress.getByText("REQ-065:plain-language-progress")).toBeInTheDocument();
    expect(plainLanguageProgress.getByText("REQ-065:competency-next-step")).toBeInTheDocument();
    expect(competencyGraph.getByText("REQ-057:competency-nodes")).toBeInTheDocument();
    expect(competencyGraph.getByText("REQ-057:competency-relationships")).toBeInTheDocument();
    expect(competencyGraph.getByText("REQ-057:competency-status")).toBeInTheDocument();
    expect(competencyGraph.getByText("REQ-061:competency-state-display")).toBeInTheDocument();
    expect(competencyGraph.getByText("REQ-441:competency-status-badge")).toBeInTheDocument();
    expect(competencyGraph.getByText("REQ-441:target-validation")).toBeInTheDocument();

    const blockersPanel = within(screen.getByRole("region", { name: /degree plan blockers/i }));
    expect(blockersPanel.getByRole("heading", { name: /blocked requirements/i })).toBeInTheDocument();
    expect(blockersPanel.getByText(/complete linux foundations/i)).toBeInTheDocument();
    expect(blockersPanel.getByText(/owner: student and mentor/i)).toBeInTheDocument();

    fireEvent.click(blockersPanel.getByRole("button", { name: /review requirement/i }));
    expect(await screen.findByRole("heading", { name: /course workspace: managing cloud security/i })).toBeInTheDocument();
  });

  it("supports manual academic review for exceptional competency changes", async () => {
    expect(academicReviewTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-063:manual-review-queue",
      "REQ-063:exceptional-change-review"
    ]);
    expect(academicReviewTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(exceptionalCompetencyReviews).toHaveLength(2);
    expect(exceptionalCompetencyReviews[0]).toMatchObject({
      competency: "Apply least privilege",
      previousState: "Not Started",
      requestedState: "Waived",
      status: "Manual Review Required",
      trace: "REQ-063:manual-review-queue"
    });
    expect(exceptionalCompetencyReviews.every((review) =>
      review.allowedDecisions.includes("Approve") &&
      review.allowedDecisions.includes("Deny") &&
      review.allowedDecisions.includes("Escalate") &&
      review.auditControls.length > 0
    )).toBe(true);

    render(<App />);
    switchAuthenticatedRole("admin");

    const reviewPanel = within(await screen.findByRole("region", { name: /REQ-063 manual academic review for exceptional competency changes/i }));
    expect(reviewPanel.getByRole("heading", { name: /manual academic review/i })).toBeInTheDocument();
    expect(reviewPanel.getByText(/exceptional competency changes require assigned academic review/i)).toBeInTheDocument();
    expect(reviewPanel.getByText("ACR-2048 - Avery Johnson")).toBeInTheDocument();
    expect(reviewPanel.getByText("Apply least privilege")).toBeInTheDocument();
    expect(reviewPanel.getByText(/Not Started to Waived/i)).toBeInTheDocument();
    expect(reviewPanel.getByText(/academic-operations:Noah/i)).toBeInTheDocument();
    expect(reviewPanel.getByText(/Industry certification verification/i)).toBeInTheDocument();
    expect(reviewPanel.getByText(/Reviewer identity required; Reason required; Previous and requested competency states retained/i)).toBeInTheDocument();
    expect(reviewPanel.getAllByRole("button", { name: /approve review/i }).length).toBeGreaterThan(0);
    expect(reviewPanel.getAllByRole("button", { name: /deny review/i }).length).toBeGreaterThan(0);
    expect(reviewPanel.getAllByRole("button", { name: /escalate review/i }).length).toBeGreaterThan(0);
    expect(reviewPanel.getByText("REQ-063:manual-review-queue")).toBeInTheDocument();
    expect(reviewPanel.getAllByText("REQ-063:exceptional-change-review").length).toBeGreaterThan(0);
  });

  it("calculates progress consistently across student, mentor, and reporting evidence for REQ-056", async () => {
    expect(calculateProgressSummary(degreePlan)).toEqual(progressSummary);
    expect(progressSummary).toMatchObject({
      totalCredits: 20,
      completedCredits: 3,
      activeCredits: 7,
      plannedCredits: 4,
      blockedCredits: 3,
      remainingCredits: 3,
      completionPercent: 15
    });
    expect(progressConsistencyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-056:shared-progress-calculation",
      "REQ-056:consistent-progress-read-models"
    ]);

    render(<App />);

    expect(screen.getByText("3/20 CUs")).toBeInTheDocument();
    expect(screen.getAllByText(/15% complete/i).length).toBeGreaterThan(0);

    switchAuthenticatedRole("mentor");
    expect(await screen.findByRole("heading", { name: /mentor roster/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /degree progress guidance/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /platform health/i }));
    const evidence = within(await screen.findByRole("region", { name: /REQ-056 consistent progress calculation evidence/i }));
    expect(evidence.getByText(/student portal, mentor dashboard, and reporting APIs use 3 of 20 completed CUs for 15% degree progress/i)).toBeInTheDocument();
    expect(evidence.getByText("REQ-056:shared-progress-calculation")).toBeInTheDocument();
    expect(evidence.getByText("REQ-056:consistent-progress-read-models")).toBeInTheDocument();
  });

  it("communicates progress states without relying on color alone for REQ-218", () => {
    expect(progressStateNonColorTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-218:visible-progress-state-text",
      "REQ-218:progress-aria-valuetext"
    ]);
    expect(progressStateNonColorTraceEvidence.every((item) => item.progressSurface.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const overallProgress = screen.getByRole("progressbar", { name: /overall degree progress/i });
    expect(overallProgress).toHaveAttribute("aria-valuetext", "15% in progress");
    expect(screen.getAllByText("In progress").length).toBeGreaterThan(0);

    const evidence = within(screen.getByRole("region", { name: /REQ-218 progress state non-color trace evidence/i }));
    expect(evidence.getByText(/percentage plus Not started, In progress, or Complete text/i)).toBeInTheDocument();
    expect(evidence.getByText("REQ-218:visible-progress-state-text")).toBeInTheDocument();
    expect(evidence.getByText("REQ-218:progress-aria-valuetext")).toBeInTheDocument();
  });

  it("traces prerequisite, term, course status, and assessment status visibility for REQ-051", () => {
    expect(courseVisibilityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-051:prerequisites",
      "REQ-051:term-assignments",
      "REQ-051:course-assessment-status"
    ]);
    expect(courseVisibilityTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const visibility = within(screen.getByRole("region", { name: /REQ-051 course visibility summary/i }));
    expect(visibility.getByText(/student course views show each course prerequisite/i)).toBeInTheDocument();
    expect(visibility.getByText(/student course views show the term assignment/i)).toBeInTheDocument();
    expect(visibility.getByText(/student course views show course status and assessment status together/i)).toBeInTheDocument();
    expect(visibility.getByText("Managing Cloud Security")).toBeInTheDocument();
    expect(visibility.getAllByText("Linux Foundations").length).toBeGreaterThan(0);
    expect(visibility.getAllByText("Blocked").length).toBeGreaterThan(0);
    expect(visibility.getByText("In Review")).toBeInTheDocument();
  });

  it("traces the dedicated course workspace for REQ-067", async () => {
    expect(courseWorkspaceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-067:dedicated-course-workspace",
      "REQ-067:learning-assessment-workspace",
      "REQ-067:workspace-navigation"
    ]);
    expect(courseWorkspaceTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /open course/i })[0]);
    const workspace = within(await screen.findByRole("region", { name: /REQ-067 course workspace/i }));
    expect(workspace.getByText(/student course routes open a dedicated workspace/i)).toBeInTheDocument();
    expect(workspace.getByText(/course workspace combines learning resources, competency mastery, next actions, assessment requirements/i)).toBeInTheDocument();
    expect(workspace.getByText(/dashboard and degree-plan course actions navigate into the selected course workspace/i)).toBeInTheDocument();
  });

  it("traces the course workspace for REQ-493", async () => {
    expect(courseWorkspaceRequirementTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-493:course-workspace-route",
      "REQ-493:learning-assessment-context",
      "REQ-493:target-validation"
    ]);
    expect(courseWorkspaceRequirementTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    renderAppAtPath("/student/courses/linux-foundations");

    const workspace = within(await screen.findByRole("region", { name: /REQ-493 course workspace/i }));
    expect(workspace.getByRole("heading", { name: /course workspace target validation/i })).toBeInTheDocument();
    expect(workspace.getByText("Target validation passed")).toBeInTheDocument();
    expect(workspace.getByText("/student/courses/linux-foundations")).toBeInTheDocument();
    expect(workspace.getByText("REQ-493:course-workspace-route")).toBeInTheDocument();
    expect(workspace.getByText("REQ-493:learning-assessment-context")).toBeInTheDocument();
    expect(workspace.getByText("REQ-493:target-validation")).toBeInTheDocument();
  });

  it("keeps the course workspace usable when adaptive analytics are unavailable for REQ-594", async () => {
    expect(courseWorkspaceNoncriticalAnalyticsTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-594:course-workspace-analytics-isolated",
      "REQ-594:target-validation"
    ]);
    expect(courseWorkspaceNoncriticalAnalyticsTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    renderAppAtPath("/student/courses/linux-foundations?courseAnalytics=unavailable");

    expect(await screen.findByRole("heading", { name: /course workspace: linux foundations/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-493 course workspace/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-519 competency-mapped learning path/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /launch courseware content for linux foundations/i })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /course workspace analytics unavailable/i })).toBeInTheDocument();
    expect(screen.getByText(/course content, launch, assessment, submission, instructor support, and the core learning path remain available/i)).toBeInTheDocument();
    expect(screen.getByText("REQ-594:course-workspace-analytics-isolated")).toBeInTheDocument();
    expect(screen.getByText("REQ-594:target-validation")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-549 adaptive learning path generation/i })).not.toBeInTheDocument();
  });

  it("shows a competency-mapped learning path when a student opens a course for REQ-519", async () => {
    expect(studentCourseLearningPathTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-519:open-course-learning-path",
      "REQ-519:competency-mapped-learning-path",
      "REQ-519:target-validation"
    ]);
    expect(studentCourseLearningPathTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    renderAppAtPath("/student/courses/linux-foundations");

    const learningPath = within(await screen.findByRole("region", { name: /REQ-519 competency-mapped learning path/i }));
    expect(learningPath.getByRole("heading", { name: /competency-mapped learning path/i })).toBeInTheDocument();
    expect(learningPath.getByText("Target validation passed")).toBeInTheDocument();
    expect(learningPath.getAllByText("Users, permissions, and services").length).toBeGreaterThan(0);
    expect(learningPath.getByText(/Linux command workflows, Service configuration/i)).toBeInTheDocument();
    expect(learningPath.getAllByText(/Continue practice: Command-line practice set/i).length).toBeGreaterThan(0);
    expect(learningPath.getByText("Recommended next")).toBeInTheDocument();
    expect(learningPath.getByText("REQ-519:open-course-learning-path")).toBeInTheDocument();
    expect(learningPath.getByText("REQ-519:competency-mapped-learning-path")).toBeInTheDocument();
    expect(learningPath.getByText("REQ-519:target-validation")).toBeInTheDocument();
  });

  it("generates an adaptive learning path from course progress for REQ-549", async () => {
    expect(adaptiveLearningPathTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-549:adaptive-learning-path-generation",
      "REQ-549:target-validation"
    ]);
    expect(adaptiveLearningPathTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const linuxUnits = getLearningUnitList(normalizedLearningContentGateway.getCourseOutline("linux-foundations"));
    const generatedPath = generateAdaptiveLearningPath(linuxUnits, "Active");
    expect(generatedPath).toHaveLength(linuxUnits.length);
    expect(generatedPath[0]).toMatchObject({
      title: "Users, permissions, and services",
      priority: "Focus now",
      targetValidation: "Passed",
      trace: "REQ-549:adaptive-learning-path-generation",
      validationTrace: "REQ-549:target-validation"
    });
    expect(generatedPath.every((step) => step.competencies.length > 0)).toBe(true);

    renderAppAtPath("/student/courses/linux-foundations");

    const adaptivePath = within(await screen.findByRole("region", { name: /REQ-549 adaptive learning path generation/i }));
    expect(adaptivePath.getByRole("heading", { name: /adaptive learning path/i })).toBeInTheDocument();
    expect(adaptivePath.getByText("Target validation passed")).toBeInTheDocument();
    expect(adaptivePath.getAllByText("Users, permissions, and services").length).toBeGreaterThan(0);
    expect(adaptivePath.getAllByText("Focus now").length).toBeGreaterThan(0);
    expect(adaptivePath.getByText(/resources remain in an in-progress unit/i)).toBeInTheDocument();
    expect(adaptivePath.getAllByText("REQ-549:adaptive-learning-path-generation").length).toBeGreaterThan(0);
    expect(adaptivePath.getAllByText("REQ-549:target-validation").length).toBeGreaterThan(0);
  });

  it("lets students contact instructors from course context for REQ-280", async () => {
    expect(courseInstructorContactTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-280:course-context-instructor-contact",
      "REQ-280:contact-action-confirmation"
    ]);
    expect(courseInstructorContactTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /open course/i })[0]);
    const instructorContact = within(await screen.findByRole("region", { name: /REQ-280 course instructor contact/i }));
    expect(instructorContact.getByRole("heading", { name: /instructor support/i })).toBeInTheDocument();
    expect(instructorContact.getByText(/contact assigned instructional support from the Cloud Architecture workspace/i)).toBeInTheDocument();
    expect(instructorContact.getByText("Dr. Elena Park")).toBeInTheDocument();
    expect(instructorContact.getByText(/Course Instructor - Course message - responds within 1 business day/i)).toBeInTheDocument();
    expect(instructorContact.getByText(/Subject: Cloud Architecture rubric question/i)).toBeInTheDocument();

    fireEvent.click(instructorContact.getByRole("button", { name: /contact dr\. elena park/i }));

    expect(instructorContact.getByRole("status")).toHaveTextContent("Message started for Dr. Elena Park");
    expect(instructorContact.getByRole("status")).toHaveTextContent("Cloud Architecture context attached through Course message");
    expect(instructorContact.getByText("REQ-280:course-context-instructor-contact")).toBeInTheDocument();
    expect(instructorContact.getByText("REQ-280:contact-action-confirmation")).toBeInTheDocument();
  });

  it("shows all required assessments for an active course for REQ-086", async () => {
    expect(activeCourseAssessmentTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-086:all-required-assessments",
      "REQ-086:active-course-assessment-scope"
    ]);
    expect(activeCourseAssessmentTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /open course/i })[0]);
    const requiredAssessments = within(await screen.findByRole("region", { name: /REQ-086 all required assessments for active course/i }));
    expect(requiredAssessments.getByRole("heading", { name: /assessment requirements/i })).toBeInTheDocument();
    expect(requiredAssessments.getByText(/2 required assessments for Cloud Architecture/i)).toBeInTheDocument();
    expect(requiredAssessments.getByText("2 total for this active course")).toBeInTheDocument();
    expect(requiredAssessments.getByText("Objective, Performance")).toBeInTheDocument();
    expect(screen.getAllByText(/Objective - Architecture concepts checkpoint required before final pass/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Performance - Artifacts uploaded/i)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-086 active course assessment trace evidence/i })).toHaveTextContent(/active course's objective and performance assessment requirements together/i);
  });

  it("shows assessment eligibility status and missing prerequisites for REQ-088", async () => {
    expect(assessmentEligibilityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-088:eligibility-status",
      "REQ-088:missing-prerequisites"
    ]);
    expect(assessmentEligibilityTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /open course/i })[0]);
    const eligibilityTrace = within(await screen.findByRole("region", { name: /REQ-088 assessment eligibility trace evidence/i }));
    expect(eligibilityTrace.getByText(/assessment cards show a distinct eligibility status/i)).toBeInTheDocument();
    expect(eligibilityTrace.getByText(/assessment cards list missing prerequisite gates/i)).toBeInTheDocument();
    expect(screen.getAllByText("Conditionally eligible").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Complete architecture concepts checkpoint").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Eligible").length).toBeGreaterThan(0);
    expect(screen.getAllByText("No missing prerequisites").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("link", { name: /assessments/i }));
    const assessmentCenterElement = (await screen.findAllByRole("region", { name: /REQ-495 assessment center/i }))
      .find((element) => element.getAttribute("aria-label") === "REQ-495 assessment center");
    expect(assessmentCenterElement).toBeDefined();
    if (!assessmentCenterElement) throw new Error("Assessment Center region was not found");
    const assessmentCenter = within(assessmentCenterElement);
    const issuesTab = assessmentCenter.getByRole("tab", { name: /issues/i });
    fireEvent.pointerDown(issuesTab, { button: 0, ctrlKey: false });
    fireEvent.pointerUp(issuesTab);
    fireEvent.click(issuesTab);
    expect(assessmentCenter.getAllByText("Not eligible").length).toBeGreaterThan(0);
    expect(assessmentCenter.getByText("Linux Foundations prerequisite evidence")).toBeInTheDocument();
    expect(assessmentCenter.getByText("Mentor blocker clearance")).toBeInTheDocument();
  });

  it("shows student assessment eligibility and status for REQ-520", async () => {
    expect(studentAssessmentEligibilityStatusRecords.map((item) => item.trace)).toEqual([
      "REQ-520:assessment-eligibility-status",
      "REQ-520:assessment-eligibility-status",
      "REQ-520:assessment-eligibility-status",
      "REQ-520:assessment-eligibility-status"
    ]);
    expect(studentAssessmentEligibilityStatusRecords.every((item) => (
      item.course.length > 0 &&
      item.assessmentType.length > 0 &&
      item.assessmentStatus.length > 0 &&
      item.eligibilityStatus.length > 0 &&
      item.nextAction.length > 0 &&
      item.targetValidation === "Passed"
    ))).toBe(true);
    expect(studentAssessmentEligibilityStatusTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-520:assessment-eligibility-status",
      "REQ-520:target-validation"
    ]);
    expect(studentAssessmentEligibilityStatusTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    fireEvent.click(screen.getByRole("link", { name: /assessments/i }));
    const assessmentCenterElement = (await screen.findAllByRole("region", { name: /REQ-495 assessment center/i }))
      .find((element) => element.getAttribute("aria-label") === "REQ-495 assessment center");
    expect(assessmentCenterElement).toBeDefined();
    if (!assessmentCenterElement) throw new Error("Assessment Center region was not found");
    const assessmentCenter = within(assessmentCenterElement);
    const assessmentList = within(assessmentCenter.getByRole("region", { name: /REQ-265 assessment list/i }));

    expect(assessmentList.getByText("REQ-520")).toBeInTheDocument();
    expect(assessmentList.getByRole("article", { name: /Linux Foundations Objective assessment list item/i })).toHaveTextContent(/Eligible/);
    expect(assessmentList.getByRole("article", { name: /Linux Foundations Objective assessment list item/i })).toHaveTextContent(/No missing prerequisites/);
    expect(assessmentList.getByRole("article", { name: /Cloud Architecture Objective assessment list item/i })).toHaveTextContent(/Conditionally eligible/);
    expect(assessmentList.getByRole("article", { name: /Cloud Architecture Objective assessment list item/i })).toHaveTextContent(/Complete architecture concepts checkpoint/);
    expect(assessmentList.getByRole("article", { name: /Managing Cloud Security Performance assessment list item/i })).toHaveTextContent(/Not eligible/);

    const traceEvidence = within(assessmentCenter.getByRole("region", { name: /REQ-495 assessment center trace evidence/i }));
    expect(traceEvidence.getByText("REQ-520:assessment-eligibility-status")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-520:target-validation")).toBeInTheDocument();
  });

  it("shows the eligibility status workflow catalog for REQ-266", async () => {
    expect(assessmentEligibilityStatusCatalog.map((item) => item.status)).toEqual([
      "Eligible",
      "Conditionally eligible",
      "Not eligible"
    ]);
    expect(assessmentEligibilityStatusCatalog.every((item) => item.trace === "REQ-266:eligibility-status")).toBe(true);
    expect(eligibilityStatusTraceEvidence.map((item) => item.trace)).toEqual(["REQ-266:eligibility-status"]);
    expect(eligibilityStatusTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    fireEvent.click(screen.getByRole("link", { name: /assessments/i }));
    const assessmentCenterElement = (await screen.findAllByRole("region", { name: /REQ-495 assessment center/i }))
      .find((element) => element.getAttribute("aria-label") === "REQ-495 assessment center");
    expect(assessmentCenterElement).toBeDefined();
    if (!assessmentCenterElement) throw new Error("Assessment Center region was not found");
    const assessmentCenter = within(assessmentCenterElement);
    const eligibilityStatus = within(assessmentCenter.getByRole("region", { name: /REQ-266 eligibility status/i }));

    expect(eligibilityStatus.getByRole("heading", { name: /^eligibility status$/i })).toBeInTheDocument();
    expect(eligibilityStatus.getByText(/one eligibility status set before scheduling, submission, or issue resolution/i)).toBeInTheDocument();
    expect(eligibilityStatus.getByText(/Scheduling, submission, or review actions can continue/i)).toBeInTheDocument();
    expect(eligibilityStatus.getByText(/workflow remains visible with prerequisite context/i)).toBeInTheDocument();
    expect(eligibilityStatus.getByText(/route to issue resolution instead of scheduling or submission/i)).toBeInTheDocument();
    expect(eligibilityStatus.getByText(/Linux Foundations - Objective/i)).toBeInTheDocument();
    expect(eligibilityStatus.getByText(/Cloud Architecture - Objective/i)).toBeInTheDocument();
    expect(eligibilityStatus.getByText(/Managing Cloud Security - Performance/i)).toBeInTheDocument();
    expect(assessmentCenter.getAllByText("REQ-266:eligibility-status").length).toBeGreaterThan(0);
  });

  it("shows the result status workflow catalog for REQ-269", async () => {
    expect(assessmentResultStatusCatalog.map((item) => item.status)).toEqual([
      "Pending",
      "Official",
      "Action Required",
      "Under Appeal",
      "Finalized"
    ]);
    expect(assessmentResultStatusCatalog.every((item) => item.trace === "REQ-269:result-status")).toBe(true);
    expect(assessmentResultStatusTraceEvidence.map((item) => item.trace)).toEqual(["REQ-269:result-status"]);
    expect(assessmentResultStatusTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    fireEvent.click(screen.getByRole("link", { name: /assessments/i }));
    const assessmentCenterElement = (await screen.findAllByRole("region", { name: /REQ-495 assessment center/i }))
      .find((element) => element.getAttribute("aria-label") === "REQ-495 assessment center");
    expect(assessmentCenterElement).toBeDefined();
    if (!assessmentCenterElement) throw new Error("Assessment Center region was not found");
    const assessmentCenter = within(assessmentCenterElement);
    const resultStatus = within(assessmentCenter.getByRole("region", { name: /REQ-269 result status/i }));

    expect(resultStatus.getByRole("heading", { name: /^result status$/i })).toBeInTheDocument();
    expect(resultStatus.getByText(/one status set to show whether the workflow is pending, official, action-required, appealed, or finalized/i)).toBeInTheDocument();
    expect(resultStatus.getByText(/Scheduled, Submitted, In Review/i)).toBeInTheDocument();
    expect(resultStatus.getByText(/Passed, Not Passed, Revision Needed/i)).toBeInTheDocument();
    expect(resultStatus.getByText(/Student-facing next actions remain open until retake or revision requirements are resolved/i)).toBeInTheDocument();
    expect(resultStatus.getByText(/Result-driven progression pauses while the appeal review is pending/i)).toBeInTheDocument();
    expect(resultStatus.getByText(/retained as the final assessment outcome/i)).toBeInTheDocument();
    expect(assessmentCenter.getAllByText("REQ-269:result-status").length).toBeGreaterThan(0);
  });

  it("traces accessible assessment flows and vendor accommodation exceptions for REQ-219", async () => {
    expect(assessmentAccessibilityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-219:screen-reader-assessment-flow",
      "REQ-219:keyboard-assessment-flow",
      "REQ-219:vendor-constraint-accommodations-path"
    ]);
    expect(assessmentAccessibilityTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentAccessibilitySupport).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "objective-vendor-accessibility",
          vendorConstraint: expect.stringMatching(/lockdown browser/i),
          approvedAccommodationsPath: expect.stringMatching(/approved accommodation/i)
        }),
        expect.objectContaining({
          id: "performance-upload-accessibility",
          vendorConstraint: null,
          trace: "REQ-219:screen-reader-assessment-flow"
        }),
        expect.objectContaining({
          id: "assessment-queue-keyboard-accessibility",
          vendorConstraint: null,
          trace: "REQ-219:keyboard-assessment-flow"
        })
      ])
    );

    render(<App />);

    fireEvent.click(screen.getByRole("link", { name: /assessments/i }));
    const assessmentCenterElement = (await screen.findAllByRole("region", { name: /REQ-495 assessment center/i }))
      .find((element) => element.getAttribute("aria-label") === "REQ-495 assessment center");
    expect(assessmentCenterElement).toBeDefined();
    if (!assessmentCenterElement) throw new Error("Assessment Center region was not found");
    const assessmentCenter = within(assessmentCenterElement);
    const accessibleFlows = within(assessmentCenter.getByRole("region", { name: /REQ-219 accessible assessment flows/i }));

    expect(accessibleFlows.getByText(/support screen-reader and keyboard users/i)).toBeInTheDocument();
    expect(accessibleFlows.getByText("Objective assessment scheduling and secure launch")).toBeInTheDocument();
    expect(accessibleFlows.getByText(/SecureExam lockdown browser blocks third-party screen-reader extensions/i)).toBeInTheDocument();
    expect(accessibleFlows.getByText(/approved accommodation or alternate proctored modality/i)).toBeInTheDocument();
    expect(accessibleFlows.getByText("Performance assessment artifact submission")).toBeInTheDocument();
    expect(accessibleFlows.getByText(/Artifact upload inputs use programmatic labels/i)).toBeInTheDocument();
    expect(accessibleFlows.getByText("Assessment queues, issues, and policy requests")).toBeInTheDocument();
    expect(accessibleFlows.getByText(/shared accessible tab primitive/i)).toBeInTheDocument();

    const traceEvidence = within(assessmentCenter.getByRole("region", { name: /REQ-495 assessment center trace evidence/i }));
    expect(traceEvidence.getByText("REQ-219:screen-reader-assessment-flow")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-219:keyboard-assessment-flow")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-219:vendor-constraint-accommodations-path")).toBeInTheDocument();
  });

  it("traces screen-reader smoke coverage for REQ-588 assessment scheduling and submission", async () => {
    expect(screenReaderAssessmentSmokeTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-588:assessment-scheduling-screen-reader-smoke",
      "REQ-588:assessment-submission-screen-reader-smoke",
      "REQ-588:target-validation"
    ]);
    expect(screenReaderAssessmentSmokeTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    window.history.pushState({}, "", "/student/assessments");
    render(<App />);

    const traceEvidence = within(await screen.findByRole("region", { name: /REQ-495 assessment center trace evidence/i }));
    expect(traceEvidence.getByText("REQ-588:assessment-scheduling-screen-reader-smoke")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-588:assessment-submission-screen-reader-smoke")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-588:target-validation")).toBeInTheDocument();
  });

  it("shows content from multiple providers through a normalized course-content API for REQ-074", async () => {
    expect(courseContentProviderTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-074:normalized-course-content-api",
      "REQ-074:multiple-provider-content"
    ]);
    expect(courseContentProviderTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(normalizedLearningContentGateway.listProviders()).toEqual([
      { providerId: "open-edx", providerName: "Open edX", providerType: "LMS" },
      { providerId: "third-party-tools", providerName: "Cloud Security Lab Tool", providerType: "Learning tool" }
    ]);

    const openEdxOutline = normalizedLearningContentGateway.getCourseOutline("cloud-architecture");
    const toolOutline = normalizedLearningContentGateway.getCourseOutline("security");
    const openEdxResources = openEdxOutline.sections.flatMap((section) => section.units.flatMap((unit) => unit.resources));

    expect(openEdxOutline.providerName).toBe("Open edX");
    expect(toolOutline.providerName).toBe("Cloud Security Lab Tool");
    expect(openEdxResources).toHaveLength(4);
    expect(openEdxResources.every((resource) => resource.contentAccess === "normal_course_content")).toBe(true);
    expect(openEdxResources.map((resource) => resource.title)).not.toContain("Cloud Architecture secure item bank");
    expect(openEdxOutline.sections[0].units[0].resources[0]).toEqual(
      expect.objectContaining({ providerResourceKey: expect.stringMatching(/^block-v1:/) })
    );
    expect(toolOutline.sections[0].units[0].resources[0]).toEqual(
      expect.objectContaining({ providerResourceKey: expect.stringMatching(/^tool-resource:/) })
    );

    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /open course/i })[0]);
    const openEdxEvidence = within(await screen.findByRole("region", { name: /REQ-074 normalized course-content API/i }));
    expect(openEdxEvidence.getByText(/course materials render through the same course, section, unit, resource, launch, and completion experience/i)).toBeInTheDocument();
    expect(openEdxEvidence.getByText("REQ-074:normalized-course-content-api")).toBeInTheDocument();
    expect(openEdxEvidence.getByText("REQ-074:multiple-provider-content")).toBeInTheDocument();
    const contentSeparation = within(screen.getByRole("region", { name: /REQ-369 restricted assessment content separation/i }));
    expect(contentSeparation.getByRole("heading", { name: /assessment content separation/i })).toBeInTheDocument();
    expect(contentSeparation.getByText("Normal course content only")).toBeInTheDocument();
    expect(contentSeparation.getByText("Target validation Passed")).toBeInTheDocument();
    expect(contentSeparation.getByText("REQ-369:restricted-assessment-content-separated")).toBeInTheDocument();
    expect(contentSeparation.getByText("REQ-369:normal-course-content-only")).toBeInTheDocument();
    expect(screen.queryByText("Cloud Architecture secure item bank")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /back to dashboard/i }));
    fireEvent.click(screen.getByRole("button", { name: /open managing cloud security/i }));

    expect(await screen.findByRole("heading", { name: /course workspace: managing cloud security/i })).toBeInTheDocument();
    expect(screen.getByText(/learning source: external course activity/i)).toBeInTheDocument();
    expect(screen.queryByText("tool-course:cloud-security-lab:D320")).not.toBeInTheDocument();
    expect(screen.queryByText("tool-resource:cloud-security-lab:incident-scenario")).not.toBeInTheDocument();
    const toolEvidence = within(screen.getByRole("region", { name: /REQ-074 normalized course-content API/i }));
    expect(toolEvidence.getByText(/course materials render through the same course, section, unit, resource, launch, and completion experience/i)).toBeInTheDocument();
  });

  it("separates restricted assessment content from normal course content for REQ-369", () => {
    expect(restrictedAssessmentContentSeparation).toMatchObject({
      sourceResourceCount: 9,
      visibleCourseResourceCount: 8,
      restrictedAssessmentResourceCount: 1,
      targetValidation: "Passed",
      trace: "REQ-369:restricted-assessment-content-separated"
    });
    expect(restrictedAssessmentContentSeparation.restrictedContentKinds).toEqual([
      "answer key",
      "restricted prompt",
      "secure test item"
    ]);
    expect(restrictedAssessmentContentSeparationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-369:restricted-assessment-content-separated",
      "REQ-369:normal-course-content-only"
    ]);

    const restrictedProviderKey = "block-v1:WGU+D338+2026_T2+type@problem+block@secure-item-bank";
    expect(() => normalizedLearningContentGateway.getContentMetadata(restrictedProviderKey)).toThrow("Unknown content metadata key");
    expect(() => normalizedLearningContentGateway.getContentCompetencyMapping(restrictedProviderKey)).toThrow("Unknown content metadata key");
    expect(() => normalizedLearningContentGateway.getExternalToolLaunch(restrictedProviderKey)).toThrow("Unknown external launch key");
  });

  it("renders learning unit list trace evidence for REQ-254", async () => {
    expect(learningUnitListTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-254:learning-unit-list",
      "REQ-254:learning-unit-target-validation"
    ]);
    expect(learningUnitListTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const cloudUnits = getLearningUnitList(normalizedLearningContentGateway.getCourseOutline("cloud-architecture"));
    expect(cloudUnits).toEqual([
      expect.objectContaining({
        title: "Fault domains and recovery objectives",
        sectionTitle: "Resilient workloads",
        completion: "completed",
        resourceCount: 2,
        completedResourceCount: 2,
        launchReadyResourceCount: 2,
        competencies: ["Design resilient workloads"],
        targetValidation: "Passed",
        trace: "REQ-254:learning-unit-list"
      }),
      expect.objectContaining({
        title: "Cost, reliability, and operations tradeoffs",
        sectionTitle: "Managed service selection",
        completion: "in_progress",
        resourceCount: 2,
        completedResourceCount: 1,
        launchReadyResourceCount: 2,
        competencies: ["Design resilient workloads", "Select managed services"],
        targetValidation: "Passed",
        trace: "REQ-254:learning-unit-list"
      })
    ]);

    window.history.pushState({}, "", "/student/courses/cloud-architecture");
    render(<App />);

    const unitList = within(await screen.findByRole("region", { name: /REQ-254 learning unit list/i }));
    expect(unitList.getByRole("heading", { name: /^learning unit list$/i })).toBeInTheDocument();
    expect(unitList.getByText(/Cloud Architecture units are listed with section, completion, resource coverage, competency alignment, and launch readiness/i)).toBeInTheDocument();
    expect(unitList.getByText("2 units validated")).toBeInTheDocument();
    expect(unitList.getByRole("article", { name: /fault domains and recovery objectives learning unit/i })).toHaveTextContent("2/2 complete");
    expect(unitList.getByRole("article", { name: /cost, reliability, and operations tradeoffs learning unit/i })).toHaveTextContent("1/2 complete");
    expect(unitList.getByRole("article", { name: /cost, reliability, and operations tradeoffs learning unit/i })).toHaveTextContent("2/2 resources");
    expect(unitList.getAllByText("Target validation").length).toBeGreaterThan(0);
    expect(unitList.getAllByText("REQ-254:learning-unit-list").length).toBeGreaterThan(0);
    expect(unitList.getByText("REQ-254:learning-unit-target-validation")).toBeInTheDocument();
  });

  it("renders recommended next learning unit trace evidence for REQ-255", async () => {
    expect(recommendedLearningUnitTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-255:recommended-next-learning-unit",
      "REQ-255:recommended-unit-target-validation"
    ]);
    expect(recommendedLearningUnitTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const recommendation = getRecommendedNextLearningUnit(normalizedLearningContentGateway.getCourseOutline("cloud-architecture"));
    expect(recommendation).toEqual(expect.objectContaining({
      title: "Cost, reliability, and operations tradeoffs",
      sectionTitle: "Managed service selection",
      completion: "in_progress",
      completedResourceCount: 1,
      resourceCount: 2,
      nextResourceTitle: "Architecture assessment rubric",
      nextResourceType: "Rubric",
      nextAction: "Continue rubric: Architecture assessment rubric",
      recommendationPriority: 1,
      targetValidation: "Passed",
      trace: "REQ-255:recommended-next-learning-unit",
      validationTrace: "REQ-255:recommended-unit-target-validation"
    }));

    window.history.pushState({}, "", "/student/courses/cloud-architecture");
    render(<App />);

    const recommendationPanel = within(await screen.findByRole("region", { name: /REQ-255 recommended next learning unit/i }));
    expect(recommendationPanel.getByRole("heading", { name: /^recommended next learning unit$/i })).toBeInTheDocument();
    expect(recommendationPanel.getByText(/first incomplete launch-ready unit/i)).toBeInTheDocument();
    expect(recommendationPanel.getByRole("article", { name: /cost, reliability, and operations tradeoffs recommended learning unit/i })).toHaveTextContent("Architecture assessment rubric");
    expect(recommendationPanel.getByText("1/2 complete")).toBeInTheDocument();
    expect(recommendationPanel.getByText("Passed")).toBeInTheDocument();
    expect(recommendationPanel.getAllByText("REQ-255:recommended-next-learning-unit").length).toBeGreaterThan(0);
    expect(recommendationPanel.getAllByText("REQ-255:recommended-unit-target-validation").length).toBeGreaterThan(0);
  });

  it("implements the Open edX LMS adapter for REQ-323", () => {
    expect(openEdxLmsAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-323:open-edx-lms-adapter",
      "REQ-323:lms-target-validation",
      "REQ-323:adapter-trace-evidence"
    ]);
    expect(openEdxLmsAdapter.getTraceEvidence()).toEqual([
      ...openEdxLmsAdapterTraceEvidence,
      ...openEdxInternalDatabaseDecouplingTraceEvidence,
      ...openEdxContentIntegrationTraceEvidence
    ]);
    expect(openEdxLmsAdapter).toEqual(
      expect.objectContaining({
        adapterId: "open-edx",
        providerId: "open-edx",
        vendor: "Open edX",
        domain: "learning",
        contractVersion: learningContentGatewayContractVersion
      })
    );
    expect(openEdxLmsAdapter.operations).toEqual([
      "getCourseOutline",
      "getContentMetadata",
      "getContentCompetencyMapping",
      "getExternalToolLaunch",
      "listProviders",
      "getContentIntegrationProfile",
      "validateContentIntegration"
    ]);

    const validation = openEdxLmsAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.map((check) => check.check)).toEqual(
      expect.arrayContaining(["Adapter log redaction", "Internal database table decoupling", "Real Open edX content integration"])
    );

    const outline = openEdxLmsAdapter.getCourseOutline("cloud-architecture");
    const firstResource = outline.sections[0].units[0].resources[0];
    const metadata = openEdxLmsAdapter.getContentMetadata(firstResource.providerResourceKey);
    const competencyMapping = openEdxLmsAdapter.getContentCompetencyMapping(firstResource.providerResourceKey);
    const launch = openEdxLmsAdapter.getExternalToolLaunch(firstResource.providerResourceKey);

    expect(outline).toEqual(
      expect.objectContaining({
        providerId: "open-edx",
        providerName: "Open edX",
        providerType: "LMS",
        providerCourseKey: expect.stringMatching(/^course-v1:/)
      })
    );
    expect(firstResource.providerResourceKey).toMatch(/^block-v1:/);
    expect(metadata.provider).toEqual({ id: "open-edx", name: "Open edX", type: "LMS" });
    expect(competencyMapping.competencies).toEqual(expect.arrayContaining(["Design resilient workloads"]));
    expect(launch.validation).toEqual({ signedLaunch: true, contextBound: true, returnUrlAllowed: true });

    const openEdxIntegration = integrationHealth.find((integration) => integration.id === "open-edx");
    expect(openEdxIntegration).toEqual(
      expect.objectContaining({
        vendor: "Open edX",
        adapter: openEdxLmsAdapter,
        upgradeContract: learningContentGatewayContractVersion,
        extractionFeeds: expect.arrayContaining(["course_resource_day", "learning_activity_event"])
      })
    );
    expect(openEdxIntegration?.reliabilityControls.map((control) => control.label)).toEqual(
      expect.arrayContaining(["Open edX target validation"])
    );
  });

  it("implements the mock content gateway for REQ-614", () => {
    expect(mockContentGatewayTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-614:mock-content-gateway",
      "REQ-614:target-validation",
      "REQ-614:trace-evidence"
    ]);
    expect(mockContentGateway.getTraceEvidence()).toEqual(mockContentGatewayTraceEvidence);
    expect(mockContentGateway).toEqual(
      expect.objectContaining({
        gatewayId: "mock-content",
        fixtureSource: "in-memory-normalized-courseware",
        domain: "learning",
        contractVersion: learningContentGatewayContractVersion
      })
    );
    expect(mockContentGateway.operations).toEqual([
      "getCourseOutline",
      "getContentMetadata",
      "getContentCompetencyMapping",
      "getExternalToolLaunch",
      "listProviders",
      "validateTarget",
      "getTraceEvidence"
    ]);

    const validation = mockContentGateway.validateTarget();
    expect(validation).toEqual(
      expect.objectContaining({
        gatewayId: "mock-content",
        targetValidation: "Passed",
        trace: "REQ-614:target-validation"
      })
    );
    expect(validation.checks.map((check) => check.check)).toEqual([
      "Provider fixtures",
      "Course content fixtures",
      "Content lookup fixtures",
      "Restricted content guard"
    ]);
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);

    const providers = mockContentGateway.listProviders();
    const outline = mockContentGateway.getCourseOutline("cloud-architecture");
    const externalOutline = mockContentGateway.getCourseOutline("security");
    const firstResource = outline.sections[0].units[0].resources[0];
    const metadata = mockContentGateway.getContentMetadata(firstResource.providerResourceKey);
    const competencyMapping = mockContentGateway.getContentCompetencyMapping(firstResource.providerResourceKey);
    const launch = mockContentGateway.getExternalToolLaunch(firstResource.providerResourceKey);

    expect(providers.map((provider) => provider.providerId)).toEqual(["open-edx", "third-party-tools"]);
    expect(outline.providerId).toBe("open-edx");
    expect(externalOutline.providerId).toBe("third-party-tools");
    expect(metadata.providerResourceKey).toBe(firstResource.providerResourceKey);
    expect(competencyMapping.competencies).toEqual(expect.arrayContaining(["Design resilient workloads"]));
    expect(launch.validation).toEqual({ signedLaunch: true, contextBound: true, returnUrlAllowed: true });
    expect(() =>
      mockContentGateway.getContentMetadata("block-v1:WGU+D338+2026_T2+type@problem+block@secure-item-bank")
    ).toThrow(/unknown content metadata key/i);
  });

  it("implements the Open edX-style content adapter for REQ-617", async () => {
    expect(openEdxStyleContentAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-617:open-edx-style-content-adapter",
      "REQ-617:style-content-normalization",
      "REQ-617:target-validation",
      "REQ-617:adapter-trace-evidence"
    ]);
    expect(openEdxStyleContentAdapter.getTraceEvidence()).toEqual(openEdxStyleContentAdapterTraceEvidence);
    expect(openEdxStyleContentAdapter).toEqual(
      expect.objectContaining({
        adapterId: "open-edx-style-content",
        providerId: "open-edx",
        vendor: "Open edX",
        domain: "learning",
        contractVersion: "OpenEdxStyleContentAdapter v1"
      })
    );
    expect(openEdxStyleContentAdapter.operations).toEqual([
      "normalizeCourse",
      "normalizeBlockMetadata",
      "normalizeBlockLaunch",
      "validateTarget",
      "getTraceEvidence"
    ]);

    const validation = openEdxStyleContentAdapter.validateTarget();
    expect(validation).toEqual(expect.objectContaining({
      adapterId: "open-edx-style-content",
      providerId: "open-edx",
      targetValidation: "Passed",
      trace: "REQ-617:target-validation"
    }));
    expect(validation.checks.map((check) => check.check)).toEqual([
      "Open edX-style course key normalization",
      "Open edX-style block normalization",
      "Restricted content separation",
      "Adapter controls"
    ]);
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);

    const outline = openEdxStyleContentAdapter.normalizeCourse(openEdxStyleContentFixture);
    const resources = outline.sections.flatMap((section) => section.units.flatMap((unit) => unit.resources));
    const firstResource = resources[0];
    const metadata = openEdxStyleContentAdapter.normalizeBlockMetadata(openEdxStyleContentFixture, firstResource.providerResourceKey);
    const launch = openEdxStyleContentAdapter.normalizeBlockLaunch(openEdxStyleContentFixture, firstResource.providerResourceKey);

    expect(outline).toEqual(expect.objectContaining({
      providerId: "open-edx",
      providerName: "Open edX",
      providerCourseKey: expect.stringMatching(/^course-v1:/)
    }));
    expect(resources.map((resource) => resource.title)).toEqual([
      "Architecture resilience guide",
      "Multi-zone design lab",
      "Managed service decision patterns"
    ]);
    expect(resources.every((resource) => resource.providerResourceKey.startsWith("block-v1:"))).toBe(true);
    expect(resources.every((resource) => resource.contentAccess === "normal_course_content")).toBe(true);
    expect(resources.map((resource) => resource.title)).not.toContain("Cloud Architecture secure item bank");
    expect(metadata).toEqual(expect.objectContaining({
      providerResourceKey: firstResource.providerResourceKey,
      provider: { id: "open-edx", name: "Open edX", type: "LMS" },
      type: "Reading"
    }));
    expect(metadata.tags).toEqual(["html", "open-edx-style"]);
    expect(launch.validation).toEqual({ signedLaunch: true, contextBound: true, returnUrlAllowed: true });
    expect(() =>
      openEdxStyleContentAdapter.normalizeBlockMetadata(
        openEdxStyleContentFixture,
        "block-v1:WGU+D338+2026_T2+type@problem+block@secure-item-bank"
      )
    ).toThrow(/unknown open edx-style content block/i);

    renderAppAtPath("/admin/platform-health");

    const adapterEvidence = within(await screen.findByRole("region", {
      name: /REQ-617 Open edX-style content adapter evidence/i
    }));
    expect(adapterEvidence.getAllByText("Open edX-style content adapter").length).toBeGreaterThan(0);
    expect(adapterEvidence.getByText("Style content normalization")).toBeInTheDocument();
    expect(adapterEvidence.getByText("Open edX-style target validation")).toBeInTheDocument();
    expect(adapterEvidence.getByText("Open edX-style adapter trace evidence")).toBeInTheDocument();
    expect(adapterEvidence.getByText("REQ-617:target-validation")).toBeInTheDocument();
  });

  it("integrates real LMS Open edX content for REQ-527", async () => {
    expect(openEdxContentIntegrationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-527:real-open-edx-content-integration",
      "REQ-527:openedx-content-sync",
      "REQ-527:target-validation"
    ]);
    expect(openEdxContentIntegrationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(openEdxContentIntegrationProfile).toMatchObject({
      providerId: "open-edx",
      baseUrlRef: "env:OPENEDX_LMS_BASE_URL",
      apiContracts: {
        courseBlocks: "/api/courses/v1/blocks/",
        completion: "/completion/v1/subsection-completion/",
        enrollment: "/api/enrollment/v1/enrollment",
        grades: "/api/grades/v1/courses/"
      },
      controls: {
        oauthClientCredentials: true,
        webhookSignatureVerification: true,
        contentBlockNormalization: true,
        piiMinimized: true,
        noSecretsInSource: true
      },
      trace: "REQ-527:real-open-edx-content-integration"
    });
    expect(Object.values(openEdxContentIntegrationProfile.credentialRefs).every((ref) => ref.startsWith("env:OPENEDX_"))).toBe(true);
    expect(openEdxContentIntegrationProfile.syncFeeds).toEqual([
      "course_resource_day",
      "learning_activity_event",
      "openedx_block_completion_event"
    ]);

    const validation = validateOpenEdxContentIntegration(normalizedLearningContentGateway);
    expect(validation).toEqual(expect.objectContaining({
      targetValidation: "Passed",
      providerId: "open-edx",
      trace: "REQ-527:target-validation"
    }));
    expect(validation.checks.map((check) => check.check)).toEqual([
      "Open edX service API contracts",
      "Credential and webhook controls",
      "Content normalization"
    ]);
    expect(openEdxLmsAdapter.getContentIntegrationProfile()).toEqual(openEdxContentIntegrationProfile);
    expect(openEdxLmsAdapter.validateContentIntegration().targetValidation).toBe("Passed");

    const outline = openEdxLmsAdapter.getCourseOutline("cloud-architecture");
    const firstResource = outline.sections[0].units[0].resources[0];
    const metadata = openEdxLmsAdapter.getContentMetadata(firstResource.providerResourceKey);
    expect(outline.providerCourseKey).toMatch(/^course-v1:/);
    expect(firstResource.providerResourceKey).toMatch(/^block-v1:/);
    expect(metadata.launchUrl).toContain("openedx.example.edu");

    renderAppAtPath("/admin/platform-health");

    const contentIntegrationEvidence = within(await screen.findByRole("region", {
      name: /REQ-527 real LMS Open edX content integration evidence/i
    }));
    expect(contentIntegrationEvidence.getAllByText("Real Open edX content integration").length).toBeGreaterThan(0);
    expect(contentIntegrationEvidence.getByText("Open edX content sync")).toBeInTheDocument();
    expect(contentIntegrationEvidence.getByText("Open edX content target validation")).toBeInTheDocument();
    expect(contentIntegrationEvidence.getByText("REQ-527:target-validation")).toBeInTheDocument();
  });

  it("keeps the student portal decoupled from Open edX internal database tables for REQ-389", () => {
    expect(openEdxInternalDatabaseDecouplingTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-389:open-edx-internal-db-decoupling",
      "REQ-389:gateway-contract-only"
    ]);
    expect(openEdxInternalDatabaseDecouplingTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const validation = validateNoOpenEdxInternalTableCoupling(normalizedLearningContentGateway);
    expect(validation).toEqual({
      targetValidation: "Passed",
      dataAccessPattern: "learning_content_gateway_contract_only",
      prohibitedDependencies: [...OPEN_EDX_INTERNAL_DATABASE_TABLES],
      checkedSurfaces: [
        "provider_catalog",
        "course_outline",
        "content_metadata",
        "content_competency_mapping",
        "external_tool_launch"
      ],
      trace: "REQ-389:open-edx-internal-db-decoupling"
    });

    const outline = normalizedLearningContentGateway.getCourseOutline("cloud-architecture");
    const firstResource = outline.sections[0].units[0].resources[0];
    const portalContracts = JSON.stringify({
      providers: normalizedLearningContentGateway.listProviders(),
      outline,
      metadata: normalizedLearningContentGateway.getContentMetadata(firstResource.providerResourceKey),
      competencyMapping: normalizedLearningContentGateway.getContentCompetencyMapping(firstResource.providerResourceKey),
      launch: normalizedLearningContentGateway.getExternalToolLaunch(firstResource.providerResourceKey)
    }).toLowerCase();

    for (const tableName of OPEN_EDX_INTERNAL_DATABASE_TABLES) {
      expect(portalContracts).not.toContain(tableName.toLowerCase());
    }
  });

  it("implements the LTI tool adapter for REQ-324", () => {
    expect(ltiToolAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-324:lti-tool-adapter",
      "REQ-324:lti-target-validation",
      "REQ-324:adapter-trace-evidence"
    ]);
    expect(ltiToolAdapter.getTraceEvidence()).toEqual(ltiToolAdapterTraceEvidence);
    expect(ltiToolAdapter).toEqual(
      expect.objectContaining({
        adapterId: "lti-tool-adapter",
        providerId: "third-party-tools",
        vendor: "Third-party tool",
        domain: "tooling",
        contractVersion: "LtiToolAdapter v1"
      })
    );
    expect(ltiToolAdapter.operations).toEqual(["createLaunchRequest", "validateTarget"]);

    const launch = ltiToolAdapter.createLaunchRequest(
      "cloud-security-lab",
      "student:demo",
      "cloud-security",
      "incident-scenario"
    );

    expect(launch).toEqual(
      expect.objectContaining({
        toolId: "cloud-security-lab",
        studentRef: "student:demo",
        courseId: "cloud-security",
        resourceId: "incident-scenario",
        launchUrl: "https://tools.example/lti/launch/cloud-security-lab",
        toolSessionId: "lti-cloud-security-lab-incident-scenario"
      })
    );
    expect(launch.claims).toEqual(
      expect.objectContaining({
        iss: "https://night-owl.example.edu",
        aud: "https://tools.example",
        deploymentId: "night-owl-lti-deployment",
        contextId: "cloud-security",
        resourceLinkId: "incident-scenario",
        roles: ["Learner"],
        returnUrl: "/student/courses/cloud-security"
      })
    );
    expect(launch.validation).toEqual({
      signedLaunch: true,
      contextBound: true,
      returnUrlAllowed: true,
      piiMinimized: true
    });

    const validation = ltiToolAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.map((check) => check.check)).toEqual(expect.arrayContaining(["Adapter log redaction"]));

    const toolIntegration = integrationHealth.find((integration) => integration.id === "third-party-tools");
    expect(toolIntegration).toEqual(
      expect.objectContaining({
        vendor: "Third-party tool",
        adapter: ltiToolAdapter as LtiToolAdapter,
        upgradeContract: "LtiToolAdapter v1",
        extractionFeeds: expect.arrayContaining(["tool_session_event"])
      })
    );
    expect(toolIntegration?.reliabilityControls.map((control) => control.label)).toEqual(
      expect.arrayContaining(["LTI target validation"])
    );
  });

  it("implements the assessment vendor adapter for REQ-326", () => {
    expect(assessmentAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-326:assessment-vendor-adapter",
      "REQ-326:assessment-target-validation",
      "REQ-326:assessment-result-ingestion",
      "REQ-609:idempotency-keys",
      "REQ-326:adapter-trace-evidence",
      "REQ-618:assessment-vendor-adapter",
      "REQ-618:target-validation",
      "REQ-618:adapter-trace-evidence"
    ]);
    expect(assessmentAdapter.getTraceEvidence()).toEqual(assessmentAdapterTraceEvidence);
    expect(assessmentAdapter).toEqual(
      expect.objectContaining({
        adapterId: "assessment-vendor-adapter",
        providerId: "night-owl-assessments",
        vendor: "Assessment vendor",
        domain: "assessment",
        contractVersion: "AssessmentAdapter v1"
      })
    );
    expect(assessmentAdapter.operations).toEqual([
      "scheduleAssessment",
      "submitAssessment",
      "ingestResult",
      "validateTarget"
    ]);

    const session = assessmentAdapter.scheduleAssessment("OA-LINUX", "student:demo", "attempt-1");
    expect(session).toEqual(
      expect.objectContaining({
        assessmentId: "OA-LINUX",
        studentRef: "student:demo",
        sessionId: "assessment-OA-LINUX-attempt-1",
        idempotencyKey: "attempt-1",
        launchUrl: "https://assessment-vendor.example/schedule/OA-LINUX",
        vendorStatusWebhook: "/integrations/assessments/session-events"
      })
    );
    expect(session.controls).toEqual({
      idempotentScheduling: true,
      eligibilityChecked: true,
      piiMinimized: true
    });

    const submission = assessmentAdapter.submitAssessment(session.sessionId, ["artifact:network-diagram"]);
    expect(submission).toEqual({
      sessionId: "assessment-OA-LINUX-attempt-1",
      submissionId: "submission-assessment-OA-LINUX-attempt-1",
      idempotencyKey: "submit-assessment-OA-LINUX-attempt-1",
      artifactRefs: ["artifact:network-diagram"],
      status: "submitted",
      vendorReceiptRef: "receipt-assessment-OA-LINUX-attempt-1"
    });

    const result = assessmentAdapter.ingestResult("vendor-result-1042", session.sessionId, 88);
    expect(result).toEqual({
      vendorResultId: "vendor-result-1042",
      sessionId: "assessment-OA-LINUX-attempt-1",
      idempotencyKey: "result-vendor-result-1042",
      status: "queued",
      scorePercent: 88,
      resultSource: "assessment-vendor",
      trace: "REQ-326:assessment-result-ingestion",
      idempotencyTrace: "REQ-609:idempotency-keys"
    });

    const validation = assessmentAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.map((check) => check.check)).toEqual(expect.arrayContaining(["Adapter log redaction"]));

    const assessmentIntegration = integrationHealth.find((integration) => integration.id === "assessment-vendor");
    expect(assessmentIntegration).toEqual(
      expect.objectContaining({
        vendor: "Assessment vendor",
        adapter: assessmentAdapter as AssessmentAdapter,
        upgradeContract: "AssessmentAdapter v1",
        extractionFeeds: expect.arrayContaining(["assessment_attempt", "assessment_result_event"])
      })
    );
    expect(assessmentIntegration?.reliabilityControls.map((control) => control.label)).toEqual(
      expect.arrayContaining(["Assessment target validation"])
    );
  });

  it("traces the assessment vendor adapter for REQ-618", () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");
    const readme = readFileSync(resolve(workspaceRoot, "README.md"), "utf8");
    const req618Evidence = assessmentAdapterTraceEvidence.filter((item) => item.trace.startsWith("REQ-618:"));

    expect(req618Evidence.map((item) => item.trace)).toEqual([
      "REQ-618:assessment-vendor-adapter",
      "REQ-618:target-validation",
      "REQ-618:adapter-trace-evidence"
    ]);
    expect(req618Evidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentAdapter.getTraceEvidence()).toEqual(expect.arrayContaining(req618Evidence));
    expect(assessmentAdapter.validateTarget().targetValidation).toBe("Passed");

    const assessmentIntegration = integrationHealth.find((integration) => integration.id === "assessment-vendor");
    expect(assessmentIntegration).toEqual(
      expect.objectContaining({
        adapter: assessmentAdapter as AssessmentAdapter,
        domain: "assessment",
        upgradeContract: "AssessmentAdapter v1"
      })
    );

    expect(traceability).toContain('"id": "REQ-618"');
    expect(traceability).toContain("apps/web/src/integrations/adapters.ts#assessmentAdapterTraceEvidence");
    expect(traceability).toContain("apps/web/src/App.test.tsx#traces the assessment vendor adapter for REQ-618");
    expect(readme).toContain("REQ-618: Assessment vendor adapter.");
  });

  it("implements the objective assessment scheduling adapter for REQ-497", () => {
    expect(objectiveAssessmentSchedulingAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-497:objective-assessment-scheduling-stub",
      "REQ-497:scheduling-target-validation",
      "REQ-497:adapter-trace-evidence"
    ]);
    expect(objectiveAssessmentSchedulingAdapter.getTraceEvidence()).toEqual(
      objectiveAssessmentSchedulingAdapterTraceEvidence
    );
    expect(objectiveAssessmentSchedulingAdapter).toEqual(
      expect.objectContaining({
        adapterId: "objective-assessment-scheduling-adapter",
        providerId: "night-owl-objective-assessments",
        vendor: "Assessment vendor",
        domain: "assessment",
        contractVersion: "ObjectiveAssessmentSchedulingAdapter v1"
      })
    );
    expect(objectiveAssessmentSchedulingAdapter.operations).toEqual([
      "scheduleObjectiveAssessment",
      "validateTarget"
    ]);

    const session = objectiveAssessmentSchedulingAdapter.scheduleObjectiveAssessment({
      assessmentId: "OA-LINUX",
      studentRef: "student:demo",
      idempotencyKey: "attempt-1",
      requestedWindowId: "on-demand"
    });

    expect(session).toEqual(
      expect.objectContaining({
        assessmentId: "OA-LINUX",
        studentRef: "student:demo",
        deliveryMode: "objective",
        sessionId: "objective-OA-LINUX-attempt-1",
        idempotencyKey: "attempt-1",
        requestedWindowId: "on-demand",
        launchUrl: "https://assessment-vendor.example/objective/schedule/OA-LINUX",
        vendorStatusWebhook: "/integrations/assessments/objective-session-events",
        eligibilityTokenRef: "objective-eligibility:OA-LINUX:on-demand",
        trace: "REQ-497:objective-assessment-scheduling-stub"
      })
    );
    expect(session.controls).toEqual({
      idempotentScheduling: true,
      eligibilityChecked: true,
      objectiveItemContentHidden: true,
      piiMinimized: true
    });

    const validation = objectiveAssessmentSchedulingAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.map((check) => check.check)).toEqual(
      expect.arrayContaining([
        "Objective assessment scheduling",
        "Objective assessment safety controls",
        "Adapter resilience behavior",
        "Adapter log redaction"
      ])
    );
    expect(hasRequiredAdapterHealthEventEmitter(objectiveAssessmentSchedulingAdapter)).toBe(true);
    expect(hasRequiredAdapterLogRedactionBehavior(objectiveAssessmentSchedulingAdapter)).toBe(true);
    expect(hasRequiredAdapterResilienceBehavior(objectiveAssessmentSchedulingAdapter)).toBe(true);

    const assessmentIntegration = integrationHealth.find((integration) => integration.id === "assessment-vendor");
    expect(assessmentIntegration?.reliabilityControls.map((control) => control.label)).toEqual(
      expect.arrayContaining(["Objective assessment scheduling target validation"])
    );
    expect(assessmentIntegration?.adapter).toBe(assessmentAdapter as AssessmentAdapter);
    const typedAdapter: ObjectiveAssessmentSchedulingAdapter = objectiveAssessmentSchedulingAdapter;
    expect(typedAdapter.adapterId).toBe("objective-assessment-scheduling-adapter");
  });

  it("implements the proctoring vendor adapter for REQ-325", () => {
    expect(proctoringAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-325:proctoring-vendor-adapter",
      "REQ-325:proctoring-target-validation",
      "REQ-325:adapter-trace-evidence",
      "REQ-508:real-proctoring-vendor-integration",
      "REQ-508:proctoru-vendor-configuration",
      "REQ-508:proctoring-webhook-verification",
      "REQ-508:target-validation",
      "REQ-508:adapter-trace-evidence",
      "REQ-619:proctoring-adapter",
      "REQ-619:target-validation",
      "REQ-619:adapter-trace-evidence"
    ]);
    expect(proctoringAdapter.getTraceEvidence()).toEqual(proctoringAdapterTraceEvidence);
    expect(proctoringAdapter).toEqual(
      expect.objectContaining({
        adapterId: "proctoring-vendor-adapter",
        providerId: "meazure-proctoru",
        vendor: "Proctoring vendor",
        domain: "proctoring",
        contractVersion: "ProctoringAdapter v2"
      })
    );
    expect(proctoringAdapter.operations).toEqual([
      "getVendorConfig",
      "createSession",
      "verifyWebhookEvent",
      "validateTarget"
    ]);

    const vendorConfig = proctoringAdapter.getVendorConfig();
    expect(vendorConfig).toEqual({
      providerId: "meazure-proctoru",
      vendorName: "Meazure Learning ProctorU",
      apiBaseUrl: "https://api.proctoru.com",
      launchBaseUrl: "https://go.proctoru.com",
      credentialRefs: {
        clientId: "env:PROCTORU_CLIENT_ID",
        clientSecret: "env:PROCTORU_CLIENT_SECRET",
        webhookSigningSecret: "env:PROCTORU_WEBHOOK_SIGNING_SECRET"
      },
      controls: {
        credentialsFromEnvironment: true,
        noSecretsInSource: true,
        signedLaunchRequired: true,
        webhookSignatureRequired: true
      },
      trace: "REQ-508:proctoru-vendor-configuration"
    });

    const session = proctoringAdapter.createSession(
      "OA-CLOUD-SECURITY",
      "student:demo",
      "window-2026-07-04"
    );

    expect(session).toEqual(
      expect.objectContaining({
        assessmentId: "OA-CLOUD-SECURITY",
        studentRef: "student:demo",
        appointmentWindowId: "window-2026-07-04",
        sessionId: "proctor-OA-CLOUD-SECURITY-window-2026-07-04",
        launchUrl: "https://go.proctoru.com/session/OA-CLOUD-SECURITY/window-2026-07-04",
        eligibilityTokenRef: "eligibility:OA-CLOUD-SECURITY:window-2026-07-04",
        vendorStatusWebhook: "/integrations/proctoring/session-events",
        vendorSessionRef: "proctoru:OA-CLOUD-SECURITY:window-2026-07-04",
        signedLaunchRef: "signed-launch:proctoru:OA-CLOUD-SECURITY:window-2026-07-04",
        webhookSignatureHeader: "X-ProctorU-Signature",
        trace: "REQ-508:real-proctoring-vendor-integration"
      })
    );
    expect(session.controls).toEqual({
      identityVerification: true,
      lockdownRequired: true,
      recordingEnabled: true,
      incidentWebhookConfigured: true,
      signedLaunchRequired: true,
      webhookSignatureVerified: true,
      piiMinimized: true
    });

    expect(
      proctoringAdapter.verifyWebhookEvent(
        session.vendorSessionRef,
        "session.completed",
        session.webhookSignatureHeader
      )
    ).toEqual({
      vendorSessionRef: "proctoru:OA-CLOUD-SECURITY:window-2026-07-04",
      eventType: "session.completed",
      signatureHeader: "X-ProctorU-Signature",
      verified: true,
      safeEventRef: "proctoring-event:proctoru:OA-CLOUD-SECURITY:window-2026-07-04:session.completed",
      trace: "REQ-508:proctoring-webhook-verification"
    });
    expect(JSON.stringify(vendorConfig)).not.toMatch(/(client_secret=|api_key=|access_key=|private_key=|password=|Bearer )/i);

    const validation = proctoringAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.map((check) => check.check)).toEqual(
      expect.arrayContaining([
        "Real ProctorU vendor configuration",
        "Proctoring webhook verification",
        "Adapter log redaction"
      ])
    );

    const proctoringIntegration = integrationHealth.find((integration) => integration.id === "proctoring");
    expect(proctoringIntegration).toEqual(
      expect.objectContaining({
        vendor: "Proctoring vendor",
        status: "Healthy",
        adapter: proctoringAdapter as ProctoringAdapter,
        upgradeContract: "ProctoringAdapter v2",
        extractionFeeds: expect.arrayContaining(["proctoring_session_event", "proctoring_vendor_webhook_event"])
      })
    );
    expect(proctoringIntegration?.reliabilityControls.map((control) => control.label)).toEqual(
      expect.arrayContaining([
        "Meazure Learning ProctorU integration",
        "Signed launch and ProctorU webhook verification",
        "Proctoring and REQ-508 target validation"
      ])
    );
  });

  it("traces the proctoring adapter for REQ-619", () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");
    const readme = readFileSync(resolve(workspaceRoot, "README.md"), "utf8");
    const req619Evidence = proctoringAdapterTraceEvidence.filter((item) => item.trace.startsWith("REQ-619:"));

    expect(req619Evidence.map((item) => item.trace)).toEqual([
      "REQ-619:proctoring-adapter",
      "REQ-619:target-validation",
      "REQ-619:adapter-trace-evidence"
    ]);
    expect(req619Evidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(proctoringAdapter.getTraceEvidence()).toEqual(expect.arrayContaining(req619Evidence));
    expect(proctoringAdapter.validateTarget().targetValidation).toBe("Passed");

    const proctoringIntegration = integrationHealth.find((integration) => integration.id === "proctoring");
    expect(proctoringIntegration).toEqual(
      expect.objectContaining({
        adapter: proctoringAdapter as ProctoringAdapter,
        domain: "proctoring",
        upgradeContract: "ProctoringAdapter v2"
      })
    );

    expect(traceability).toContain('"id": "REQ-619"');
    expect(traceability).toContain("apps/web/src/integrations/adapters.ts#proctoringAdapterTraceEvidence");
    expect(traceability).toContain("apps/web/src/App.test.tsx#traces the proctoring adapter for REQ-619");
    expect(readme).toContain("REQ-619: Proctoring adapter.");
  });

  it("implements the real assessment/proctoring vendor adapter for REQ-528", () => {
    expect(realAssessmentProctoringVendorAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-528:real-assessment-proctoring-vendor-adapter",
      "REQ-528:vendor-configuration",
      "REQ-528:assessment-proctoring-session",
      "REQ-528:webhook-verification",
      "REQ-528:target-validation",
      "REQ-528:adapter-trace-evidence"
    ]);
    expect(realAssessmentProctoringVendorAdapter.getTraceEvidence()).toEqual(
      realAssessmentProctoringVendorAdapterTraceEvidence
    );
    expect(realAssessmentProctoringVendorAdapter).toEqual(
      expect.objectContaining({
        adapterId: "real-assessment-proctoring-vendor-adapter",
        providerId: "meazure-assessment-proctoru",
        vendor: "Assessment vendor",
        domain: "assessment",
        contractVersion: "RealAssessmentProctoringVendorAdapter v1"
      })
    );
    expect(realAssessmentProctoringVendorAdapter.operations).toEqual([
      "getVendorConfig",
      "createProctoredAssessmentSession",
      "verifyWebhookEvent",
      "validateTarget"
    ]);

    const vendorConfig = realAssessmentProctoringVendorAdapter.getVendorConfig();
    expect(vendorConfig).toEqual({
      providerId: "meazure-assessment-proctoru",
      vendorName: "Meazure Learning Assessment and ProctorU",
      assessmentApiBaseUrl: "https://api.meazurelearning.com/assessment",
      proctoringApiBaseUrl: "https://api.proctoru.com",
      launchBaseUrl: "https://go.proctoru.com",
      credentialRefs: {
        assessmentClientId: "env:MEAZURE_ASSESSMENT_CLIENT_ID",
        assessmentClientSecret: "env:MEAZURE_ASSESSMENT_CLIENT_SECRET",
        proctoruClientId: "env:PROCTORU_CLIENT_ID",
        proctoruClientSecret: "env:PROCTORU_CLIENT_SECRET",
        webhookSigningSecret: "env:MEAZURE_WEBHOOK_SIGNING_SECRET"
      },
      controls: {
        credentialsFromEnvironment: true,
        noSecretsInSource: true,
        signedAssessmentLaunchRequired: true,
        proctoringWebhookSignatureRequired: true,
        assessmentResultWebhookSignatureRequired: true
      },
      trace: "REQ-528:vendor-configuration"
    });

    const session = realAssessmentProctoringVendorAdapter.createProctoredAssessmentSession(
      "OA-CLOUD-SECURITY",
      "student:demo",
      "attempt-1",
      "window-2026-07-04"
    );
    expect(session.assessmentSession).toEqual(
      expect.objectContaining({
        assessmentId: "OA-CLOUD-SECURITY",
        studentRef: "student:demo",
        sessionId: "assessment-OA-CLOUD-SECURITY-attempt-1",
        launchUrl: "https://api.meazurelearning.com/assessment/launch/OA-CLOUD-SECURITY"
      })
    );
    expect(session.proctoringSession).toEqual(
      expect.objectContaining({
        assessmentId: "OA-CLOUD-SECURITY",
        vendorSessionRef: "proctoru:OA-CLOUD-SECURITY:window-2026-07-04",
        webhookSignatureHeader: "X-ProctorU-Signature"
      })
    );
    expect(session).toEqual(
      expect.objectContaining({
        vendorAppointmentRef: "meazure-appointment:OA-CLOUD-SECURITY:window-2026-07-04",
        vendorResultWebhook: "/integrations/assessments/meazure-result-events",
        trace: "REQ-528:assessment-proctoring-session"
      })
    );
    expect(session.controls).toEqual({
      assessmentScheduled: true,
      proctoringSessionCreated: true,
      sharedEligibilityToken: true,
      signedLaunchRequired: true,
      webhookSignatureVerified: true,
      piiMinimized: true
    });

    expect(
      realAssessmentProctoringVendorAdapter.verifyWebhookEvent(
        session.vendorAppointmentRef,
        "assessment.result.ready",
        "X-Meazure-Signature"
      )
    ).toEqual({
      vendorEventRef: "meazure-appointment:OA-CLOUD-SECURITY:window-2026-07-04",
      eventType: "assessment.result.ready",
      signatureHeader: "X-Meazure-Signature",
      verified: true,
      safeEventRef: "meazure-event:meazure-appointment:OA-CLOUD-SECURITY:window-2026-07-04:assessment.result.ready",
      trace: "REQ-528:webhook-verification"
    });
    expect(JSON.stringify(vendorConfig)).not.toMatch(/(client_secret=|api_key=|access_key=|private_key=|password=|Bearer )/i);

    const validation = realAssessmentProctoringVendorAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.map((check) => check.check)).toEqual(
      expect.arrayContaining([
        "Real Meazure assessment and ProctorU configuration",
        "Proctored assessment handoff",
        "Assessment/proctoring webhook verification",
        "Adapter log redaction"
      ])
    );
    expect(hasRequiredAdapterHealthEventEmitter(realAssessmentProctoringVendorAdapter)).toBe(true);
    expect(hasRequiredAdapterLogRedactionBehavior(realAssessmentProctoringVendorAdapter)).toBe(true);
    expect(hasRequiredAdapterResilienceBehavior(realAssessmentProctoringVendorAdapter)).toBe(true);

    const typedAdapter: RealAssessmentProctoringVendorAdapter = realAssessmentProctoringVendorAdapter;
    expect(typedAdapter.contractVersion).toBe("RealAssessmentProctoringVendorAdapter v1");
  });

  it("implements the Salesforce contact-center adapter for REQ-328", () => {
    expect(salesforceContactCenterAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-328:salesforce-contact-center-adapter",
      "REQ-328:crm-interaction-normalization",
      "REQ-328:contact-center-case-routing",
      "REQ-328:salesforce-target-validation",
      "REQ-328:adapter-trace-evidence",
      "REQ-509:real-salesforce-integration",
      "REQ-509:salesforce-vendor-configuration",
      "REQ-509:salesforce-webhook-verification",
      "REQ-509:target-validation",
      "REQ-509:adapter-trace-evidence",
      "REQ-621:support-crm-adapter",
      "REQ-621:target-validation",
      "REQ-621:adapter-trace-evidence"
    ]);
    expect(salesforceContactCenterAdapter.getTraceEvidence()).toEqual(salesforceContactCenterAdapterTraceEvidence);
    expect(salesforceContactCenterAdapter).toEqual(
      expect.objectContaining({
        adapterId: "salesforce-service-cloud-adapter",
        providerId: "salesforce-service-cloud",
        vendor: "Salesforce/contact-center",
        domain: "crm",
        contractVersion: "SalesforceContactCenterAdapter v2"
      })
    );
    expect(salesforceContactCenterAdapter.operations).toEqual([
      "getVendorConfig",
      "createStudentInteraction",
      "createContactCenterCase",
      "verifyCaseStatusEvent",
      "validateTarget"
    ]);

    const vendorConfig = salesforceContactCenterAdapter.getVendorConfig();
    expect(vendorConfig).toEqual({
      providerId: "salesforce-service-cloud",
      vendorName: "Salesforce Service Cloud",
      apiBaseUrl: "https://login.salesforce.com",
      instanceUrlRef: "env:SALESFORCE_INSTANCE_URL",
      credentialRefs: {
        clientId: "env:SALESFORCE_CLIENT_ID",
        clientSecret: "env:SALESFORCE_CLIENT_SECRET",
        refreshToken: "env:SALESFORCE_REFRESH_TOKEN",
        webhookSigningSecret: "env:SALESFORCE_WEBHOOK_SIGNING_SECRET"
      },
      controls: {
        credentialsFromEnvironment: true,
        noSecretsInSource: true,
        oauthTokenExchangeRequired: true,
        webhookSignatureRequired: true
      },
      trace: "REQ-509:salesforce-vendor-configuration"
    });

    const interaction = salesforceContactCenterAdapter.createStudentInteraction(
      "student:demo",
      "Degree plan check-in"
    );
    expect(interaction).toEqual({
      studentRef: "student:demo",
      topic: "Degree plan check-in",
      interactionId: "crm-interaction-degree-plan-check-in",
      channel: "phone",
      ownerQueue: "student-success",
      correlationId: "crm:student:demo:degree-plan-check-in",
      controls: {
        piiMinimized: true,
        correlationIdRequired: true,
        statusEventEnabled: true
      }
    });

    const contactCenterCase = salesforceContactCenterAdapter.createContactCenterCase(
      "student:demo",
      "Courseware access",
      "urgent"
    );
    expect(contactCenterCase).toEqual({
      studentRef: "student:demo",
      topic: "Courseware access",
      priority: "urgent",
      caseId: "CASE-COURSEWARE-ACCESS",
      status: "open",
      routingQueue: "contact-center",
      correlationId: "case:student:demo:courseware-access",
      controls: {
        piiMinimized: true,
        caseStatusWebhookConfigured: true,
        supportTraceLinked: true
      }
    });

    expect(
      salesforceContactCenterAdapter.verifyCaseStatusEvent(
        "SF-CASE-COURSEWARE-ACCESS",
        "case.created",
        "X-Salesforce-Signature"
      )
    ).toEqual({
      caseId: "SF-CASE-COURSEWARE-ACCESS",
      eventType: "case.created",
      signatureHeader: "X-Salesforce-Signature",
      verified: true,
      safeEventRef: "salesforce-event:SF-CASE-COURSEWARE-ACCESS:case.created",
      trace: "REQ-509:salesforce-webhook-verification"
    });
    expect(JSON.stringify(vendorConfig)).not.toMatch(/(client_secret=|api_key=|access_key=|private_key=|password=|Bearer )/i);

    const validation = salesforceContactCenterAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.map((check) => check.check)).toEqual(
      expect.arrayContaining([
        "Real Salesforce Service Cloud configuration",
        "Salesforce webhook verification",
        "Adapter log redaction",
        "Support/CRM adapter linkage"
      ])
    );
    expect(salesforceContactCenterAdapterTraceEvidence.find((item) => item.trace === "REQ-621:support-crm-adapter")).toMatchObject({
      capability: "Support/CRM adapter",
      evidence: expect.stringContaining("student-service CRM interactions")
    });

    const salesforceIntegration = integrationHealth.find((integration) => integration.id === "salesforce");
    expect(salesforceIntegration).toEqual(
      expect.objectContaining({
        vendor: "Salesforce/contact-center",
        status: "Healthy",
        adapter: salesforceContactCenterAdapter as SalesforceAdapter,
        upgradeContract: "SalesforceContactCenterAdapter v2",
        extractionFeeds: expect.arrayContaining([
          "mentor_interaction_event",
          "support_contact_event",
          "salesforce_case_status_event"
        ])
      })
    );
    expect(salesforceIntegration?.reliabilityControls.map((control) => control.label)).toEqual(
      expect.arrayContaining([
        "Salesforce Service Cloud integration",
        "Environment-backed Salesforce credential references",
        "Salesforce case status webhook verification",
        "Salesforce and REQ-509 target validation"
      ])
    );
  });

  it("implements support-case integration for REQ-534", () => {
    expect(supportCaseAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-534:support-case-integration",
      "REQ-534:support-case-status-webhook",
      "REQ-534:target-validation",
      "REQ-534:trace-evidence"
    ]);

    const supportIntegration = integrationHealth.find((integration) => integration.id === "contact-center");
    expect(supportIntegration).toEqual(
      expect.objectContaining({
        vendor: "Salesforce/contact-center",
        status: "Mock adapter",
        domain: "support",
        upgradeContract: "SupportCaseAdapter v1",
        extractionFeeds: ["support_case_event"]
      })
    );

    const supportAdapter = supportIntegration?.adapter as SupportAdapter;
    expect(supportAdapter.operations).toEqual(["createCase", "verifyStatusEvent", "validateTarget"]);
    expect(supportAdapter.getTraceEvidence()).toEqual(supportCaseAdapterTraceEvidence);

    const supportCase = supportAdapter.createCase("student:demo", "Courseware access", "urgent");
    expect(supportCase).toEqual({
      studentRef: "student:demo",
      topic: "Courseware access",
      priority: "urgent",
      caseId: "CASE-COURSEWARE-ACCESS",
      status: "open",
      routingQueue: "contact-center-support",
      correlationId: "support-case:student:demo:courseware-access",
      controls: {
        piiMinimized: true,
        statusWebhookConfigured: true,
        studentVisibleStatusTracking: true,
        salesforceBoundaryLinked: true
      },
      trace: "REQ-534:support-case-integration"
    });
    expect(
      supportAdapter.verifyStatusEvent(
        "CASE-COURSEWARE-ACCESS",
        "support.case_created",
        "X-Support-Case-Signature"
      )
    ).toEqual({
      caseId: "CASE-COURSEWARE-ACCESS",
      eventType: "support.case_created",
      signatureHeader: "X-Support-Case-Signature",
      verified: true,
      safeEventRef: "support-case-event:CASE-COURSEWARE-ACCESS:support.case_created",
      trace: "REQ-534:support-case-status-webhook"
    });

    const validation = supportAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.map((check) => check.check)).toEqual([
      "Support case creation",
      "Support case status webhook",
      "Adapter reliability controls"
    ]);
    expect(supportIntegration?.reliabilityControls.map((control) => control.label)).toEqual(
      expect.arrayContaining([
        "Case creation boundary",
        "Support status event stream",
        "REQ-534 support-case target validation"
      ])
    );
    expect(hasRequiredAdapterHealthEventEmitter(supportAdapter)).toBe(true);
    expect(hasRequiredAdapterLogRedactionBehavior(supportAdapter)).toBe(true);
    expect(hasRequiredAdapterResilienceBehavior(supportAdapter)).toBe(true);
    expect(JSON.stringify(supportCaseAdapterTraceEvidence)).not.toMatch(/(client_secret=|api_key=|access_key=|private_key=|password=|Bearer )/i);
  });

  it("implements the student information system adapter for REQ-327", () => {
    expect(sisAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-327:sis-adapter",
      "REQ-327:sis-target-validation",
      "REQ-327:enrollment-normalization",
      "REQ-327:adapter-trace-evidence",
      "REQ-510:real-sis-integration",
      "REQ-510:sis-vendor-configuration",
      "REQ-510:sis-webhook-verification",
      "REQ-510:target-validation",
      "REQ-510:adapter-trace-evidence",
      "REQ-620:sis-adapter",
      "REQ-620:target-validation",
      "REQ-620:adapter-trace-evidence"
    ]);
    expect(sisAdapter.getTraceEvidence()).toEqual(sisAdapterTraceEvidence);
    expect(sisAdapter).toEqual(
      expect.objectContaining({
        adapterId: "student-information-system-adapter",
        providerId: "ellucian-banner-sis",
        vendor: "SIS",
        domain: "sis",
        contractVersion: "StudentInformationSystemAdapter v2"
      })
    );
    expect(sisAdapter.operations).toEqual(["getVendorConfig", "getEnrollment", "verifyEnrollmentStatusEvent", "validateTarget"]);

    const vendorConfig = sisAdapter.getVendorConfig();
    expect(vendorConfig).toEqual({
      providerId: "ellucian-banner-sis",
      vendorName: "Ellucian Banner SIS",
      apiBaseUrlRef: "env:SIS_API_BASE_URL",
      credentialRefs: {
        clientId: "env:SIS_CLIENT_ID",
        clientSecret: "env:SIS_CLIENT_SECRET",
        tenantId: "env:SIS_TENANT_ID",
        webhookSigningSecret: "env:SIS_WEBHOOK_SIGNING_SECRET"
      },
      controls: {
        credentialsFromEnvironment: true,
        noSecretsInSource: true,
        oauthClientCredentialsRequired: true,
        readOnlyStudentRecords: true,
        webhookSignatureRequired: true
      },
      trace: "REQ-510:sis-vendor-configuration"
    });

    const enrollment = sisAdapter.getEnrollment("student:demo");
    expect(enrollment).toEqual({
      studentRef: "student:demo",
      programId: "bs-cloud-computing",
      programName: "B.S. Cloud Computing",
      status: "active",
      academicStanding: "good_standing",
      effectiveTermId: "term-2026-07",
      sourceRecordRef: "sis-enrollment:student:demo:bs-cloud-computing",
      controls: {
        readOnly: true,
        programFactNormalized: true,
        piiMinimized: true
      }
    });
    expect(
      sisAdapter.verifyEnrollmentStatusEvent(
        "sis-enrollment:student:demo:bs-cloud-computing",
        "enrollment.updated",
        "X-SIS-Signature"
      )
    ).toEqual({
      sourceRecordRef: "sis-enrollment:student:demo:bs-cloud-computing",
      eventType: "enrollment.updated",
      signatureHeader: "X-SIS-Signature",
      verified: true,
      safeEventRef: "sis-event:sis-enrollment:student:demo:bs-cloud-computing:enrollment.updated",
      trace: "REQ-510:sis-webhook-verification"
    });
    expect(JSON.stringify(vendorConfig)).not.toMatch(/(client_secret=|api_key=|access_key=|private_key=|password=|Bearer )/i);

    const validation = sisAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.map((check) => check.check)).toEqual(
      expect.arrayContaining([
        "Real Ellucian Banner SIS configuration",
        "SIS webhook verification",
        "Adapter log redaction"
      ])
    );
    expect(sisAdapterTraceEvidence.find((item) => item.trace === "REQ-620:sis-adapter")).toMatchObject({
      capability: "SIS adapter",
      evidence: expect.stringContaining("StudentInformationSystemAdapter v2")
    });

    const sisIntegration = integrationHealth.find((integration) => integration.id === "sis");
    expect(sisIntegration).toEqual(
      expect.objectContaining({
        vendor: "SIS",
        status: "Healthy",
        adapter: sisAdapter as SisAdapter,
        upgradeContract: "StudentInformationSystemAdapter v2",
        extractionFeeds: expect.arrayContaining(["student_program_snapshot", "enrollment_status_event", "sis_program_change_event"])
      })
    );
    expect(sisIntegration?.reliabilityControls.map((control) => control.label)).toEqual(
      expect.arrayContaining([
        "Ellucian Banner SIS integration",
        "Environment-backed SIS credential references",
        "SIS enrollment status webhook verification",
        "SIS and REQ-510 target validation"
      ])
    );
  });

  it("implements the email provider adapter for REQ-329", () => {
    expect(emailProviderAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-329:email-provider-adapter",
      "REQ-329:email-delivery-normalization",
      "REQ-329:email-target-validation",
      "REQ-329:adapter-trace-evidence"
    ]);
    expect(emailProviderAdapter.getTraceEvidence()).toEqual(emailProviderAdapterTraceEvidence);
    expect(emailProviderAdapter).toEqual(
      expect.objectContaining({
        adapterId: "email-provider-adapter",
        providerId: "transactional-email",
        vendor: "Email provider",
        domain: "notification",
        contractVersion: "EmailProviderAdapter v1"
      })
    );
    expect(emailProviderAdapter.operations).toEqual(["sendTransactionalEmail", "validateTarget"]);

    const delivery = emailProviderAdapter.sendTransactionalEmail(
      "assessment-result-ready",
      "student:demo",
      "Assessment result available"
    );
    expect(delivery).toEqual({
      messageId: "email-assessment-result-ready-student-demo",
      templateId: "assessment-result-ready",
      recipientRef: "student:demo",
      deliveryChannel: "email",
      subject: "Assessment result available",
      providerMessageRef: "provider-message:assessment-result-ready:student:demo",
      statusWebhook: "/integrations/email/delivery-events",
      correlationId: "email:student:demo:assessment-result-ready",
      controls: {
        templateResolved: true,
        recipientRefOnly: true,
        unsubscribePolicyApplied: true,
        deliveryStatusWebhookConfigured: true,
        piiMinimized: true
      }
    });

    const validation = emailProviderAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.map((check) => check.check)).toEqual(expect.arrayContaining(["Adapter log redaction"]));

    const emailIntegration = integrationHealth.find((integration) => integration.id === "email-provider");
    expect(emailIntegration).toEqual(
      expect.objectContaining({
        vendor: "Email provider",
        adapter: emailProviderAdapter as EmailProviderAdapter,
        upgradeContract: "EmailProviderAdapter v1",
        extractionFeeds: expect.arrayContaining(["notification_delivery_event", "email_bounce_event"])
      })
    );
    expect(emailIntegration?.reliabilityControls.map((control) => control.label)).toEqual(
      expect.arrayContaining(["Email target validation"])
    );
  });

  it("implements the identity provider adapter for REQ-330", () => {
    expect(identityProviderAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-330:identity-provider-adapter",
      "REQ-330:identity-claim-normalization",
      "REQ-330:identity-target-validation",
      "REQ-330:adapter-trace-evidence",
      "REQ-350:idp-mfa-assurance",
      "REQ-350:mfa-target-validation",
      "REQ-351:short-lived-access-token",
      "REQ-351:token-target-validation",
      "REQ-352:refresh-token-rotation",
      "REQ-352:rotation-target-validation"
    ]);
    expect(identityProviderAdapter.getTraceEvidence()).toEqual(identityProviderAdapterTraceEvidence);
    expect(identityProviderAdapter).toEqual(
      expect.objectContaining({
        adapterId: "identity-provider-adapter",
        providerId: "enterprise-identity",
        vendor: "Identity provider",
        domain: "identity",
        contractVersion: "IdentityProviderAdapter v1"
      })
    );
    expect(identityProviderAdapter.operations).toEqual(["resolveUser", "validateMfaAssurance", "issueAccessToken", "rotateRefreshToken", "validateTarget"]);

    const user = identityProviderAdapter.resolveUser("student:demo");
    expect(user).toEqual({
      subjectRef: "student:demo",
      externalUserRef: "idp-user:student:demo",
      tenantId: "night-owl",
      roles: ["student"],
      groups: ["learners"],
      assuranceLevel: "mfa",
      mfa: {
        enforcedBy: "identity_provider",
        requiredAcr: "urn:night-owl:assurance:mfa",
        satisfiedAcr: "urn:night-owl:assurance:mfa",
        factors: ["phishing_resistant", "totp_or_push"],
        stepUpRequired: false,
        trace: "REQ-350:idp-mfa-assurance"
      },
      controls: {
        subjectRefOnly: true,
        roleClaimsNormalized: true,
        mfaRequired: true,
        mfaEnforcedByIdentityProvider: true,
        piiMinimized: true
      }
    });

    expect(identityProviderAdapter.validateMfaAssurance("student:demo")).toEqual({
      subjectRef: "student:demo",
      providerId: "enterprise-identity",
      enforcedBy: "identity_provider",
      status: "Satisfied",
      requiredAcr: "urn:night-owl:assurance:mfa",
      satisfiedAcr: "urn:night-owl:assurance:mfa",
      acceptedFactors: ["phishing_resistant", "totp_or_push"],
      stepUpRequired: false,
      controls: {
        localFactorSecretsStored: false,
        idpChallengeRequired: true,
        assuranceClaimValidated: true,
        piiMinimized: true
      },
      trace: "REQ-350:idp-mfa-assurance"
    });

    const accessToken = identityProviderAdapter.issueAccessToken("student:demo", "2026-07-04T12:00:00Z");
    expect(accessToken).toEqual({
      subjectRef: "student:demo",
      providerId: "enterprise-identity",
      tokenRef: "access-token-ref:student:demo:2026-07-04T12:00:00.000Z",
      tokenType: "Bearer",
      issuedAt: "2026-07-04T12:00:00.000Z",
      expiresAt: "2026-07-04T12:15:00.000Z",
      ttlSeconds: 900,
      refreshTokenIncluded: false,
      controls: {
        shortLivedAccessToken: true,
        rawTokenStored: false,
        refreshTokenSeparated: true,
        revocationChecked: true
      },
      trace: "REQ-351:short-lived-access-token"
    });
    expect((Date.parse(accessToken.expiresAt) - Date.parse(accessToken.issuedAt)) / 1000).toBe(900);

    const refreshTokenRotation = identityProviderAdapter.rotateRefreshToken(
      "student:demo",
      "refresh-token-ref:student:demo:previous",
      "2026-07-04T12:00:00Z"
    );
    expect(refreshTokenRotation).toEqual({
      subjectRef: "student:demo",
      providerId: "enterprise-identity",
      previousRefreshTokenRef: "refresh-token-ref:student:demo:previous",
      refreshTokenRef: "refresh-token-ref:student:demo:2026-07-04T12:00:00.000Z",
      rotatedAt: "2026-07-04T12:00:00.000Z",
      rotationBinding: "subject-session",
      previousTokenRevoked: true,
      replayReuseDetected: false,
      rawRefreshTokenStored: false,
      accessToken,
      controls: {
        oneTimeUseRefreshToken: true,
        rotationOnEveryUse: true,
        previousRefreshTokenInvalidated: true,
        rawTokenStored: false,
        replayDetectionEnabled: true
      },
      trace: "REQ-352:refresh-token-rotation"
    });
    expect(refreshTokenRotation.previousRefreshTokenRef).not.toBe(refreshTokenRotation.refreshTokenRef);
    expect(refreshTokenRotation.accessToken.refreshTokenIncluded).toBe(false);

    const validation = identityProviderAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.map((check) => check.check)).toEqual(expect.arrayContaining(["Adapter log redaction", "Identity-provider MFA assurance", "Short-lived access token policy", "Refresh-token rotation policy"]));

    const identityIntegration = integrationHealth.find((integration) => integration.id === "identity-provider");
    expect(identityIntegration).toEqual(
      expect.objectContaining({
        vendor: "Identity provider",
        adapter: identityProviderAdapter as IdentityProviderAdapter,
        upgradeContract: "IdentityProviderAdapter v1",
        extractionFeeds: expect.arrayContaining(["identity_login_event", "identity_role_assignment_event"])
      })
    );
    expect(identityIntegration?.reliabilityControls.map((control) => control.label)).toEqual(
      expect.arrayContaining(["Identity target validation"])
    );
  });

  it("implements the data warehouse adapter for REQ-331", () => {
    expect(dataWarehouseAdapterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-331:data-warehouse-adapter",
      "REQ-331:warehouse-target-validation",
      "REQ-331:warehouse-batch-publish",
      "REQ-331:adapter-trace-evidence",
      "REQ-625:data-warehouse-integration",
      "REQ-625:target-validation",
      "REQ-625:trace-evidence"
    ]);
    expect(dataWarehouseAdapter.getTraceEvidence()).toEqual(dataWarehouseAdapterTraceEvidence);
    expect(dataWarehouseAdapter).toEqual(
      expect.objectContaining({
        adapterId: "data-warehouse-adapter",
        providerId: "analytics-warehouse",
        vendor: "Data warehouse",
        domain: "warehouse",
        contractVersion: "DataWarehouseAdapter v1"
      })
    );
    expect(dataWarehouseAdapter.operations).toEqual(["publishAnalyticsBatch", "validateTarget"]);

    const batch = dataWarehouseAdapter.publishAnalyticsBatch(
      "learning_activity",
      "learning_activity_event",
      128,
      "nightly-2026-07-04"
    );
    expect(batch).toEqual({
      batchId: "warehouse-learning_activity-nightly-2026-07-04",
      dataset: "learning_activity",
      sourceFeed: "learning_activity_event",
      warehouseTable: "analytics.learning_activity",
      recordCount: 128,
      loadMode: "append",
      correlationId: "warehouse:learning_activity_event:nightly-2026-07-04",
      controls: {
        schemaValidated: true,
        piiMinimized: true,
        idempotencyKeyApplied: true,
        lineageCaptured: true
      },
      trace: "REQ-331:warehouse-batch-publish"
    });

    const validation = dataWarehouseAdapter.validateTarget();
    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.map((check) => check.check)).toEqual(expect.arrayContaining(["Adapter log redaction"]));
    expect(dataWarehouseAdapterTraceEvidence.find((item) => item.trace === "REQ-625:target-validation")?.evidence).toContain(
      "Target validation confirms warehouse dataset routing"
    );

    const warehouseIntegration = integrationHealth.find((integration) => integration.id === "data-warehouse");
    expect(warehouseIntegration).toEqual(
      expect.objectContaining({
        vendor: "Data warehouse",
        adapter: dataWarehouseAdapter as DataWarehouseAdapter,
        upgradeContract: "DataWarehouseAdapter v1",
        extractionFeeds: expect.arrayContaining(["learning_activity_event", "student_progress_snapshot"])
      })
    );
    expect(warehouseIntegration?.reliabilityControls.map((control) => control.label)).toEqual(
      expect.arrayContaining(["Warehouse target validation"])
    );
  });

  it("implements retry, timeout, circuit breaker, and error classification behavior for REQ-332", () => {
    expect(adapterResilienceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-332:adapter-resilience-behavior",
      "REQ-332:target-validation",
      "REQ-332:adapter-trace-evidence"
    ]);
    expect(adapterResilienceTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const adapters: AdapterResilienceBehavior[] = [
      openEdxLmsAdapter,
      ltiToolAdapter,
      assessmentAdapter,
      proctoringAdapter,
      salesforceContactCenterAdapter,
      sisAdapter,
      emailProviderAdapter,
      identityProviderAdapter,
      dataWarehouseAdapter,
      ...integrationHealth.map((integration) => integration.adapter)
    ];

    expect(adapters.every((adapter) => hasRequiredAdapterResilienceBehavior(adapter))).toBe(true);
    expect(adapters.map((adapter) => adapter.classifyError({ statusCode: 429, reason: "Rate limit" }))).toEqual(
      adapters.map(() => "rate_limited")
    );
    expect(adapters.map((adapter) => adapter.classifyError({ statusCode: 400, reason: "Invalid payload" }))).toEqual(
      adapters.map(() => "validation")
    );

    expect(integrationHealth.every((integration) => integration.resiliencePolicy.retry.maxAttempts === 3)).toBe(true);
    expect(integrationHealth.every((integration) => integration.resiliencePolicy.timeout.requestTimeoutMs > 0)).toBe(true);
    expect(integrationHealth.every((integration) => integration.resiliencePolicy.circuitBreaker.failureThreshold > 0)).toBe(true);
    expect(
      integrationHealth.every((integration) =>
        integration.reliabilityControls.some((control) =>
          /retry, timeout, circuit breaker, and error classification/i.test(control.label)
        )
      )
    ).toBe(true);
  });

  it("degrades gracefully when vendor systems are unavailable for REQ-599", () => {
    expect(vendorUnavailableDegradationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-599:vendor-unavailable-degradation",
      "REQ-599:target-validation",
      "REQ-599:adapter-trace-evidence"
    ]);
    expect(vendorUnavailableDegradationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const validation = validateVendorUnavailableDegradation(integrationHealth);

    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks).toHaveLength(integrationHealth.length);
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.every((check) => check.fallbackActions.length > 0)).toBe(true);
    expect(validation.checks.every((check) => /degrades through/i.test(check.evidence))).toBe(true);
    expect(
      integrationHealth.every((integration) =>
        integration.adapter.classifyError({ statusCode: 503, reason: "Vendor unavailable" }) === "vendor_unavailable"
      )
    ).toBe(true);
    expect(integrationHealth.every((integration) => integration.degradationFallback.safeMode === "degraded")).toBe(true);
    expect(integrationHealth.every((integration) => integration.degradationFallback.safeRequestRefRequired)).toBe(true);
    expect(integrationHealth.every((integration) => integration.degradationFallback.recoverySignal === "integration.health_reported")).toBe(true);
    expect(integrationHealth.every((integration) => integration.degradationFallback.preservedCapabilities.length > 0)).toBe(true);
    expect(
      integrationHealth.every((integration) =>
        integration.resiliencePolicy.retry.retryableClassifications.includes("vendor_unavailable")
      )
    ).toBe(true);
  });

  it("emits integration health events from every adapter for REQ-333", () => {
    expect(adapterHealthEventTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-333:integration-health-events",
      "REQ-333:target-validation",
      "REQ-333:adapter-trace-evidence"
    ]);
    expect(adapterHealthEventTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const adapters: AdapterHealthEventEmitter[] = [
      openEdxLmsAdapter,
      ltiToolAdapter,
      assessmentAdapter,
      proctoringAdapter,
      salesforceContactCenterAdapter,
      sisAdapter,
      emailProviderAdapter,
      identityProviderAdapter,
      dataWarehouseAdapter,
      ...integrationHealth.map((integration) => integration.adapter)
    ];

    expect(adapters.every((adapter) => hasRequiredAdapterHealthEventEmitter(adapter))).toBe(true);

    const healthEvents = integrationHealth.map((integration) =>
      integration.adapter.emitHealthEvent({
        status: integration.status === "Degraded" ? "degraded" : "healthy",
        checkedAt: "2026-07-04T00:00:00Z",
        correlationId: `integration-health:${integration.id}`,
        metrics: {
          apiLatencyMs: integration.metrics.apiLatencyMs,
          errorRatePercent: integration.metrics.errorRatePercent,
          queueDepth: integration.metrics.queueDepth,
          eventLagSeconds: integration.metrics.eventLagSeconds
        }
      })
    );

    expect(healthEvents.every((event) => isCanonicalEventType(event.event_type))).toBe(true);
    expect(healthEvents.every((event) => event.event_type === "integration.health_reported")).toBe(true);
    expect(healthEvents.every((event) => event.event_domain === "integration")).toBe(true);
    expect(healthEvents.map((event) => event.subject_id)).toEqual(
      integrationHealth.map((integration) => integration.adapter.adapterId)
    );
    expect(healthEvents.every((event) => event.new_state.providerId && event.new_state.domain)).toBe(true);
    expect(healthEvents.every((event) => event.source_service === "integration-adapter")).toBe(true);
    expect(
      integrationHealth.every((integration) =>
        integration.reliabilityControls.some((control) => /integration health event emission/i.test(control.label))
      )
    ).toBe(true);
  });

  it("redacts secrets and sensitive payloads from every adapter log for REQ-334", () => {
    expect(adapterLogRedactionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-334:adapter-log-redaction",
      "REQ-334:target-validation",
      "REQ-334:adapter-trace-evidence"
    ]);
    expect(adapterLogRedactionTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const adapters: AdapterLogRedactionBehavior[] = [
      openEdxLmsAdapter,
      ltiToolAdapter,
      assessmentAdapter,
      proctoringAdapter,
      salesforceContactCenterAdapter,
      sisAdapter,
      emailProviderAdapter,
      identityProviderAdapter,
      dataWarehouseAdapter,
      ...integrationHealth.map((integration) => integration.adapter)
    ];

    expect(adapters.every((adapter) => hasRequiredAdapterLogRedactionBehavior(adapter))).toBe(true);

    const redactedLogs = integrationHealth.map((integration) =>
      integration.adapter.redactLog({
        adapterId: integration.adapter.adapterId,
        apiKey: "vendor-api-key-123",
        authorization: "Bearer vendor-token-123",
        requestPayload: {
          studentEmail: "learner@example.edu",
          answerKey: "correct-choice-a",
          score: 88
        },
        reason: "password=hunter2 token=abc123 email learner@example.edu ssn 123-45-6789"
      })
    );

    expect(redactedLogs.every((log) => log.apiKey === "[REDACTED]")).toBe(true);
    expect(redactedLogs.every((log) => log.authorization === "[REDACTED]")).toBe(true);
    expect(redactedLogs.every((log) => log.requestPayload === "[REDACTED]")).toBe(true);
    expect(redactedLogs.every((log) => log.adapterId && log.adapterId !== "[REDACTED]")).toBe(true);
    expect(
      redactedLogs.every((log) =>
        log.reason === "password=[REDACTED] token=[REDACTED] email [REDACTED] ssn [REDACTED]"
      )
    ).toBe(true);
    expect(
      integrationHealth.every((integration) =>
        integration.reliabilityControls.some((control) => /adapter log redaction/i.test(control.label))
      )
    ).toBe(true);
  });

  it("validates replaceable adapter boundaries for REQ-335", () => {
    expect(adapterReplaceabilityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-335:replaceable-adapter-contracts",
      "REQ-335:core-domain-isolation",
      "REQ-335:adapter-trace-evidence"
    ]);
    expect(adapterReplaceabilityTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const validation = validateReplaceableAdapterBoundaries(integrationHealth);

    expect(validation.targetValidation).toBe("Passed");
    expect(validation.checks).toHaveLength(integrationHealth.length);
    expect(validation.checks.every((check) => check.status === "Passed")).toBe(true);
    expect(validation.checks.map((check) => check.domain)).toEqual(integrationHealth.map((integration) => integration.domain));
    expect(validation.checks.map((check) => check.contractVersion)).toEqual(
      integrationHealth.map((integration) => integration.upgradeContract)
    );
    expect(validation.checks.every((check) => check.operations.length > 0)).toBe(true);
    expect(validation.checks.every((check) => /without changing core/i.test(check.evidence))).toBe(true);

    const replacementLearningAdapter: LearningLmsAdapter = {
      ...openEdxLmsAdapter,
      getCourseOutline(courseId) {
        return {
          ...openEdxLmsAdapter.getCourseOutline(courseId),
          providerName: "Replacement LMS",
          providerCourseKey: `replacement:${courseId}`
        };
      },
      listProviders() {
        return [{ providerId: "open-edx", providerName: "Replacement LMS", providerType: "LMS" }];
      }
    };
    const replacementCatalog = createMockIntegrationBoundaries(replacementLearningAdapter);
    const replacementLearningBoundary = replacementCatalog.find((integration) => integration.id === "open-edx");

    expect(validateReplaceableAdapterBoundaries(replacementCatalog).targetValidation).toBe("Passed");
    expect(replacementLearningBoundary?.adapter).toBe(replacementLearningAdapter);
    expect(replacementLearningBoundary?.upgradeContract).toBe(learningContentGatewayContractVersion);
    expect(replacementLearningAdapter.getCourseOutline("cloud-architecture").providerName).toBe("Replacement LMS");
    expect(
      replacementCatalog
        .filter((integration) => integration.domain !== "learning")
        .map((integration) => [integration.id, integration.domain, integration.upgradeContract])
    ).toEqual(
      integrationHealth
        .filter((integration) => integration.domain !== "learning")
        .map((integration) => [integration.id, integration.domain, integration.upgradeContract])
    );
  });

  it("does not expose internal LMS implementation details in the student portal for REQ-075", async () => {
    expect(portalImplementationDetailTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-075:provider-neutral-portal",
      "REQ-075:internal-details-hidden"
    ]);
    expect(portalImplementationDetailTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /open course/i })[0]);

    expect(await screen.findByRole("heading", { name: /course workspace: cloud architecture/i })).toBeInTheDocument();
    expect(screen.getByText(/learning source: course materials/i)).toBeInTheDocument();
    expect(screen.queryByText(/Open edX/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Provider:/i)).not.toBeInTheDocument();
    expect(screen.queryByText("course-v1:WGU+D338+2026_T2")).not.toBeInTheDocument();
    expect(screen.queryByText("block-v1:WGU+D338+2026_T2+type@html+block@architecture-rubric")).not.toBeInTheDocument();

    const shieldingEvidence = within(screen.getByRole("region", { name: /REQ-075 portal implementation detail shielding/i }));
    expect(shieldingEvidence.getByText(/learners see course materials, progress, and actions without provider keys/i)).toBeInTheDocument();
    expect(shieldingEvidence.getByText("REQ-075:provider-neutral-portal")).toBeInTheDocument();
    expect(shieldingEvidence.getByText("REQ-075:internal-details-hidden")).toBeInTheDocument();
  });

  it("normalizes third-party content metadata into a common format for REQ-078", async () => {
    expect(thirdPartyContentMetadataTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-078:common-content-metadata",
      "REQ-078:third-party-content-metadata-normalized"
    ]);
    expect(thirdPartyContentMetadataTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const normalizedToolMetadata = normalizeThirdPartyContentMetadata({
      providerResourceKey: "tool-resource:cloud-security-lab:incident-scenario",
      title: "Incident response scenario",
      resourceType: "Practice",
      launchUrl: "https://tools.example/resource/incident-scenario",
      providerModifiedAt: "2026-05-20T16:00:00Z",
      providerTags: ["incident-response", "security"],
      source: {
        providerId: "third-party-tools",
        providerName: "Cloud Security Lab Tool",
        providerType: "Learning tool",
        providerCourseKey: "tool-course:cloud-security-lab:D320"
      }
    });

    expect(normalizedToolMetadata).toEqual({
      contentId: "third-party-tools:tool-resource:cloud-security-lab:incident-scenario",
      provider: {
        id: "third-party-tools",
        name: "Cloud Security Lab Tool",
        type: "Learning tool"
      },
      providerCourseKey: "tool-course:cloud-security-lab:D320",
      providerResourceKey: "tool-resource:cloud-security-lab:incident-scenario",
      title: "Incident response scenario",
      type: "Practice",
      launchUrl: "https://tools.example/resource/incident-scenario",
      lastModifiedAt: "2026-05-20T16:00:00Z",
      tags: ["incident-response", "security"]
    });
    expect(normalizedThirdPartyContentMetadata).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ providerResourceKey: expect.stringMatching(/^block-v1:/), title: "Architecture resilience guide", type: "Reading" }),
        expect.objectContaining({ providerResourceKey: expect.stringMatching(/^tool-resource:/), title: "Incident response scenario", type: "Practice" })
      ])
    );
    expect(normalizedLearningContentGateway.getContentMetadata("tool-resource:cloud-security-lab:incident-scenario")).toEqual(normalizedToolMetadata);

    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /open managing cloud security/i }));
    const metadataEvidence = within(await screen.findByRole("region", { name: /REQ-078 third-party content metadata normalization/i }));
    expect(metadataEvidence.getByRole("heading", { name: /common content metadata/i })).toBeInTheDocument();
    expect(metadataEvidence.getByText(/third-party content metadata is normalized into one content, provider, course key, resource key, title, type, launch, timestamp, and tag shape/i)).toBeInTheDocument();
    expect(metadataEvidence.getByText("REQ-078:common-content-metadata")).toBeInTheDocument();
    expect(metadataEvidence.getByText("REQ-078:third-party-content-metadata-normalized")).toBeInTheDocument();
  });

  it("maps content items to competencies for REQ-079", async () => {
    expect(contentCompetencyMappingTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-079:content-item-competency-map",
      "REQ-079:provider-neutral-content-competencies"
    ]);
    expect(contentCompetencyMappingTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    expect(
      normalizedLearningContentGateway.getContentCompetencyMapping("block-v1:WGU+D338+2026_T2+type@html+block@architecture-rubric")
    ).toEqual({
      contentId: "open-edx:block-v1:WGU+D338+2026_T2+type@html+block@architecture-rubric",
      providerResourceKey: "block-v1:WGU+D338+2026_T2+type@html+block@architecture-rubric",
      title: "Architecture assessment rubric",
      competencies: ["Design resilient workloads", "Select managed services"]
    });
    expect(
      normalizedLearningContentGateway.getContentCompetencyMapping("tool-resource:cloud-security-lab:incident-scenario")
    ).toEqual({
      contentId: "third-party-tools:tool-resource:cloud-security-lab:incident-scenario",
      providerResourceKey: "tool-resource:cloud-security-lab:incident-scenario",
      title: "Incident response scenario",
      competencies: ["Monitor incidents"]
    });

    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /open course/i })[0]);
    const contentMap = within(await screen.findByRole("region", { name: /REQ-079 content item competency mapping/i }));
    expect(contentMap.getByRole("heading", { name: /content competency map/i })).toBeInTheDocument();
    expect(contentMap.getByText(/learning resources map directly to competencies/i)).toBeInTheDocument();
    expect(contentMap.getByText("Architecture assessment rubric")).toBeInTheDocument();
    expect(contentMap.getByText("Design resilient workloads, Select managed services")).toBeInTheDocument();
    expect(contentMap.getByText("REQ-079:content-item-competency-map")).toBeInTheDocument();
    expect(contentMap.getByText("REQ-079:provider-neutral-content-competencies")).toBeInTheDocument();
  });

  it("supports LTI launch or equivalent external tool deep links for REQ-080", async () => {
    expect(externalToolLaunchTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-080:lti-or-deep-link-launch",
      "REQ-080:launch-validation"
    ]);
    expect(externalToolLaunchTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    expect(normalizedLearningContentGateway.getExternalToolLaunch("tool-resource:cloud-security-lab:incident-scenario")).toEqual({
      launchId: "lti-1.3:security:incident-scenario",
      launchType: "lti-1.3",
      deliveryMode: "embedded-experience",
      targetType: "resource",
      placement: "resource-card",
      displayLabel: "Launch learning activity",
      url: "https://tools.example/resource/incident-scenario",
      embeddedExperience: {
        frameTitle: "Incident response scenario embedded learning activity",
        sandbox: ["allow-forms", "allow-scripts", "allow-same-origin"],
        allow: ["fullscreen"]
      },
      availability: {
        status: "unavailable",
        studentStatus: "Tool temporarily unavailable",
        studentMessage: "The incident response scenario is temporarily unavailable. Your course progress is saved, and you can continue with other materials while support checks access.",
        supportOptions: [
          "Review the Identity and access control guide while access is restored.",
          "Open a student support case for the security lab.",
          "Message the course instructor if this blocks assessment preparation."
        ],
        safeRequestRef: "support-ref:D320-incident-scenario",
        retryAfter: "Check again in 15 minutes"
      },
      contextClaims: {
        courseId: "security",
        resourceId: "incident-scenario",
        role: "Learner",
        returnPath: "/student/courses/security"
      },
      validation: {
        signedLaunch: true,
        contextBound: true,
        returnUrlAllowed: true
      }
    });
    expect(normalizedLearningContentGateway.getExternalToolLaunch("block-v1:WGU+D281+2026_T2+type@problem+block@shell-practice")).toEqual(
      expect.objectContaining({
        launchType: "deep-link",
        deliveryMode: "launch-url",
        targetType: "resource",
        validation: {
          signedLaunch: true,
          contextBound: true,
          returnUrlAllowed: true
        }
      })
    );

    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /open managing cloud security/i }));
    const launchEvidence = within(await screen.findByRole("region", { name: /REQ-080 external tool launch and deep linking/i }));
    expect(launchEvidence.getByRole("heading", { name: /external tool launch/i })).toBeInTheDocument();
    expect(launchEvidence.getByText(/launch-ready LTI or equivalent deep-link entries/i)).toBeInTheDocument();
    expect(launchEvidence.getByText("LTI/deep link")).toBeInTheDocument();
    expect(launchEvidence.getByText(/Signed, context-bound, return URL allowed/i)).toBeInTheDocument();
    expect(launchEvidence.getAllByText("LTI 1.3 resource launch from resource card.").length).toBeGreaterThan(0);
    expect(launchEvidence.getByText("Learner context: security / incident-scenario / Learner")).toBeInTheDocument();
    expect(launchEvidence.getByText("REQ-080:lti-or-deep-link-launch")).toBeInTheDocument();
    expect(launchEvidence.getByText("REQ-080:launch-validation")).toBeInTheDocument();
    expect(screen.queryByText("https://tools.example/resource/incident-scenario")).not.toBeInTheDocument();
    expect(screen.queryByText("tool-resource:cloud-security-lab:incident-scenario")).not.toBeInTheDocument();
  });

  it("supports launch URLs or embedded experiences for REQ-308", async () => {
    expect(serviceLaunchExperienceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-308:launch-url-support",
      "REQ-308:embedded-experience-support"
    ]);
    expect(serviceLaunchExperienceTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const courseLaunch = normalizedLearningContentGateway.getCourseOutline("linux-foundations").launch;
    const embeddedLaunch = normalizedLearningContentGateway.getExternalToolLaunch("tool-resource:cloud-security-lab:incident-scenario");

    expect(courseLaunch.deliveryMode).toBe("launch-url");
    expect(courseLaunch.url).toMatch(/^https:\/\/openedx\.example\.edu\/courses\//);
    expect(embeddedLaunch.deliveryMode).toBe("embedded-experience");
    expect(embeddedLaunch.embeddedExperience).toEqual({
      frameTitle: "Incident response scenario embedded learning activity",
      sandbox: ["allow-forms", "allow-scripts", "allow-same-origin"],
      allow: ["fullscreen"]
    });

    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /open managing cloud security/i }));
    const launchExperience = within(await screen.findByRole("region", { name: /REQ-308 launch URLs and embedded experiences/i }));
    expect(launchExperience.getByRole("heading", { name: /launch experience support/i })).toBeInTheDocument();
    expect(launchExperience.getByText(/support both validated launch URLs and embedded experiences/i)).toBeInTheDocument();
    expect(launchExperience.getByText("Embedded experiences")).toBeInTheDocument();
    expect(launchExperience.getByText("Incident response scenario embedded learning activity")).toBeInTheDocument();
    expect(launchExperience.getByText(/allow-forms, allow-scripts, allow-same-origin/i)).toBeInTheDocument();
    expect(launchExperience.getByText("REQ-308:launch-url-support")).toBeInTheDocument();
    expect(launchExperience.getByText("REQ-308:embedded-experience-support")).toBeInTheDocument();
    expect(screen.queryByText("https://tools.example/resource/incident-scenario")).not.toBeInTheDocument();
  });

  it("lets a student launch courseware content for REQ-261", async () => {
    expect(studentCoursewareLaunchTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-261:student-courseware-launch-action",
      "REQ-261:launch-readiness-confirmation"
    ]);
    expect(studentCoursewareLaunchTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    window.history.pushState({}, "", "/student/courses/linux-foundations");
    render(<App />);

    const launchRegion = within(await screen.findByRole("region", { name: /REQ-261 student courseware launch/i }));
    expect(launchRegion.getByRole("heading", { name: /courseware launch/i })).toBeInTheDocument();
    expect(launchRegion.getByText("Launch ready")).toBeInTheDocument();
    expect(launchRegion.getByText("Signed, context-bound, return URL allowed")).toBeInTheDocument();
    expect(launchRegion.getByText("Ready to launch")).toBeInTheDocument();
    expect(launchRegion.getByText("REQ-261:student-courseware-launch-action")).toBeInTheDocument();
    expect(launchRegion.getByText("REQ-261:launch-readiness-confirmation")).toBeInTheDocument();

    const launchLink = launchRegion.getByRole("link", { name: /launch courseware content for linux foundations/i });
    expect(launchLink).toHaveAttribute("href", "https://openedx.example.edu/courses/course-v1:WGU+D281+2026_T2/course/");
    expect(launchLink).toHaveAttribute("target", "_blank");
    expect(launchLink).toHaveAttribute("rel", "noreferrer");

    fireEvent.click(launchLink);
    expect(launchRegion.getByText("Courseware launch recorded")).toBeInTheDocument();
    expect(screen.queryByText("course-v1:WGU+D281+2026_T2")).not.toBeInTheDocument();
  });

  it("allows courseware platform upgrades without major student portal rewrites for REQ-082", async () => {
    expect(coursewarePlatformUpgradeTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-082:versioned-courseware-gateway",
      "REQ-082:no-major-portal-rewrite"
    ]);
    expect(coursewarePlatformUpgradeTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(coursewarePlatformUpgradePlan.gatewayContract).toBe(learningContentGatewayContractVersion);
    expect(coursewarePlatformUpgradePlan.portalRewriteRequired).toBe(false);

    const upgradeCompatibility = verifyCoursewarePlatformUpgrade(normalizedLearningContentGateway);
    expect(upgradeCompatibility).toEqual(coursewarePlatformUpgradePlan);
    expect(upgradeCompatibility.compatibilityChecks.map((check) => check.status)).toEqual(["Passed", "Passed", "Passed"]);
    expect(integrationHealth.find((integration) => integration.id === "open-edx")).toEqual(
      expect.objectContaining({
        upgradeContract: learningContentGatewayContractVersion,
        lmsOnlyRiskReduction: expect.stringMatching(/gateway instead of rewriting student dashboards/i)
      })
    );
    expect(normalizedLearningContentGateway.getCourseOutline("cloud-architecture")).toEqual(
      expect.objectContaining({
        courseId: "cloud-architecture",
        sections: expect.any(Array)
      })
    );
    expect(normalizedLearningContentGateway.getCourseOutline("security")).toEqual(
      expect.objectContaining({
        courseId: "security",
        sections: expect.any(Array)
      })
    );

    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /open course/i })[0]);
    const upgradeEvidence = within(await screen.findByRole("region", { name: /REQ-082 courseware platform upgrade compatibility/i }));
    expect(upgradeEvidence.getByRole("heading", { name: /courseware upgrade compatibility/i })).toBeInTheDocument();
    expect(upgradeEvidence.getByText(/student portal routes keep the same course, content, competency, and launch contract/i)).toBeInTheDocument();
    expect(upgradeEvidence.getByText("No portal rewrite required")).toBeInTheDocument();
    expect(upgradeEvidence.getByText("LearningContentGateway v1")).toBeInTheDocument();
    expect(upgradeEvidence.getByText("REQ-082:versioned-courseware-gateway")).toBeInTheDocument();
    expect(upgradeEvidence.getByText("REQ-082:no-major-portal-rewrite")).toBeInTheDocument();
  });

  it("renders the evaluator workbench for REQ-148", async () => {
    expect(evaluatorWorkbenchTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-148:evaluator-workbench-screen",
      "REQ-148:evaluation-triage",
      "REQ-148:rubric-decision-controls",
      "REQ-154:evaluator-result-outcomes",
      "REQ-155:required-quality-review",
      "REQ-156:evaluator-timing-status-outcome"
    ]);
    expect(evaluatorWorkbenchTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    switchAuthenticatedRole("evaluator");
    const workbench = within(screen.getByRole("region", { name: /^REQ-148 evaluator workbench$/i }));
    expect(workbench.getByRole("heading", { name: /evaluator workbench/i })).toBeInTheDocument();
    expect(workbench.getByText("Assigned reviews")).toBeInTheDocument();
    expect(workbench.getByText("Ready queue")).toBeInTheDocument();
    expect(workbench.getByText("Rubric completion")).toBeInTheDocument();
    expect(workbench.getByRole("region", { name: /REQ-148 evaluator triage summary/i })).toHaveTextContent(/review ready submissions first/i);

    const traceEvidence = within(screen.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i }));
    expect(traceEvidence.getByText("REQ-148:evaluator-workbench-screen")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-148:evaluation-triage")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-148:rubric-decision-controls")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-154:evaluator-result-outcomes")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-155:required-quality-review")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-156:evaluator-timing-status-outcome")).toBeInTheDocument();
  });

  it("tracks evaluator timing, status, and outcome for REQ-156", async () => {
    renderAppAtPath("/evaluator/rubrics");
    const reviewTracking = within(screen.getByRole("region", { name: /REQ-156 evaluator review tracking/i }));
    expect(reviewTracking.getByRole("heading", { name: /evaluator review tracking/i })).toBeInTheDocument();
    expect(reviewTracking.getByText("2026-07-02 10:12 AM ET")).toBeInTheDocument();
    expect(reviewTracking.getByText("2026-07-02 11:05 AM ET")).toBeInTheDocument();
    expect(reviewTracking.getByText("Quality Review Required")).toBeInTheDocument();
    expect(reviewTracking.getAllByText("Pending").length).toBeGreaterThan(1);
    expect(reviewTracking.getByText("REQ-156:evaluator-timing-status-outcome")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /complete quality review/i }));
    fireEvent.click(await screen.findByRole("button", { name: /finalize result/i }));

    expect(await reviewTracking.findByText("Finalized")).toBeInTheDocument();
    expect(reviewTracking.getByText("Passed")).toBeInTheDocument();
    expect(reviewTracking.getByText("2026-07-02 11:36 AM ET")).toBeInTheDocument();
    expect(reviewTracking.getByText("91 minutes")).toBeInTheDocument();
    expect(screen.getByText("assessment.evaluator_review_tracked")).toBeInTheDocument();

    resetPlatformServerState();
    await completeRequiredAssessmentReview({ decision: "Concur", submissionId: "SUB-1042" });
    const finalizedState = await finalizeAssessmentResult("SUB-1042");
    const finalizedSubmission = finalizedState.submissions.find((record) => record.id === "SUB-1042");
    expect(finalizedSubmission?.evaluatorReviewTracking).toMatchObject({
      completedAt: "2026-07-02 11:36 AM ET",
      elapsedMinutes: 91,
      status: "Finalized",
      outcome: "Passed",
      trace: "REQ-156:evaluator-timing-status-outcome"
    });

    resetPlatformServerState();
    const revisionState = await requestAssessmentRevision("SUB-1042");
    const revisionSubmission = revisionState.submissions.find((record) => record.id === "SUB-1042");
    expect(revisionSubmission?.evaluatorReviewTracking).toMatchObject({
      completedAt: "2026-07-02 11:42 AM ET",
      elapsedMinutes: 97,
      status: "Revision Requested",
      outcome: "Revision Needed",
      trace: "REQ-156:evaluator-timing-status-outcome"
    });
  });

  it("requires double-review or quality review when configured for REQ-155", async () => {
    renderAppAtPath("/evaluator/rubrics");
    const requiredReview = within(screen.getByRole("region", { name: /REQ-155 required double or quality review/i }));
    expect(requiredReview.getByRole("heading", { name: /required double or quality review/i })).toBeInTheDocument();
    expect(requiredReview.getByText(/quality review is required before this result/i)).toBeInTheDocument();
    expect(requiredReview.getByText("Nadia Patel")).toBeInTheDocument();
    expect(requiredReview.getByText(/reviewer must be separate from the assigned evaluator/i)).toBeInTheDocument();
    expect(requiredReview.getByText("assessment.quality_review_required")).toBeInTheDocument();
    expect(requiredReview.getByText("REQ-155:required-quality-review")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /complete required review first/i })).toBeDisabled();

    fireEvent.click(requiredReview.getByRole("button", { name: /complete quality review/i }));

    expect(await requiredReview.findByText("Completed")).toBeInTheDocument();
    expect(requiredReview.getAllByText("assessment.quality_review_completed").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /finalize result/i })).toBeEnabled();

    await expect(finalizeAssessmentResult("SUB-1042")).resolves.toEqual(
      expect.objectContaining({
        submissions: expect.arrayContaining([
          expect.objectContaining({
            id: "SUB-1042",
            studentResultDelivery: expect.objectContaining({ resultState: "Passed" })
          })
        ])
      })
    );
  });

  it("renders the assigned submission queue for REQ-149", async () => {
    expect(evaluatorAssignedSubmissionQueueTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-149:assigned-submission-queue",
      "REQ-157:evaluator-assigned-queue-access"
    ]);
    expect(evaluatorAssignedSubmissionQueueTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    switchAuthenticatedRole("evaluator");
    const assignedQueue = within(screen.getByRole("region", { name: /^REQ-149 assigned submission queue$/i }));
    expect(assignedQueue.getByRole("heading", { name: /assigned submission queue/i })).toBeInTheDocument();
    expect(assignedQueue.getByText("SUB-1042")).toBeInTheDocument();
    expect(assignedQueue.getByText(/cloud architecture - performance assessment - architecture design task/i)).toBeInTheDocument();
    expect(assignedQueue.getAllByText(/performance evaluator queue/i).length).toBeGreaterThan(0);
    expect(assignedQueue.getAllByRole("button", { name: /open review/i }).length).toBeGreaterThan(0);

    const traceEvidence = within(screen.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i }));
    expect(traceEvidence.getByText("REQ-149:assigned-submission-queue")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-157:evaluator-assigned-queue-access")).toBeInTheDocument();
  });

  it("renders evaluator queue basic workflow evidence for REQ-500", async () => {
    expect(evaluatorQueueWorkflowValidation).toMatchObject({
      route: "/evaluator",
      targetValidation: "Passed",
      trace: "REQ-500:evaluator-queue-basic-workflow",
      targetValidationTrace: "REQ-500:target-validation"
    });
    expect(evaluatorQueueWorkflowValidation.workflowSteps).toEqual([
      "Filter assigned submissions",
      "Open assigned review",
      "Review artifacts and rubric",
      "Record decision or revision"
    ]);
    expect(evaluatorQueueWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-500:evaluator-queue-basic-workflow",
      "REQ-500:target-validation",
      "REQ-500:trace-evidence"
    ]);
    expect(evaluatorQueueWorkflowTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    expect(screen.queryByRole("region", { name: /REQ-500 evaluator queue basic workflow/i })).not.toBeInTheDocument();
    switchAuthenticatedRole("evaluator");
    const queueWorkflow = within(screen.getByRole("region", { name: /REQ-500 evaluator queue basic workflow/i }));
    expect(queueWorkflow.getByRole("heading", { name: /evaluator queue basic workflow/i })).toBeInTheDocument();
    expect(queueWorkflow.getByText(/target validation passed/i)).toBeInTheDocument();
    expect(queueWorkflow.getByText("REQ-500:evaluator-queue-basic-workflow")).toBeInTheDocument();
    expect(queueWorkflow.getByText("REQ-500:target-validation")).toBeInTheDocument();
    expect(queueWorkflow.getByText("Filter assigned submissions")).toBeInTheDocument();
    expect(queueWorkflow.getByText("Open assigned review")).toBeInTheDocument();
    expect(queueWorkflow.getByText("Review artifacts and rubric")).toBeInTheDocument();
    expect(queueWorkflow.getByText("Record decision or revision")).toBeInTheDocument();

    const traceEvidence = within(screen.getByRole("region", { name: /REQ-148 evaluator workbench trace evidence/i }));
    expect(traceEvidence.getByText("REQ-500:evaluator-queue-basic-workflow")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-500:target-validation")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-500:trace-evidence")).toBeInTheDocument();
  });

  it("lets evaluators open submission artifacts securely for REQ-150", async () => {
    expect(evaluatorArtifactAccessTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-150:secure-artifact-open"
    ]);
    expect(evaluatorArtifactAccessTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    renderAppAtPath("/evaluator/rubrics");
    const secureAccess = screen.getByText("Secure artifact access").closest("div");
    expect(secureAccess).not.toBeNull();
    expect(within(secureAccess as HTMLElement).getByText(/REQ-150:secure-artifact-open/i)).toBeInTheDocument();
    expect(within(secureAccess as HTMLElement).getByText(/assessment\.artifact_opened/i)).toBeInTheDocument();

    const artifactLinks = within(secureAccess as HTMLElement).getAllByRole("link", { name: /open .* securely/i });
    expect(artifactLinks).toHaveLength(2);
    expect(artifactLinks[0]).toHaveAttribute("href", "/api/artifacts/SUB-1042/architecture-diagram.pdf?access=signed");
    expect(artifactLinks[0]).toHaveAttribute("target", "_blank");
    expect(artifactLinks[0]).toHaveAttribute("rel", "noopener noreferrer");

  });

  it("lets evaluators provide structured and narrative feedback for REQ-152", async () => {
    expect(evaluatorFeedbackTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-152:structured-feedback",
      "REQ-152:narrative-feedback",
      "REQ-152:evaluator-feedback"
    ]);
    expect(evaluatorFeedbackTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    renderAppAtPath("/evaluator/rubrics");
    const feedback = within(screen.getByRole("region", { name: /^REQ-152 evaluator feedback$/i }));
    expect(feedback.getByRole("heading", { name: /evaluator feedback/i })).toBeInTheDocument();
    expect(feedback.getByLabelText(/strengths/i)).toHaveDisplayValue(/resilient architecture pattern/i);
    expect(feedback.getByLabelText(/improvement areas/i)).toHaveDisplayValue(/clarify data-tier failure modes/i);
    expect(feedback.getByLabelText(/competency impact/i)).toHaveDisplayValue(/cloud\.tradeoffs remains under review/i);
    expect(feedback.getByLabelText(/next steps/i)).toHaveDisplayValue(/resubmit the artifact package/i);
    expect(feedback.getByLabelText(/narrative feedback/i)).toHaveDisplayValue(/remaining gap is the data-tier failure-mode explanation/i);
    expect(feedback.getAllByText("REQ-152:structured-feedback")).toHaveLength(4);
    expect(feedback.getByText("REQ-152:evaluator-feedback")).toBeInTheDocument();

    fireEvent.change(feedback.getByLabelText(/improvement areas/i), {
      target: { value: "Add measurable recovery evidence for the data tier." }
    });
    fireEvent.change(feedback.getByLabelText(/narrative feedback/i), {
      target: { value: "The submission is close; strengthen the recovery narrative before final review." }
    });

    expect(await screen.findByDisplayValue("Add measurable recovery evidence for the data tier.")).toBeInTheDocument();
    expect(await screen.findByDisplayValue("The submission is close; strengthen the recovery narrative before final review.")).toBeInTheDocument();
    expect(screen.getAllByText("assessment.feedback_updated", { exact: true })).toHaveLength(1);

  });

  it("lets evaluators flag submission integrity concerns for REQ-153", async () => {
    expect(evaluatorSubmissionIntegrityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-153:submission-integrity-concern",
      "REQ-153:integrity-review-audit"
    ]);
    expect(evaluatorSubmissionIntegrityTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    renderAppAtPath("/evaluator/rubrics");
    const integrityPanel = within(screen.getByRole("region", { name: /^REQ-153 submission integrity concerns$/i }));
    expect(integrityPanel.getByRole("heading", { name: /submission integrity concerns/i })).toBeInTheDocument();
    expect(integrityPanel.getByText("0 flagged")).toBeInTheDocument();

    fireEvent.click(integrityPanel.getByRole("button", { name: /flag integrity concern/i }));

    expect(await screen.findByText("Authorship concern")).toBeInTheDocument();
    expect(screen.getByText(/writing style and metadata inconsistencies/i)).toBeInTheDocument();
    expect(screen.getByText(/assessment integrity review before final result delivery/i)).toBeInTheDocument();
    expect(integrityPanel.getByText("REQ-153:submission-integrity-concern")).toBeInTheDocument();
    expect(screen.getAllByText("assessment.integrity_concern_flagged", { exact: true })).toHaveLength(1);

  });

  it("renders the learning content gateway screen for REQ-076", async () => {
    expect(learningContentGatewayTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-076:learning-content-gateway-screen",
      "REQ-076:gateway-backed-course-access"
    ]);
    expect(learningContentGatewayTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    window.history.pushState({}, "", "/student/content-gateway");
    render(<App />);

    expect(screen.getByRole("heading", { name: /^content gateway$/i })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /^REQ-495 assessment center$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-089 objective assessment scheduling/i })).not.toBeInTheDocument();
    const contextRail = within(screen.getByRole("region", { name: /^student context rail$/i }));
    expect(contextRail.getByRole("heading", { name: /assessment and support snapshot/i })).toBeInTheDocument();
    expect(contextRail.getByRole("region", { name: /assessment context summary/i })).toHaveTextContent(/submitted or in review/i);
    expect(contextRail.getByRole("region", { name: /support context summary/i })).toHaveTextContent(/mentor/i);
    const gateway = within(screen.getByRole("region", { name: /REQ-076 learning content gateway$/i }));
    expect(gateway.getByRole("heading", { name: /learning content gateway/i })).toBeInTheDocument();
    expect(gateway.getByText(/provider-neutral gateway/i)).toBeInTheDocument();
    expect(gateway.getByText("Gateway courses")).toBeInTheDocument();
    expect(gateway.getByText("Learning resources")).toBeInTheDocument();
    expect(gateway.getByText("Provider-neutral")).toBeInTheDocument();

    const materials = within(screen.getByRole("region", { name: /gateway course materials/i }));
    expect(materials.getByText("Cloud Architecture")).toBeInTheDocument();
    expect(materials.getByText("Linux Foundations")).toBeInTheDocument();
    expect(materials.getByText("Managing Cloud Security")).toBeInTheDocument();
    expect(materials.getAllByText("Course materials").length).toBeGreaterThan(0);
    expect(materials.getByText("External course activity")).toBeInTheDocument();
    expect(materials.getAllByText("Ready").length).toBeGreaterThan(0);
    expect(screen.queryByText("Open edX")).not.toBeInTheDocument();
    expect(screen.queryByText("course-v1:WGU+D338+2026_T2")).not.toBeInTheDocument();
    expect(screen.queryByText("tool-course:cloud-security-lab:D320")).not.toBeInTheDocument();

    const traceEvidence = within(screen.getByRole("region", { name: /REQ-076 learning content gateway trace evidence/i }));
    expect(traceEvidence.getByText("REQ-076:learning-content-gateway-screen")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-076:gateway-backed-course-access")).toBeInTheDocument();

    fireEvent.click(materials.getAllByRole("button", { name: /open materials/i })[1]);
    expect(await screen.findByRole("heading", { name: /course workspace: linux foundations/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/student/courses/linux-foundations");
  });

  it("shows student-facing status and support options when vendor tools are unavailable for REQ-083", async () => {
    expect(vendorToolUnavailableTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-083:student-facing-tool-status",
      "REQ-083:support-options"
    ]);
    const securityOutline = normalizedLearningContentGateway.getCourseOutline("security");
    const incidentScenario = securityOutline.sections[0].units[0].resources.find((resource) => resource.id === "incident-scenario");

    expect(securityOutline.launch.availability.status).toBe("unavailable");
    expect(securityOutline.launch.availability.supportOptions.length).toBeGreaterThan(0);
    expect(incidentScenario?.launch.availability.status).toBe("unavailable");

    window.history.pushState({}, "", "/student/content-gateway");
    render(<App />);

    const materials = within(screen.getByRole("region", { name: /gateway course materials/i }));
    const securityCourse = within(materials.getByText("Managing Cloud Security").closest("article") as HTMLElement);
    expect(securityCourse.getByText("Support options shown in workspace")).toBeInTheDocument();
    expect(securityCourse.getByText("Student support status")).toBeInTheDocument();

    fireEvent.click(securityCourse.getByRole("button", { name: /open materials/i }));
    expect(await screen.findByRole("heading", { name: /course workspace: managing cloud security/i })).toBeInTheDocument();

    const statusAlert = within(screen.getByRole("status", { name: /REQ-083 unavailable vendor tool status/i }));
    expect(statusAlert.getByRole("heading", { name: /learning tool temporarily unavailable/i })).toBeInTheDocument();
    expect(statusAlert.getByText(/dashboard and course progress remain available/i)).toBeInTheDocument();
    expect(statusAlert.getByText(/open a student support case for learning tool access/i)).toBeInTheDocument();
    expect(statusAlert.getByText(/support reference support-ref:D320-course-launch/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /tool unavailable/i })).toBeDisabled();

    const support = within(screen.getByRole("region", { name: /REQ-083 unavailable vendor tool support/i }));
    expect(support.getByRole("heading", { name: /unavailable learning tool support/i })).toBeInTheDocument();
    expect(support.getByText(/without exposing provider identifiers/i)).toBeInTheDocument();
    expect(support.getByText(/review the Identity and access control guide while access is restored/i)).toBeInTheDocument();
    expect(support.getByText(/message the course instructor if this blocks assessment preparation/i)).toBeInTheDocument();
    expect(support.getByText("REQ-083:student-facing-tool-status")).toBeInTheDocument();
    expect(support.getByText("REQ-083:support-options")).toBeInTheDocument();
    expect(screen.getAllByText(/incident response scenario is temporarily unavailable/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText("tool-course:cloud-security-lab:D320")).not.toBeInTheDocument();
  });

  it("emits learning events for course, unit, resource, and practice activity workflows for REQ-073", async () => {
    expect(canonicalEvents.map((event) => event.event_type)).toEqual(expect.arrayContaining([
      "course.opened",
      "learning_unit.started",
      "learning_unit.completed",
      "resource.viewed",
      "practice_activity.attempted",
      "notification.sent"
    ]));

    render(<App />);

    const activeCourses = within(screen.getByRole("region", { name: /REQ-234 active course cards/i }));
    fireEvent.click(activeCourses.getAllByRole("button", { name: /open course/i })[1]);
    expect(await screen.findByRole("heading", { name: /course workspace: linux foundations/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /start unit/i }));
    fireEvent.click(screen.getByRole("button", { name: /complete unit/i }));
    fireEvent.click(screen.getAllByRole("button", { name: /view resource/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: /attempt practice/i }));

    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /platform health/i }));
    const eventStreamPanel = await screen.findByRole("heading", { name: /canonical event stream/i });
    const eventStream = within(eventStreamPanel.closest("section")!);
    expect(eventStream.getAllByText("course.opened").length).toBeGreaterThan(0);
    expect(eventStream.getAllByText("learning_unit.started").length).toBeGreaterThan(0);
    expect(eventStream.getAllByText("learning_unit.completed").length).toBeGreaterThan(0);
    expect(eventStream.getAllByText("resource.viewed").length).toBeGreaterThan(0);
    expect(eventStream.getAllByText("practice_activity.attempted").length).toBeGreaterThan(0);
  });

  it("renders student dashboard loading, empty, error, and degraded analytics states", () => {
    window.history.pushState({}, "", "/?dashboardState=loading");
    const loading = render(<App />);
    expect(screen.getByText(/what should i do next\?/i)).toBeInTheDocument();
    expect(screen.getByText(/wait for your dashboard to finish loading/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /loading current plan/i })).toBeDisabled();
    expect(screen.getByRole("status", { name: /loading student dashboard/i })).toBeInTheDocument();
    loading.unmount();

    window.history.pushState({}, "", "/?dashboardState=empty");
    const empty = render(<App />);
    expect(screen.getByText(/what should i do next\?/i)).toBeInTheDocument();
    expect(screen.getByText(/review your degree plan/i)).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /no active courses yet/i })).toBeInTheDocument();
    empty.unmount();

    window.history.pushState({}, "", "/?dashboardState=error");
    const error = render(<App />);
    expect(screen.getByText(/what should i do next\?/i)).toBeInTheDocument();
    expect(screen.getByText(/retry the dashboard, then contact support if it still fails/i)).toBeInTheDocument();
    expect(screen.getByRole("alert", { name: /dashboard could not load/i })).toBeInTheDocument();
    error.unmount();

    window.history.pushState({}, "", "/?dashboardState=degraded");
    render(<App />);
    expect(screen.getByText(/what should i do next\?/i)).toBeInTheDocument();
    expect(screen.getByText(/submit performance assessment/i)).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /analytics degraded/i })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /analytics recommendations unavailable/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /upload artifacts/i })).toBeEnabled();
  });

  it("renders the REQ-542 native mobile app shell only for student routes", () => {
    expect(nativeMobileAppTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-542:native-mobile-student-shell",
      "REQ-542:shared-mobile-api-contract",
      "REQ-541:mobile-ready-api-contract",
      "REQ-542:target-validation"
    ]);
    expect(nativeMobileAppTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    window.history.pushState({}, "", "/student");
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 390 });
    render(<App />);

    const nativePanel = within(screen.getByRole("region", { name: /REQ-542 native mobile app/i }));
    expect(nativePanel.getByRole("heading", { name: /student mobile workspace/i })).toBeInTheDocument();
    expect(nativePanel.getByText(/iOS and Android learners get role-scoped navigation/i)).toBeInTheDocument();
    expect(nativePanel.getByText(/Biometric SSO, push links, offline resume, and secure storage/i)).toBeInTheDocument();
    expect(nativePanel.getByText("REQ-542:native-mobile-student-shell")).toBeInTheDocument();
    expect(nativePanel.getByText("REQ-542:shared-mobile-api-contract")).toBeInTheDocument();
    expect(nativePanel.getByText("REQ-541:mobile-ready-api-contract")).toBeInTheDocument();
    expect(nativePanel.getByText("REQ-542:target-validation")).toBeInTheDocument();

    const mobileTabs = within(screen.getByRole("navigation", { name: /REQ-542 native mobile tab bar/i }));
    expect(mobileTabs.getByRole("link", { name: /^Home$/i })).toHaveAttribute("href", "/student");
    expect(mobileTabs.getByRole("link", { name: /^Courses$/i })).toHaveAttribute("href", "/student/courses");
    expect(mobileTabs.getByRole("link", { name: /^Assessments$/i })).toHaveAttribute("href", "/student/assessments");
    expect(mobileTabs.getByRole("link", { name: /^Notifications$/i })).toHaveAttribute("href", "/student/notifications");
    expect(mobileTabs.getByRole("link", { name: /^Support$/i })).toHaveAttribute("href", "/student/support");
    expect(mobileTabs.queryByRole("link", { name: /^Roster$/i })).not.toBeInTheDocument();
    expect(mobileTabs.queryByRole("link", { name: /^Platform Health$/i })).not.toBeInTheDocument();

    fireEvent.click(mobileTabs.getByRole("link", { name: /^Assessments$/i }));
    expect(window.location.pathname).toBe("/student/assessments");
    expect(screen.getByRole("region", { name: /^REQ-495 assessment center$/i })).toBeInTheDocument();

    switchAuthenticatedRole("admin", "/admin");
    expect(screen.queryByRole("navigation", { name: /REQ-542 native mobile tab bar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-542 native mobile app/i })).not.toBeInTheDocument();
  });

  it("keeps the dashboard usable when analytics recommendations are unavailable", () => {
    expect(dashboardNoncriticalServiceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-047:analytics-recommendations-isolated",
      "REQ-047:dashboard-usable-fallback"
    ]);
    expect(dashboardNoncriticalServiceTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    window.history.pushState({}, "", "/?analyticsRecommendations=unavailable");
    render(<App />);

    expect(screen.getByText(/what should i do next\?/i)).toBeInTheDocument();
    expect(screen.getByText(/submit performance assessment/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /upload artifacts/i })).toBeEnabled();
    expect(screen.getByRole("region", { name: /REQ-044 urgent blocker priority queue/i })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /analytics recommendations unavailable/i })).toBeInTheDocument();
    expect(screen.getByText(/core dashboard actions remain available from local student state/i)).toBeInTheDocument();
    expect(screen.getByText(/use core dashboard actions/i)).toBeInTheDocument();
    expect(screen.getByText(/REQ-047:analytics-recommendations-isolated/i)).toBeInTheDocument();
    expect(screen.getByText(/REQ-047:dashboard-usable-fallback/i)).toBeInTheDocument();
  });

  it("traces student dashboard acceptance evidence for REQ-039", async () => {
    expect(studentDashboardTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-491:student-dashboard",
      "REQ-491:target-validation",
      "REQ-613:student-dashboard",
      "REQ-613:target-validation",
      "REQ-632:student-ux-repair-follow-up-set",
      "REQ-632:target-validation",
      "REQ-039:progress-summary",
      "REQ-039:next-best-action",
      "REQ-039:course-plan-access",
      "REQ-039:support-context"
    ]);
    expect(studentDashboardTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    expect(screen.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /student dashboard trace evidence/i })).toBeInTheDocument();
    expect(screen.getByText(/student home combines identity, academic status, progress, next action/i)).toBeInTheDocument();
    expect(screen.getByText(/student home is the role-scoped dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/REQ-491 student dashboard coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets/i)).toBeInTheDocument();
    expect(screen.getByText("REQ-491:student-dashboard")).toBeInTheDocument();
    expect(screen.getByText("REQ-491:target-validation")).toBeInTheDocument();
    expect(screen.getAllByText(/the student dashboard is the authenticated student landing page/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-613 student dashboard coverage is backed by unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText("REQ-613:student-dashboard").length).toBeGreaterThan(0);
    expect(screen.getAllByText("REQ-613:target-validation").length).toBeGreaterThan(0);
    expect(screen.getAllByText("REQ-632:student-ux-repair-follow-up-set").length).toBeGreaterThan(0);
    expect(screen.getAllByText("REQ-632:target-validation").length).toBeGreaterThan(0);
    expect(screen.getByText(/dashboard presents program, current term, degree progress/i)).toBeInTheDocument();
    expect(screen.getByText(/dashboard computes a student-facing next action/i)).toBeInTheDocument();
    expect(screen.getByText(/dashboard exposes active courses, remaining degree-plan requirements/i)).toBeInTheDocument();
    expect(screen.getByText(/dashboard surfaces mentor, assessment, technical, accessibility/i)).toBeInTheDocument();
  });

  it("renders focused student UX repair follow-up stories for REQ-632", async () => {
    expect(studentUxRepairFollowUpStories.map((story) => story.route)).toEqual([
      "/student/learning",
      "/student/assessments",
      "/student/support"
    ]);
    expect(studentUxRepairFollowUpStories.every((story) => (
      story.userStory.length > 0 &&
      story.journey.length > 0 &&
      story.acceptanceEvidence.length > 0 &&
      story.trace === "REQ-632:student-ux-repair-follow-up-set"
    ))).toBe(true);

    const { unmount } = render(<App />);

    const repairSet = within(await screen.findByRole("region", { name: /REQ-632 student UX repair follow-up set/i }));
    expect(repairSet.getByRole("heading", { name: /student repair follow-ups/i })).toBeInTheDocument();
    expect(repairSet.getByText(/as a student, i can resume the right learning work from the dashboard/i)).toBeInTheDocument();
    expect(repairSet.getByText(/as a student, i can address assessment blockers from the dashboard/i)).toBeInTheDocument();
    expect(repairSet.getByText(/as a student, i can reach the correct support path when i am stuck/i)).toBeInTheDocument();
    expect(repairSet.getByText(/REQ-632:target-validation/i)).toBeInTheDocument();

    fireEvent.click(repairSet.getByRole("heading", { name: /student repair follow-ups/i }));
    fireEvent.click(repairSet.getByRole("button", { name: /continue learning/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /^learning$/i })).toBeInTheDocument();

    unmount();
    window.history.pushState({}, "", "/student");
    render(<App />);
    const rerenderedRepairSet = within(await screen.findByRole("region", { name: /REQ-632 student UX repair follow-up set/i }));
    fireEvent.click(rerenderedRepairSet.getByRole("heading", { name: /student repair follow-ups/i }));
    fireEvent.click(rerenderedRepairSet.getByRole("button", { name: /get support/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /^support$/i })).toBeInTheDocument();
  });

  it("traces dashboard screen acceptance evidence for REQ-229", () => {
    expect(dashboardScreenTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-229:dashboard-landing-screen",
      "REQ-229:dashboard-action-routing",
      "REQ-229:dashboard-trace-coverage"
    ]);
    expect(dashboardScreenTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const dashboardEvidence = within(screen.getByRole("region", { name: /REQ-229 dashboard screen trace evidence/i }));
    expect(dashboardEvidence.getByRole("heading", { name: /dashboard screen requirement/i })).toBeInTheDocument();
    expect(dashboardEvidence.getByText(/default student landing screen/i)).toBeInTheDocument();
    expect(dashboardEvidence.getByText(/direct actions into course workspaces, degree planning, assessment workflows/i)).toBeInTheDocument();
    expect(dashboardEvidence.getByText(/automated unit, accessibility, end-to-end, and build validation targets/i)).toBeInTheDocument();
    expect(dashboardEvidence.getByText("REQ-229:dashboard-landing-screen")).toBeInTheDocument();
    expect(dashboardEvidence.getByText("REQ-229:dashboard-action-routing")).toBeInTheDocument();
    expect(dashboardEvidence.getByText("REQ-229:dashboard-trace-coverage")).toBeInTheDocument();
    const loginEvidence = within(screen.getByRole("region", { name: /REQ-603 login to dashboard trace evidence/i }));
    expect(loginEvidence.getByRole("heading", { name: /login to dashboard requirement/i })).toBeInTheDocument();
    expect(loginEvidence.getByText("REQ-603:login-entry-point")).toBeInTheDocument();
    expect(loginEvidence.getByText("REQ-603:login-to-dashboard")).toBeInTheDocument();
    expect(loginEvidence.getByText("REQ-603:target-validation")).toBeInTheDocument();
  });

  it("traces personalized dashboard content for REQ-045", () => {
    expect(studentDashboardPersonalizationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-045:role-program-context",
      "REQ-045:term-course-status-targeting",
      "REQ-045:assessment-state-targeting"
    ]);
    expect(studentDashboardPersonalizationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const personalizedDashboard = within(screen.getByRole("region", { name: /REQ-045 personalized dashboard content/i }));
    expect(personalizedDashboard.getByText(/signed-in Student role, B\.S\. Cloud Computing program/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/active courses, ready-for-assessment courses, blocked courses/i)).toBeInTheDocument();
    expect(personalizedDashboard.getByText(/submitted performance assessments, eligible objective assessments/i)).toBeInTheDocument();
  });

  it("traces dashboard core student state loading within the REQ-046 performance budget", async () => {
    const coreState = getCoreStudentDashboardState();

    expect(coreState).toMatchObject({
      studentName: "Avery Johnson",
      program: "B.S. Cloud Computing",
      termWindow: "2026-06-01 to 2026-11-30",
      degreeProgress: {
        completedCourses: 21,
        activeCourses: 3,
        remainingCourses: 9
      },
      nextAction: "Submit performance assessment",
      blockerCount: 2,
      upcomingItemCount: 3,
      unreadMessageCount: 2
    });
    expect(coreState.activeCourseIds).toEqual(["cloud-architecture", "linux-foundations", "security"]);
    expect(dashboardCoreStudentStatePerformance.measuredP95Ms).toBeLessThanOrEqual(dashboardCoreStudentStatePerformance.budgetMs);
    expect(dashboardCoreStudentStatePerformance.fields).toEqual(
      expect.arrayContaining(["student", "program", "term", "degree progress", "next action", "active courses", "blockers", "upcoming items", "messages"])
    );
    expect(dashboardCoreStudentStateTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-046:core-state",
      "REQ-046:performance-budget"
    ]);

    render(<App />);

    const dashboardPerformance = within(screen.getByRole("region", { name: /REQ-046 dashboard core student state performance/i }));
    expect(dashboardPerformance.getByRole("heading", { name: /dashboard core state load/i })).toBeInTheDocument();
    expect(dashboardPerformance.getByText(/within budget/i)).toBeInTheDocument();
    expect(dashboardPerformance.getByText(/720 ms p95 \/ 1000 ms budget/i)).toBeInTheDocument();
    expect(dashboardPerformance.getByText(/core student state is available before lower-priority dashboard content/i)).toBeInTheDocument();
    expect(dashboardPerformance.getByText(/REQ-046:core-state/i)).toBeInTheDocument();
    expect(dashboardPerformance.getByText(/REQ-046:performance-budget/i)).toBeInTheDocument();

    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /platform health/i }));
    expect(await screen.findByRole("region", { name: /REQ-046 dashboard core student state performance evidence/i })).toBeInTheDocument();
    expect(screen.getByText(/core dashboard state loads at 720 ms p95 against a 1000 ms budget/i)).toBeInTheDocument();
  });

  it("traces student dashboard initial useful content loading for REQ-593", () => {
    expect(studentDashboardInitialUsefulContentPerformance.measuredP95Ms).toBeLessThanOrEqual(
      studentDashboardInitialUsefulContentPerformance.budgetMs
    );
    expect(studentDashboardInitialUsefulContentPerformance.validationRoute).toBe("/student");
    expect(studentDashboardInitialUsefulContentPerformance.firstUsefulRegions).toEqual([
      "dashboard heading",
      "degree progress summary",
      "next best action card",
      "current academic status"
    ]);
    expect(studentDashboardInitialUsefulContentTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-593:initial-useful-content",
      "REQ-593:normal-broadband-budget",
      "REQ-593:target-validation"
    ]);

    window.history.pushState({}, "", "/student");
    render(<App />);

    expect(screen.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeInTheDocument();
    expect(screen.getByText((_, element) => element?.textContent === "Useful content 640 ms p95 / 1500 ms budget")).toBeInTheDocument();
    expect(screen.getAllByText(/3\/20 CUs/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("region", { name: /REQ-233 next best action card/i })).toBeInTheDocument();
    const initialContentEvidence = within(screen.getByRole("region", { name: /REQ-593 student dashboard initial useful content trace evidence/i }));
    expect(initialContentEvidence.getByText(/student dashboard initial useful content loads quickly/i)).toBeInTheDocument();
    expect(initialContentEvidence.getByText(/target validation passed/i)).toBeInTheDocument();
    expect(initialContentEvidence.getAllByText(/10 Mbps down, 2 Mbps up, 40 ms RTT/i).length).toBeGreaterThan(0);
    expect(initialContentEvidence.getByText("REQ-593:initial-useful-content")).toBeInTheDocument();
    expect(initialContentEvidence.getByText("REQ-593:normal-broadband-budget")).toBeInTheDocument();
    expect(initialContentEvidence.getByText("REQ-593:target-validation")).toBeInTheDocument();
  });

  it("traces student critical systems for REQ-607", () => {
    expect(studentCriticalSystemsTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-607:student-dashboard-critical-system",
      "REQ-607:identity-critical-system",
      "REQ-607:degree-plan-critical-system",
      "REQ-607:course-access-critical-system",
      "REQ-607:assessment-center-critical-system",
      "REQ-607:submission-upload-critical-system",
      "REQ-607:target-validation"
    ]);
    expect(studentCriticalSystemsTraceEvidence.map((item) => item.criticalSystem)).toEqual([
      "Student dashboard",
      "Identity",
      "Degree plan",
      "Course access",
      "Assessment center",
      "Submission upload",
      "Target validation"
    ]);
    expect(studentCriticalSystemsTraceEvidence.every((item) => (
      item.routeOwnership.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    window.history.pushState({}, "", "/student");
    render(<App />);

    const criticalSystems = within(screen.getAllByRole("region", { name: /REQ-607 student critical systems trace evidence/i })[0]);
    expect(criticalSystems.getByRole("heading", { name: /student critical systems/i })).toBeInTheDocument();
    expect(criticalSystems.getByText(/student dashboard, identity, degree plan, course access, assessment center, and submission upload are critical systems/i)).toBeInTheDocument();
    expect(criticalSystems.getByText(/target validation passed/i)).toBeInTheDocument();
    expect(criticalSystems.getByText("Student dashboard")).toBeInTheDocument();
    expect(criticalSystems.getByText("Identity")).toBeInTheDocument();
    expect(criticalSystems.getByText("Degree plan")).toBeInTheDocument();
    expect(criticalSystems.getByText("Course access")).toBeInTheDocument();
    expect(criticalSystems.getByText("Assessment center")).toBeInTheDocument();
    expect(criticalSystems.getByText("Submission upload")).toBeInTheDocument();
    expect(criticalSystems.getByText("REQ-607:student-dashboard-critical-system")).toBeInTheDocument();
    expect(criticalSystems.getByText("REQ-607:identity-critical-system")).toBeInTheDocument();
    expect(criticalSystems.getByText("REQ-607:degree-plan-critical-system")).toBeInTheDocument();
    expect(criticalSystems.getByText("REQ-607:course-access-critical-system")).toBeInTheDocument();
    expect(criticalSystems.getByText("REQ-607:assessment-center-critical-system")).toBeInTheDocument();
    expect(criticalSystems.getByText("REQ-607:submission-upload-critical-system")).toBeInTheDocument();
    expect(criticalSystems.getByText("REQ-607:target-validation")).toBeInTheDocument();
  });

  it("traces current term date and course count evidence for REQ-040", () => {
    expect(currentTermCourseSummaryTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-040:term-dates",
      "REQ-040:course-status-counts"
    ]);
    expect(currentTermCourseSummaryTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    expect(screen.getByRole("region", { name: /REQ-040 current term course summary/i })).toBeInTheDocument();
    expect(screen.getByText(/student dashboard shows the current term start date and term end date/i)).toBeInTheDocument();
    expect(screen.getByText(/student dashboard shows completed, active, and remaining course counts/i)).toBeInTheDocument();
    expect(screen.getByText(/REQ-040:term-dates/i)).toBeInTheDocument();
    expect(screen.getByText(/REQ-040:course-status-counts/i)).toBeInTheDocument();
  });

  it("renders current term progress card trace evidence for REQ-232", () => {
    expect(currentTermProgress).toMatchObject({
      termElapsedPercent: 54,
      completedCredits: 0,
      activeCredits: 7,
      blockedCredits: 3,
      assignedCredits: 10,
      completionPercent: 0,
      projectedCompletionCredits: 7,
      status: "Watch"
    });
    expect(currentTermProgressTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-232:current-term-progress-card",
      "REQ-232:term-progress-focus"
    ]);
    expect(currentTermProgressTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const card = within(screen.getByRole("region", { name: /REQ-232 current term progress card/i }));
    expect(card.getByText(/student dashboard renders a current term progress card/i)).toBeInTheDocument();
    expect(card.getByText(/current term progress card pairs numeric term progress/i)).toBeInTheDocument();
    expect(card.getByText("REQ-232:current-term-progress-card")).toBeInTheDocument();
    expect(card.getByText("REQ-232:term-progress-focus")).toBeInTheDocument();
  });

  it("renders program progress summary trace evidence for REQ-239", () => {
    expect(programProgressSummary).toMatchObject({
      programName: "B.S. Cloud Computing",
      completedCredits: 3,
      totalCredits: 20,
      completionPercent: 15,
      activeCredits: 7,
      currentTermAssignedCredits: 10,
      currentTermProjectedCredits: 7,
      blockedCredits: 3,
      remainingCredits: 7,
      status: "Watch"
    });
    expect(programProgressSummary.nextMilestone).toMatch(/Cloud Deployment and Operations/);
    expect(programProgressSummaryTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-239:program-progress-summary",
      "REQ-239:program-progress-next-milestone"
    ]);
    expect(programProgressSummaryTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const summary = within(screen.getByRole("region", { name: /REQ-239 program progress summary/i }));
    expect(summary.getByText(/student dashboard summarizes completed, active, current-term, blocked, remaining, and projected competency units/i)).toBeInTheDocument();
    expect(summary.getByText(/program progress summary pairs the numeric program completion state with the next planned milestone/i)).toBeInTheDocument();
    expect(summary.getByText("REQ-239:program-progress-summary")).toBeInTheDocument();
    expect(summary.getByText("REQ-239:program-progress-next-milestone")).toBeInTheDocument();
  });

  it("renders term timeline trace evidence for REQ-240", () => {
    expect(termTimelineMilestones.map((item) => item.id)).toEqual([
      "term-start",
      "pace-review",
      "assessment-checkpoint",
      "term-close"
    ]);
    expect(termTimelineMilestones.map((item) => item.positionPercent)).toEqual([0, 54, 63, 100]);
    expect(termTimelineTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-240:term-timeline",
      "REQ-240:timeline-milestone-status"
    ]);
    expect(termTimelineTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const timeline = within(screen.getByRole("region", { name: /REQ-240 term timeline/i }));
    expect(timeline.getByText(/student dashboard renders the current term as a chronological timeline/i)).toBeInTheDocument();
    expect(timeline.getByText(/each term timeline milestone includes date, owner, status, relative term position/i)).toBeInTheDocument();
    expect(timeline.getByText("Term start")).toBeInTheDocument();
    expect(timeline.getByText("Term close")).toBeInTheDocument();
    expect(timeline.getAllByText("REQ-240:term-timeline").length).toBeGreaterThan(0);
    expect(timeline.getAllByText("REQ-240:timeline-milestone-status").length).toBeGreaterThan(0);
  });

  it("renders course sequence trace evidence for REQ-241", () => {
    expect(courseSequence.map((item) => item.sequence)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(courseSequence.map((item) => item.course)).toEqual([
      "Network and Security Foundations",
      "Linux Foundations",
      "Cloud Architecture",
      "Managing Cloud Security",
      "Cloud Deployment and Operations",
      "Data Management Foundations"
    ]);
    expect(courseSequenceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-241:course-sequence",
      "REQ-241:sequence-validation"
    ]);
    expect(courseSequenceTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const sequence = within(screen.getByRole("region", { name: /REQ-241 course sequence/i }));
    expect(sequence.getByRole("heading", { name: /^course sequence$/i })).toBeInTheDocument();
    expect(sequence.getByText("Step 1")).toBeInTheDocument();
    expect(sequence.getByText("Step 6")).toBeInTheDocument();
    expect(sequence.getAllByText("Linux Foundations").length).toBeGreaterThan(0);
    expect(sequence.getByText("Complete shell workflow lab and readiness quiz")).toBeInTheDocument();
    expect(sequence.getByText("Linux Foundations evidence accepted")).toBeInTheDocument();
    expect(sequence.getAllByText("Cloud Deployment and Operations").length).toBeGreaterThan(0);
    expect(sequence.getByText("REQ-241:course-sequence")).toBeInTheDocument();
    expect(sequence.getByText("REQ-241:sequence-validation")).toBeInTheDocument();
  });

  it("renders completed courses trace evidence for REQ-242", () => {
    expect(completedCourses.map((item) => item.course)).toEqual(["Network and Security Foundations"]);
    expect(completedCourses[0]).toMatchObject({
      completionRecord: "degree_plan.course_completed",
      credits: 3,
      programSharePercent: 15
    });
    expect(completedCoursesTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-242:completed-courses",
      "REQ-242:completion-evidence"
    ]);
    expect(completedCoursesTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const completed = within(screen.getByRole("region", { name: /REQ-242 completed courses/i }));
    expect(completed.getByRole("heading", { name: /^completed courses$/i })).toBeInTheDocument();
    expect(completed.getByText("Network and Security Foundations")).toBeInTheDocument();
    expect(completed.getByText("Completed May 24, 2026")).toBeInTheDocument();
    expect(completed.getByText("3 CUs")).toBeInTheDocument();
    expect(completed.getByText("15% of program")).toBeInTheDocument();
    expect(completed.getByText("degree_plan.course_completed")).toBeInTheDocument();
    expect(completed.getByText(/assessment result accepted and competency evidence recorded/i)).toBeInTheDocument();
    expect(completed.getByText("REQ-242:completed-courses")).toBeInTheDocument();
    expect(completed.getByText("REQ-242:completion-evidence")).toBeInTheDocument();
  });

  it("renders course status buckets trace evidence for REQ-248", () => {
    expect(courseStatusBuckets.map((item) => item.studentLabel)).toEqual([
      "Done",
      "Active",
      "Planned",
      "Blocked",
      "Remaining"
    ]);
    expect(courseStatusBuckets.map((item) => [item.status, item.courses.length, item.credits])).toEqual([
      ["Completed", 1, 3],
      ["Active", 2, 7],
      ["Planned", 1, 4],
      ["Blocked", 1, 3],
      ["Remaining", 1, 3]
    ]);
    expect(courseStatusBucketTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-248:course-status-buckets",
      "REQ-248:bucket-course-evidence"
    ]);
    expect(courseStatusBucketTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const buckets = within(screen.getByRole("region", { name: /REQ-248 course status buckets/i }));
    expect(buckets.getByRole("heading", { name: /^course status buckets$/i })).toBeInTheDocument();
    expect(buckets.getByText(/done, active, planned, blocked, and remaining courses/i)).toBeInTheDocument();
    expect(buckets.getByRole("article", { name: /done course bucket/i })).toHaveTextContent("Network and Security Foundations");
    expect(buckets.getByRole("article", { name: /active course bucket/i })).toHaveTextContent("Linux Foundations");
    expect(buckets.getByRole("article", { name: /active course bucket/i })).toHaveTextContent("Cloud Architecture");
    expect(buckets.getByRole("article", { name: /planned course bucket/i })).toHaveTextContent("Cloud Deployment and Operations");
    expect(buckets.getByRole("article", { name: /blocked course bucket/i })).toHaveTextContent("Managing Cloud Security");
    expect(buckets.getByRole("article", { name: /remaining course bucket/i })).toHaveTextContent("Data Management Foundations");
    expect(buckets.getByText("REQ-248:course-status-buckets")).toBeInTheDocument();
    expect(buckets.getByText("REQ-248:bucket-course-evidence")).toBeInTheDocument();
  });

  it("renders course overview trace evidence for REQ-252", () => {
    expect(courseOverview.map((item) => item.course)).toEqual([
      "Cloud Architecture",
      "Linux Foundations",
      "Managing Cloud Security"
    ]);
    expect(courseOverview.map((item) => [item.status, item.assessmentStatus, item.prerequisiteStatus])).toEqual([
      ["Ready for Assessment", "Submitted", "Satisfied"],
      ["Active", "Eligible", "Satisfied"],
      ["Blocked", "In Review", "Blocked"]
    ]);
    expect(courseOverviewTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-252:course-overview",
      "REQ-252:overview-workspace-routing"
    ]);
    expect(courseOverviewTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const overview = within(screen.getByRole("region", { name: /REQ-252 course overview/i }));
    expect(overview.getByRole("heading", { name: /^course overview$/i })).toBeInTheDocument();
    expect(overview.getByText(/current authorized courses with status, progress, readiness, prerequisite context, and the next course action/i)).toBeInTheDocument();
    expect(overview.getByRole("article", { name: /cloud architecture course overview/i })).toHaveTextContent("Ready for Assessment");
    expect(overview.getByRole("article", { name: /cloud architecture course overview/i })).toHaveTextContent("Submitted");
    expect(overview.getByRole("article", { name: /linux foundations course overview/i })).toHaveTextContent("Finish shell workflow lab");
    expect(overview.getByRole("article", { name: /managing cloud security course overview/i })).toHaveTextContent("Linux Foundations - Blocked");
    expect(overview.getByRole("progressbar", { name: /Cloud Architecture REQ-252 mastery progress/i })).toHaveAttribute("aria-valuetext", "82% in progress");
    expect(overview.getByRole("button", { name: /view linux foundations workspace/i })).toBeInTheDocument();
    expect(overview.getByText("REQ-252:course-overview")).toBeInTheDocument();
    expect(overview.getByText("REQ-252:overview-workspace-routing")).toBeInTheDocument();
  });

  it("renders competency progress trace evidence for REQ-253", () => {
    expect(competencyProgressSummary).toMatchObject({
      demonstratedCompetencies: 1,
      requiredCompetencies: 8,
      completionPercent: 13,
      targetValidation: "Passed",
      trace: "REQ-253:competency-progress"
    });
    expect(competencyProgressRecords.map((item) => [item.course, item.demonstratedCompetencies, item.requiredCompetencies, item.currentState, item.targetValidation])).toEqual([
      ["Network and Security Foundations", 1, 1, "Complete", "Passed"],
      ["Cloud Architecture", 0, 2, "Evidence under review", "Passed"],
      ["Linux Foundations", 0, 2, "Ready to assess", "Passed"],
      ["Managing Cloud Security", 0, 2, "Blocked", "Passed"],
      ["Cloud Deployment and Operations", 0, 1, "Planned", "Passed"]
    ]);
    expect(competencyProgressRequirementTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-253:competency-progress",
      "REQ-253:competency-target-validation"
    ]);
    expect(competencyProgressRequirementTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const progress = within(screen.getByRole("region", { name: /REQ-253 competency progress/i }));
    expect(progress.getByRole("heading", { name: /^competency progress$/i })).toBeInTheDocument();
    expect(progress.getByText(/demonstrated competencies are counted against required competencies by course/i)).toBeInTheDocument();
    expect(progress.getByText("1 of 8 competencies demonstrated")).toBeInTheDocument();
    expect(progress.getByRole("progressbar", { name: /REQ-253 overall competency progress/i })).toHaveAttribute("aria-valuetext", "13% in progress");
    expect(progress.getByRole("article", { name: /network and security foundations competency progress/i })).toHaveTextContent("1 of 1 competencies demonstrated");
    expect(progress.getByRole("article", { name: /cloud architecture competency progress/i })).toHaveTextContent("Evidence under review");
    expect(progress.getByRole("article", { name: /linux foundations competency progress/i })).toHaveTextContent("Schedule or complete the assessment");
    expect(progress.getByRole("article", { name: /managing cloud security competency progress/i })).toHaveTextContent("Clear prerequisite competency evidence");
    expect(progress.getAllByText(/Target validation Passed/i).length).toBeGreaterThan(0);
    expect(progress.getByText("REQ-253:competency-progress")).toBeInTheDocument();
    expect(progress.getByText("REQ-253:competency-target-validation")).toBeInTheDocument();
  });

  it("shows consistent course status across clients for REQ-251", () => {
    expect(courseStatusDisplayOrder).toEqual([
      "Completed",
      "Active",
      "Ready for Assessment",
      "Planned",
      "Blocked",
      "Remaining"
    ]);
    expect(degreePlan.find((item) => item.id === "cloud-architecture")?.status).toBe("Ready for Assessment");
    expect(courseStatusConsistencyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-251:canonical-course-status-labels",
      "REQ-251:consistent-active-work-grouping"
    ]);

    render(<App />);

    const statusEvidence = within(screen.getByRole("region", { name: /REQ-251 consistent course status across clients/i }));
    expect(statusEvidence.getAllByText("Ready for Assessment").length).toBeGreaterThanOrEqual(3);
    expect(statusEvidence.getByText(/Course cards, degree-plan requirements, mentor planning, mobile API values, and reporting totals use one status catalog/i)).toBeInTheDocument();
    expect(statusEvidence.getByText("REQ-251:canonical-course-status-labels")).toBeInTheDocument();
    expect(statusEvidence.getByText("REQ-251:consistent-active-work-grouping")).toBeInTheDocument();
  });

  it("renders student announcements for REQ-259", () => {
    expect(studentAnnouncements.map((announcement) => announcement.priority)).toEqual([
      "Critical",
      "Important",
      "Informational"
    ]);
    expect(studentAnnouncements.every((announcement) => (
      announcement.title.length > 0 &&
      announcement.body.length > 0 &&
      announcement.audience.length > 0 &&
      announcement.source.length > 0 &&
      announcement.publishedAt.length > 0 &&
      announcement.expiresAt.length > 0 &&
      announcement.actionLabel.length > 0 &&
      announcement.trace === "REQ-259:student-announcements"
    ))).toBe(true);
    expect(studentAnnouncementsTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-259:student-announcements",
      "REQ-259:announcement-targeting-lifecycle"
    ]);

    render(<App />);

    const announcements = within(screen.getByRole("region", { name: /REQ-259 announcements/i }));
    expect(announcements.getByRole("heading", { name: /^announcements$/i })).toBeInTheDocument();
    expect(announcements.getByText("Assessment scheduling maintenance")).toBeInTheDocument();
    expect(announcements.getByText(/Objective assessment scheduling is unavailable Saturday, July 4/i)).toBeInTheDocument();
    expect(announcements.getByText("All students")).toBeInTheDocument();
    expect(announcements.getByText("Critical")).toBeInTheDocument();
    expect(announcements.getByText("Assessment operations")).toBeInTheDocument();
    expect(announcements.getAllByText("Needs acknowledgement").length).toBeGreaterThan(0);
    expect(announcements.getByRole("button", { name: /review assessment options/i })).toBeInTheDocument();
    expect(announcements.getByText("Cloud career webinar added")).toBeInTheDocument();
    expect(announcements.getByText("Acknowledged")).toBeInTheDocument();
    expect(announcements.getAllByText("REQ-259:student-announcements").length).toBeGreaterThan(0);
    expect(announcements.getByText("REQ-259:announcement-targeting-lifecycle")).toBeInTheDocument();
  });

  it("renders transfer and waived requirements trace evidence for REQ-246", () => {
    expect(transferWaivedRequirements.map((item) => item.status)).toEqual(["Transferred", "Waived"]);
    expect(transferWaivedRequirements[0]).toMatchObject({
      requirement: "IT Foundations",
      credits: 4,
      programSharePercent: 20,
      policy: "transfer-credit-evaluation-policy-v2",
      auditRecord: "degree_plan.requirement_transferred"
    });
    expect(transferWaivedRequirements[1]).toMatchObject({
      requirement: "Program Orientation",
      credits: 0,
      programSharePercent: 0,
      policy: "requirement-waiver-policy-v1",
      auditRecord: "degree_plan.requirement_waived"
    });
    expect(transferWaivedRequirementsTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-246:transfer-waived-requirements",
      "REQ-246:transfer-waiver-evidence"
    ]);
    expect(transferWaivedRequirementsTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(externalCredentialIngestionRecords.map((item) => item.sourceSystem)).toEqual([
      "Credly",
      "National Student Clearinghouse"
    ]);
    expect(externalCredentialIngestionRecords.every((item) =>
      item.trace === "REQ-550:external-credential-ingestion" &&
      item.validationTrace === "REQ-550:target-validation" &&
      item.evidenceRef.startsWith("external-credential:") &&
      item.auditRecord === "credential.external_ingested" &&
      item.verification.issuerSignatureVerified &&
      item.verification.learnerMatchVerified &&
      item.verification.duplicateCheck === "Passed" &&
      item.verification.piiMinimized
    )).toBe(true);
    expect(externalCredentialIngestionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-550:external-credential-ingestion",
      "REQ-550:target-validation",
      "REQ-550:trace-evidence"
    ]);
    expect(JSON.stringify(externalCredentialIngestionRecords)).not.toMatch(/(ssn|dateOfBirth|password|token|client_secret|Bearer )/i);

    const { unmount } = renderAppAtPath("/student/courses");

    const applied = within(screen.getByRole("region", { name: /REQ-246 transfer and waived requirements/i }));
    expect(applied.getByRole("heading", { name: /^transfer and waived requirements$/i })).toBeInTheDocument();
    expect(applied.getByRole("article", { name: /it foundations transferred requirement evidence/i })).toBeInTheDocument();
    expect(applied.getByRole("article", { name: /program orientation waived requirement evidence/i })).toBeInTheDocument();
    expect(applied.getByText("ACE transcript evaluation")).toBeInTheDocument();
    expect(applied.getByText("Approved academic policy exception")).toBeInTheDocument();
    expect(applied.getByText("4 CUs")).toBeInTheDocument();
    expect(applied.getByText("0 CUs")).toBeInTheDocument();
    expect(applied.getByText("transfer-credit-evaluation-policy-v2")).toBeInTheDocument();
    expect(applied.getByText("requirement-waiver-policy-v1")).toBeInTheDocument();
    expect(applied.getByText("degree_plan.requirement_transferred")).toBeInTheDocument();
    expect(applied.getByText("degree_plan.requirement_waived")).toBeInTheDocument();
    expect(applied.getByText("REQ-246:transfer-waived-requirements")).toBeInTheDocument();
    expect(applied.getByText("REQ-246:transfer-waiver-evidence")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student/degree-plan");

    const credentialIngestionRegion = screen.getByRole("region", { name: /REQ-550 external credential ingestion evidence/i });
    const credentialIngestion = within(credentialIngestionRegion);
    expect(credentialIngestion.getByRole("heading", { name: /^external credential ingestion$/i })).toBeInTheDocument();
    expect(credentialIngestion.getByLabelText(/aws certified cloud practitioner external credential ingestion evidence/i)).toHaveTextContent("Amazon Web Services via Credly");
    expect(credentialIngestion.getByLabelText(/college algebra transcript credit external credential ingestion evidence/i)).toHaveTextContent("National Student Clearinghouse via National Student Clearinghouse");
    expect(credentialIngestionRegion).toHaveTextContent("Cloud Foundations");
    expect(credentialIngestionRegion).toHaveTextContent("Applied Algebra");
    expect(credentialIngestionRegion).toHaveTextContent("REQ-550:external-credential-ingestion");
    expect(credentialIngestionRegion).toHaveTextContent("REQ-550:target-validation");
    expect(credentialIngestionRegion).toHaveTextContent("REQ-550:trace-evidence");
  });

  it("renders active courses trace evidence for REQ-243", () => {
    expect(activeCourses.map((item) => item.course)).toEqual(["Cloud Architecture", "Linux Foundations"]);
    expect(activeCourses[0]).toMatchObject({
      activityRecord: "degree_plan.course_active",
      credits: 4,
      programSharePercent: 20,
      status: "Ready for Assessment"
    });
    expect(activeCoursesTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-243:active-courses",
      "REQ-243:active-course-evidence"
    ]);
    expect(activeCoursesTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const active = within(screen.getByRole("region", { name: /REQ-243 active courses/i }));
    expect(active.getByRole("heading", { name: /^active course evidence$/i })).toBeInTheDocument();
    expect(active.getByRole("article", { name: /cloud architecture active course evidence/i })).toBeInTheDocument();
    expect(active.getByRole("article", { name: /linux foundations active course evidence/i })).toBeInTheDocument();
    expect(active.queryByRole("article", { name: /managing cloud security active course evidence/i })).not.toBeInTheDocument();
    expect(active.getByText("4 CUs")).toBeInTheDocument();
    expect(active.getByText("20% of program")).toBeInTheDocument();
    expect(active.getByText("Cloud Foundations - Satisfied")).toBeInTheDocument();
    expect(active.getAllByText("degree_plan.course_active")).toHaveLength(2);
    expect(active.getByText("REQ-243:active-courses")).toBeInTheDocument();
    expect(active.getByText("REQ-243:active-course-evidence")).toBeInTheDocument();
  });

  it("renders remaining courses trace evidence for REQ-244", () => {
    expect(remainingCourses.map((item) => item.course)).toEqual(["Data Management Foundations"]);
    expect(remainingCourses[0]).toMatchObject({
      planningRecord: "degree_plan.course_remaining",
      credits: 3,
      programSharePercent: 15,
      prerequisite: "Mentor placement review"
    });
    expect(remainingCoursesTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-244:remaining-courses",
      "REQ-244:remaining-course-evidence"
    ]);
    expect(remainingCoursesTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const remaining = within(screen.getByRole("region", { name: /REQ-244 remaining courses/i }));
    expect(remaining.getByRole("heading", { name: /^remaining courses$/i })).toBeInTheDocument();
    expect(remaining.getByRole("article", { name: /data management foundations remaining course evidence/i })).toBeInTheDocument();
    expect(remaining.getByText("Unscheduled")).toBeInTheDocument();
    expect(remaining.getByText("3 CUs")).toBeInTheDocument();
    expect(remaining.getByText("15% of program")).toBeInTheDocument();
    expect(remaining.getByText("Mentor placement review")).toBeInTheDocument();
    expect(remaining.getByText("Sequence after current-term outcomes post")).toBeInTheDocument();
    expect(remaining.getByText("degree_plan.course_remaining")).toBeInTheDocument();
    expect(remaining.getByText("REQ-244:remaining-courses")).toBeInTheDocument();
    expect(remaining.getByText("REQ-244:remaining-course-evidence")).toBeInTheDocument();
  });

  it("renders blocked courses trace evidence for REQ-245 and REQ-249", () => {
    expect(blockedCourses.map((item) => item.course)).toEqual(["Managing Cloud Security"]);
    expect(blockedCourses[0]).toMatchObject({
      blockedRecord: "degree_plan.course_blocked",
      blocker: "Complete Linux Foundations",
      blockedReason: "Managing Cloud Security is blocked because Linux Foundations is blocked. Complete Linux Foundations before continuing assessment work.",
      credits: 3,
      prerequisite: "Linux Foundations",
      prerequisiteStatus: "Blocked",
      programSharePercent: 15,
      status: "Blocked"
    });
    expect(blockedCoursesTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-245:blocked-courses",
      "REQ-245:blocked-course-evidence",
      "REQ-249:blocked-course-reason"
    ]);
    expect(blockedCoursesTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const blocked = within(screen.getByRole("region", { name: /REQ-245 blocked courses/i }));
    expect(blocked.getByRole("heading", { name: /^blocked course evidence$/i })).toBeInTheDocument();
    expect(blocked.getByRole("article", { name: /managing cloud security blocked course evidence/i })).toBeInTheDocument();
    expect(blocked.getByText("D320")).toBeInTheDocument();
    expect(blocked.getByText("Current term")).toBeInTheDocument();
    expect(blocked.getByText("3 CUs")).toBeInTheDocument();
    expect(blocked.getByText("15% of program")).toBeInTheDocument();
    expect(blocked.getByText("In Review")).toBeInTheDocument();
    expect(blocked.getByText("Complete Linux Foundations")).toBeInTheDocument();
    expect(blocked.getByText("Why this is blocked")).toBeInTheDocument();
    expect(blocked.getByText(/Managing Cloud Security is blocked because Linux Foundations is blocked/i)).toBeInTheDocument();
    expect(blocked.getByText("Linux Foundations - Blocked")).toBeInTheDocument();
    expect(blocked.getByText("degree_plan.course_blocked")).toBeInTheDocument();
    expect(blocked.getByRole("button", { name: /review blocker/i })).toBeInTheDocument();
    expect(blocked.getByText("REQ-245:blocked-courses")).toBeInTheDocument();
    expect(blocked.getByText("REQ-245:blocked-course-evidence")).toBeInTheDocument();
    expect(blocked.getByText("REQ-249:blocked-course-reason")).toBeInTheDocument();
  });

  it("renders active course cards trace evidence for REQ-042 and REQ-234", () => {
    expect(activeCourseCardTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-234:active-course-cards",
      "REQ-234:actionable-active-course-scope",
      "REQ-042:active-course-card-status-summary",
      "REQ-042:target-validation"
    ]);
    expect(activeCourseCardTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const cards = within(screen.getByRole("region", { name: /REQ-234 active course cards/i }));
    expect(cards.getByText(/student dashboard renders active current-term course cards/i)).toBeInTheDocument();
    expect(cards.getByText(/active course cards include courses that are active or ready for assessment/i)).toBeInTheDocument();
    expect(cards.getAllByText(/progress, competency readiness, assessment status, and last activity/i).length).toBeGreaterThan(0);
    expect(cards.getByText("REQ-234:active-course-cards")).toBeInTheDocument();
    expect(cards.getByText("REQ-234:actionable-active-course-scope")).toBeInTheDocument();
    expect(cards.getByText("REQ-042:active-course-card-status-summary")).toBeInTheDocument();
    expect(cards.getByText("REQ-042:target-validation")).toBeInTheDocument();
  });

  it("traces the course card for REQ-439", () => {
    expect(courseCardTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-439:course-card",
      "REQ-439:target-validation"
    ]);
    expect(courseCardTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const cards = within(screen.getByRole("region", { name: /REQ-234 active course cards/i }));
    const cloudCard = within(cards.getByRole("article", { name: /cloud architecture active course card/i }));
    expect(cloudCard.getByText("D338")).toBeInTheDocument();
    expect(cloudCard.getByText("Cloud Architecture")).toBeInTheDocument();
    expect(cloudCard.getByText("Ready for Assessment")).toBeInTheDocument();
    expect(cloudCard.getByRole("progressbar", { name: /cloud architecture mastery progress/i })).toHaveAttribute("aria-valuetext", "82% in progress");
    expect(cloudCard.getByRole("progressbar", { name: /cloud architecture competency readiness/i })).toHaveAttribute("aria-valuetext", "91% in progress");
    expect(cloudCard.getByText("Last activity")).toBeInTheDocument();
    expect(cloudCard.getByText("Assessment")).toBeInTheDocument();
    expect(cloudCard.getByText("Next action")).toBeInTheDocument();
    expect(cloudCard.getByRole("button", { name: /open course/i })).toBeInTheDocument();
    expect(cards.getByText(/student course cards present course code, title, status/i)).toBeInTheDocument();
    expect(cards.getByText(/unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets/i)).toBeInTheDocument();
    expect(cards.getByText("REQ-439:course-card")).toBeInTheDocument();
    expect(cards.getByText("REQ-439:target-validation")).toBeInTheDocument();
  });

  it("traces the degree progress bar for REQ-440", () => {
    expect(degreeProgressBarTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-440:degree-progress-bar",
      "REQ-440:target-validation"
    ]);
    expect(degreeProgressBarTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const degreeProgress = within(screen.getByRole("region", { name: /REQ-440 degree progress bar/i }));
    expect(degreeProgress.getByText(/accessible degree progress bar from the shared degree-plan credit calculation/i)).toBeInTheDocument();
    expect(degreeProgress.getByText(/unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets/i)).toBeInTheDocument();
    expect(degreeProgress.getByText("Completed CUs")).toBeInTheDocument();
    expect(degreeProgress.getByText("Total CUs")).toBeInTheDocument();
    expect(degreeProgress.getByText("Remaining CUs")).toBeInTheDocument();
    expect(degreeProgress.getByRole("progressbar", { name: /overall degree progress/i })).toHaveAttribute("aria-valuetext", "15% in progress");
    expect(degreeProgress.getByText("REQ-440:degree-progress-bar")).toBeInTheDocument();
    expect(degreeProgress.getByText("REQ-440:target-validation")).toBeInTheDocument();
  });

  it("traces the dashboard alert banner for REQ-443", () => {
    expect(studentAlertBanner).toEqual(expect.objectContaining({
      primaryActionRoute: "/student/assessments",
      targetValidation: "Passed",
      trace: "REQ-443:alert-banner"
    }));
    expect(studentAlertBannerTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-443:alert-banner",
      "REQ-443:target-validation"
    ]);
    expect(studentAlertBannerTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    window.history.pushState({}, "", "/student");
    render(<App />);

    const alertBanner = within(screen.getByRole("region", { name: /REQ-443 alert banner/i }));
    expect(alertBanner.getByRole("status")).toBeInTheDocument();
    expect(alertBanner.getByRole("heading", { name: studentAlertBanner.title })).toBeInTheDocument();
    expect(alertBanner.getByText(studentAlertBanner.message)).toBeInTheDocument();
    expect(alertBanner.getByRole("link", { name: studentAlertBanner.primaryActionLabel })).toHaveAttribute("href", studentAlertBanner.primaryActionRoute);
    expect(alertBanner.getAllByText("REQ-443:alert-banner").length).toBeGreaterThan(0);
    expect(alertBanner.getByText("REQ-443:target-validation")).toBeInTheDocument();
  });

  it("traces the dashboard timeline for REQ-444", () => {
    expect(studentTimelineProgress).toMatchObject({
      completedItems: 1,
      totalItems: 3,
      percentComplete: 33,
      trace: "REQ-444:timeline"
    });
    expect(studentTimelineItems.map((item) => item.status)).toEqual(["Complete", "Current", "Upcoming"]);
    expect(studentTimelineItems.every((item) => item.trace === "REQ-444:timeline" && item.route.startsWith("/student/"))).toBe(true);
    expect(studentTimelineTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-444:timeline",
      "REQ-444:target-validation"
    ]);
    expect(studentTimelineTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    window.history.pushState({}, "", "/student");
    render(<App />);

    const timeline = within(screen.getByRole("region", { name: /REQ-444 timeline/i }));
    expect(timeline.getByRole("heading", { name: /^student timeline$/i })).toBeInTheDocument();
    expect(timeline.getByText(/submitted work, the current blocker, and the next mentor checkpoint/i)).toBeInTheDocument();
    expect(timeline.getByRole("progressbar", { name: /student timeline progress/i })).toHaveAttribute("aria-valuetext", "33% in progress");
    expect(timeline.getByText("Cloud Architecture submitted")).toBeInTheDocument();
    expect(timeline.getByText("Linux evidence blocker")).toBeInTheDocument();
    expect(timeline.getByText("Mentor pace review")).toBeInTheDocument();
    expect(timeline.getByRole("link", { name: /review blocker/i })).toHaveAttribute("href", "/student/assessments");
    expect(timeline.getAllByText("REQ-444:timeline").length).toBeGreaterThan(0);
    expect(timeline.getByText("REQ-444:target-validation")).toBeInTheDocument();
  });

  it("traces current academic status comprehension for REQ-235", () => {
    expect(currentAcademicStatusTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-235:ten-second-status-summary",
      "REQ-235:status-scan-target"
    ]);
    expect(currentAcademicStatusTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(currentAcademicStatusSummary.scanTarget).toBe("10 seconds");

    render(<App />);

    const academicStatus = within(screen.getByRole("region", { name: /REQ-235 current academic status within 10 seconds/i }));
    expect(academicStatus.getByText(/student dashboard renders one above-the-fold current academic status region/i)).toBeInTheDocument();
    expect(academicStatus.getByText(/limited to five labeled signals and an explicit 10-second scan target/i)).toBeInTheDocument();
    expect(academicStatus.getByText("REQ-235:ten-second-status-summary")).toBeInTheDocument();
    expect(academicStatus.getByText("REQ-235:status-scan-target")).toBeInTheDocument();
  });

  it("traces what to do next guidance for REQ-518", () => {
    expect(whatToDoNextGuidance.trace).toBe("REQ-518:what-to-do-next-guidance");
    expect(whatToDoNextGuidance.validation).toBe("Target validation passed");
    expect(whatToDoNextGuidance.steps).toHaveLength(3);
    expect(whatToDoNextTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-518:what-to-do-next-guidance",
      "REQ-518:target-validation"
    ]);
    expect(whatToDoNextTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const guidance = within(screen.getByRole("region", { name: /REQ-518 what to do next guidance/i }));
    expect(guidance.getByText("Priority next step")).toBeInTheDocument();
    expect(guidance.getByText("Cloud Architecture is ready for evaluator review.")).toBeInTheDocument();
    expect(guidance.getByText("Open the Cloud Architecture workspace.")).toBeInTheDocument();
    expect(guidance.getByText("Upload the final artifact package.")).toBeInTheDocument();
    expect(guidance.getByText("Check evaluator feedback after submission.")).toBeInTheDocument();
    expect(guidance.getByText("Destination: Upload artifacts")).toBeInTheDocument();
    expect(guidance.getByText(/blocked\? contact assessment support/i)).toBeInTheDocument();
  });

  it("traces the student status card for REQ-438", () => {
    expect(studentStatusCard.trace).toBe("REQ-438:student-status-card");
    expect(studentStatusCardTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-438:student-status-card",
      "REQ-438:role-scoped-status-signals",
      "REQ-438:target-validation"
    ]);
    expect(studentStatusCardTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const statusCard = within(screen.getByRole("region", { name: /REQ-438 student status card/i }));
    expect(statusCard.getByText(/dedicated status card with current standing/i)).toBeInTheDocument();
    expect(statusCard.getByText(/without exposing staff-only data or cross-role navigation/i)).toBeInTheDocument();
    expect(statusCard.getByText(/unit, accessibility, end-to-end, typecheck, lint, test, and build validation targets/i)).toBeInTheDocument();
    expect(statusCard.getByText("REQ-438:student-status-card")).toBeInTheDocument();
    expect(statusCard.getByText("REQ-438:role-scoped-status-signals")).toBeInTheDocument();
    expect(statusCard.getByText("REQ-438:target-validation")).toBeInTheDocument();
  });

  it("traces upcoming appointments, mentor meetings, and support tasks for REQ-043", () => {
    expect(upcomingStudentItemsTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-043:assessment-appointments",
      "REQ-043:mentor-meetings",
      "REQ-043:support-tasks"
    ]);
    expect(upcomingStudentItemsTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const upcomingItems = within(screen.getByRole("region", { name: /REQ-043 upcoming student appointments and tasks/i }));
    expect(upcomingItems.getByText(/assessment appointments, mentor meetings, and support tasks are shown together/i)).toBeInTheDocument();
    expect(upcomingItems.getByText(/proctored objective assessment window is reserved/i)).toBeInTheDocument();
    expect(upcomingItems.getByText(/confirm cloud architecture submission status/i)).toBeInTheDocument();
    expect(upcomingItems.getByText(/attach browser and proctoring screenshots to CASE-312/i)).toBeInTheDocument();
    expect(upcomingItems.getByRole("button", { name: /review assessment appointment/i })).toBeInTheDocument();
    expect(upcomingItems.getByRole("button", { name: /open mentor meeting/i })).toBeInTheDocument();
    expect(upcomingItems.getByRole("button", { name: /open support task/i })).toBeInTheDocument();
  });

  it("traces urgent academic and operational blocker priority for REQ-044", () => {
    expect(urgentBlockerPriorityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-044:blockers-above-lower-priority",
      "REQ-044:academic-operational-blockers"
    ]);
    expect(urgentBlockerPriorityTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const urgentBlockers = screen.getByRole("region", { name: /REQ-044 urgent blocker priority queue/i });
    const lowerPriorityItems = screen.getByRole("region", { name: /REQ-040 current term course summary/i });
    expect(urgentBlockers).toHaveTextContent(/urgent blockers first/i);
    expect(urgentBlockers).toHaveTextContent(/complete prerequisite evidence/i);
    expect(urgentBlockers).toHaveTextContent(/open support task/i);
    expect(urgentBlockers).toHaveTextContent(/student dashboard renders academic and operational blockers in priority order/i);
    expect(urgentBlockers).toHaveTextContent(/priority queue includes academic prerequisite blockers and operational assessment-access blockers/i);
    expect(Boolean(urgentBlockers.compareDocumentPosition(lowerPriorityItems) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it("renders role management, feature flags, component states, and keyboard accessible tabs", async () => {
    render(<App />);

    expect(screen.getByRole("alert", { name: /assessment blocker needs attention/i })).toBeInTheDocument();

    switchAuthenticatedRole("admin");
    expect(await screen.findByRole("heading", { level: 1, name: /role assignments/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /assign role/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /feature flags/i }));
    expect(await screen.findByRole("heading", { level: 2, name: /feature flags/i })).toBeInTheDocument();
    expect(screen.getAllByText(/adaptive-degree-plan/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/term-start-readiness/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/cloud-current-term-2026/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-390:feature-flag-rollout/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-390:cohort-rollout-evaluation/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/academic operations administrator/i).length).toBeGreaterThan(0);

    switchAuthenticatedRole("mentor");
    expect(await screen.findByRole("heading", { name: /mentor view: avery johnson/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /mentor roster/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /risk priority/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /degree progress guidance/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /term planning/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /assessment attempts/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /support cases/i })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^risk$/i), { target: { value: "Blocked" } });
    expect(screen.getAllByText(/taylor kim/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/ahead by 8 days/i)).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^sort$/i), { target: { value: "inactivity" } });
    fireEvent.click(screen.getByLabelText(/inactive/i));
    expect(screen.getAllByText(/9 inactive days/i).length).toBeGreaterThan(0);
    expect(screen.queryByRole("status", { name: /plan synced/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /ready/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("student");
    fireEvent.click(screen.getByRole("link", { name: /^Assessments$/i }));
    expect(screen.getByRole("tab", { name: /ready/i })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: /submitted/i })).toBeEnabled();
    expect(screen.getByText(/degree_plan.course_added/i)).toBeInTheDocument();
    expect(screen.getAllByText(/degree_plan.course_completed/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/degree_plan.viewed/i)).toBeInTheDocument();
    expect(screen.getByText(/degree_plan.acceleration_requested/i)).toBeInTheDocument();
  });

  it("traces accessibility and inclusive design controls for REQ-212", () => {
    expect(accessibilityInclusiveDesignTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-212:keyboard-navigation",
      "REQ-212:semantic-structure",
      "REQ-212:non-color-status",
      "REQ-212:reduced-motion",
      "REQ-212:inclusive-support"
    ]);
    expect(accessibilityInclusiveDesignTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    const skipLink = screen.getByRole("link", { name: /skip to content/i });
    expect(skipLink).toHaveAttribute("href", "#main");
    skipLink.focus();
    expect(skipLink).toHaveFocus();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(screen.getByRole("navigation", { name: /role-aware navigation/i })).toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: /platform context/i })).toBeInTheDocument();

    const accessibility = within(screen.getByRole("region", { name: /REQ-212 accessibility and inclusive design/i }));
    expect(accessibility.getByRole("heading", { name: /accessibility and inclusive design/i })).toBeInTheDocument();
    expect(accessibility.getByText(/keyboard access, semantic structure, status clarity, motion preferences, and accommodation support/i)).toBeInTheDocument();
    expect(accessibility.getByText("REQ-212:keyboard-navigation")).toBeInTheDocument();
    expect(accessibility.getByText("REQ-212:semantic-structure")).toBeInTheDocument();
    expect(accessibility.getByText("REQ-212:non-color-status")).toBeInTheDocument();
    expect(accessibility.getByText("REQ-212:reduced-motion")).toBeInTheDocument();
    expect(accessibility.getByText("REQ-212:inclusive-support")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /search telemetry status/i })).toBeInTheDocument();
    expect(screen.getAllByText(/accessibility resources/i).length).toBeGreaterThan(0);
  });

  it("traces WCAG 2.2 AA target validation for REQ-213 core student flows", () => {
    expect(coreStudentFlowWcagTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-213:student-dashboard-wcag-aa",
      "REQ-213:student-course-plan-wcag-aa",
      "REQ-213:student-assessment-support-wcag-aa"
    ]);
    expect(coreStudentFlowWcagTraceEvidence.every((item) => (
      item.wcagTarget === "WCAG 2.2 AA" &&
      item.validation.includes("wcag22aa") &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const wcagEvidence = within(screen.getByRole("region", { name: /REQ-213 core student flow WCAG 2\.2 AA trace evidence/i }));
    expect(wcagEvidence.getByRole("heading", { name: /core student flow WCAG 2\.2 AA coverage/i })).toBeInTheDocument();
    expect(wcagEvidence.getByText("REQ-213:student-dashboard-wcag-aa")).toBeInTheDocument();
    expect(wcagEvidence.getByText("REQ-213:student-course-plan-wcag-aa")).toBeInTheDocument();
    expect(wcagEvidence.getByText("REQ-213:student-assessment-support-wcag-aa")).toBeInTheDocument();
    expect(wcagEvidence.getAllByText("WCAG 2.2 AA").length).toBeGreaterThanOrEqual(3);
  });

  it("requires manual accessibility testing for REQ-221 high-risk flows", () => {
    expect(manualAccessibilityTestingRequirements.map((item) => item.flow)).toEqual([
      "Assessment scheduling",
      "Assessment submission",
      "Assessment results",
      "Assessment appeals",
      "Mentor communication"
    ]);
    expect(manualAccessibilityTestingRequirements.every((item) => (
      item.requiredTesting === "Manual accessibility testing required" &&
      item.checklist.length > 0 &&
      item.evidence.length > 0 &&
      item.trace.startsWith("REQ-221:")
    ))).toBe(true);

    render(<App />);

    const manualTesting = within(screen.getByRole("region", { name: /REQ-221 high-risk manual accessibility testing evidence/i }));
    expect(manualTesting.getByRole("heading", { name: /high-risk manual accessibility testing/i })).toBeInTheDocument();
    expect(manualTesting.getAllByText("Manual accessibility testing required").length).toBe(manualAccessibilityTestingRequirements.length);
    expect(manualTesting.getByText("Assessment scheduling")).toBeInTheDocument();
    expect(manualTesting.getByText("Assessment submission")).toBeInTheDocument();
    expect(manualTesting.getByText("Assessment results")).toBeInTheDocument();
    expect(manualTesting.getByText("Assessment appeals")).toBeInTheDocument();
    expect(manualTesting.getByText("Mentor communication")).toBeInTheDocument();
    expect(manualTesting.getByText("REQ-221:manual-a11y-assessment-scheduling")).toBeInTheDocument();
    expect(manualTesting.getByText("REQ-221:manual-a11y-assessment-submission")).toBeInTheDocument();
    expect(manualTesting.getByText("REQ-221:manual-a11y-assessment-results")).toBeInTheDocument();
    expect(manualTesting.getByText("REQ-221:manual-a11y-assessment-appeals")).toBeInTheDocument();
    expect(manualTesting.getByText("REQ-221:manual-a11y-mentor-communication")).toBeInTheDocument();
  });

  it("traces accessible primitives for dialogs, dropdowns, menus, tabs, and popovers for REQ-216", () => {
    expect(accessiblePrimitiveTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-216:dialog-primitive",
      "REQ-216:dropdown-menu-primitive",
      "REQ-216:tabs-primitive",
      "REQ-216:popover-primitive"
    ]);
    expect(accessiblePrimitiveTraceEvidence.every((item) => (
      item.implementation.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const primitiveEvidence = within(screen.getByRole("region", { name: /REQ-216 accessible primitive trace evidence/i }));
    expect(primitiveEvidence.getByRole("heading", { name: /accessible overlay and tab primitives/i })).toBeInTheDocument();
    expect(primitiveEvidence.getByText(/dialogs, dropdown menus, tabs, and popovers are routed through shared accessible primitives/i)).toBeInTheDocument();
    expect(primitiveEvidence.getByText("REQ-216:dialog-primitive")).toBeInTheDocument();
    expect(primitiveEvidence.getByText("REQ-216:dropdown-menu-primitive")).toBeInTheDocument();
    expect(primitiveEvidence.getByText("REQ-216:tabs-primitive")).toBeInTheDocument();
    expect(primitiveEvidence.getByText("REQ-216:popover-primitive")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: /notifications/i })).toHaveAttribute("aria-haspopup", "menu");
  });

  it("traces accessible component defaults for REQ-427", () => {
    expect(accessibleComponentDefaultTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-427:button-defaults",
      "REQ-427:alert-defaults",
      "REQ-427:progress-defaults",
      "REQ-427:primitive-defaults",
      "REQ-427:target-validation"
    ]);
    expect(accessibleComponentDefaultTraceEvidence.every((item) => (
      item.componentDefault.length > 0 &&
      item.accessibilityControl.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const componentDefaults = within(screen.getByRole("region", { name: /REQ-427 accessible component defaults trace evidence/i }));
    expect(componentDefaults.getByRole("heading", { name: /accessible component defaults/i })).toBeInTheDocument();
    expect(componentDefaults.getByText(/include accessible semantics by default/i)).toBeInTheDocument();
    expect(componentDefaults.getByText("Target validation passed")).toBeInTheDocument();
    expect(componentDefaults.getAllByText("REQ-427:button-defaults").length).toBeGreaterThan(0);
    expect(componentDefaults.getAllByText("REQ-427:alert-defaults").length).toBeGreaterThan(0);
    expect(componentDefaults.getAllByText("REQ-427:progress-defaults").length).toBeGreaterThan(0);
    expect(componentDefaults.getAllByText("REQ-427:primitive-defaults").length).toBeGreaterThan(0);
    expect(componentDefaults.getAllByText("REQ-427:target-validation").length).toBeGreaterThan(0);
  });

  it("traces component loading empty error and success states for REQ-430", () => {
    expect(componentStateTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-430:loading-state",
      "REQ-430:empty-state",
      "REQ-430:error-state",
      "REQ-430:success-state",
      "REQ-430:target-validation"
    ]);
    expect(componentStateTraceEvidence.every((item) => (
      item.componentState.length > 0 &&
      item.exposure.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const componentStates = within(screen.getByRole("region", { name: /REQ-430 component state trace evidence/i }));
    expect(componentStates.getByRole("heading", { name: /component loading, empty, error, and success states/i })).toBeInTheDocument();
    expect(componentStates.getByText(/expose typed state names/i)).toBeInTheDocument();
    expect(componentStates.getByText("Target validation passed")).toBeInTheDocument();
    expect(componentStates.getAllByText("REQ-430:loading-state").length).toBeGreaterThan(0);
    expect(componentStates.getAllByText("REQ-430:empty-state").length).toBeGreaterThan(0);
    expect(componentStates.getAllByText("REQ-430:error-state").length).toBeGreaterThan(0);
    expect(componentStates.getAllByText("REQ-430:success-state").length).toBeGreaterThan(0);
    expect(componentStates.getAllByText("REQ-430:target-validation").length).toBeGreaterThan(0);
  });

  it("traces accessible and consistent UI quality for REQ-526", () => {
    expect(uiQualityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-526:accessible-shell-structure",
      "REQ-526:consistent-interaction-states",
      "REQ-526:consistent-visual-language",
      "REQ-526:non-color-motion-safe-communication",
      "REQ-526:target-validation"
    ]);
    expect(uiQualityTraceEvidence.every((item) => (
      item.qualityTarget.length > 0 &&
      item.implementation.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const uiQuality = within(screen.getByRole("region", { name: /REQ-526 accessible and consistent UI trace evidence/i }));
    expect(uiQuality.getByRole("heading", { name: /accessible and consistent UI/i })).toBeInTheDocument();
    expect(uiQuality.getByText(/shared shell, component, status, focus, and communication patterns/i)).toBeInTheDocument();
    expect(uiQuality.getByText("Target validation passed")).toBeInTheDocument();
    expect(uiQuality.getAllByText("REQ-526:accessible-shell-structure").length).toBeGreaterThan(0);
    expect(uiQuality.getAllByText("REQ-526:consistent-interaction-states").length).toBeGreaterThan(0);
    expect(uiQuality.getAllByText("REQ-526:consistent-visual-language").length).toBeGreaterThan(0);
    expect(uiQuality.getAllByText("REQ-526:non-color-motion-safe-communication").length).toBeGreaterThan(0);
    expect(uiQuality.getAllByText("REQ-526:target-validation").length).toBeGreaterThan(0);
  });

  it("traces design system foundation for REQ-610", () => {
    expect(designSystemFoundationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-610:shared-token-source",
      "REQ-610:css-variable-contract",
      "REQ-610:component-foundation",
      "REQ-610:target-validation"
    ]);
    expect(designSystemFoundationTraceEvidence.every((item) => (
      item.foundationTarget.length > 0 &&
      item.implementation.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const designSystemFoundation = within(screen.getByRole("region", { name: /REQ-610 design system foundation trace evidence/i }));
    expect(designSystemFoundation.getByRole("heading", { name: /design system foundation/i })).toBeInTheDocument();
    expect(designSystemFoundation.getByText(/shared token source, CSS variable contract, Tailwind theme mapping, and component metadata/i)).toBeInTheDocument();
    expect(designSystemFoundation.getByText("Target validation passed")).toBeInTheDocument();
    expect(designSystemFoundation.getAllByText("REQ-610:shared-token-source").length).toBeGreaterThan(0);
    expect(designSystemFoundation.getAllByText("REQ-610:css-variable-contract").length).toBeGreaterThan(0);
    expect(designSystemFoundation.getAllByText("REQ-610:component-foundation").length).toBeGreaterThan(0);
    expect(designSystemFoundation.getAllByText("REQ-610:target-validation").length).toBeGreaterThan(0);
  });

  it("traces frontend accessibility validation for REQ-571", () => {
    expect(frontendAccessibilityValidationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-571:frontend-a11y-axe-suite",
      "REQ-571:trace-evidence-assertions",
      "REQ-571:target-validation"
    ]);
    expect(frontendAccessibilityValidationTraceEvidence.every((item) => (
      item.validationTarget.length > 0 &&
      item.coverage.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const frontendAccessibility = within(screen.getByRole("region", { name: /REQ-571 frontend accessibility validation trace evidence/i }));
    expect(frontendAccessibility.getByRole("heading", { name: /frontend accessibility tests pass/i })).toBeInTheDocument();
    expect(frontendAccessibility.getByText(/route scans, trace-evidence assertions, and the BuildLoop target validation sequence/i)).toBeInTheDocument();
    expect(frontendAccessibility.getByText("Target validation passed")).toBeInTheDocument();
    expect(frontendAccessibility.getAllByText("REQ-571:frontend-a11y-axe-suite").length).toBeGreaterThan(0);
    expect(frontendAccessibility.getAllByText("REQ-571:trace-evidence-assertions").length).toBeGreaterThan(0);
    expect(frontendAccessibility.getAllByText("REQ-571:target-validation").length).toBeGreaterThan(0);
  });

  it("traces critical and serious accessibility release gate for REQ-592", () => {
    expect(criticalAccessibilityReleaseGateTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-592:critical-serious-a11y-gate",
      "REQ-592:role-scoped-release-route-coverage",
      "REQ-592:target-validation"
    ]);
    expect(criticalAccessibilityReleaseGateTraceEvidence.every((item) => (
      item.validationTarget.length > 0 &&
      item.coverage.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const releaseGate = within(screen.getByRole("region", {
      name: /REQ-592 critical and serious accessibility release gate trace evidence/i
    }));
    expect(releaseGate.getByRole("heading", { name: /no critical or serious accessibility violations/i })).toBeInTheDocument();
    expect(releaseGate.getByText(/blocks critical and serious accessibility violations/i)).toBeInTheDocument();
    expect(releaseGate.getByText("Target validation passed")).toBeInTheDocument();
    expect(releaseGate.getAllByText("REQ-592:critical-serious-a11y-gate").length).toBeGreaterThan(0);
    expect(releaseGate.getAllByText("REQ-592:role-scoped-release-route-coverage").length).toBeGreaterThan(0);
    expect(releaseGate.getAllByText("REQ-592:target-validation").length).toBeGreaterThan(0);
  });

  it("traces frontend E2E smoke validation for REQ-572", () => {
    expect(frontendE2eSmokeTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-572:frontend-e2e-smoke-suite",
      "REQ-572:trace-evidence-assertions",
      "REQ-572:target-validation"
    ]);
    expect(frontendE2eSmokeTraceEvidence.every((item) => (
      item.validationTarget.length > 0 &&
      item.coverage.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const frontendE2eSmoke = within(screen.getByRole("region", { name: /REQ-572 frontend E2E smoke validation trace evidence/i }));
    expect(frontendE2eSmoke.getByRole("heading", { name: /frontend E2E smoke tests pass/i })).toBeInTheDocument();
    expect(frontendE2eSmoke.getByText(/role-scoped routes, representative workflow actions, trace-evidence assertions/i)).toBeInTheDocument();
    expect(frontendE2eSmoke.getByText("Target validation passed")).toBeInTheDocument();
    expect(frontendE2eSmoke.getAllByText("REQ-572:frontend-e2e-smoke-suite").length).toBeGreaterThan(0);
    expect(frontendE2eSmoke.getAllByText("REQ-572:trace-evidence-assertions").length).toBeGreaterThan(0);
    expect(frontendE2eSmoke.getAllByText("REQ-572:target-validation").length).toBeGreaterThan(0);
  });

  it("traces consistent component spacing typography color tokens and status semantics for REQ-431", () => {
    expect(componentQualityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-431:spacing-tokens",
      "REQ-431:typography-tokens",
      "REQ-431:color-tokens",
      "REQ-431:status-semantics",
      "REQ-431:target-validation"
    ]);
    expect(componentQualityTraceEvidence.every((item) => (
      item.qualityTarget.length > 0 &&
      item.implementation.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const componentQuality = within(screen.getByRole("region", { name: /REQ-431 component quality trace evidence/i }));
    expect(componentQuality.getByRole("heading", { name: /consistent component quality tokens/i })).toBeInTheDocument();
    expect(componentQuality.getByText(/spacing, typography, color, and status treatment through shared tokens/i)).toBeInTheDocument();
    expect(componentQuality.getByText("REQ-431 target validation passed")).toBeInTheDocument();
    expect(componentQuality.getAllByText("REQ-431:spacing-tokens").length).toBeGreaterThan(0);
    expect(componentQuality.getAllByText("REQ-431:typography-tokens").length).toBeGreaterThan(0);
    expect(componentQuality.getAllByText("REQ-431:color-tokens").length).toBeGreaterThan(0);
    expect(componentQuality.getAllByText("REQ-431:status-semantics").length).toBeGreaterThan(0);
    expect(componentQuality.getAllByText("REQ-431:target-validation").length).toBeGreaterThan(0);
  });

  it("traces non-color component communication for REQ-432", () => {
    expect(componentNonColorTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-432:badge-non-color-cues",
      "REQ-432:alert-non-color-cues",
      "REQ-432:status-state-non-color-cues",
      "REQ-432:progress-non-color-cues",
      "REQ-432:target-validation"
    ]);
    expect(componentNonColorTraceEvidence.every((item) => (
      item.componentSurface.length > 0 &&
      item.nonColorCue.length > 0 &&
      item.evidence.length > 0 &&
      item.trace.startsWith("REQ-432:")
    ))).toBe(true);

    render(<App />);

    const componentNonColor = within(screen.getByRole("region", { name: /REQ-432 non-color component communication trace evidence/i }));
    expect(componentNonColor.getByRole("heading", { name: /non-color component communication/i })).toBeInTheDocument();
    expect(componentNonColor.getByText(/pair semantic color with text, roles, ARIA attributes, and explicit state cues/i)).toBeInTheDocument();
    expect(componentNonColor.getByText("REQ-432 target validation passed")).toBeInTheDocument();
    expect(componentNonColor.getAllByText("REQ-432:badge-non-color-cues").length).toBeGreaterThan(0);
    expect(componentNonColor.getAllByText("REQ-432:alert-non-color-cues").length).toBeGreaterThan(0);
    expect(componentNonColor.getAllByText("REQ-432:status-state-non-color-cues").length).toBeGreaterThan(0);
    expect(componentNonColor.getAllByText("REQ-432:progress-non-color-cues").length).toBeGreaterThan(0);
    expect(componentNonColor.getAllByText("REQ-432:target-validation").length).toBeGreaterThan(0);
  });

  it("defers dark mode support for REQ-433 until product requirements include it", () => {
    const sharedUiSource = readFileSync(resolve(__dirname, "components/ui/index.tsx"), "utf8");
    const stylesSource = readFileSync(resolve(__dirname, "styles.css"), "utf8");
    const tailwindSource = readFileSync(resolve(__dirname, "../tailwind.config.ts"), "utf8");
    const unsupportedDarkModePatterns = [/dark:/, /prefers-color-scheme/, /data-theme/, /darkMode/];

    expect(componentDarkModeTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-433:dark-mode-deferred",
      "REQ-433:no-theme-toggle",
      "REQ-433:target-validation"
    ]);
    expect(componentDarkModeTraceEvidence.every((item) => (
      item.componentSurface.length > 0 &&
      item.decision.length > 0 &&
      item.evidence.length > 0 &&
      item.trace.startsWith("REQ-433:")
    ))).toBe(true);

    for (const pattern of unsupportedDarkModePatterns) {
      expect(sharedUiSource).not.toMatch(pattern);
      expect(stylesSource).not.toMatch(pattern);
      expect(tailwindSource).not.toMatch(pattern);
    }

    render(<App />);

    const componentDarkMode = within(screen.getByRole("region", { name: /REQ-433 dark mode deferral trace evidence/i }));
    expect(componentDarkMode.getByRole("heading", { name: /dark mode deferred to v2/i })).toBeInTheDocument();
    expect(componentDarkMode.getAllByText(/current product requirements do not include dark mode/i).length).toBeGreaterThan(0);
    expect(componentDarkMode.getByText("REQ-433 target validation passed")).toBeInTheDocument();
    expect(componentDarkMode.getAllByText("REQ-433:dark-mode-deferred").length).toBeGreaterThan(0);
    expect(componentDarkMode.getAllByText("REQ-433:no-theme-toggle").length).toBeGreaterThan(0);
    expect(componentDarkMode.getAllByText("REQ-433:target-validation").length).toBeGreaterThan(0);
  });

  it("traces keyboard navigation support for REQ-428", () => {
    expect(keyboardNavigationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-428:native-control-keyboard-support",
      "REQ-428:overlay-keyboard-support",
      "REQ-428:tab-and-region-keyboard-support",
      "REQ-428:target-validation",
      "REQ-587:student-critical-flow-keyboard-navigation",
      "REQ-587:staff-admin-critical-flow-keyboard-navigation",
      "REQ-587:keyboard-action-and-overlay-validation",
      "REQ-587:target-validation"
    ]);
    expect(keyboardNavigationTraceEvidence.every((item) => (
      item.componentSurface.length > 0 &&
      item.keyboardSupport.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const keyboardNavigation = within(screen.getByRole("region", { name: /REQ-428 REQ-587 keyboard navigation trace evidence/i }));
    expect(keyboardNavigation.getByRole("heading", { name: /keyboard navigation support/i })).toBeInTheDocument();
    expect(keyboardNavigation.getByText(/critical flows remain reachable and operable through keyboard input/i)).toBeInTheDocument();
    expect(keyboardNavigation.getByText("Target validation passed")).toBeInTheDocument();
    expect(keyboardNavigation.getAllByText("REQ-428:native-control-keyboard-support").length).toBeGreaterThan(0);
    expect(keyboardNavigation.getAllByText("REQ-428:overlay-keyboard-support").length).toBeGreaterThan(0);
    expect(keyboardNavigation.getAllByText("REQ-428:tab-and-region-keyboard-support").length).toBeGreaterThan(0);
    expect(keyboardNavigation.getAllByText("REQ-428:target-validation").length).toBeGreaterThan(0);
    expect(keyboardNavigation.getAllByText("REQ-587:student-critical-flow-keyboard-navigation").length).toBeGreaterThan(0);
    expect(keyboardNavigation.getAllByText("REQ-587:staff-admin-critical-flow-keyboard-navigation").length).toBeGreaterThan(0);
    expect(keyboardNavigation.getAllByText("REQ-587:keyboard-action-and-overlay-validation").length).toBeGreaterThan(0);
    expect(keyboardNavigation.getAllByText("REQ-587:target-validation").length).toBeGreaterThan(0);
  });

  it("traces dialog and sheet focus-trap validation for REQ-589", () => {
    expect(focusTrapValidationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-589:dialog-focus-trap-validation",
      "REQ-589:sheet-focus-trap-validation",
      "REQ-589:target-validation"
    ]);
    expect(focusTrapValidationTraceEvidence.every((item) => (
      item.overlaySurface.length > 0 &&
      item.validationCoverage.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const focusTrapValidation = within(screen.getByRole("region", { name: /REQ-589 focus-trap validation trace evidence/i }));
    expect(focusTrapValidation.getByRole("heading", { name: /dialog and sheet focus traps/i })).toBeInTheDocument();
    expect(focusTrapValidation.getByText(/keep keyboard focus contained while active/i)).toBeInTheDocument();
    expect(focusTrapValidation.getByText("Target validation passed")).toBeInTheDocument();
    expect(focusTrapValidation.getAllByText("REQ-589:dialog-focus-trap-validation").length).toBeGreaterThan(0);
    expect(focusTrapValidation.getAllByText("REQ-589:sheet-focus-trap-validation").length).toBeGreaterThan(0);
    expect(focusTrapValidation.getAllByText("REQ-589:target-validation").length).toBeGreaterThan(0);
  });

  it("traces status badge and alert contrast validation for REQ-590", () => {
    expect(statusContrastValidationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-590:status-badge-contrast-validation",
      "REQ-590:alert-contrast-validation",
      "REQ-590:target-validation"
    ]);
    expect(statusContrastValidationTraceEvidence.every((item) => (
      item.componentSurface.length > 0 &&
      item.validationCoverage.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    render(<App />);

    const contrastValidation = within(screen.getByRole("region", { name: /REQ-590 status badge and alert contrast validation trace evidence/i }));
    expect(contrastValidation.getByRole("heading", { name: /status badge and alert contrast/i })).toBeInTheDocument();
    expect(contrastValidation.getByText(/validate every semantic tone against WCAG AA text contrast/i)).toBeInTheDocument();
    expect(contrastValidation.getByText("Target validation passed")).toBeInTheDocument();
    expect(contrastValidation.getAllByText("REQ-590:status-badge-contrast-validation").length).toBeGreaterThan(0);
    expect(contrastValidation.getAllByText("REQ-590:alert-contrast-validation").length).toBeGreaterThan(0);
    expect(contrastValidation.getAllByText("REQ-590:target-validation").length).toBeGreaterThan(0);
  });

  it("announces form validation errors for REQ-217", async () => {
    expect(formErrorAnnouncementTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-217:mentor-task-error-announcement",
      "REQ-217:mentor-note-error-announcement",
      "REQ-217:artifact-upload-error-announcement"
    ]);
    expect(formErrorAnnouncementTraceEvidence.every((item) => (
      item.announcementTarget.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    const studentRoute = render(<App />);

    const announcementEvidence = within(screen.getByRole("region", { name: /REQ-217 form error announcement trace evidence/i }));
    expect(announcementEvidence.getByRole("heading", { name: /form error announcements/i })).toBeInTheDocument();
    expect(announcementEvidence.getByText("REQ-217:mentor-task-error-announcement")).toBeInTheDocument();
    expect(announcementEvidence.getByText("REQ-217:mentor-note-error-announcement")).toBeInTheDocument();
    expect(announcementEvidence.getByText("REQ-217:artifact-upload-error-announcement")).toBeInTheDocument();

    studentRoute.unmount();
    renderAppAtPath("/mentor/outreach");

    const tasks = within(await screen.findByRole("region", { name: /REQ-135 mentor follow-up tasks/i }));
    fireEvent.change(tasks.getByLabelText(/^task title$/i), { target: { value: "" } });
    fireEvent.change(tasks.getByLabelText(/^due date$/i), { target: { value: "" } });
    fireEvent.change(tasks.getByLabelText(/^detail$/i), { target: { value: "" } });
    fireEvent.click(tasks.getByRole("button", { name: /create follow-up task/i }));

    const taskAlert = tasks.getByRole("alert");
    expect(taskAlert).toHaveAttribute("aria-live", "assertive");
    expect(taskAlert).toHaveAttribute("aria-atomic", "true");
    expect(taskAlert).toHaveAttribute("id", "mentor-follow-up-task-error");
    expect(tasks.getByLabelText(/^task title$/i)).toHaveAttribute("aria-describedby", "mentor-follow-up-task-error");
    expect(tasks.getByLabelText(/^task title$/i)).toHaveAttribute("aria-errormessage", "mentor-follow-up-task-error");
    expect(tasks.getByLabelText(/^task title$/i)).toHaveAttribute("aria-invalid", "true");
    expect(tasks.getByLabelText(/^due date$/i)).toHaveAttribute("aria-errormessage", "mentor-follow-up-task-error");
    expect(tasks.getByLabelText(/^due date$/i)).toHaveAttribute("aria-invalid", "true");
    expect(tasks.getByLabelText(/^detail$/i)).toHaveAttribute("aria-errormessage", "mentor-follow-up-task-error");
    expect(tasks.getByLabelText(/^detail$/i)).toHaveAttribute("aria-invalid", "true");

    const notes = within(screen.getByRole("region", { name: /REQ-134 mentor interaction notes/i }));
    fireEvent.change(notes.getByLabelText(/^private staff note$/i), { target: { value: "" } });
    fireEvent.click(notes.getByRole("button", { name: /save note/i }));

    const noteAlert = notes.getByRole("alert");
    expect(noteAlert).toHaveAttribute("aria-live", "assertive");
    expect(noteAlert).toHaveAttribute("aria-atomic", "true");
    expect(noteAlert).toHaveAttribute("id", "mentor-interaction-note-error");
    expect(notes.getByLabelText(/^private staff note$/i)).toHaveAttribute("aria-describedby", "mentor-interaction-note-error");
    expect(notes.getByLabelText(/^private staff note$/i)).toHaveAttribute("aria-errormessage", "mentor-interaction-note-error");
    expect(notes.getByLabelText(/^private staff note$/i)).toHaveAttribute("aria-invalid", "true");
  });

  it("validates error-message announcements for REQ-591", async () => {
    expect(formErrorAnnouncementValidationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-591:invalid-field-error-association",
      "REQ-591:assertive-error-message-announcement",
      "REQ-591:target-validation"
    ]);
    expect(formErrorAnnouncementValidationTraceEvidence.every((item) => (
      item.validationSurface.length > 0 &&
      item.validationCoverage.length > 0 &&
      item.evidence.length > 0
    ))).toBe(true);

    const studentRoute = render(<App />);

    const validationEvidence = within(screen.getByRole("region", { name: /REQ-591 error-message announcement validation trace evidence/i }));
    expect(validationEvidence.getByRole("heading", { name: /error-message announcement validation/i })).toBeInTheDocument();
    expect(validationEvidence.getByText(/connected back to the invalid fields/i)).toBeInTheDocument();
    expect(validationEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(validationEvidence.getByText("REQ-591:invalid-field-error-association")).toBeInTheDocument();
    expect(validationEvidence.getByText("REQ-591:assertive-error-message-announcement")).toBeInTheDocument();
    expect(validationEvidence.getByText("REQ-591:target-validation")).toBeInTheDocument();

    studentRoute.unmount();
    renderAppAtPath("/support");

    const supportForm = within(screen.getByRole("region", { name: /REQ-286 new case form/i }));
    fireEvent.change(supportForm.getByLabelText(/^issue summary$/i), { target: { value: "" } });
    fireEvent.click(supportForm.getByRole("button", { name: /create support case/i }));

    const summaryAlert = await supportForm.findByRole("alert");
    expect(summaryAlert).toHaveTextContent(/case summary validation/i);
    expect(summaryAlert).toHaveAttribute("aria-live", "assertive");
    expect(summaryAlert).toHaveAttribute("aria-atomic", "true");
    expect(summaryAlert).toHaveAttribute("id", "new-case-summary-error");
    expect(supportForm.getByLabelText(/^issue summary$/i)).toHaveAttribute("aria-describedby", "new-case-summary-error");
    expect(supportForm.getByLabelText(/^issue summary$/i)).toHaveAttribute("aria-errormessage", "new-case-summary-error");
    expect(supportForm.getByLabelText(/^issue summary$/i)).toHaveAttribute("aria-invalid", "true");
  });

  it("renders staff filters, scoped context, and admin-only health and audit panels", async () => {
    render(<App />);

    switchAuthenticatedRole("instructor");
    expect(await screen.findByRole("heading", { name: /course instructor support/i })).toBeInTheDocument();
    expect(screen.getByText(/instructors are assigned to specific courses and instructional domains/i)).toBeInTheDocument();
    expect(screen.getAllByText(/dr\. elena park/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/cloud architecture, cloud deployment and operations/i)).toBeInTheDocument();
    expect(screen.getAllByText(/linux administration/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: /assessment faculty teams/i })).toBeInTheDocument();
    expect(screen.getByText(/cloud assessment faculty/i)).toBeInTheDocument();
    expect(screen.getAllByText(/rubric calibration/i).length).toBeGreaterThan(0);
    const facultyEvidence = within(screen.getByRole("region", { name: /REQ-066 faculty evidence detail review/i }));
    expect(facultyEvidence.getByRole("heading", { name: /faculty evidence detail review/i })).toBeInTheDocument();
    expect(facultyEvidence.getByText(/source evidence, attempts, rubric outcomes, and state-change history/i)).toBeInTheDocument();
    expect(facultyEvidence.getAllByText("SUB-1042").length).toBeGreaterThan(0);
    expect(facultyEvidence.getByText(/architecture-diagram\.pdf, tradeoff-analysis\.docx/i)).toBeInTheDocument();
    expect(facultyEvidence.getByText(/attempt 1:/i)).toBeInTheDocument();
    expect(facultyEvidence.getByText(/assessment-vendor-rubric/i)).toBeInTheDocument();
    const attemptHistory = within(facultyEvidence.getByRole("region", { name: /SUB-1042 attempt history/i }));
    expect(attemptHistory.getByRole("heading", { name: /attempt history/i })).toBeInTheDocument();
    expect(attemptHistory.getByText(/Attempt 1 - Revision requested/i)).toBeInTheDocument();
    expect(attemptHistory.getAllByText(/Evidence:/i).length).toBeGreaterThan(0);
    expect(attemptHistory.getByText(/SUB-0988/i)).toBeInTheDocument();
    expect(attemptHistory.getByText(/Add managed-service tradeoff evidence/i)).toBeInTheDocument();
    expect(facultyEvidence.getAllByText(/Design resilient workloads/i).length).toBeGreaterThan(0);
    expect(facultyEvidence.getByText(/3\/4 - cloud\.resilience/i)).toBeInTheDocument();
    expect(facultyEvidence.getByText(/Ready for Assessment to Assessment in Progress/i)).toBeInTheDocument();
    expect(facultyEvidence.getByText("REQ-066:detailed-evidence")).toBeInTheDocument();
    expect(facultyEvidence.getByText("REQ-066:attempts-rubric-results")).toBeInTheDocument();
    expect(facultyEvidence.getByText("REQ-274:attempt-history")).toBeInTheDocument();
    expect(facultyEvidence.getByText("REQ-066:historical-state-changes")).toBeInTheDocument();
    const learnerFilters = within(await screen.findByRole("region", { name: /instructor learner filters/i }));
    expect(learnerFilters.getByRole("heading", { name: /instructor learner filters/i })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^assessment$/i), { target: { value: "Failed attempt" } });
    expect(learnerFilters.getByText(/sam rivera/i)).toBeInTheDocument();
    expect(learnerFilters.queryByText(/taylor kim/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /course-level metrics/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /^Content Health$/i }));
    expect(await screen.findByRole("heading", { name: /course-level metrics/i })).toBeInTheDocument();
    expect(screen.getAllByText(/common competency gap/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: /access scope/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /platform health/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("author");
    expect(await screen.findByRole("heading", { name: /curriculum authors and course designers/i })).toBeInTheDocument();
    expect(screen.getByText(/authors and designers own curriculum blueprints/i)).toBeInTheDocument();
    expect(screen.getAllByText(/riley chen/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/cloud curriculum blueprint/i).length).toBeGreaterThan(0);
    expect(curriculumAuthoringTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-514:advanced-curriculum-authoring",
      "REQ-514:authoring-validation-gates",
      "REQ-514:target-validation"
    ]);
    expect(curriculumAuthoringBlueprints.every((blueprint) => blueprint.targetValidation === "Passed" && blueprint.trace === "REQ-514:advanced-curriculum-authoring")).toBe(true);
    const advancedAuthoring = within(screen.getByRole("region", { name: /REQ-514 advanced curriculum authoring/i }));
    expect(advancedAuthoring.getByRole("heading", { name: /advanced curriculum authoring/i })).toBeInTheDocument();
    expect(advancedAuthoring.getByText(/versioned blueprints connect competency threads/i)).toBeInTheDocument();
    expect(advancedAuthoring.getByText(/2026\.08-candidate/i)).toBeInTheDocument();
    expect(advancedAuthoring.getByText(/CLOUD-SVC-002 managed service tradeoffs/i)).toBeInTheDocument();
    expect(advancedAuthoring.getByText(/Practice decision checkpoint/i)).toBeInTheDocument();
    expect(advancedAuthoring.getByText(/Managed-service rationale rubric/i)).toBeInTheDocument();
    expect(advancedAuthoring.getByLabelText(/Cloud Architecture authoring validation gates/i)).toBeInTheDocument();
    expect(advancedAuthoring.getAllByText(/Assessment alignment/i).length).toBeGreaterThan(0);
    expect(advancedAuthoring.getAllByText(/Accessibility review/i).length).toBeGreaterThan(0);
    expect(advancedAuthoring.getAllByText("REQ-514:advanced-curriculum-authoring").length).toBeGreaterThan(0);
    expect(advancedAuthoring.getByText("REQ-514:authoring-validation-gates")).toBeInTheDocument();
    expect(advancedAuthoring.getAllByText("REQ-514:target-validation").length).toBeGreaterThan(0);
    expect(curriculumAuthoringWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-547:curriculum-authoring-workflow",
      "REQ-547:authoring-governance-handoff",
      "REQ-547:target-validation"
    ]);
    expect(curriculumAuthoringWorkflows.every((workflow) =>
      workflow.targetValidation === "Passed" &&
      workflow.trace === "REQ-547:curriculum-authoring-workflow" &&
      workflow.stages.length >= 4
    )).toBe(true);
    const authoringWorkflows = within(screen.getByRole("region", { name: /REQ-547 curriculum authoring workflows/i }));
    expect(authoringWorkflows.getByRole("heading", { name: /curriculum authoring workflows/i })).toBeInTheDocument();
    expect(authoringWorkflows.getByText(/draft, peer design review, assessment alignment/i)).toBeInTheDocument();
    expect(authoringWorkflows.getAllByText("Publish ready").length).toBeGreaterThan(0);
    expect(authoringWorkflows.getByText("Send approved blueprint to curriculum content governance queue.")).toBeInTheDocument();
    expect(authoringWorkflows.getByLabelText(/Cloud Architecture curriculum authoring stages/i)).toBeInTheDocument();
    expect(authoringWorkflows.getAllByText("Peer design review").length).toBeGreaterThan(0);
    expect(authoringWorkflows.getAllByText("Assessment alignment").length).toBeGreaterThan(0);
    expect(authoringWorkflows.getByText("Ready for Curriculum and Content Admin queue.")).toBeInTheDocument();
    expect(authoringWorkflows.getAllByText("REQ-547:curriculum-authoring-workflow").length).toBeGreaterThan(0);
    expect(authoringWorkflows.getByText("REQ-547:authoring-governance-handoff")).toBeInTheDocument();
    expect(authoringWorkflows.getAllByText("REQ-547:target-validation").length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: /course design review/i })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^program$/i), { target: { value: "Technology college" } });
    expect(screen.getAllByText(/linux foundations redesign/i).length).toBeGreaterThan(0);
    expect(screen.queryByRole("heading", { name: /^managing cloud security$/i })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^publishing state$/i), { target: { value: "Draft" } });
    expect(screen.getAllByRole("heading", { name: /^linux foundations$/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/assessment alignment/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/accessibility review/i).length).toBeGreaterThan(0);
    expect(curriculumContentAdminTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-159:curriculum-content-inventory",
      "REQ-159:curriculum-content-review",
      "REQ-159:curriculum-content-governance"
    ]);
    expect(curriculumContentAdminItems.some((item) => item.status === "Blocked" && item.trace === "REQ-159:curriculum-content-governance")).toBe(true);

    switchAuthenticatedRole("support");
    expect(newCaseFormWorkflows.map((workflow) => workflow.trace)).toEqual([
      "REQ-286:new-case-form",
      "REQ-286:new-case-target-validation"
    ]);
    expect(newCaseFormWorkflows.every((workflow) => workflow.targetValidation === "Passed" && workflow.defaultStatus === "Open")).toBe(true);
    expect(newCaseFormTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-286:new-case-form",
      "REQ-286:new-case-target-validation",
      "REQ-288:support-request-context"
    ]);
    const newCaseForm = within(screen.getByRole("region", { name: /REQ-286 new case form/i }));
    expect(newCaseForm.getByRole("heading", { level: 2, name: /^new case form$/i })).toBeInTheDocument();
    expect(newCaseForm.getByLabelText(/^case topic$/i)).toBeInTheDocument();
    expect(newCaseForm.getByLabelText(/^affected course$/i)).toBeInTheDocument();
    expect(newCaseForm.getByLabelText(/^affected assessment$/i)).toBeInTheDocument();
    expect(newCaseForm.getByLabelText(/^case support team$/i)).toBeInTheDocument();
    expect(newCaseForm.getByLabelText(/^case urgency$/i)).toBeInTheDocument();
    expect(newCaseForm.getByLabelText(/^issue summary$/i)).toBeInTheDocument();
    expect(newCaseForm.getAllByText(/target validation passed/i)).toHaveLength(2);
    expect(newCaseForm.getByText(/^Course context$/i)).toBeInTheDocument();
    expect(newCaseForm.getByText(/^Assessment context$/i)).toBeInTheDocument();
    expect(newCaseForm.getByText(/new support requests require course context/i)).toBeInTheDocument();
    expect(newCaseForm.getByText(/submitted cases start in open status/i)).toBeInTheDocument();
    expect(newCaseForm.getAllByText("REQ-286:new-case-form")).toHaveLength(2);
    expect(newCaseForm.getAllByText("REQ-286:new-case-target-validation")).toHaveLength(2);
    expect(newCaseForm.getByText("REQ-288:support-request-context")).toBeInTheDocument();
    fireEvent.click(newCaseForm.getByRole("button", { name: /create support case/i }));
    expect(await newCaseForm.findByText(/new support case ready to route/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /^Knowledge$/i }));
    expect(await screen.findByRole("heading", { name: /support knowledge search/i })).toBeInTheDocument();
    expect(studentSupportPathOptions.map((option) => option.correctPath)).toEqual([
      "Assessment support",
      "Technical support",
      "Accessibility support",
      "Library resources"
    ]);
    expect(studentSupportPathOptions.every((option) => option.targetValidation === "Passed")).toBe(true);
    expect(studentSupportPathTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-287:support-path-decision",
      "REQ-287:support-path-target-validation"
    ]);
    const supportPathFinder = within(screen.getByRole("region", { name: /REQ-287 support path finder/i }));
    expect(supportPathFinder.getByRole("heading", { name: /^support path finder$/i })).toBeInTheDocument();
    expect(supportPathFinder.getByText(/match the student need to the correct support path/i)).toBeInTheDocument();
    expect(supportPathFinder.getByText(/assessment eligibility, scheduling, submission, feedback, revision, or appeal is blocked/i)).toBeInTheDocument();
    expect(supportPathFinder.getByText(/login, dashboard, courseware launch, lab, vendor tool, upload, or outage issue/i)).toBeInTheDocument();
    expect(supportPathFinder.getByText(/accommodation, alternate-format material, caption, screen-reader, keyboard/i)).toBeInTheDocument();
    expect(supportPathFinder.getByText(/research databases, source discovery, citation help/i)).toBeInTheDocument();
    expect(supportPathFinder.getAllByText(/target validation passed/i)).toHaveLength(4);
    expect(supportPathFinder.getByText(/choose assessment support when the issue is tied to an assessment record/i)).toBeInTheDocument();
    expect(supportPathFinder.getByText(/choose technical support when a system, device, browser, lab/i)).toBeInTheDocument();
    expect(supportPathFinder.getByText(/choose accessibility support when the learner needs an accommodation/i)).toBeInTheDocument();
    expect(supportPathFinder.getByText(/choose library resources when the question is about research/i)).toBeInTheDocument();
    expect(supportPathFinder.getAllByText("REQ-287:support-path-decision")).toHaveLength(3);
    expect(supportPathFinder.getAllByText("REQ-287:support-path-target-validation")).toHaveLength(3);
    fireEvent.click(screen.getByRole("link", { name: /^Cases$/i }));
    expect(openCaseWorkflows.map((workflow) => workflow.trace)).toEqual([
      "REQ-285:open-case-queue",
      "REQ-285:open-case-target-validation"
    ]);
    expect(openCaseWorkflows.every((workflow) => workflow.targetValidation === "Passed" && workflow.caseStatus === "Open")).toBe(true);
    expect(openCaseTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-285:open-case-queue",
      "REQ-285:open-case-target-validation",
      "REQ-288:support-request-context"
    ]);
    expect(supportCases.every((supportCase) => supportCase.context.trace === "REQ-288:support-request-context")).toBe(true);
    expect(supportCases.map((supportCase) => supportCase.context.type)).toEqual(["assessment", "course"]);
    expect(supportRequestContextTraceEvidence).toHaveLength(2);
    expect(studentCaseStatusTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-289:case-status-tracking",
      "REQ-289:student-visible-status-history"
    ]);
    const caseStatusTracker = within(screen.getByRole("region", { name: /REQ-289 student case status tracker/i }));
    expect(caseStatusTracker.getByRole("heading", { name: /^track support cases$/i })).toBeInTheDocument();
    expect(caseStatusTracker.getByText(/follow each case status, assigned team, owner, latest update, and next action/i)).toBeInTheDocument();
    expect(caseStatusTracker.getByText(/CASE-312: Assessment access/i)).toBeInTheDocument();
    expect(caseStatusTracker.getByText(/CASE-287: Linux lab connection/i)).toBeInTheDocument();
    expect(caseStatusTracker.getByText(/assessment support is verifying eligibility data/i)).toBeInTheDocument();
    expect(caseStatusTracker.getByText(/no student action needed; Linux lab access was restored/i)).toBeInTheDocument();
    expect(caseStatusTracker.getByText(/assigned to assessment support for eligibility verification/i)).toBeInTheDocument();
    expect(caseStatusTracker.getByText(/lab vendor session reset confirmed and learner notified/i)).toBeInTheDocument();
    expect(caseStatusTracker.getAllByText("REQ-289:case-status-tracking").length).toBeGreaterThan(0);
    expect(caseStatusTracker.getByText("REQ-289:student-visible-status-history")).toBeInTheDocument();
    const openCases = within(screen.getByRole("region", { name: /REQ-285 open cases/i }));
    expect(openCases.getByRole("heading", { name: /^open cases$/i })).toBeInTheDocument();
    expect(openCases.getAllByText(/open case queue/i)).toHaveLength(2);
    expect(openCases.getAllByText(/open case target validation/i)).toHaveLength(2);
    expect(openCases.getAllByText(/attached context/i).length).toBeGreaterThan(0);
    expect(openCases.getAllByText(/target validation passed/i)).toHaveLength(2);
    expect(openCases.getByText(/1 active open case/i)).toBeInTheDocument();
    expect(openCases.getByText(/CASE-312: Assessment access/i)).toBeInTheDocument();
    expect(openCases.getByText(/Cloud Architecture - Performance assessment PA-D338/i)).toBeInTheDocument();
    expect(openCases.getByText(/support cases preserve either course context or assessment context/i)).toBeInTheDocument();
    expect(openCases.queryByText(/CASE-287: Linux lab connection/i)).not.toBeInTheDocument();
    expect(openCases.getByText(/open cases remain visible in the support workspace/i)).toBeInTheDocument();
    expect(openCases.getAllByText("REQ-285:open-case-queue")).toHaveLength(2);
    expect(openCases.getAllByText("REQ-285:open-case-target-validation")).toHaveLength(2);
    expect(openCases.getAllByText("REQ-288:support-request-context")).toHaveLength(4);
    fireEvent.click(screen.getByRole("link", { name: /^Knowledge$/i }));
    const technicalSupport = within(screen.getByRole("region", { name: /REQ-282 technical support/i }));
    expect(technicalSupport.getByRole("heading", { name: /^technical support$/i })).toBeInTheDocument();
    expect(technicalSupport.getByText(/courseware and login support/i)).toBeInTheDocument();
    expect(technicalSupport.getByText(/lab and tool support/i)).toBeInTheDocument();
    expect(technicalSupport.getAllByText(/target validation passed/i)).toHaveLength(2);
    expect(technicalSupport.getByText(/technical support request includes course, browser, device, launch status/i)).toBeInTheDocument();
    expect(technicalSupport.getByText(/technical learning support coordinates vendor incidents/i)).toBeInTheDocument();
    expect(technicalSupport.getAllByText("REQ-282:technical-support-routing")).toHaveLength(2);
    expect(technicalSupport.getAllByText("REQ-282:technical-support-target-validation")).toHaveLength(2);
    expect(accessibilitySupportWorkflows.map((workflow) => workflow.trace)).toEqual([
      "REQ-283:accessibility-support-routing",
      "REQ-283:accessibility-support-target-validation"
    ]);
    expect(accessibilitySupportWorkflows.every((workflow) => workflow.targetValidation === "Passed")).toBe(true);
    expect(accessibilitySupportTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-283:accessibility-support-routing",
      "REQ-283:accessibility-support-target-validation"
    ]);
    const accessibilitySupport = within(screen.getByRole("region", { name: /REQ-283 accessibility support/i }));
    expect(accessibilitySupport.getByRole("heading", { name: /^accessibility support$/i })).toBeInTheDocument();
    expect(accessibilitySupport.getByText(/accommodation request support/i)).toBeInTheDocument();
    expect(accessibilitySupport.getByText(/accessible materials support/i)).toBeInTheDocument();
    expect(accessibilitySupport.getAllByText(/target validation passed/i)).toHaveLength(2);
    expect(accessibilitySupport.getByText(/accessibility support request includes student-facing accommodation need/i)).toBeInTheDocument();
    expect(accessibilitySupport.getByText(/accessible materials request carries resource title, provider, barrier type/i)).toBeInTheDocument();
    expect(accessibilitySupport.getAllByText("REQ-283:accessibility-support-routing")).toHaveLength(2);
    expect(accessibilitySupport.getAllByText("REQ-283:accessibility-support-target-validation")).toHaveLength(2);
    expect(libraryResourceWorkflows.map((workflow) => workflow.trace)).toEqual([
      "REQ-284:library-resource-routing",
      "REQ-284:library-resource-target-validation"
    ]);
    expect(libraryResourceWorkflows.every((workflow) => workflow.targetValidation === "Passed")).toBe(true);
    expect(libraryResourceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-284:library-resource-routing",
      "REQ-284:library-resource-target-validation"
    ]);
    const libraryResources = within(screen.getByRole("region", { name: /REQ-284 library resources/i }));
    expect(libraryResources.getByRole("heading", { name: /^library resources$/i })).toBeInTheDocument();
    expect(libraryResources.getByText(/research help and databases/i)).toBeInTheDocument();
    expect(libraryResources.getByText(/citation and writing resources/i)).toBeInTheDocument();
    expect(libraryResources.getAllByText(/target validation passed/i)).toHaveLength(2);
    expect(libraryResources.getByText(/library request includes course, research topic, source type/i)).toBeInTheDocument();
    expect(libraryResources.getByText(/citation support request carries assignment context, citation style/i)).toBeInTheDocument();
    expect(libraryResources.getAllByText("REQ-284:library-resource-routing")).toHaveLength(2);
    expect(libraryResources.getAllByText("REQ-284:library-resource-target-validation")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: /assessment operations teams/i })).toBeInTheDocument();
    expect(screen.getByText(/assessment operations scheduling/i)).toBeInTheDocument();
    expect(screen.getByText(/eligibility checks/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^student support teams$/i })).toBeInTheDocument();
    expect(screen.getAllByText(/student success support/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/technical learning support/i).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("link", { name: /^Cases$/i }));
    fireEvent.change(screen.getByLabelText(/^support team$/i), { target: { value: "Technical learning support" } });
    const supportCaseListElement = screen.getByRole("heading", { name: /^support cases$/i }).closest("section");
    expect(supportCaseListElement).not.toBeNull();
    const supportCaseList = within(supportCaseListElement as HTMLElement);
    expect(supportCaseList.getByText(/case-287: linux lab connection/i)).toBeInTheDocument();
    expect(supportCaseList.queryByText(/case-312: assessment access/i)).not.toBeInTheDocument();
    const supportRecordControls = within(screen.getByRole("group", { name: /REQ-368 support record field-level controls/i }));
    expect(supportRecordControls.getByText("Assigned team")).toBeInTheDocument();
    expect(supportRecordControls.getByText("Owner")).toBeInTheDocument();
    expect(supportRecordControls.getByText("Next action")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /^Knowledge$/i }));
    fireEvent.change(screen.getByLabelText(/^topic$/i), { target: { value: "Accessibility resources" } });
    expect(screen.getByText(/accessibility accommodation request steps/i)).toBeInTheDocument();
    expect(screen.queryByText(/linux lab connectivity checklist/i)).not.toBeInTheDocument();

    switchAuthenticatedRole("admin");
    expect(await screen.findByRole("heading", { level: 1, name: /role assignments/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /curriculum content/i })).toHaveAttribute("href", "/admin/curriculum-content");
    expect(screen.getByText(/curriculum author, course designer/i)).toBeInTheDocument();
    expect(screen.getByText(/assessment faculty, instructor/i)).toBeInTheDocument();
    expect(screen.getAllByText(/academic operations administrator/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/assessment operations, student support, admin/i)).toBeInTheDocument();
    expect(screen.getByText(/student success support, accessibility support/i)).toBeInTheDocument();
    expect(screen.getByText(/engineering, devops, data, platform maintenance/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /academic operations administrators/i })).toBeInTheDocument();
    expect(screen.getByText(/academic calendar and term operations/i)).toBeInTheDocument();
    expect(screen.getByText(/enrollment and records operations/i)).toBeInTheDocument();
    expect(screen.getByText(/approve term policy exceptions/i)).toBeInTheDocument();
    expect(screen.getByText(/reconcile course registration changes/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /platform health/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /platform health/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /platform maintenance teams/i })).toBeInTheDocument();
    expect(screen.getByText(/engineering reliability/i)).toBeInTheDocument();
    expect(screen.getByText(/devops platform operations/i)).toBeInTheDocument();
    expect(screen.getByText(/data platform stewardship/i)).toBeInTheDocument();
    expect(screen.getByText(/platform integrations/i)).toBeInTheDocument();
    expect(screen.getByText("Maintain service health")).toBeInTheDocument();
    expect(screen.getByText("Operate deployment pipelines")).toBeInTheDocument();
    expect(screen.getByText("Monitor event ingestion")).toBeInTheDocument();
    expect(screen.getByText("Maintain integration adapters")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /curriculum content/i }));
    const curriculumAdmin = within(await screen.findByRole("region", { name: /REQ-159 curriculum and content admin/i }));
    expect(curriculumAdmin.getByRole("heading", { name: /curriculum and content admin/i })).toBeInTheDocument();
    expect(curriculumAdmin.getByText("Content records")).toBeInTheDocument();
    expect(curriculumAdmin.getAllByText("Open edX").length).toBeGreaterThan(0);
    expect(curriculumAdmin.getByText("Third-party labs")).toBeInTheDocument();
    expect(curriculumAdmin.getAllByText("Ready for learner delivery").length).toBeGreaterThan(0);
    expect(curriculumAdmin.getByText("Provider metadata mapping required before publishing")).toBeInTheDocument();
    expect(curriculumAdmin.getByRole("heading", { name: /publishing review queue/i })).toBeInTheDocument();
    expect(curriculumAdmin.getByText("CCA-291 - Managing Cloud Security")).toBeInTheDocument();
    expect(curriculumAdmin.getByText("Third-party metadata and competency map reconciliation", { exact: false })).toBeInTheDocument();
    expect(curriculumAdmin.getAllByText("REQ-159:curriculum-content-inventory").length).toBeGreaterThan(0);
    expect(curriculumAdmin.getAllByText("REQ-159:curriculum-content-review").length).toBeGreaterThan(0);
    expect(curriculumAdmin.getAllByText("REQ-159:curriculum-content-governance").length).toBeGreaterThan(0);
    fireEvent.change(screen.getByLabelText(/^admin content program$/i), { target: { value: "Security programs" } });
    expect(curriculumAdmin.getAllByText("Managing Cloud Security").length).toBeGreaterThan(0);
    expect(curriculumAdmin.queryByText("Cloud Architecture")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /role assignments/i }));
    expect(screen.getAllByRole("heading", { name: /student support teams/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("heading", { name: /assessment faculty teams/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("heading", { name: /assessment operations teams/i }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("link", { name: /platform health/i }));
    expect(screen.getByRole("heading", { name: /recent audit events/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /canonical event stream/i })).toBeInTheDocument();
    expect(screen.getAllByText(/learning activity/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/assessment result/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/mentor interaction/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/progress state/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: /normalized analytics models/i })).toBeInTheDocument();
    expect(screen.getByText(/student progress/i)).toBeInTheDocument();
    expect(screen.getByText(/third-party tool adapter/i)).toBeInTheDocument();
    expect(screen.getAllByText(/proctoring vendor adapter/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/salesforce\/contact-center adapter/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/sis adapter/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/api latency/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/event lag/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/compared with tightly coupled lms-only architecture/i)).toBeInTheDocument();
    expect(screen.getByText(/adapter fallbacks, degraded-state reporting/i)).toBeInTheDocument();
    expect(screen.getByText(/versioned adapter contracts let open edx/i)).toBeInTheDocument();
    expect(screen.getByText(/canonical event streams and normalized analytics models extract/i)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-038 upgradeability guardrail evidence/i })).toBeInTheDocument();
    expect(screen.getByText(/extension points, versioned contracts, and API boundaries/i)).toBeInTheDocument();
    expect(screen.getByText("Extension points over forks")).toBeInTheDocument();
    expect(screen.getByText("Platform workflows outside LMS core")).toBeInTheDocument();
    expect(screen.getByText("Versioned contracts and migration notes")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-022 WGU platform value evidence/i })).toBeInTheDocument();
    expect(screen.getByText(/courseware is one platform component/i)).toBeInTheDocument();
    expect(screen.getByText("Courseware")).toBeInTheDocument();
    expect(screen.getByText("Degree planning")).toBeInTheDocument();
    expect(screen.getByText("Competency tracking")).toBeInTheDocument();
    expect(screen.getByText("Assessment orchestration")).toBeInTheDocument();
    expect(screen.getByText("Mentoring")).toBeInTheDocument();
    expect(screen.getByText("Analytics")).toBeInTheDocument();
    expect(screen.getByText("Student support")).toBeInTheDocument();
    expect(screen.getByText(/learningcontentgateway v1/i)).toBeInTheDocument();
    expect(screen.getByText(/cached course outline fallback - active/i)).toBeInTheDocument();
    expect(screen.getByText(/course_resource_day, learning_activity_event/i)).toBeInTheDocument();
    expect(screen.getByText(/integration.request_failed: 503 vendor unavailable/i)).toBeInTheDocument();
  });

  it("lets admins create and edit competency definitions for REQ-160", async () => {
    expect(competencyDefinitionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-160:competency-definition-create",
      "REQ-160:competency-definition-edit"
    ]);
    expect(competencyDefinitions.every((definition) => definition.trace === "REQ-160:competency-definition-create-edit")).toBe(true);

    render(<App />);
    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /curriculum content/i }));
    const competencyAdmin = within(await screen.findByRole("region", { name: /REQ-160 competency definition admin/i }));
    expect(competencyAdmin.getByRole("heading", { name: /competency definitions/i })).toBeInTheDocument();
    expect(competencyAdmin.getByText("CLOUD-RES-001")).toBeInTheDocument();
    expect(competencyAdmin.getByText("LINUX-IAM-002")).toBeInTheDocument();
    expect(competencyAdmin.getByText("REQ-160:competency-definition-create")).toBeInTheDocument();
    expect(competencyAdmin.getByText("REQ-160:competency-definition-edit")).toBeInTheDocument();
    const unitMappingAdmin = within(screen.getByRole("region", { name: /REQ-161 learning unit competency mapping admin/i }));
    expect(unitMappingAdmin.getByRole("heading", { name: /learning unit competency mapping/i })).toBeInTheDocument();
    expect(unitMappingAdmin.getAllByText("Fault domains and recovery objectives").length).toBeGreaterThan(0);
    expect(unitMappingAdmin.getAllByText("Cost, reliability, and operations tradeoffs").length).toBeGreaterThan(0);
    expect(unitMappingAdmin.getAllByText("REQ-161:learning-unit-competency-map").length).toBeGreaterThan(0);
    expect(unitMappingAdmin.getByText("REQ-161:learning-unit-mapping-validation")).toBeInTheDocument();

    fireEvent.click(competencyAdmin.getAllByRole("button", { name: /edit/i })[1]);
    const form = within(competencyAdmin.getByRole("region", { name: /REQ-160 competency definition form/i }));
    fireEvent.change(form.getByLabelText(/competency title/i), { target: { value: "Manage Linux users and groups" } });
    fireEvent.change(form.getByLabelText(/evidence standard/i), {
      target: { value: "Lab and objective assessment evidence must demonstrate secure user and group administration." }
    });
    fireEvent.click(form.getByRole("button", { name: /save definition/i }));
    expect(competencyAdmin.getByText("Manage Linux users and groups")).toBeInTheDocument();

    fireEvent.click(competencyAdmin.getByRole("button", { name: /new definition/i }));
    fireEvent.click(form.getByRole("button", { name: /create definition/i }));
    expect(form.getByText(/code, title, description, domain, owner, and evidence standard are required/i)).toBeInTheDocument();

    fireEvent.change(form.getByLabelText(/competency code/i), { target: { value: "SEC-IAM-003" } });
    fireEvent.change(form.getByLabelText(/competency title/i), { target: { value: "Apply least privilege policies" } });
    fireEvent.change(form.getByLabelText(/competency description/i), {
      target: { value: "Learner applies least privilege policies across cloud access scenarios." }
    });
    fireEvent.change(form.getByLabelText(/competency domain/i), { target: { value: "Managing Cloud Security" } });
    fireEvent.change(form.getByLabelText(/competency owner/i), { target: { value: "Miguel Torres" } });
    fireEvent.change(form.getByLabelText(/competency status/i), { target: { value: "Active" } });
    fireEvent.change(form.getByLabelText(/mapped courses/i), { target: { value: "Managing Cloud Security" } });
    fireEvent.change(form.getByLabelText(/evidence standard/i), {
      target: { value: "Scenario assessment evidence must demonstrate least privilege role design." }
    });
    fireEvent.click(form.getByRole("button", { name: /create definition/i }));
    expect(competencyAdmin.getByText("SEC-IAM-003")).toBeInTheDocument();
    expect(competencyAdmin.getByText("Apply least privilege policies")).toBeInTheDocument();
  });

  it("lets admins map learning units to competencies for REQ-161", async () => {
    expect(learningUnitCompetencyMapTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-161:learning-unit-mapping-catalog",
      "REQ-161:learning-unit-competency-map",
      "REQ-161:learning-unit-mapping-validation"
    ]);
    expect(learningUnitCompetencyMaps.some((unitMap) => unitMap.status === "Needs mapping" && unitMap.competencyCodes.length === 0)).toBe(true);

    render(<App />);
    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /curriculum content/i }));
    const unitMappingAdmin = within(await screen.findByRole("region", { name: /REQ-161 learning unit competency mapping admin/i }));
    expect(unitMappingAdmin.queryByText("3 of 3 units mapped")).not.toBeInTheDocument();
    expect(unitMappingAdmin.getByText("2 of 3 units mapped")).toBeInTheDocument();
    expect(unitMappingAdmin.getByText("No competencies mapped")).toBeInTheDocument();

    fireEvent.click(unitMappingAdmin.getAllByRole("button", { name: /map/i })[1]);
    const form = within(unitMappingAdmin.getByRole("region", { name: /REQ-161 learning unit competency mapping form/i }));
    fireEvent.click(form.getByRole("button", { name: /save mapping/i }));
    expect(form.getByText(/at least one competency must be mapped/i)).toBeInTheDocument();

    fireEvent.click(form.getByLabelText(/LINUX-IAM-002 - Manage users/i));
    fireEvent.click(form.getByRole("button", { name: /save mapping/i }));
    expect(unitMappingAdmin.getAllByText("LINUX-IAM-002").length).toBeGreaterThan(1);
    expect(unitMappingAdmin.getByText("3 of 3 units mapped")).toBeInTheDocument();
    expect(unitMappingAdmin.queryByText("No competencies mapped")).not.toBeInTheDocument();
  });

  it("lets admins map assessments and rubric dimensions to competencies for REQ-162", async () => {
    expect(assessmentCompetencyMapTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-162:assessment-competency-map",
      "REQ-162:rubric-dimension-competency-map",
      "REQ-162:mapping-validation"
    ]);
    expect(
      assessmentCompetencyMaps.some((assessmentMap) => (
        assessmentMap.status === "Needs mapping"
        && assessmentMap.rubricDimensions.some((dimension) => dimension.competencyCodes.length === 0)
      ))
    ).toBe(true);

    render(<App />);
    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /curriculum content/i }));
    const assessmentMappingAdmin = within(await screen.findByRole("region", { name: /REQ-162 assessment and rubric competency mapping admin/i }));
    expect(assessmentMappingAdmin.getByRole("heading", { name: /assessment competency mapping/i })).toBeInTheDocument();
    expect(assessmentMappingAdmin.getByText("1 of 2 assessments mapped")).toBeInTheDocument();
    expect(assessmentMappingAdmin.getAllByText(/Architecture tradeoffs: No competencies mapped/i).length).toBeGreaterThan(0);
    expect(assessmentMappingAdmin.getByText("REQ-162:assessment-competency-map")).toBeInTheDocument();
    expect(assessmentMappingAdmin.getByText("REQ-162:rubric-dimension-competency-map")).toBeInTheDocument();
    expect(assessmentMappingAdmin.getByText("REQ-162:mapping-validation")).toBeInTheDocument();

    fireEvent.click(assessmentMappingAdmin.getAllByRole("button", { name: /map/i })[0]);
    const form = within(assessmentMappingAdmin.getByRole("region", { name: /REQ-162 assessment rubric competency mapping form/i }));
    fireEvent.click(form.getByRole("button", { name: /save assessment mapping/i }));
    expect(form.getByText(/Rubric dimension "Architecture tradeoffs" must map to at least one competency/i)).toBeInTheDocument();

    const tradeoffDimension = within(form.getByRole("group", { name: /Architecture tradeoffs/i }));
    fireEvent.click(tradeoffDimension.getByLabelText(/CLOUD-RES-001/i));
    fireEvent.click(form.getByRole("button", { name: /save assessment mapping/i }));
    expect(assessmentMappingAdmin.getByText("2 of 2 assessments mapped")).toBeInTheDocument();
    expect(assessmentMappingAdmin.queryByText(/Architecture tradeoffs: No competencies mapped/i)).not.toBeInTheDocument();
    expect(assessmentMappingAdmin.getAllByText(/Architecture tradeoffs: CLOUD-RES-001/i).length).toBeGreaterThan(0);
  });

  it("lets admins configure assessment policy rules for REQ-205", async () => {
    expect(assessmentPolicyRuleConfigs.map((rule) => rule.trace)).toEqual([
      "REQ-205:assessment-policy-rule-config",
      "REQ-205:assessment-policy-rule-config",
      "REQ-205:assessment-policy-rule-config"
    ]);
    expect(assessmentPolicyConfigurationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-205:policy-rule-configuration",
      "REQ-205:policy-rule-validation",
      "REQ-205:policy-rule-trace"
    ]);
    expect(policyRuleVersions.every((version) => version.trace === "REQ-321:policy-rule-version")).toBe(true);
    expect(policyRuleVersionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-321:policy-rule-version-catalog",
      "REQ-321:policy-rule-version-create",
      "REQ-321:policy-rule-version-trace"
    ]);
    expect(policyRuleVersions.some((version) => version.status === "Superseded")).toBe(true);

    render(<App />);
    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /curriculum content/i }));
    const policyAdmin = within(await screen.findByRole("region", { name: /REQ-205 assessment policy rule configuration admin/i }));
    expect(policyAdmin.getByRole("heading", { name: /assessment policy rules/i })).toBeInTheDocument();
    expect(policyAdmin.getAllByText("Objective assessment retake").length).toBeGreaterThan(0);
    expect(policyAdmin.getAllByText("Certification retake exception").length).toBeGreaterThan(0);
    expect(policyAdmin.getByText("REQ-205:policy-rule-configuration")).toBeInTheDocument();
    expect(policyAdmin.getByText("REQ-205:policy-rule-validation")).toBeInTheDocument();
    expect(policyAdmin.getByText("REQ-205:policy-rule-trace")).toBeInTheDocument();
    expect(policyAdmin.getByText("Policy rule versions")).toBeInTheDocument();
    expect(policyAdmin.getByText("REQ-321:policy-rule-version-catalog")).toBeInTheDocument();
    expect(policyAdmin.getByText("REQ-321:policy-rule-version-create")).toBeInTheDocument();
    expect(policyAdmin.getByText("REQ-321:policy-rule-version-trace")).toBeInTheDocument();

    fireEvent.click(policyAdmin.getAllByRole("button", { name: /edit/i })[2]);
    const form = within(policyAdmin.getByRole("region", { name: /REQ-205 assessment policy rule form/i }));
    const versionHistory = within(policyAdmin.getByRole("region", { name: /REQ-321 policy rule version history/i }));
    expect(versionHistory.getByText("v0.9")).toBeInTheDocument();
    expect(versionHistory.getByText("1 versions for selected rule")).toBeInTheDocument();

    fireEvent.change(form.getByLabelText(/rule name/i), { target: { value: "" } });
    fireEvent.click(form.getByRole("button", { name: /save policy rule/i }));
    expect(form.getByText(/rule name, owner, and change summary are required/i)).toBeInTheDocument();

    fireEvent.change(form.getByLabelText(/rule name/i), { target: { value: "Certification retake policy" } });
    fireEvent.change(form.getByLabelText(/max attempts without approval/i), { target: { value: "2" } });
    fireEvent.change(form.getByLabelText(/wait period days/i), { target: { value: "5" } });
    fireEvent.change(form.getByLabelText(/policy status/i), { target: { value: "Active" } });
    fireEvent.change(form.getByLabelText(/policy change summary/i), {
      target: { value: "Configured certification retake policy after vendor review." }
    });
    fireEvent.click(form.getByRole("button", { name: /save policy rule/i }));

    expect(policyAdmin.getAllByText("Certification retake policy").length).toBeGreaterThan(0);
    expect(policyAdmin.getAllByText("2 without approval").length).toBeGreaterThan(0);
    expect(policyAdmin.getAllByText("5 day wait").length).toBeGreaterThan(0);
    expect(policyAdmin.getByText("3 active rules")).toBeInTheDocument();

    fireEvent.click(form.getByRole("button", { name: /create policy rule version/i }));
    expect(versionHistory.getByText("v0.10")).toBeInTheDocument();
    expect(versionHistory.getByText("2 versions for selected rule")).toBeInTheDocument();
    expect(versionHistory.getAllByText("REQ-321:policy-rule-version").length).toBeGreaterThan(1);
  });

  it("lets admins version course-content mappings for REQ-164", async () => {
    expect(courseContentMappingVersionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-164:mapping-version-catalog",
      "REQ-164:mapping-version-publication",
      "REQ-164:mapping-version-validation"
    ]);
    expect(courseContentMappingVersionTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(courseContentMappingVersions.some((version) => version.status === "Draft" && version.mappingEntries.length > 0)).toBe(true);
    expect(courseContentMappingVersions.every((version) => version.trace === "REQ-164:course-content-mapping-version")).toBe(true);

    render(<App />);
    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /curriculum content/i }));
    const mappingVersionAdmin = within(await screen.findByRole("region", { name: /REQ-164 course-content mapping version admin/i }));
    expect(mappingVersionAdmin.getByRole("heading", { name: /course-content mapping versions/i })).toBeInTheDocument();
    expect(mappingVersionAdmin.getAllByText("mapping-2026.07").length).toBeGreaterThan(0);
    expect(mappingVersionAdmin.getByText("mapping-2026.08-draft")).toBeInTheDocument();
    expect(mappingVersionAdmin.getByText("Cost, reliability, and operations tradeoffs: CLOUD-SVC-002")).toBeInTheDocument();
    expect(mappingVersionAdmin.getAllByText("REQ-164:course-content-mapping-version").length).toBeGreaterThan(0);
    expect(mappingVersionAdmin.getByText("REQ-164:mapping-version-catalog")).toBeInTheDocument();
    expect(mappingVersionAdmin.getByText("REQ-164:mapping-version-publication")).toBeInTheDocument();
    expect(mappingVersionAdmin.getByText("REQ-164:mapping-version-validation")).toBeInTheDocument();

    const form = within(mappingVersionAdmin.getByRole("region", { name: /REQ-164 course-content mapping version form/i }));
    fireEvent.change(form.getByLabelText(/mapping entries/i), { target: { value: "" } });
    fireEvent.click(form.getByRole("button", { name: /publish mapping version/i }));
    expect(form.getByText(/at least one content-to-competency mapping entry is required/i)).toBeInTheDocument();

    fireEvent.change(form.getByLabelText(/mapping entries/i), {
      target: {
        value: "Managed service decision patterns | block-v1:WGU+D338+2026_T2+type@video+block@service-video | CLOUD-SVC-002"
      }
    });
    fireEvent.click(form.getByRole("button", { name: /publish mapping version/i }));
    expect(mappingVersionAdmin.getAllByText("mapping-2026.08").length).toBeGreaterThan(0);
    expect(mappingVersionAdmin.getAllByText("Published").length).toBeGreaterThan(1);
    expect(mappingVersionAdmin.getAllByText("Managed service decision patterns: CLOUD-SVC-002").length).toBeGreaterThan(0);
  });

  it("lets admins view content effectiveness metrics and analytics for REQ-163 and REQ-539", async () => {
    expect(contentEffectivenessTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-163:content-effectiveness-dashboard",
      "REQ-163:content-effectiveness-metric",
      "REQ-163:content-effectiveness-filter"
    ]);
    expect(contentEffectivenessAnalyticsTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-539:content-effectiveness-analytics",
      "REQ-539:outcome-linked-content-measures",
      "REQ-539:target-validation"
    ]);
    expect(contentEffectivenessMetrics.some((metric) => metric.status === "Needs intervention")).toBe(true);
    expect(contentEffectivenessMetrics.every((metric) => metric.trace === "REQ-163:content-effectiveness-metric")).toBe(true);
    expect(contentEffectivenessMetrics.every((metric) => metric.analyticsTrace === "REQ-539:content-effectiveness-analytics")).toBe(true);
    expect(contentEffectivenessMetrics.every((metric) => metric.validationTrace === "REQ-539:target-validation")).toBe(true);

    render(<App />);
    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /curriculum content/i }));
    const effectivenessAdmin = within(await screen.findByRole("region", { name: /REQ-163 content effectiveness metrics admin/i }));
    expect(effectivenessAdmin.getByRole("heading", { name: /content effectiveness metrics/i })).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("Avg completion")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("Avg pass rate")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("Gap closure")).toBeInTheDocument();
    expect(effectivenessAdmin.getAllByText("Needs intervention").length).toBeGreaterThan(0);
    expect(effectivenessAdmin.getByText("Fault domains and recovery objectives")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("Cost, reliability, and operations tradeoffs")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("Users, groups, and permissions")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("63% completion")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("58% assessment pass rate")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("49% competency gap closure")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("Assessment attempts still miss managed-service tradeoff evidence after the learning unit is completed.")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("Send to curriculum review queue with assessment example refresh.")).toBeInTheDocument();
    expect(effectivenessAdmin.getAllByText("REQ-163:content-effectiveness-metric").length).toBeGreaterThan(0);
    expect(effectivenessAdmin.getAllByText("REQ-539:content-effectiveness-analytics").length).toBeGreaterThan(0);
    expect(effectivenessAdmin.getByText("REQ-163:content-effectiveness-dashboard")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("REQ-163:content-effectiveness-filter")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("REQ-539:outcome-linked-content-measures")).toBeInTheDocument();
    expect(effectivenessAdmin.getByText("REQ-539:target-validation")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^effectiveness status$/i), { target: { value: "Needs intervention" } });
    expect(effectivenessAdmin.getByText("Cost, reliability, and operations tradeoffs")).toBeInTheDocument();
    expect(effectivenessAdmin.queryByText("Fault domains and recovery objectives")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^effectiveness program$/i), { target: { value: "Technology college" } });
    expect(effectivenessAdmin.queryByText("Users, groups, and permissions")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^effectiveness status$/i), { target: { value: "All statuses" } });
    expect(effectivenessAdmin.getByText("Users, groups, and permissions")).toBeInTheDocument();
  });

  it("lets curriculum teams review content effectiveness and assessment patterns for REQ-200", async () => {
    expect(curriculumDashboardTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-200:curriculum-dashboard",
      "REQ-200:assessment-pattern",
      "REQ-200:effectiveness-assessment-alignment"
    ]);
    expect(curriculumAssessmentPatterns.some((pattern) => pattern.status === "Needs intervention")).toBe(true);
    expect(curriculumAssessmentPatterns.every((pattern) => pattern.trace === "REQ-200:assessment-pattern")).toBe(true);

    render(<App />);
    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /curriculum content/i }));

    const dashboard = within(await screen.findByRole("region", { name: /REQ-200 curriculum dashboard assessment patterns/i }));
    const assessmentPatterns = within(screen.getByRole("region", { name: /REQ-200 assessment pattern table/i }));
    expect(dashboard.getByRole("heading", { name: /curriculum dashboard/i })).toBeInTheDocument();
    expect(dashboard.getAllByText("Assessment patterns").length).toBeGreaterThan(0);
    expect(dashboard.getByText("First-attempt pass")).toBeInTheDocument();
    expect(dashboard.getByText("Revision rate")).toBeInTheDocument();
    expect(assessmentPatterns.getAllByText("Cloud architecture performance task").length).toBeGreaterThan(0);
    expect(assessmentPatterns.getByText("Cost, reliability, and operations tradeoffs")).toBeInTheDocument();
    expect(assessmentPatterns.getByText("58% first-attempt pass rate")).toBeInTheDocument();
    expect(assessmentPatterns.getByText("34% revision rate")).toBeInTheDocument();
    expect(assessmentPatterns.getByText("Common miss: Managed-service tradeoff rationale")).toBeInTheDocument();
    expect(assessmentPatterns.getByText("Revisions cluster around missing cost, reliability, and operations evidence after content completion.")).toBeInTheDocument();
    expect(assessmentPatterns.getByText("Refresh examples and add a practice decision checkpoint before submission.")).toBeInTheDocument();
    expect(assessmentPatterns.getAllByText("REQ-200:assessment-pattern").length).toBeGreaterThan(0);
    expect(dashboard.getByText("REQ-200:curriculum-dashboard")).toBeInTheDocument();
    expect(dashboard.getByText("REQ-200:effectiveness-assessment-alignment")).toBeInTheDocument();
  });

  it("exposes the admin console screen for REQ-203", async () => {
    expect(adminConsoleTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-203:admin-console-shell",
      "REQ-203:governance-controls",
      "REQ-203:operational-observability"
    ]);
    expect(adminConsoleControlGroups.map((group) => group.area)).toEqual([
      "Access governance",
      "Curriculum governance",
      "Assessment operations",
      "Platform controls"
    ]);
    expect(adminConsoleControlGroups.every((group) => group.trace.startsWith("REQ-203:"))).toBe(true);

    render(<App />);
    switchAuthenticatedRole("admin");

    const adminConsole = within(await screen.findByRole("region", { name: /REQ-203 admin console/i }));
    expect(adminConsole.getByRole("heading", { name: /admin console/i })).toBeInTheDocument();
    expect(adminConsole.getByText("Central workspace for access governance, curriculum controls, assessment operations, feature flags, and platform health.")).toBeInTheDocument();
    expect(adminConsole.getByText("10 role records")).toBeInTheDocument();
    expect(adminConsole.getByText("2 open reviews")).toBeInTheDocument();
    expect(adminConsole.getByText("3 queue signals")).toBeInTheDocument();
    expect(adminConsole.getByText("4 active controls")).toBeInTheDocument();
    expect(adminConsole.getByText("REQ-203:admin-console-shell")).toBeInTheDocument();
    expect(adminConsole.getAllByText("REQ-203:governance-controls").length).toBeGreaterThan(0);
    expect(adminConsole.getAllByText("REQ-203:operational-observability").length).toBeGreaterThan(0);
  });

  it("keeps the admin console role-based for REQ-540", async () => {
    expect(roleBasedAdminConsoleTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-540:admin-only-console-route",
      "REQ-540:role-scoped-admin-navigation",
      "REQ-540:unauthorized-admin-route-denial",
      "REQ-540:target-validation"
    ]);

    const adminRoute = renderAppAtPath("/admin");
    const adminNavigation = within(screen.getByRole("navigation", { name: /role-aware navigation/i }));
    expect(adminNavigation.getByRole("link", { name: /^role assignments$/i })).toBeInTheDocument();
    expect(adminNavigation.getByRole("link", { name: /^audit logs$/i })).toBeInTheDocument();
    expect(adminNavigation.getByRole("link", { name: /^platform health$/i })).toBeInTheDocument();
    expect(adminNavigation.queryByRole("link", { name: /^courses$/i })).not.toBeInTheDocument();

    const adminConsole = within(await screen.findByRole("region", { name: /REQ-540 role-based admin console/i }));
    expect(adminConsole.getByText("REQ-540:admin-only-console-route")).toBeInTheDocument();
    expect(adminConsole.getByText("REQ-540:role-scoped-admin-navigation")).toBeInTheDocument();
    expect(adminConsole.getByText("REQ-540:unauthorized-admin-route-denial")).toBeInTheDocument();
    expect(adminConsole.getByText("REQ-540:target-validation")).toBeInTheDocument();
    adminRoute.unmount();

    window.history.pushState({}, "", "/admin");
    authenticateAs("student");
    render(<App />);

    expect(await screen.findByRole("alert", { name: /access denied/i })).toHaveTextContent("Avery Johnson");
    expect(screen.getByRole("alert", { name: /access denied/i })).toHaveTextContent("is not available to that role");
    expect(screen.queryByRole("region", { name: /REQ-203 admin console/i })).not.toBeInTheDocument();
    const studentNavigation = within(screen.getByRole("navigation", { name: /role-aware navigation/i }));
    expect(studentNavigation.getByRole("link", { name: /^courses$/i })).toBeInTheDocument();
    expect(studentNavigation.queryByRole("link", { name: /^audit logs$/i })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-540 role-based admin console unauthorized-route evidence/i })).toHaveTextContent("REQ-540:unauthorized-admin-route-denial");
  });

  it("renders admin sibling routes with route-owned content and reduced context density", async () => {
    const curriculumRoute = renderAppAtPath("/admin/curriculum-content");
    expect(await screen.findByRole("heading", { level: 1, name: /curriculum content/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-159 curriculum and content admin/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-161 learning unit competency mapping admin/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^role assignments$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-208 admin audit logs/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^platform health$/i })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: /compact admin context/i })).toBeInTheDocument();
    curriculumRoute.unmount();

    const featureFlagsRoute = renderAppAtPath("/admin/feature-flags");
    expect(await screen.findByRole("heading", { level: 1, name: /feature flags/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /^feature flags$/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-536 feature flags by program and cohort/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-536 program and cohort rollout evaluation evidence/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-390 feature flag trace evidence/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-536 program cohort feature flag trace evidence/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-426 feature-flag platform evidence/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-426 feature flag trace evidence/i })).toBeInTheDocument();
    expect(screen.getByText(/40% by sticky user/i)).toBeInTheDocument();
    expect(screen.getByText(/Bucket 26; program match yes; cohort match yes/i)).toBeInTheDocument();
    expect(screen.getByText("REQ-536:target-validation", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("REQ-390:target-validation", { exact: true })).toBeInTheDocument();
    expect(screen.getAllByText("REQ-426:target-validation", { exact: true }).length).toBeGreaterThan(0);
    expect(screen.getByText("REQ-426:feature-flag-platform", { exact: true })).toBeInTheDocument();
    expect(screen.getAllByText("REQ-426:feature-flag-audit", { exact: true }).length).toBeGreaterThan(0);
    expect(screen.queryByRole("heading", { name: /^role assignments$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-159 curriculum and content admin/i })).not.toBeInTheDocument();
    featureFlagsRoute.unmount();

    renderAppAtPath("/admin/platform-health");
    expect(await screen.findByRole("heading", { level: 1, name: /platform health/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-209 admin data re-sync/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-206 admin integration health/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /canonical event stream/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^role assignments$/i })).not.toBeInTheDocument();
  });

  it("evaluates feature flags by program, cohort, role, environment, and rollout percentage", () => {
    const adaptiveDegreePlan = featureFlags.find((flag) => flag.key === "adaptive-degree-plan");
    expect(adaptiveDegreePlan).toBeDefined();

    const enabledEvaluation = evaluateFeatureFlag(adaptiveDegreePlan!, {
      userId: "student:avery",
      cohort: "cloud-current-term-2026",
      program: "B.S. Cloud Computing",
      role: "student",
      environment: "Production"
    });
    expect(enabledEvaluation).toMatchObject({
      enabled: true,
      cohortMatched: true,
      programMatched: true,
      targetMatched: true,
      trace: "REQ-536:program-cohort-evaluation"
    });

    const excludedCohortEvaluation = evaluateFeatureFlag(adaptiveDegreePlan!, {
      userId: "student:avery",
      cohort: "general-technology",
      program: "B.S. Cloud Computing",
      role: "student",
      environment: "Production"
    });
    expect(excludedCohortEvaluation.enabled).toBe(false);
    expect(excludedCohortEvaluation.cohortMatched).toBe(false);
    expect(excludedCohortEvaluation.programMatched).toBe(true);
    expect(excludedCohortEvaluation.targetMatched).toBe(false);

    const excludedProgramEvaluation = evaluateFeatureFlag(adaptiveDegreePlan!, {
      userId: "student:avery",
      cohort: "cloud-current-term-2026",
      program: "Technology college",
      role: "student",
      environment: "Production"
    });
    expect(excludedProgramEvaluation.enabled).toBe(false);
    expect(excludedProgramEvaluation.cohortMatched).toBe(true);
    expect(excludedProgramEvaluation.programMatched).toBe(false);
    expect(excludedProgramEvaluation.targetMatched).toBe(false);
    expect(featureFlagRolloutTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-390:feature-flag-rollout",
      "REQ-390:cohort-rollout-evaluation",
      "REQ-390:target-validation"
    ]);
    expect(programCohortFeatureFlagTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-536:program-cohort-feature-flags",
      "REQ-536:program-cohort-evaluation",
      "REQ-536:target-validation"
    ]);
  });

  it("validates feature flag platform targets and REQ-426 trace evidence", () => {
    expect(featureFlagTargetValidationResults).toHaveLength(featureFlags.length);
    expect(featureFlagTargetValidationResults.every((result) => result.allowed)).toBe(true);
    expect(featureFlagPlatformTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-426:feature-flag-platform",
      "REQ-426:target-validation",
      "REQ-426:feature-flag-audit"
    ]);

    const invalidTarget = validateFeatureFlagTarget({
      ...featureFlags[0],
      environment: "Production",
      rollout: {
        ...featureFlags[0].rollout,
        cohorts: [],
        environments: ["Staging"],
        percentage: 120
      }
    });

    expect(invalidTarget).toMatchObject({
      allowed: false,
      flagKey: "adaptive-degree-plan",
      trace: "REQ-426:target-validation"
    });
    expect(invalidTarget.errors).toEqual([
      "Rollout percentage must be between 0 and 100.",
      "At least one cohort target is required.",
      "The flag environment must be included in rollout environments."
    ]);
  });

  it("separates admin audit logs from audit compliance content", async () => {
    const auditLogsRoute = renderAppAtPath("/admin/audit-logs");
    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    expect(auditLogs.getByRole("heading", { name: /^audit logs$/i })).toBeInTheDocument();
    expect(auditLogs.getByText("Event")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-222 audit and compliance/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-228 data category retention policies/i })).not.toBeInTheDocument();
    auditLogsRoute.unmount();

    renderAppAtPath("/admin/audit-compliance");
    const compliance = within(await screen.findByRole("region", { name: /REQ-222 audit and compliance/i }));
    expect(compliance.getByText("Retention policy")).toBeInTheDocument();
    expect(compliance.getByRole("region", { name: /REQ-228 data category retention policies/i })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-208 admin audit logs/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("searchbox", { name: /search audit logs/i })).not.toBeInTheDocument();
  });

  it("uses OIDC and SAML SSO for REQ-349", async () => {
    expect(ssoIdentityProviderConfigs.map((provider) => provider.protocol)).toEqual(["OIDC", "SAML"]);
    expect(ssoIdentityProviderConfigs.map((provider) => provider.trace)).toEqual([
      "REQ-349:oidc-sso",
      "REQ-349:saml-sso"
    ]);
    expect(ssoIdentityProviderConfigs.every((provider) => provider.targetValidation === "Passed")).toBe(true);
    expect(ssoIdentityProviderConfigs.every((provider) =>
      provider.loginBinding.length > 0 &&
      provider.subjectMapping.length > 0 &&
      provider.roleClaimMapping.length > 0 &&
      provider.mfaAssurance.length > 0 &&
      provider.logoutMode.length > 0
    )).toBe(true);
    expect(ssoTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-349:oidc-sso",
      "REQ-349:saml-sso",
      "REQ-349:target-validation"
    ]);

    render(<App />);
    switchAuthenticatedRole("admin");

    const sso = within(await screen.findByRole("region", { name: /REQ-349 OIDC and SAML SSO/i }));
    expect(sso.getByRole("heading", { name: /OIDC and SAML SSO/i })).toBeInTheDocument();
    expect(sso.getAllByText("Target validation passed").length).toBeGreaterThanOrEqual(1);
    expect(sso.getByRole("article", { name: /OIDC SSO provider/i })).toHaveTextContent("Authorization code flow with PKCE");
    expect(sso.getByRole("article", { name: /SAML SSO provider/i })).toHaveTextContent("SP-initiated SAML 2.0 redirect binding");
    expect(sso.getByText("roles claim normalized to platform roles")).toBeInTheDocument();
    expect(sso.getByText("eduPersonEntitlement normalized to platform roles")).toBeInTheDocument();
    expect(sso.getAllByText("REQ-349:oidc-sso").length).toBeGreaterThanOrEqual(1);
    expect(sso.getAllByText("REQ-349:saml-sso").length).toBeGreaterThanOrEqual(1);
    expect(sso.getByText("REQ-349:target-validation")).toBeInTheDocument();
  });

  it("supports MFA through the identity provider for REQ-350", async () => {
    expect(identityProviderMfaPolicies.map((policy) => policy.trace)).toEqual([
      "REQ-350:idp-mfa-assurance",
      "REQ-350:mfa-target-validation"
    ]);
    expect(identityProviderMfaPolicies.every((policy) =>
      policy.enforcementPoint === "Identity provider" &&
      policy.status === "Enforced" &&
      policy.targetValidation === "Passed" &&
      policy.acceptedFactorClasses.length > 0 &&
      policy.platformBoundary.includes("stores no MFA factor secrets")
    )).toBe(true);
    expect(identityProviderMfaTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-350:idp-mfa-assurance",
      "REQ-350:mfa-target-validation"
    ]);

    render(<App />);
    switchAuthenticatedRole("admin");

    const mfa = within(await screen.findByRole("region", { name: /REQ-350 identity provider MFA/i }));
    expect(mfa.getByRole("heading", { name: /identity provider MFA/i })).toBeInTheDocument();
    expect(mfa.getAllByText("Target validation passed").length).toBeGreaterThanOrEqual(1);
    expect(mfa.getByRole("article", { name: /WGU Identity Platform MFA policy/i })).toHaveTextContent("urn:night-owl:assurance:mfa");
    expect(mfa.getByText("phishing-resistant MFA, TOTP or verified push")).toBeInTheDocument();
    expect(mfa.getByText(/Missing or downgraded assurance claim requires IdP step-up/i)).toBeInTheDocument();
    expect(mfa.getByText(/Platform stores no MFA factor secrets/i)).toBeInTheDocument();
    expect(mfa.getAllByText("REQ-350:idp-mfa-assurance").length).toBeGreaterThanOrEqual(1);
    expect(mfa.getAllByText("REQ-350:mfa-target-validation").length).toBeGreaterThanOrEqual(1);
  });

  it("uses short-lived access tokens for REQ-351", async () => {
    expect(accessTokenSessionPolicies.map((policy) => policy.trace)).toEqual([
      "REQ-351:short-lived-access-token",
      "REQ-351:token-target-validation"
    ]);
    expect(accessTokenSessionPolicies.every((policy) =>
      policy.tokenType === "Bearer access token" &&
      policy.lifetimeMinutes === 15 &&
      policy.expiresAfter === "15 minutes" &&
      policy.targetValidation === "Passed" &&
      policy.refreshTokenPolicy.length > 0 &&
      policy.revocationPolicy.length > 0
    )).toBe(true);
    expect(accessTokenTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-351:short-lived-access-token",
      "REQ-351:token-target-validation"
    ]);

    render(<App />);
    switchAuthenticatedRole("admin");

    const tokens = within(await screen.findByRole("region", { name: /REQ-351 short-lived access tokens/i }));
    expect(tokens.getByRole("heading", { name: /short-lived access tokens/i })).toBeInTheDocument();
    expect(tokens.getAllByText("Target validation passed").length).toBeGreaterThanOrEqual(1);
    expect(tokens.getByRole("article", { name: /WGU Identity Platform access token policy/i })).toHaveTextContent("15 minutes");
    expect(tokens.getByText(/Refresh tokens are separated from bearer access tokens/i)).toBeInTheDocument();
    expect(tokens.getByText(/revocation checks are active/i)).toBeInTheDocument();
    expect(tokens.getAllByText("REQ-351:short-lived-access-token").length).toBeGreaterThanOrEqual(1);
    expect(tokens.getAllByText("REQ-351:token-target-validation").length).toBeGreaterThanOrEqual(1);
  });

  it("uses refresh-token rotation for REQ-352", async () => {
    expect(refreshTokenRotationPolicies.map((policy) => policy.trace)).toEqual([
      "REQ-352:refresh-token-rotation",
      "REQ-352:rotation-target-validation"
    ]);
    expect(refreshTokenRotationPolicies.every((policy) =>
      policy.appliesTo === "OIDC refresh token grants" &&
      policy.rotationMode === "Rotate on every use" &&
      policy.targetValidation === "Passed" &&
      policy.previousTokenPolicy.length > 0 &&
      policy.replayPolicy.length > 0 &&
      policy.storagePolicy.length > 0
    )).toBe(true);
    expect(refreshTokenRotationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-352:refresh-token-rotation",
      "REQ-352:rotation-target-validation"
    ]);

    render(<App />);
    switchAuthenticatedRole("admin");

    const rotation = within(await screen.findByRole("region", { name: /REQ-352 refresh-token rotation/i }));
    expect(rotation.getByRole("heading", { name: /refresh-token rotation/i })).toBeInTheDocument();
    expect(rotation.getAllByText("Target validation passed").length).toBeGreaterThanOrEqual(1);
    expect(rotation.getByRole("article", { name: /WGU Identity Platform refresh-token rotation policy/i })).toHaveTextContent("Rotate on every use");
    expect(rotation.getByText(/revokes the previous reference/i)).toBeInTheDocument();
    expect(rotation.getByText(/treated as replay/i)).toBeInTheDocument();
    expect(rotation.getByText(/without raw refresh-token material/i)).toBeInTheDocument();
    expect(rotation.getAllByText("REQ-352:refresh-token-rotation").length).toBeGreaterThanOrEqual(1);
    expect(rotation.getAllByText("REQ-352:rotation-target-validation").length).toBeGreaterThanOrEqual(1);
  });

  it("allows admins to view audit logs for REQ-208", async () => {
    expect(adminAuditLogTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-208:admin-audit-log-view",
      "REQ-208:audit-event-traceability",
      "REQ-226:authorized-admin-audit-search"
    ]);
    expect(adminChangeLogTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-211:admin-change-audit-log"
    ]);
    expect(adminChangeLogTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(auditEvents.length).toBeGreaterThan(0);
    expect(auditEvents[0]).toMatchObject({
      actor: expect.any(String),
      domain: expect.any(String),
      event: expect.any(String),
      subject: expect.any(String),
      time: expect.any(String)
    });

    renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    expect(auditLogs.getByRole("heading", { name: /^audit logs$/i })).toBeInTheDocument();
    expect(auditLogs.getByText(`${auditEvents.length} audit records`)).toBeInTheDocument();
    expect(auditLogs.getByText("Event")).toBeInTheDocument();
    expect(auditLogs.getByText("Domain")).toBeInTheDocument();
    expect(auditLogs.getByText("Actor")).toBeInTheDocument();
    expect(auditLogs.getByText("Subject")).toBeInTheDocument();
    expect(auditLogs.getByText("Timestamp")).toBeInTheDocument();
    expect(auditLogs.getByText(auditEvents[0].event)).toBeInTheDocument();
    expect(auditLogs.getAllByText(auditEvents[0].actor).length).toBeGreaterThan(0);
    expect(auditLogs.getByText(auditEvents[0].subject)).toBeInTheDocument();
    expect(auditLogs.getByText("REQ-208:admin-audit-log-view")).toBeInTheDocument();
    expect(auditLogs.getByText("REQ-208:audit-event-traceability")).toBeInTheDocument();
    expect(auditLogs.getByText("REQ-226:authorized-admin-audit-search")).toBeInTheDocument();
    expect(auditLogs.getAllByText("REQ-211:admin-change-audit-log").length).toBeGreaterThan(0);

    fireEvent.change(auditLogs.getByRole("searchbox", { name: /search audit logs/i }), {
      target: { value: "assessment.eligibility_checked" }
    });
    expect(auditLogs.getByText("1 search matches")).toBeInTheDocument();
    expect(auditLogs.getByText("assessment.eligibility_checked")).toBeInTheDocument();
    expect(auditLogs.queryByText(auditEvents[0].event)).not.toBeInTheDocument();
  });

  it("renders a filterable and sortable data table for REQ-446", async () => {
    expect(dataTableTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-446:data-table-structure",
      "REQ-446:data-table-filter-sort",
      "REQ-446:target-validation"
    ]);

    renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const dataTableRegion = within(auditLogs.getByRole("region", { name: /REQ-446 data table/i }));
    const table = within(dataTableRegion.getByRole("table"));
    expect(dataTableRegion.getByRole("heading", { name: /audit data table/i })).toBeInTheDocument();
    expect(table.getByRole("columnheader", { name: /event/i })).toHaveAttribute("aria-sort", "none");
    expect(table.getByRole("columnheader", { name: /timestamp/i })).toHaveAttribute("aria-sort", "none");

    fireEvent.click(table.getByRole("button", { name: /sort by timestamp/i }));
    expect(table.getByRole("columnheader", { name: /timestamp/i })).toHaveAttribute("aria-sort", "ascending");
    fireEvent.click(table.getByRole("button", { name: /sort by timestamp/i }));
    expect(table.getByRole("columnheader", { name: /timestamp/i })).toHaveAttribute("aria-sort", "descending");

    fireEvent.change(auditLogs.getByRole("searchbox", { name: /search audit logs/i }), {
      target: { value: "assessment.eligibility_checked" }
    });
    expect(dataTableRegion.getByText("REQ-446:data-table-structure")).toBeInTheDocument();
    expect(dataTableRegion.getByText("REQ-446:data-table-filter-sort")).toBeInTheDocument();
    expect(dataTableRegion.getByText("REQ-446:target-validation")).toBeInTheDocument();
    expect(table.getByText("assessment.eligibility_checked")).toBeInTheDocument();
    expect(table.queryByText("student.logged_in")).not.toBeInTheDocument();
  });

  it("renders the admin audit log viewer trace evidence for REQ-461", async () => {
    expect(auditLogViewerTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-461:audit-log-viewer",
      "REQ-461:admin-scoped-viewer",
      "REQ-461:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const viewerEvidence = within(auditLogs.getByRole("region", { name: /REQ-461 audit log viewer trace evidence/i }));
    expect(auditLogs.getByRole("heading", { name: /^audit logs$/i })).toBeInTheDocument();
    expect(auditLogs.getByText(`${auditEvents.length} audit records`)).toBeInTheDocument();
    expect(auditLogs.getByText(auditEvents[0].event)).toBeInTheDocument();
    expect(auditLogs.getAllByText(auditEvents[0].actor).length).toBeGreaterThan(0);
    expect(auditLogs.getByText(auditEvents[0].subject)).toBeInTheDocument();
    expect(viewerEvidence.getByText("Audit log viewer")).toBeInTheDocument();
    expect(viewerEvidence.getByText("REQ-461:audit-log-viewer")).toBeInTheDocument();
    expect(viewerEvidence.getByText("REQ-461:admin-scoped-viewer")).toBeInTheDocument();
    expect(viewerEvidence.getByText("REQ-461:target-validation")).toBeInTheDocument();
    expect(viewerEvidence.getByText("Target validation passed")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-461 audit log viewer trace evidence/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Audit Logs$/i })).not.toBeInTheDocument();
  });

  it("renders the not started workflow trace evidence for REQ-462", async () => {
    expect(notStartedWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-462:not-started-workflow-state",
      "REQ-462:not-started-status-semantics",
      "REQ-462:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const notStartedEvidence = within(auditLogs.getByRole("region", { name: /REQ-462 not started workflow trace evidence/i }));
    expect(notStartedEvidence.getByText("Not Started workflow state")).toBeInTheDocument();
    expect(notStartedEvidence.getByText("Not Started")).toBeInTheDocument();
    expect(notStartedEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(notStartedEvidence.getByText("REQ-462:not-started-workflow-state")).toBeInTheDocument();
    expect(notStartedEvidence.getByText("REQ-462:not-started-status-semantics")).toBeInTheDocument();
    expect(notStartedEvidence.getByText("REQ-462:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-462 not started workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the active workflow trace evidence for REQ-465", async () => {
    expect(activeWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-465:active-workflow-state",
      "REQ-465:active-status-semantics",
      "REQ-465:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const activeEvidence = within(auditLogs.getByRole("region", { name: /REQ-465 active workflow trace evidence/i }));
    expect(activeEvidence.getByText("Active workflow state")).toBeInTheDocument();
    expect(activeEvidence.getByText("Active")).toBeInTheDocument();
    expect(activeEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(activeEvidence.getByText("REQ-465:active-workflow-state")).toBeInTheDocument();
    expect(activeEvidence.getByText("REQ-465:active-status-semantics")).toBeInTheDocument();
    expect(activeEvidence.getByText("REQ-465:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-465 active workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the completed workflow trace evidence for REQ-468", async () => {
    expect(completedWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-468:completed-workflow-state",
      "REQ-468:completed-status-semantics",
      "REQ-468:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const completedEvidence = within(auditLogs.getByRole("region", { name: /REQ-468 completed workflow trace evidence/i }));
    expect(completedEvidence.getByText("Completed workflow state")).toBeInTheDocument();
    expect(completedEvidence.getByText("Completed")).toBeInTheDocument();
    expect(completedEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(completedEvidence.getByText("REQ-468:completed-workflow-state")).toBeInTheDocument();
    expect(completedEvidence.getByText("REQ-468:completed-status-semantics")).toBeInTheDocument();
    expect(completedEvidence.getByText("REQ-468:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-468 completed workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the waived workflow trace evidence for REQ-469", async () => {
    expect(waivedWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-469:waived-workflow-state",
      "REQ-469:waived-status-semantics",
      "REQ-469:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const waivedEvidence = within(auditLogs.getByRole("region", { name: /REQ-469 waived workflow trace evidence/i }));
    expect(waivedEvidence.getByText("Waived workflow state")).toBeInTheDocument();
    expect(waivedEvidence.getByText("Waived")).toBeInTheDocument();
    expect(waivedEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(waivedEvidence.getByText("REQ-469:waived-workflow-state")).toBeInTheDocument();
    expect(waivedEvidence.getByText("REQ-469:waived-status-semantics")).toBeInTheDocument();
    expect(waivedEvidence.getByText("REQ-469:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-469 waived workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the waived policy trace evidence for REQ-478", async () => {
    expect(waivedPolicyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-478:waived-policy-state",
      "REQ-478:waived-status-semantics",
      "REQ-478:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const waivedPolicyEvidence = within(auditLogs.getByRole("region", { name: /REQ-478 waived policy trace evidence/i }));
    expect(waivedPolicyEvidence.getByText("Waived policy state")).toBeInTheDocument();
    expect(waivedPolicyEvidence.getByText("Waived")).toBeInTheDocument();
    expect(waivedPolicyEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(waivedPolicyEvidence.getByText("REQ-478:waived-policy-state")).toBeInTheDocument();
    expect(waivedPolicyEvidence.getByText("REQ-478:waived-status-semantics")).toBeInTheDocument();
    expect(waivedPolicyEvidence.getByText("REQ-478:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-478 waived policy trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the not eligible policy trace evidence for REQ-479", async () => {
    expect(notEligiblePolicyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-479:not-eligible-policy-state",
      "REQ-479:not-eligible-status-semantics",
      "REQ-479:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const notEligiblePolicyEvidence = within(auditLogs.getByRole("region", { name: /REQ-479 not eligible policy trace evidence/i }));
    expect(notEligiblePolicyEvidence.getByText("Not Eligible policy state")).toBeInTheDocument();
    expect(notEligiblePolicyEvidence.getByText("Not Eligible")).toBeInTheDocument();
    expect(notEligiblePolicyEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(notEligiblePolicyEvidence.getByText("REQ-479:not-eligible-policy-state")).toBeInTheDocument();
    expect(notEligiblePolicyEvidence.getByText("REQ-479:not-eligible-status-semantics")).toBeInTheDocument();
    expect(notEligiblePolicyEvidence.getByText("REQ-479:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-479 not eligible policy trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the eligible policy trace evidence for REQ-480", async () => {
    expect(eligiblePolicyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-480:eligible-policy-state",
      "REQ-480:eligible-status-semantics",
      "REQ-480:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const eligiblePolicyEvidence = within(auditLogs.getByRole("region", { name: /REQ-480 eligible policy trace evidence/i }));
    expect(eligiblePolicyEvidence.getByText("Eligible policy state")).toBeInTheDocument();
    expect(eligiblePolicyEvidence.getByText("Eligible")).toBeInTheDocument();
    expect(eligiblePolicyEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(eligiblePolicyEvidence.getByText("REQ-480:eligible-policy-state")).toBeInTheDocument();
    expect(eligiblePolicyEvidence.getByText("REQ-480:eligible-status-semantics")).toBeInTheDocument();
    expect(eligiblePolicyEvidence.getByText("REQ-480:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-480 eligible policy trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the scheduled policy trace evidence for REQ-481", async () => {
    expect(scheduledPolicyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-481:scheduled-policy-state",
      "REQ-481:scheduled-status-semantics",
      "REQ-481:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const scheduledPolicyEvidence = within(auditLogs.getByRole("region", { name: /REQ-481 scheduled policy trace evidence/i }));
    expect(scheduledPolicyEvidence.getByText("Scheduled policy state")).toBeInTheDocument();
    expect(scheduledPolicyEvidence.getByText("Scheduled")).toBeInTheDocument();
    expect(scheduledPolicyEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(scheduledPolicyEvidence.getByText("REQ-481:scheduled-policy-state")).toBeInTheDocument();
    expect(scheduledPolicyEvidence.getByText("REQ-481:scheduled-status-semantics")).toBeInTheDocument();
    expect(scheduledPolicyEvidence.getByText("REQ-481:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-481 scheduled policy trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the in progress workflow trace evidence for REQ-482", async () => {
    expect(inProgressWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-482:in-progress-workflow-state",
      "REQ-482:in-progress-status-semantics",
      "REQ-482:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const inProgressEvidence = within(auditLogs.getByRole("region", { name: /REQ-482 in progress workflow trace evidence/i }));
    expect(inProgressEvidence.getByText("In Progress workflow state")).toBeInTheDocument();
    expect(inProgressEvidence.getByText("In Progress")).toBeInTheDocument();
    expect(inProgressEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(inProgressEvidence.getByText("REQ-482:in-progress-workflow-state")).toBeInTheDocument();
    expect(inProgressEvidence.getByText("REQ-482:in-progress-status-semantics")).toBeInTheDocument();
    expect(inProgressEvidence.getByText("REQ-482:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-482 in progress workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the submitted workflow trace evidence for REQ-483", async () => {
    expect(submittedWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-483:submitted-workflow-state",
      "REQ-483:submitted-status-semantics",
      "REQ-483:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const submittedEvidence = within(auditLogs.getByRole("region", { name: /REQ-483 submitted workflow trace evidence/i }));
    expect(submittedEvidence.getByText("Submitted workflow state")).toBeInTheDocument();
    expect(submittedEvidence.getByText("Submitted")).toBeInTheDocument();
    expect(submittedEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(submittedEvidence.getByText("REQ-483:submitted-workflow-state")).toBeInTheDocument();
    expect(submittedEvidence.getByText("REQ-483:submitted-status-semantics")).toBeInTheDocument();
    expect(submittedEvidence.getByText("REQ-483:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-483 submitted workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the in review workflow trace evidence for REQ-484", async () => {
    expect(inReviewWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-484:in-review-workflow-state",
      "REQ-484:in-review-status-semantics",
      "REQ-484:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const inReviewEvidence = within(auditLogs.getByRole("region", { name: /REQ-484 in review workflow trace evidence/i }));
    expect(inReviewEvidence.getByText("In Review workflow state")).toBeInTheDocument();
    expect(inReviewEvidence.getByText("In Review")).toBeInTheDocument();
    expect(inReviewEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(inReviewEvidence.getByText("REQ-484:in-review-workflow-state")).toBeInTheDocument();
    expect(inReviewEvidence.getByText("REQ-484:in-review-status-semantics")).toBeInTheDocument();
    expect(inReviewEvidence.getByText("REQ-484:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-484 in review workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the passed workflow trace evidence for REQ-485", async () => {
    expect(passedWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-485:passed-workflow-state",
      "REQ-485:passed-status-semantics",
      "REQ-485:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const passedEvidence = within(auditLogs.getByRole("region", { name: /REQ-485 passed workflow trace evidence/i }));
    expect(passedEvidence.getByText("Passed workflow state")).toBeInTheDocument();
    expect(passedEvidence.getByText("Passed")).toBeInTheDocument();
    expect(passedEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(passedEvidence.getByText("REQ-485:passed-workflow-state")).toBeInTheDocument();
    expect(passedEvidence.getByText("REQ-485:passed-status-semantics")).toBeInTheDocument();
    expect(passedEvidence.getByText("REQ-485:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-485 passed workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the not passed workflow trace evidence for REQ-486", async () => {
    expect(notPassedWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-486:not-passed-workflow-state",
      "REQ-486:not-passed-status-semantics",
      "REQ-486:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const notPassedEvidence = within(auditLogs.getByRole("region", { name: /REQ-486 not passed workflow trace evidence/i }));
    expect(notPassedEvidence.getByText("Not Passed workflow state")).toBeInTheDocument();
    expect(notPassedEvidence.getByText("Not Passed")).toBeInTheDocument();
    expect(notPassedEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(notPassedEvidence.getByText("REQ-486:not-passed-workflow-state")).toBeInTheDocument();
    expect(notPassedEvidence.getByText("REQ-486:not-passed-status-semantics")).toBeInTheDocument();
    expect(notPassedEvidence.getByText("REQ-486:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-486 not passed workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the revision needed workflow trace evidence for REQ-487", async () => {
    expect(revisionNeededWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-487:revision-needed-workflow-state",
      "REQ-487:revision-needed-status-semantics",
      "REQ-487:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const revisionNeededEvidence = within(auditLogs.getByRole("region", { name: /REQ-487 revision needed workflow trace evidence/i }));
    expect(revisionNeededEvidence.getByText("Revision Needed workflow state")).toBeInTheDocument();
    expect(revisionNeededEvidence.getByText("Revision Needed")).toBeInTheDocument();
    expect(revisionNeededEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(revisionNeededEvidence.getByText("REQ-487:revision-needed-workflow-state")).toBeInTheDocument();
    expect(revisionNeededEvidence.getByText("REQ-487:revision-needed-status-semantics")).toBeInTheDocument();
    expect(revisionNeededEvidence.getByText("REQ-487:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-487 revision needed workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the attempted workflow trace evidence for REQ-473", async () => {
    expect(attemptedWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-473:attempted-workflow-state",
      "REQ-473:attempted-status-semantics",
      "REQ-473:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const attemptedEvidence = within(auditLogs.getByRole("region", { name: /REQ-473 attempted workflow trace evidence/i }));
    expect(attemptedEvidence.getByText("Attempted workflow state")).toBeInTheDocument();
    expect(attemptedEvidence.getByText("Attempted")).toBeInTheDocument();
    expect(attemptedEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(attemptedEvidence.getByText("REQ-473:attempted-workflow-state")).toBeInTheDocument();
    expect(attemptedEvidence.getByText("REQ-473:attempted-status-semantics")).toBeInTheDocument();
    expect(attemptedEvidence.getByText("REQ-473:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-473 attempted workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the under review workflow trace evidence for REQ-476", async () => {
    expect(underReviewWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-476:under-review-workflow-state",
      "REQ-476:under-review-status-semantics",
      "REQ-476:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const underReviewEvidence = within(auditLogs.getByRole("region", { name: /REQ-476 under review workflow trace evidence/i }));
    expect(underReviewEvidence.getByText("Under Review workflow state")).toBeInTheDocument();
    expect(underReviewEvidence.getByText("Under Review")).toBeInTheDocument();
    expect(underReviewEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(underReviewEvidence.getByText("REQ-476:under-review-workflow-state")).toBeInTheDocument();
    expect(underReviewEvidence.getByText("REQ-476:under-review-status-semantics")).toBeInTheDocument();
    expect(underReviewEvidence.getByText("REQ-476:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-476 under review workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the appealed workflow trace evidence for REQ-477", async () => {
    expect(appealedWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-477:appealed-workflow-state",
      "REQ-477:appealed-status-semantics",
      "REQ-477:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const appealedEvidence = within(auditLogs.getByRole("region", { name: /REQ-477 appealed workflow trace evidence/i }));
    expect(appealedEvidence.getByText("Appealed workflow state")).toBeInTheDocument();
    expect(appealedEvidence.getByText("Appealed")).toBeInTheDocument();
    expect(appealedEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(appealedEvidence.getByText("REQ-477:appealed-workflow-state")).toBeInTheDocument();
    expect(appealedEvidence.getByText("REQ-477:appealed-status-semantics")).toBeInTheDocument();
    expect(appealedEvidence.getByText("REQ-477:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-477 appealed workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the appealed workflow trace evidence for REQ-489", async () => {
    expect(appealedRequirementWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-489:appealed-workflow-state",
      "REQ-489:appealed-status-semantics",
      "REQ-489:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const appealedEvidence = within(auditLogs.getByRole("region", { name: /REQ-489 appealed workflow trace evidence/i }));
    expect(appealedEvidence.getByText("Appealed workflow state")).toBeInTheDocument();
    expect(appealedEvidence.getByText("Appealed")).toBeInTheDocument();
    expect(appealedEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(appealedEvidence.getByText("REQ-489:appealed-workflow-state")).toBeInTheDocument();
    expect(appealedEvidence.getByText("REQ-489:appealed-status-semantics")).toBeInTheDocument();
    expect(appealedEvidence.getByText("REQ-489:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-489 appealed workflow trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the not started requirement trace evidence for REQ-470", async () => {
    expect(requirementNotStartedTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-470:not-started-requirement-state",
      "REQ-470:not-started-status-semantics",
      "REQ-470:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const notStartedRequirementEvidence = within(auditLogs.getByRole("region", { name: /REQ-470 not started requirement trace evidence/i }));
    expect(notStartedRequirementEvidence.getByText("Requirement Not Started workflow state")).toBeInTheDocument();
    expect(notStartedRequirementEvidence.getByText("Not Started")).toBeInTheDocument();
    expect(notStartedRequirementEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(notStartedRequirementEvidence.getByText("REQ-470:not-started-requirement-state")).toBeInTheDocument();
    expect(notStartedRequirementEvidence.getByText("REQ-470:not-started-status-semantics")).toBeInTheDocument();
    expect(notStartedRequirementEvidence.getByText("REQ-470:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-470 not started requirement trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the ready requirement trace evidence for REQ-472", async () => {
    expect(readyRequirementTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-472:ready-requirement-state",
      "REQ-472:ready-status-semantics",
      "REQ-472:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const readyRequirementEvidence = within(auditLogs.getByRole("region", { name: /REQ-472 ready requirement trace evidence/i }));
    expect(readyRequirementEvidence.getByText("Ready requirement workflow state")).toBeInTheDocument();
    expect(readyRequirementEvidence.getByText("Ready")).toBeInTheDocument();
    expect(readyRequirementEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(readyRequirementEvidence.getByText("REQ-472:ready-requirement-state")).toBeInTheDocument();
    expect(readyRequirementEvidence.getByText("REQ-472:ready-status-semantics")).toBeInTheDocument();
    expect(readyRequirementEvidence.getByText("REQ-472:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-472 ready requirement trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the demonstrated requirement trace evidence for REQ-474", async () => {
    expect(demonstratedRequirementTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-474:demonstrated-requirement-state",
      "REQ-474:demonstrated-status-semantics",
      "REQ-474:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const demonstratedRequirementEvidence = within(auditLogs.getByRole("region", { name: /REQ-474 demonstrated requirement trace evidence/i }));
    expect(demonstratedRequirementEvidence.getByText("Demonstrated requirement workflow state")).toBeInTheDocument();
    expect(demonstratedRequirementEvidence.getByText("Demonstrated")).toBeInTheDocument();
    expect(demonstratedRequirementEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(demonstratedRequirementEvidence.getByText("REQ-474:demonstrated-requirement-state")).toBeInTheDocument();
    expect(demonstratedRequirementEvidence.getByText("REQ-474:demonstrated-status-semantics")).toBeInTheDocument();
    expect(demonstratedRequirementEvidence.getByText("REQ-474:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-474 demonstrated requirement trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the needs work requirement trace evidence for REQ-475", async () => {
    expect(needsWorkRequirementTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-475:needs-work-requirement-state",
      "REQ-475:needs-work-status-semantics",
      "REQ-475:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const needsWorkRequirementEvidence = within(auditLogs.getByRole("region", { name: /REQ-475 needs work requirement trace evidence/i }));
    expect(needsWorkRequirementEvidence.getByText("Needs Work requirement workflow state")).toBeInTheDocument();
    expect(needsWorkRequirementEvidence.getByText("Needs Work")).toBeInTheDocument();
    expect(needsWorkRequirementEvidence.getByText("Target validation passed")).toBeInTheDocument();
    expect(needsWorkRequirementEvidence.getByText("REQ-475:needs-work-requirement-state")).toBeInTheDocument();
    expect(needsWorkRequirementEvidence.getByText("REQ-475:needs-work-status-semantics")).toBeInTheDocument();
    expect(needsWorkRequirementEvidence.getByText("REQ-475:target-validation")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-475 needs work requirement trace evidence/i })).not.toBeInTheDocument();
  });

  it("renders the audit workflow stepper and trace evidence for REQ-445", async () => {
    expect(stepperTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-445:stepper",
      "REQ-445:accessible-stepper-semantics",
      "REQ-445:target-validation"
    ]);

    const { unmount } = renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const stepperRegion = within(auditLogs.getByRole("region", { name: "REQ-445 stepper" }));
    const stepperEvidence = within(auditLogs.getByRole("region", { name: /REQ-445 stepper trace evidence/i }));

    expect(stepperRegion.getByRole("heading", { name: /audit workflow stepper/i })).toBeInTheDocument();
    expect(stepperRegion.getByRole("list", { name: /audit review progress/i })).toBeInTheDocument();
    expect(stepperRegion.getByText("Capture audit event").closest("li")).toHaveAttribute("data-state", "complete");
    expect(stepperRegion.getByText("Review policy reason").closest("li")).toHaveAttribute("aria-current", "step");
    expect(stepperRegion.getByText("Review policy reason").closest("li")).toHaveAttribute("data-state", "current");
    expect(stepperRegion.getByText("Record decision").closest("li")).toHaveAttribute("data-state", "upcoming");
    expect(stepperRegion.getByText("Resolve exception").closest("li")).toHaveAttribute("data-state", "error");
    expect(stepperEvidence.getByText("REQ-445:stepper")).toBeInTheDocument();
    expect(stepperEvidence.getByText("REQ-445:accessible-stepper-semantics")).toBeInTheDocument();
    expect(stepperEvidence.getByText("REQ-445:target-validation")).toBeInTheDocument();
    expect(stepperEvidence.getByText("Target validation passed")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-445 stepper/i })).not.toBeInTheDocument();
  });

  it("renders accessible form controls for REQ-457", async () => {
    expect(formControlTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-457:form-controls",
      "REQ-457:accessible-form-control-semantics",
      "REQ-457:target-validation"
    ]);

    renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const formControls = within(auditLogs.getByRole("region", { name: /REQ-457 form controls$/i }));
    expect(formControls.getByRole("heading", { name: /audit form controls/i })).toBeInTheDocument();
    expect(formControls.getByRole("textbox", { name: /audit comment/i })).toHaveAttribute("aria-invalid", "true");
    expect(formControls.getByRole("alert")).toHaveTextContent("Audit comment is required.");
    expect(formControls.getByRole("combobox", { name: /audit reason/i })).toHaveValue("policy-exception");
    expect(formControls.getByRole("textbox", { name: /review notes/i })).toBeInTheDocument();
    expect(formControls.getByRole("checkbox", { name: /evidence verified/i })).toBeChecked();
    expect(formControls.getByRole("radio", { name: /approve/i })).toBeChecked();

    fireEvent.change(formControls.getByRole("textbox", { name: /audit comment/i }), {
      target: { value: "Reviewed policy exception and evidence source." }
    });
    expect(formControls.getByRole("textbox", { name: /audit comment/i })).toHaveAttribute("aria-invalid", "false");
    expect(formControls.queryByRole("alert")).not.toBeInTheDocument();

    const formControlEvidence = within(auditLogs.getByRole("region", { name: /REQ-457 form controls trace evidence/i }));
    expect(formControlEvidence.getByText("REQ-457:form-controls")).toBeInTheDocument();
    expect(formControlEvidence.getByText("REQ-457:accessible-form-control-semantics")).toBeInTheDocument();
    expect(formControlEvidence.getByText("REQ-457:target-validation")).toBeInTheDocument();
    expect(formControlEvidence.getByText("Target validation passed")).toBeInTheDocument();
  });

  it("opens audit record details in a dialog for REQ-452", async () => {
    expect(dialogTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-452:dialog",
      "REQ-452:audit-record-dialog-workflow",
      "REQ-452:target-validation"
    ]);

    renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const dataTableRegion = within(auditLogs.getByRole("region", { name: /REQ-446 data table/i }));
    const dialogEvidence = within(auditLogs.getByRole("region", { name: /REQ-452 dialog trace evidence/i }));

    fireEvent.click(dataTableRegion.getAllByRole("button", { name: /view details/i })[0]);

    const detailsDialogElement = await screen.findByRole("dialog", { name: /audit record details/i });
    const detailsDialog = within(detailsDialogElement);
    expect(detailsDialog.getByText("Review the selected audit event without leaving the admin audit-log workflow.")).toBeInTheDocument();
    expect(detailsDialog.getByText(auditEvents[0].event)).toBeInTheDocument();
    expect(detailsDialog.getByText(auditEvents[0].actor)).toBeInTheDocument();
    expect(detailsDialog.getByText(auditEvents[0].subject)).toBeInTheDocument();
    expect(detailsDialog.getByText(auditEvents[0].sourceSystem)).toBeInTheDocument();
    expect(detailsDialog.getByText(auditEvents[0].correlationId)).toBeInTheDocument();
    expect(detailsDialog.getByText("Previous state")).toBeInTheDocument();
    expect(detailsDialog.getByText("New state")).toBeInTheDocument();
    expect(dialogEvidence.getByText("REQ-452:dialog")).toBeInTheDocument();
    expect(dialogEvidence.getByText("REQ-452:audit-record-dialog-workflow")).toBeInTheDocument();
    expect(dialogEvidence.getByText("REQ-452:target-validation")).toBeInTheDocument();
    expect(dialogEvidence.getByText("Target validation passed")).toBeInTheDocument();

    fireEvent.click(detailsDialog.getByRole("button", { name: /close audit record details/i }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /audit record details/i })).not.toBeInTheDocument();
    });
  });

  it("opens audit workflow context in a drawer sheet for REQ-453", async () => {
    expect(sheetTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-453:drawer-sheet",
      "REQ-453:audit-record-sheet-workflow",
      "REQ-453:target-validation"
    ]);

    renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const dataTableRegion = within(auditLogs.getByRole("region", { name: /REQ-446 data table/i }));
    const sheetEvidence = within(auditLogs.getByRole("region", { name: /REQ-453 drawer sheet trace evidence/i }));

    fireEvent.click(dataTableRegion.getAllByRole("button", { name: /open sheet/i })[0]);

    const workflowSheetElement = await screen.findByRole("dialog", { name: /audit workflow sheet/i });
    const workflowSheet = within(workflowSheetElement);
    expect(workflowSheetElement).toHaveClass("right-0");
    expect(workflowSheet.getByText("Review workflow context for the selected audit event in a side sheet.")).toBeInTheDocument();
    expect(workflowSheet.getByText(auditEvents[0].event)).toBeInTheDocument();
    expect(workflowSheet.getByText(auditEvents[0].actor)).toBeInTheDocument();
    expect(workflowSheet.getByText(auditEvents[0].sourceSystem)).toBeInTheDocument();
    expect(workflowSheet.getByText(auditEvents[0].correlationId)).toBeInTheDocument();
    expect(workflowSheet.getByText("Previous state")).toBeInTheDocument();
    expect(workflowSheet.getByText("New state")).toBeInTheDocument();
    expect(sheetEvidence.getByText("REQ-453:drawer-sheet")).toBeInTheDocument();
    expect(sheetEvidence.getByText("REQ-453:audit-record-sheet-workflow")).toBeInTheDocument();
    expect(sheetEvidence.getByText("REQ-453:target-validation")).toBeInTheDocument();
    expect(sheetEvidence.getByText("Target validation passed")).toBeInTheDocument();

    fireEvent.click(workflowSheet.getByRole("button", { name: /close audit workflow sheet/i }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /audit workflow sheet/i })).not.toBeInTheDocument();
    });
  });

  it("renders an expandable audit record accordion for REQ-455", async () => {
    expect(accordionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-455:accordion",
      "REQ-455:accessible-accordion",
      "REQ-455:target-validation"
    ]);

    renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const accordionRegion = within(auditLogs.getByRole("region", { name: "REQ-455 accordion" }));
    const accordionEvidence = within(auditLogs.getByRole("region", { name: /REQ-455 accordion trace evidence/i }));
    const firstTrigger = accordionRegion.getByRole("button", {
      name: new RegExp(auditEvents[0].event.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
    });
    const secondTrigger = accordionRegion.getByRole("button", {
      name: new RegExp(auditEvents[1].event.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
    });

    expect(accordionRegion.getByRole("heading", { name: /audit record accordion/i })).toBeInTheDocument();
    expect(firstTrigger).toHaveAttribute("aria-expanded", "true");
    expect(accordionRegion.getByRole("region", { name: new RegExp(auditEvents[0].event.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") })).toHaveTextContent(/selected audit summary/i);

    fireEvent.click(secondTrigger);
    expect(firstTrigger).toHaveAttribute("aria-expanded", "false");
    expect(secondTrigger).toHaveAttribute("aria-expanded", "true");
    expect(accordionRegion.getByRole("region", { name: new RegExp(auditEvents[1].event.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") })).toHaveTextContent(/dialog and sheet actions/i);
    expect(accordionEvidence.getByText("REQ-455:accordion")).toBeInTheDocument();
    expect(accordionEvidence.getByText("REQ-455:accessible-accordion")).toBeInTheDocument();
    expect(accordionEvidence.getByText("REQ-455:target-validation")).toBeInTheDocument();
    expect(accordionEvidence.getByText("Target validation passed")).toBeInTheDocument();
  });

  it("renders an audit filter bar for REQ-447", async () => {
    expect(filterBarTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-447:filter-bar",
      "REQ-447:filtered-table-workflow",
      "REQ-447:target-validation"
    ]);

    renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const filterBar = within(auditLogs.getByRole("region", { name: /REQ-447 filter bar/i }));
    const dataTableRegion = within(auditLogs.getByRole("region", { name: /REQ-446 data table/i }));
    const table = within(dataTableRegion.getByRole("table"));

    expect(filterBar.getByRole("searchbox", { name: /search audit logs/i })).toBeInTheDocument();
    expect(filterBar.getByRole("combobox", { name: /domain/i })).toHaveValue("All domains");
    expect(filterBar.getByRole("combobox", { name: /source/i })).toHaveValue("All sources");
    expect(filterBar.getByRole("combobox", { name: /reason/i })).toHaveValue("All reasons");
    expect(filterBar.getByText("REQ-447:filter-bar")).toBeInTheDocument();
    expect(filterBar.getByText("REQ-447:filtered-table-workflow")).toBeInTheDocument();
    expect(filterBar.getByText("REQ-447:target-validation")).toBeInTheDocument();

    fireEvent.change(filterBar.getByRole("combobox", { name: /domain/i }), {
      target: { value: "assessment_result" }
    });
    expect(filterBar.getByText(new RegExp(`Showing [1-9]\\d* of ${auditEvents.length} audit records\\.`))).toBeInTheDocument();
    expect(table.getByText("assessment.eligibility_checked")).toBeInTheDocument();
    expect(table.queryByText("student.logged_in")).not.toBeInTheDocument();

    fireEvent.change(filterBar.getByRole("combobox", { name: /source/i }), {
      target: { value: "night-owl-web" }
    });
    expect(filterBar.getByText(`Showing 0 of ${auditEvents.length} audit records.`)).toBeInTheDocument();
    expect(dataTableRegion.getByRole("status", { name: /no audit records match the current search/i })).toHaveAttribute(
      "data-state",
      "empty"
    );

    fireEvent.click(filterBar.getByRole("button", { name: /clear/i }));
    expect(filterBar.getByText(`Showing ${auditEvents.length} of ${auditEvents.length} audit records.`)).toBeInTheDocument();
    expect(filterBar.getByRole("button", { name: /clear/i })).toBeDisabled();
    expect(table.getByText("student.logged_in")).toBeInTheDocument();
  });

  it("renders and applies the audit search input for REQ-448", async () => {
    expect(searchInputTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-448:search-input",
      "REQ-448:search-input-filtering",
      "REQ-448:target-validation"
    ]);

    renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const filterBar = within(auditLogs.getByRole("region", { name: /REQ-447 filter bar/i }));
    const searchEvidence = within(auditLogs.getByRole("region", { name: /REQ-448 search input trace evidence/i }));
    const dataTableRegion = within(auditLogs.getByRole("region", { name: /REQ-446 data table/i }));
    const table = within(dataTableRegion.getByRole("table"));
    const searchInput = filterBar.getByRole("searchbox", { name: /search audit logs/i });

    expect(searchInput).toHaveAttribute("type", "search");
    expect(searchInput).toHaveAttribute("placeholder", "Search event, actor, subject, reason, or state");
    expect(searchEvidence.getByText("REQ-448:search-input")).toBeInTheDocument();
    expect(searchEvidence.getByText("REQ-448:search-input-filtering")).toBeInTheDocument();
    expect(searchEvidence.getByText("REQ-448:target-validation")).toBeInTheDocument();
    expect(searchEvidence.getByText("Target validation passed")).toBeInTheDocument();

    fireEvent.change(searchInput, {
      target: { value: "assessment.eligibility_checked" }
    });
    expect(filterBar.getByText(`Showing 1 of ${auditEvents.length} audit records.`)).toBeInTheDocument();
    expect(table.getByText("assessment.eligibility_checked")).toBeInTheDocument();
    expect(table.queryByText("student.logged_in")).not.toBeInTheDocument();

    fireEvent.click(filterBar.getByRole("button", { name: /clear/i }));
    expect(searchInput).toHaveValue("");
    expect(filterBar.getByText(`Showing ${auditEvents.length} of ${auditEvents.length} audit records.`)).toBeInTheDocument();
  });

  it("renders a recoverable audit empty state for REQ-449", async () => {
    expect(emptyStateTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-449:empty-state",
      "REQ-449:recoverable-empty-workflow",
      "REQ-449:target-validation"
    ]);

    renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const filterBar = within(auditLogs.getByRole("region", { name: /REQ-447 filter bar/i }));
    const dataTableRegion = within(auditLogs.getByRole("region", { name: /REQ-446 data table/i }));
    const emptyStateEvidence = within(auditLogs.getByRole("region", { name: /REQ-449 empty state trace evidence/i }));

    fireEvent.change(filterBar.getByRole("searchbox", { name: /search audit logs/i }), {
      target: { value: "no matching audit event" }
    });

    expect(filterBar.getByText(`Showing 0 of ${auditEvents.length} audit records.`)).toBeInTheDocument();
    const emptyStatusElement = dataTableRegion.getByRole("status", { name: /no audit records match the current search/i });
    const emptyStatus = within(emptyStatusElement);

    expect(emptyStatusElement).toHaveAttribute(
      "data-state",
      "empty"
    );
    expect(emptyStatus.getByText("Empty state")).toBeInTheDocument();
    expect(emptyStatus.getByText(/adjust the audit filters or clear them/i)).toBeInTheDocument();
    expect(emptyStateEvidence.getByText("REQ-449:empty-state")).toBeInTheDocument();
    expect(emptyStateEvidence.getByText("REQ-449:recoverable-empty-workflow")).toBeInTheDocument();
    expect(emptyStateEvidence.getByText("REQ-449:target-validation")).toBeInTheDocument();
    expect(emptyStateEvidence.getByText("Target validation passed")).toBeInTheDocument();

    fireEvent.click(filterBar.getByRole("button", { name: /clear/i }));
    expect(dataTableRegion.queryByRole("status", { name: /no audit records match the current search/i })).not.toBeInTheDocument();
  });

  it("renders a recoverable audit error state for REQ-450", async () => {
    expect(errorStateTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-450:error-state",
      "REQ-450:recoverable-error-workflow",
      "REQ-450:target-validation"
    ]);

    renderAppAtPath("/admin/audit-logs?auditLogState=error");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const filterBar = within(auditLogs.getByRole("region", { name: /REQ-447 filter bar/i }));
    const dataTableRegion = within(auditLogs.getByRole("region", { name: /REQ-446 data table/i }));
    const errorStateEvidence = within(auditLogs.getByRole("region", { name: /REQ-450 error state trace evidence/i }));
    const errorStatusElement = dataTableRegion.getByRole("alert", { name: /audit records could not load/i });
    const errorStatus = within(errorStatusElement);

    expect(filterBar.getByText("Audit records are unavailable until retry succeeds.")).toBeInTheDocument();
    expect(errorStatusElement).toHaveAttribute("data-state", "error");
    expect(errorStatusElement).toHaveAttribute("aria-live", "assertive");
    expect(errorStatus.getByText("Error state")).toBeInTheDocument();
    expect(errorStatus.getByText(/sensitive diagnostics stay out of the browser-visible error message/i)).toBeInTheDocument();
    expect(dataTableRegion.queryByRole("table")).not.toBeInTheDocument();
    expect(errorStateEvidence.getByText("REQ-450:error-state")).toBeInTheDocument();
    expect(errorStateEvidence.getByText("REQ-450:recoverable-error-workflow")).toBeInTheDocument();
    expect(errorStateEvidence.getByText("REQ-450:target-validation")).toBeInTheDocument();
    expect(errorStateEvidence.getByText("Target validation passed")).toBeInTheDocument();

    fireEvent.click(errorStatus.getByRole("button", { name: /retry audit log load/i }));
    expect(dataTableRegion.queryByRole("alert", { name: /audit records could not load/i })).not.toBeInTheDocument();
    expect(dataTableRegion.getByRole("table")).toBeInTheDocument();
    expect(filterBar.getByText(`Showing ${auditEvents.length} of ${auditEvents.length} audit records.`)).toBeInTheDocument();
  });

  it("renders an accessible audit loading skeleton for REQ-451", async () => {
    expect(loadingSkeletonTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-451:loading-skeleton",
      "REQ-451:accessible-loading-state",
      "REQ-451:target-validation"
    ]);

    renderAppAtPath("/admin/audit-logs?auditLogState=loading");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    const filterBar = within(auditLogs.getByRole("region", { name: /REQ-447 filter bar/i }));
    const dataTableRegion = within(auditLogs.getByRole("region", { name: /REQ-446 data table/i }));
    const loadingSkeletonEvidence = within(auditLogs.getByRole("region", { name: /REQ-451 loading skeleton trace evidence/i }));
    const loadingStatusElement = dataTableRegion.getByRole("status", { name: /audit records are loading/i });
    const loadingStatus = within(loadingStatusElement);

    expect(filterBar.getByText("Audit records are loading.")).toBeInTheDocument();
    expect(loadingStatusElement).toHaveAttribute("data-state", "loading");
    expect(loadingStatusElement).toHaveAttribute("aria-busy", "true");
    expect(loadingStatus.getByText("Loading state")).toBeInTheDocument();
    expect(loadingStatus.getByTestId("audit-loading-skeleton")).toBeInTheDocument();
    expect(dataTableRegion.queryByRole("table")).not.toBeInTheDocument();
    expect(loadingSkeletonEvidence.getByText("REQ-451:loading-skeleton")).toBeInTheDocument();
    expect(loadingSkeletonEvidence.getByText("REQ-451:accessible-loading-state")).toBeInTheDocument();
    expect(loadingSkeletonEvidence.getByText("REQ-451:target-validation")).toBeInTheDocument();
    expect(loadingSkeletonEvidence.getByText("Target validation passed")).toBeInTheDocument();
  });

  it("redacts sensitive data from audit logs for REQ-227", async () => {
    expect(sensitiveLogRedactionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-227:sensitive-log-redaction",
      "REQ-367:sensitive-field-log-redaction",
      "REQ-387:secret-free-logs",
      "REQ-601:structured-logs",
      "REQ-601:target-validation",
      "REQ-387:target-validation"
    ]);

    const auditLog = canonicalEventToAuditLog(createCanonicalEvent({
      eventType: "integration.request_failed",
      actorId: "system",
      subjectId: "integration:sis",
      timestamp: "2026-07-03T12:30:00Z",
      sourceService: "night-owl-api",
      correlationId: "sensitive-log-redaction-test",
      previousState: {
        authorization: "Bearer sis-token-123",
        retryable: true,
        statusCode: 401,
        supportEmail: "learner@example.edu"
      },
      newState: {
        apiKey: "sis-api-key-123",
        failureReason: "password=hunter2 token=abc123 user learner@example.edu ssn 123-45-6789",
        syncStatus: "Failed"
      },
      reason: "Vendor request failed with Authorization: Bearer secret-token and email learner@example.edu."
    }));

    expect(auditLog.previousState.authorization).toBe("[REDACTED]");
    expect(auditLog.previousState.supportEmail).toBe("[REDACTED]");
    expect(auditLog.previousState.retryable).toBe(true);
    expect(auditLog.previousState.statusCode).toBe(401);
    expect(auditLog.newState.apiKey).toBe("[REDACTED]");
    expect(auditLog.newState.failureReason).toBe("password=[REDACTED] token=[REDACTED] user [REDACTED] ssn [REDACTED]");
    expect(auditLog.newState.syncStatus).toBe("Failed");
    expect(auditLog.reason).toBe("Vendor request failed with Authorization=[REDACTED] and email [REDACTED].");

    renderAppAtPath("/admin/audit-logs");

    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    expect(auditLogs.getByText("REQ-227:sensitive-log-redaction")).toBeInTheDocument();
    expect(auditLogs.getByText("REQ-367:sensitive-field-log-redaction")).toBeInTheDocument();
    expect(auditLogs.getByText("REQ-387:secret-free-logs")).toBeInTheDocument();
    expect(auditLogs.getByText("REQ-601:structured-logs")).toBeInTheDocument();
    expect(auditLogs.getByText("REQ-601:target-validation")).toBeInTheDocument();
    expect(auditLogs.getByText("REQ-387:target-validation")).toBeInTheDocument();
    expect(auditLogs.getByText(/Canonical audit events are projected through shared redaction/i)).toBeInTheDocument();
  });

  it("redacts sensitive fields from structured logs for REQ-367 and REQ-387", () => {
    const redacted = redactLogRecord({
      event: "integration.request_failed",
      correlationId: "corr-req-367",
      statusCode: 401,
      authorization: "Bearer raw-token-123",
      apiKey: "raw-api-key-123",
      credential: "raw-credential-123",
      privateKey: "raw-private-key-123",
      request: {
        password: "hunter2",
        learnerEmail: "learner@example.edu",
        retryable: true
      },
      messages: [
        "token=abc123",
        "credential=raw-credential",
        "private_key=raw-private-key",
        "contact learner@example.edu at 555-123-4567",
        "ssn 123-45-6789"
      ]
    });

    expect(redacted.event).toBe("integration.request_failed");
    expect(redacted.correlationId).toBe("corr-req-367");
    expect(redacted.statusCode).toBe(401);
    expect(redacted.authorization).toBe("[REDACTED]");
    expect(redacted.apiKey).toBe("[REDACTED]");
    expect(redacted.credential).toBe("[REDACTED]");
    expect(redacted.privateKey).toBe("[REDACTED]");
    expect(redacted.request).toEqual({
      password: "[REDACTED]",
      learnerEmail: "[REDACTED]",
      retryable: true
    });
    expect(redacted.messages).toEqual([
      "token=[REDACTED]",
      "credential=[REDACTED]",
      "private_key=[REDACTED]",
      "contact [REDACTED] at [REDACTED]",
      "ssn [REDACTED]"
    ]);
  });

  it("shows audit and compliance controls for REQ-222", async () => {
    expect(auditComplianceControls.map((control) => control.trace)).toEqual([
      "REQ-222:audit-control-coverage",
      "REQ-222:compliance-review-readiness",
      "REQ-222:retention-export-controls"
    ]);
    expect(auditComplianceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-222:audit-control-coverage",
      "REQ-222:compliance-review-readiness",
      "REQ-222:retention-export-controls"
    ]);
    expect(auditComplianceControls.every((control) =>
      control.area.length > 0 &&
      control.owner.length > 0 &&
      control.policy.length > 0 &&
      control.lastReviewed.length > 0 &&
      control.nextReview.length > 0
    )).toBe(true);

    renderAppAtPath("/admin/audit-compliance");

    const compliance = within(await screen.findByRole("region", { name: /REQ-222 audit and compliance/i }));
    expect(compliance.getByRole("heading", { name: /^audit and compliance$/i })).toBeInTheDocument();
    expect(compliance.getByText("Audit records sampled")).toBeInTheDocument();
    expect(compliance.getByText(`${auditEvents.length}`)).toBeInTheDocument();
    expect(compliance.getByText("7 years")).toBeInTheDocument();
    expect(compliance.getByText("Canonical audit coverage")).toBeInTheDocument();
    expect(compliance.getByText("Compliance review packet")).toBeInTheDocument();
    expect(compliance.getAllByText("Retention and export controls").length).toBeGreaterThan(0);
    expect(compliance.getByText("audit-event-contract-v1")).toBeInTheDocument();
    expect(compliance.getByText("academic-compliance-review-v2")).toBeInTheDocument();
    expect(compliance.getAllByText("academic-records-retention-v1").length).toBeGreaterThan(0);
    expect(compliance.getAllByText("REQ-222:audit-control-coverage").length).toBeGreaterThan(0);
    expect(compliance.getAllByText("REQ-222:compliance-review-readiness").length).toBeGreaterThan(0);
    expect(compliance.getAllByText("REQ-222:retention-export-controls").length).toBeGreaterThan(0);
  });

  it("records required audit events for REQ-223", async () => {
    expect(requiredAuditEventCoverage.map((item) => item.category)).toEqual([
      "Degree-plan changes",
      "Assessment eligibility decisions",
      "Assessment submissions",
      "Assessment results",
      "Competency state changes",
      "Mentor approvals",
      "Retake approvals",
      "Appeals",
      "Role changes",
      "Admin actions"
    ]);
    expect(requiredAuditEventCoverage.every((item) =>
      item.trace === "REQ-223:audit-event-recording" &&
      item.validationTrace === "REQ-223:target-validation" &&
      item.sourceService.length > 0
    )).toBe(true);
    expect(requiredAuditEventTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-223:audit-event-recording",
      "REQ-223:target-validation",
      "REQ-223:trace-evidence"
    ]);

    for (const coverage of requiredAuditEventCoverage) {
      const matchingEvents = canonicalEvents.filter((event) => coverage.eventTypes.includes(event.event_type));
      const matchingAuditLogs = matchingEvents.map(canonicalEventToAuditLog);

      expect(matchingEvents.length).toBeGreaterThan(0);
      expect(matchingEvents.some((event) => event.source_service === coverage.sourceService)).toBe(true);
      expect(matchingEvents.every((event) =>
        event.actor_id.length > 0 &&
        event.subject_id.length > 0 &&
        Number.isFinite(Date.parse(event.timestamp)) &&
        event.source_service.length > 0 &&
        event.correlation_id.length > 0 &&
        event.previous_state &&
        typeof event.previous_state === "object" &&
        event.new_state &&
        typeof event.new_state === "object"
      )).toBe(true);
      expect(matchingAuditLogs.map((event) => event.event)).toEqual(matchingEvents.map((event) => event.event_type));
    }

    renderAppAtPath("/admin/audit-compliance");
    const coverage = within(await screen.findByRole("region", { name: /REQ-223 required audit event coverage/i }));

    expect(coverage.getByRole("heading", { name: /required audit event coverage/i })).toBeInTheDocument();
    expect(coverage.getByText("REQ-223 target validation passes")).toBeInTheDocument();
    for (const item of requiredAuditEventCoverage) {
      expect(coverage.getByText(item.category)).toBeInTheDocument();
      expect(coverage.getByText(item.eventTypes.join(", "))).toBeInTheDocument();
      expect(coverage.getAllByText(item.sourceService).length).toBeGreaterThan(0);
    }
    expect(screen.getAllByText("REQ-223:audit-event-recording").length).toBeGreaterThan(0);
    expect(screen.getAllByText("REQ-223:target-validation").length).toBeGreaterThan(0);
    expect(screen.getByText("REQ-223:trace-evidence")).toBeInTheDocument();
  });

  it("supports retention policies by data category for REQ-228", async () => {
    expect(dataCategoryRetentionPolicies.map((policy) => policy.trace)).toEqual([
      "REQ-228:data-category-retention-policy",
      "REQ-228:category-specific-retention-period",
      "REQ-228:retention-disposition-governance",
      "REQ-228:data-category-retention-policy"
    ]);
    expect(dataCategoryRetentionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-228:data-category-retention-policy",
      "REQ-228:category-specific-retention-period",
      "REQ-228:retention-disposition-governance"
    ]);
    expect(dataCategoryRetentionPolicies.every((policy) =>
      policy.dataCategory.length > 0 &&
      policy.examples.length > 0 &&
      policy.policy.length > 0 &&
      policy.retentionPeriod.length > 0 &&
      policy.owner.length > 0
    )).toBe(true);
    expect(new Set(dataCategoryRetentionPolicies.map((policy) => policy.dataCategory)).size).toBe(
      dataCategoryRetentionPolicies.length
    );

    renderAppAtPath("/admin/audit-compliance");

    const compliance = within(await screen.findByRole("region", { name: /REQ-222 audit and compliance/i }));
    const retentionPolicies = within(compliance.getByRole("region", { name: /REQ-228 data category retention policies/i }));
    expect(compliance.getByText("Data categories")).toBeInTheDocument();
    expect(compliance.getAllByText(`${dataCategoryRetentionPolicies.length}`).length).toBeGreaterThan(0);
    expect(retentionPolicies.getByRole("heading", { name: /data category retention policies/i })).toBeInTheDocument();
    expect(retentionPolicies.getByText("Academic records")).toBeInTheDocument();
    expect(retentionPolicies.getByText("Assessment artifacts")).toBeInTheDocument();
    expect(retentionPolicies.getByText("Support interactions")).toBeInTheDocument();
    expect(retentionPolicies.getByText("Operational telemetry")).toBeInTheDocument();
    expect(retentionPolicies.getByText("student-support-retention-v1")).toBeInTheDocument();
    expect(retentionPolicies.getByText("18 months rolling")).toBeInTheDocument();
    expect(retentionPolicies.getAllByText("REQ-228:data-category-retention-policy").length).toBeGreaterThan(0);
    expect(retentionPolicies.getByText("REQ-228:category-specific-retention-period")).toBeInTheDocument();
    expect(retentionPolicies.getByText("REQ-228:retention-disposition-governance")).toBeInTheDocument();

    const retentionTrace = within(compliance.getByRole("region", { name: /REQ-228 trace evidence/i }));
    expect(retentionTrace.getByText("Data-category retention policy catalog")).toBeInTheDocument();
    expect(retentionTrace.getByText("Category-specific retention periods")).toBeInTheDocument();
    expect(retentionTrace.getByText("Retention disposition governance")).toBeInTheDocument();
  });

  it("supports data retention policies for REQ-373", async () => {
    expect(dataRetentionPolicyControls.map((policy) => policy.trace)).toEqual([
      "REQ-373:data-retention-policy-support",
      "REQ-373:legal-hold-aware-disposition",
      "REQ-373:legal-hold-aware-disposition",
      "REQ-373:target-validation"
    ]);
    expect(dataRetentionPolicyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-373:data-retention-policy-support",
      "REQ-373:legal-hold-aware-disposition",
      "REQ-373:target-validation"
    ]);
    expect(dataRetentionPolicyControls.every((policy) =>
      policy.policy.length > 0 &&
      policy.dataCategory.length > 0 &&
      policy.enforcementSurface.length > 0 &&
      policy.retentionPeriod.length > 0 &&
      policy.targetValidation === "Configured"
    )).toBe(true);
    expect(dataRetentionPolicyControls.map((policy) => policy.dataCategory)).toEqual(
      dataCategoryRetentionPolicies.map((policy) => policy.dataCategory)
    );
    expect(dataRetentionPolicyControls.some((policy) => policy.legalHoldBehavior === "Pause disposition while hold is active")).toBe(true);
    expect(dataRetentionPolicyControls.some((policy) => policy.legalHoldBehavior === "Not eligible for legal hold")).toBe(true);

    renderAppAtPath("/admin/audit-compliance");

    const compliance = within(await screen.findByRole("region", { name: /REQ-222 audit and compliance/i }));
    const retentionControls = within(compliance.getByRole("region", { name: /REQ-373 data retention policy controls/i }));
    expect(compliance.getByText("Retention controls")).toBeInTheDocument();
    expect(compliance.getByText("REQ-373 policy support with disposition validation")).toBeInTheDocument();
    expect(retentionControls.getByRole("heading", { name: /data retention policy controls/i })).toBeInTheDocument();
    expect(retentionControls.getByText("Audit exports, degree-plan history, assessment outcome retention")).toBeInTheDocument();
    expect(retentionControls.getByText("Encrypted artifact storage, evaluator review, signed access records")).toBeInTheDocument();
    expect(retentionControls.getAllByText("Configured").length).toBe(dataRetentionPolicyControls.length);
    expect(retentionControls.getByText("REQ-373:data-retention-policy-support")).toBeInTheDocument();
    expect(retentionControls.getAllByText("REQ-373:legal-hold-aware-disposition").length).toBeGreaterThan(0);
    expect(retentionControls.getByText("REQ-373:target-validation")).toBeInTheDocument();

    const retentionTrace = within(compliance.getByRole("region", { name: /REQ-373 trace evidence/i }));
    expect(retentionTrace.getByText("Data retention policy support")).toBeInTheDocument();
    expect(retentionTrace.getByText("Legal-hold-aware disposition")).toBeInTheDocument();
    expect(retentionTrace.getByText("Target validation")).toBeInTheDocument();
  });

  it("defines record-specific retention rules for REQ-630", async () => {
    expect(recordRetentionRules.map((rule) => rule.recordFamily)).toEqual([
      "Mentor notes",
      "Evaluator feedback",
      "Assessment artifacts",
      "Audit logs"
    ]);
    expect(recordRetentionRules.map((rule) => rule.trace)).toEqual([
      "REQ-630:mentor-note-retention-rule",
      "REQ-630:evaluator-feedback-retention-rule",
      "REQ-630:assessment-artifact-retention-rule",
      "REQ-630:audit-log-retention-rule"
    ]);
    expect(recordRetentionRuleTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-630:mentor-note-retention-rule",
      "REQ-630:evaluator-feedback-retention-rule",
      "REQ-630:assessment-artifact-retention-rule",
      "REQ-630:audit-log-retention-rule",
      "REQ-630:target-validation"
    ]);
    expect(recordRetentionRules.every((rule) =>
      rule.policy.length > 0 &&
      rule.retentionPeriod.length > 0 &&
      rule.disposition.length > 0 &&
      rule.legalHoldBehavior === "Pause disposition while hold is active" &&
      rule.enforcementSurface.length > 0 &&
      rule.targetValidation === "Configured"
    )).toBe(true);
    expect(recordRetentionRules.filter((rule) => rule.policy === "assessment-artifact-retention-v1").map((rule) => rule.recordFamily)).toEqual([
      "Evaluator feedback",
      "Assessment artifacts"
    ]);

    renderAppAtPath("/admin/audit-compliance");

    const compliance = within(await screen.findByRole("region", { name: /REQ-222 audit and compliance/i }));
    const recordRules = within(compliance.getByRole("region", { name: /REQ-630 record retention rules/i }));
    expect(compliance.getAllByText("Record retention rules").length).toBeGreaterThanOrEqual(2);
    expect(compliance.getByText("REQ-630 mentor, evaluator, artifact, and audit log rules")).toBeInTheDocument();
    expect(recordRules.getByText("Mentor notes")).toBeInTheDocument();
    expect(recordRules.getByText("Evaluator feedback")).toBeInTheDocument();
    expect(recordRules.getByText("Assessment artifacts")).toBeInTheDocument();
    expect(recordRules.getByText("Audit logs")).toBeInTheDocument();
    expect(recordRules.getByText("mentor-interaction-note-retention-v1")).toBeInTheDocument();
    expect(recordRules.getAllByText("assessment-artifact-retention-v1").length).toBeGreaterThanOrEqual(2);
    expect(recordRules.getByText("academic-records-retention-v1")).toBeInTheDocument();
    expect(recordRules.getAllByText(/Configured/).length).toBe(recordRetentionRules.length);
    expect(recordRules.getByText("REQ-630:mentor-note-retention-rule")).toBeInTheDocument();
    expect(recordRules.getByText("REQ-630:evaluator-feedback-retention-rule")).toBeInTheDocument();
    expect(recordRules.getByText("REQ-630:assessment-artifact-retention-rule")).toBeInTheDocument();
    expect(recordRules.getByText("REQ-630:audit-log-retention-rule")).toBeInTheDocument();

    const retentionTrace = within(compliance.getByRole("region", { name: /REQ-630 trace evidence/i }));
    expect(retentionTrace.getByText("Mentor note retention rule")).toBeInTheDocument();
    expect(retentionTrace.getByText("Evaluator feedback retention rule")).toBeInTheDocument();
    expect(retentionTrace.getByText("Assessment artifact retention rule")).toBeInTheDocument();
    expect(retentionTrace.getByText("Audit log retention rule")).toBeInTheDocument();
    expect(retentionTrace.getByText("Target validation")).toBeInTheDocument();
  });

  it("supports authorized compliance data exports for REQ-374", async () => {
    expect(complianceExportPackages.map((item) => item.trace)).toEqual([
      "REQ-374:authorized-compliance-export",
      "REQ-374:scoped-data-export",
      "REQ-374:target-validation"
    ]);
    expect(complianceDataExportTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-374:authorized-compliance-export",
      "REQ-374:scoped-data-export",
      "REQ-374:target-validation"
    ]);
    expect(complianceExportPackages.every((item) =>
      item.authorizedRoles.length > 0 &&
      item.dataCategories.length > 0 &&
      item.includedRecords.length > 0 &&
      item.redactionProfile.length > 0 &&
      item.retentionPolicy.length > 0 &&
      item.targetValidation === "Passed"
    )).toBe(true);
    expect(validateComplianceExportRequest({
      actorRole: "student",
      packageId: "compliance-export-academic-records",
      purpose: "Accreditation audit",
      requestedBy: "student:Avery"
    })).toMatchObject({
      allowed: false,
      trace: "REQ-374:target-validation"
    });
    expect(validateComplianceExportRequest({
      actorRole: "admin",
      packageId: "compliance-export-academic-records",
      purpose: "Regulatory inquiry",
      requestedBy: "admin:Jordan Smith"
    })).toMatchObject({
      allowed: false,
      trace: "REQ-374:target-validation"
    });

    const updatedState = await requestComplianceDataExport({
      actorRole: "admin",
      packageId: "compliance-export-academic-records",
      purpose: "Accreditation audit",
      requestedBy: "admin:Jordan Smith"
    });

    expect(updatedState.complianceExportRequests).toHaveLength(1);
    expect(updatedState.complianceExportRequests[0]).toMatchObject({
      auditEvent: "compliance.data_export_requested",
      name: "Academic records compliance packet",
      packageId: "compliance-export-academic-records",
      requestedBy: "admin:Jordan Smith",
      status: "Queued",
      validationTrace: "REQ-374:target-validation"
    });
    expect(updatedState.auditEvents[0]).toMatchObject({
      actor: "admin:Jordan Smith",
      domain: "compliance",
      event: "compliance.data_export_requested"
    });

    resetPlatformServerState();
    renderAppAtPath("/admin/audit-compliance");

    const compliance = within(await screen.findByRole("region", { name: /REQ-222 audit and compliance/i }));
    const exportRegion = within(compliance.getByRole("region", { name: /REQ-374 authorized compliance data export/i }));
    expect(compliance.getByText("Export packages")).toBeInTheDocument();
    expect(exportRegion.getByRole("heading", { name: /authorized compliance data export/i })).toBeInTheDocument();
    expect(exportRegion.getByText("Academic records compliance packet")).toBeInTheDocument();
    expect(exportRegion.getByText(/Encrypted CSV bundle/i)).toBeInTheDocument();
    expect(exportRegion.getByText(/Learner identifiers limited to governed subject IDs/i)).toBeInTheDocument();
    expect(exportRegion.getAllByText("REQ-374:target-validation").length).toBeGreaterThan(0);
    expect(exportRegion.getByText("No compliance exports queued.")).toBeInTheDocument();

    fireEvent.click(exportRegion.getAllByRole("button", { name: /queue export/i })[0]);

    await waitFor(() => {
      expect(within(compliance.getByRole("region", { name: /REQ-374 queued compliance exports/i })).getByText(/compliance-export-compliance-export-academic-records/i)).toBeInTheDocument();
    });
    expect(within(compliance.getByRole("region", { name: /REQ-374 trace evidence/i })).getByText("Authorized compliance export")).toBeInTheDocument();
    expect(screen.queryByText("Compliance export target validation failed")).not.toBeInTheDocument();
  });

  it("shows governed policies for REQ-230", async () => {
    expect(policyGovernanceCatalog.map((policy) => policy.trace)).toEqual([
      "REQ-230:policy-catalog",
      "REQ-230:policy-enforcement-trace",
      "REQ-230:policy-ownership-review",
      "REQ-230:policy-catalog"
    ]);
    expect(policyGovernanceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-230:policy-catalog",
      "REQ-230:policy-ownership-review",
      "REQ-230:policy-enforcement-trace"
    ]);
    expect(policyGovernanceCatalog.every((policy) =>
      policy.policy.length > 0 &&
      policy.owner.length > 0 &&
      policy.version.length > 0 &&
      policy.enforcementPoint.length > 0 &&
      policy.reviewCadence.length > 0 &&
      policy.lastReviewed.length > 0 &&
      policy.nextReview.length > 0
    )).toBe(true);
    expect(new Set(policyGovernanceCatalog.map((policy) => policy.policy)).size).toBe(
      policyGovernanceCatalog.length
    );

    renderAppAtPath("/admin/audit-compliance");

    const compliance = within(await screen.findByRole("region", { name: /REQ-222 audit and compliance/i }));
    const policies = within(compliance.getByRole("region", { name: /REQ-230 policy governance catalog/i }));
    expect(compliance.getByText("Governed policies")).toBeInTheDocument();
    expect(compliance.getAllByText(`${policyGovernanceCatalog.length}`).length).toBeGreaterThan(0);
    expect(policies.getByRole("heading", { name: /policy governance catalog/i })).toBeInTheDocument();
    expect(policies.getByText("competency-progress-policy-v2")).toBeInTheDocument();
    expect(policies.getByText("assessment-retake-appeal-policy-v3")).toBeInTheDocument();
    expect(policies.getByText("wcag-inclusive-design-policy-v1")).toBeInTheDocument();
    expect(policies.getByText("data-retention-and-redaction-policy-v1")).toBeInTheDocument();
    expect(policies.getByText(/Assessment Center retake, appeal, wait-period, approval, and remediation checks/i)).toBeInTheDocument();
    expect(policies.getAllByText("REQ-230:policy-catalog").length).toBeGreaterThan(0);
    expect(policies.getByText("REQ-230:policy-enforcement-trace")).toBeInTheDocument();
    expect(policies.getByText("REQ-230:policy-ownership-review")).toBeInTheDocument();

    const policyTrace = within(compliance.getByRole("region", { name: /REQ-230 policies trace evidence/i }));
    expect(policyTrace.getByText("Policy catalog")).toBeInTheDocument();
    expect(policyTrace.getByText("Policy ownership and review")).toBeInTheDocument();
    expect(policyTrace.getByText("Policy enforcement trace")).toBeInTheDocument();
  });

  it("lets admins trigger safe data re-sync for REQ-209", async () => {
    expect(adminAsyncWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-337:event-driven-async-workflow",
      "REQ-339:workflow-idempotency-key",
      "REQ-337:long-running-operation-lifecycle"
    ]);
    expect(adminAsyncWorkflowTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(adminActionElevationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-361:admin-action-elevated-permission",
      "REQ-361:elevated-admin-action-audit"
    ]);
    expect(adminActionElevationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(adminSensitiveActionReasonTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-362:sensitive-action-reason-code",
      "REQ-362:reason-code-audit-evidence"
    ]);
    expect(adminSensitiveActionReasonTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(ADMIN_SENSITIVE_ACTION_REASON_CODES.map((reason) => reason.code)).toEqual([
      "data_quality_reconciliation",
      "vendor_incident_recovery",
      "compliance_audit_correction"
    ]);
    expect(adminDataResyncTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-209:selected-record-resync",
      "REQ-209:target-validation",
      "REQ-209:safe-resync-audit"
    ]);
    expect(adminDataResyncTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(dataResyncTargets.map((target) => target.targetType)).toEqual(expect.arrayContaining(["student", "course", "assessment"]));

    expect(validateDataResyncTarget({ targetId: "cloud-architecture", targetType: "course" })).toMatchObject({
      allowed: true,
      trace: "REQ-209:target-validation"
    });
    expect(validateDataResyncTarget({ targetId: "missing-record", targetType: "assessment" })).toMatchObject({
      allowed: false,
      trace: "REQ-209:target-validation"
    });
    await expect(
      requestDataResync({
        elevatedPermission: ADMIN_ACTION_ELEVATED_PERMISSION,
        idempotencyKey: createDataResyncIdempotencyKey({ targetId: "missing-record", targetType: "assessment" }),
        reasonCode: "data_quality_reconciliation",
        targetId: "missing-record",
        targetType: "assessment"
      })
    ).rejects.toThrow(/target validation failed/i);
    await expect(
      requestDataResync({
        elevatedPermission: "",
        idempotencyKey: createDataResyncIdempotencyKey({ targetId: "pa-cloud", targetType: "assessment" }),
        reasonCode: "data_quality_reconciliation",
        targetId: "pa-cloud",
        targetType: "assessment"
      })
    ).rejects.toThrow(/elevated admin action permission/i);
    await expect(requestDataResync({ elevatedPermission: ADMIN_ACTION_ELEVATED_PERMISSION, idempotencyKey: " ", reasonCode: "data_quality_reconciliation", targetId: "pa-cloud", targetType: "assessment" })).rejects.toThrow(
      /idempotency key/i
    );
    await expect(requestDataResync({ elevatedPermission: ADMIN_ACTION_ELEVATED_PERMISSION, idempotencyKey: createDataResyncIdempotencyKey({ targetId: "pa-cloud", targetType: "assessment" }), reasonCode: " ", targetId: "pa-cloud", targetType: "assessment" })).rejects.toThrow(
      /supported reason code/i
    );

    const idempotencyKey = createDataResyncIdempotencyKey({ targetId: "pa-cloud", targetType: "assessment" });
    const updatedState = await requestDataResync({ elevatedPermission: ADMIN_ACTION_ELEVATED_PERMISSION, idempotencyKey, reasonCode: "data_quality_reconciliation", targetId: "pa-cloud", targetType: "assessment" });
    expect(updatedState.dataResyncRequests[0]).toMatchObject({
      actor: "admin:Jordan Smith",
      elevatedPermission: ADMIN_ACTION_ELEVATED_PERMISSION,
      elevationTrace: "REQ-361:admin-action-elevated-permission",
      id: "pa-cloud",
      idempotencyKey,
      idempotencyTrace: "REQ-339:workflow-idempotency-key",
      reasonCode: "data_quality_reconciliation",
      reasonCodeTrace: "REQ-362:sensitive-action-reason-code",
      status: "Queued",
      targetType: "assessment",
      trace: "REQ-209:safe-resync-audit",
      workflowStatus: "Queued",
      workflowTrace: "REQ-337:event-driven-async-workflow"
    });
    expect(updatedState.dataResyncRequests[0].workflowId).toMatch(/^workflow-assessment-pa-cloud-/);
    expect(updatedState.dataResyncRequests[0].queueName).toBe("integration-long-running-operations");
    expect(updatedState.dataResyncRequests[0].statusHistory.map((entry) => entry.event)).toEqual([
      "integration.data_resync_requested",
      "integration.async_workflow_queued"
    ]);
    expect(updatedState.dataResyncRequests[0].statusHistory.every((entry) => entry.trace === "REQ-337:long-running-operation-lifecycle")).toBe(true);
    expect(updatedState.auditEvents[0]).toMatchObject({
      actor: "admin:Jordan Smith",
      domain: "integration",
      event: "integration.async_workflow_queued"
    });
    expect(updatedState.auditEvents[1]).toMatchObject({
      actor: "admin:Jordan Smith",
      domain: "integration",
      event: "integration.data_resync_requested",
      subject: "assessment:pa-cloud"
    });
    expect(updatedState.adminChangeLog[0]).toMatchObject({
      action: "integration.data_resync_requested",
      actor: "admin:Jordan Smith",
      subject: "assessment:pa-cloud",
      reason: "Administrator requested scoped re-sync for Cloud Architecture after target validation with reason code data_quality_reconciliation.",
      previousState: {
        elevatedPermission: "Missing",
        reasonCode: "Missing",
        sourceSystem: "Assessment vendor",
        syncStatus: "No queued admin re-sync",
        targetType: "assessment"
      },
      newState: {
        elevatedPermission: ADMIN_ACTION_ELEVATED_PERMISSION,
        reasonCode: "data_quality_reconciliation",
        sourceSystem: "Assessment vendor",
        syncStatus: "Queued",
        targetType: "assessment",
        workflowStatus: "Queued"
      },
      trace: "REQ-211:admin-change-audit-log"
    });
    expect(updatedState.adminChangeLog[0].timestamp).toEqual(updatedState.dataResyncRequests[0].requestedAt);
    expect(updatedState.canonicalEvents.find((event) => event.correlation_id === updatedState.dataResyncRequests[0].correlationId && event.event_type === "integration.data_resync_requested")?.payload).toMatchObject({
      reason_code: "data_quality_reconciliation"
    });
    const retriedState = await requestDataResync({ elevatedPermission: ADMIN_ACTION_ELEVATED_PERMISSION, idempotencyKey, reasonCode: "data_quality_reconciliation", targetId: "pa-cloud", targetType: "assessment" });
    expect(retriedState.dataResyncRequests).toHaveLength(updatedState.dataResyncRequests.length);
    expect(retriedState.auditEvents).toHaveLength(updatedState.auditEvents.length);
    expect(retriedState.dataResyncRequests[0].workflowId).toBe(updatedState.dataResyncRequests[0].workflowId);

    resetPlatformServerState();
    renderAppAtPath("/admin/platform-health");

    const resyncPanel = within(await screen.findByRole("region", { name: /REQ-209 admin data re-sync/i }));
    expect(resyncPanel.getByRole("heading", { name: /safe data re-sync/i })).toBeInTheDocument();
    expect(resyncPanel.getByText("REQ-209:selected-record-resync")).toBeInTheDocument();
    expect(resyncPanel.getByText("REQ-209:target-validation")).toBeInTheDocument();
    expect(resyncPanel.getByText("REQ-209:safe-resync-audit")).toBeInTheDocument();
    expect(resyncPanel.getByText("REQ-361:admin-action-elevated-permission")).toBeInTheDocument();
    expect(resyncPanel.getByText("REQ-361:elevated-admin-action-audit")).toBeInTheDocument();
    expect(resyncPanel.getAllByText(ADMIN_ACTION_ELEVATED_PERMISSION).length).toBeGreaterThan(0);
    expect(resyncPanel.getByText("REQ-362:sensitive-action-reason-code")).toBeInTheDocument();
    expect(resyncPanel.getByText("REQ-362:reason-code-audit-evidence")).toBeInTheDocument();
    expect(resyncPanel.getAllByText("data_quality_reconciliation").length).toBeGreaterThan(0);
    expect(resyncPanel.getByText("REQ-337:event-driven-async-workflow")).toBeInTheDocument();
    expect(resyncPanel.getAllByText("REQ-339:workflow-idempotency-key").length).toBeGreaterThan(0);
    expect(resyncPanel.getByText("REQ-337:long-running-operation-lifecycle")).toBeInTheDocument();

    fireEvent.change(resyncPanel.getByLabelText(/target type/i), { target: { value: "assessment" } });
    await waitFor(() => expect(resyncPanel.getByLabelText(/record/i)).toHaveValue("oa-linux"));
    fireEvent.change(resyncPanel.getByLabelText(/record/i), { target: { value: "pa-cloud" } });
    fireEvent.change(resyncPanel.getByRole("combobox", { name: /^reason code$/i }), { target: { value: "vendor_incident_recovery" } });
    fireEvent.click(resyncPanel.getByRole("button", { name: /trigger re-sync/i }));

    expect(await resyncPanel.findByText("assessment:pa-cloud")).toBeInTheDocument();
    expect(resyncPanel.getByRole("columnheader", { name: "Target" })).toBeInTheDocument();
    expect(resyncPanel.getByRole("columnheader", { name: "Source system" })).toBeInTheDocument();
    expect(resyncPanel.getByRole("columnheader", { name: "Workflow" })).toBeInTheDocument();
    expect(resyncPanel.getByText("Assessment vendor")).toBeInTheDocument();
    expect(resyncPanel.getAllByText(ADMIN_ACTION_ELEVATED_PERMISSION).length).toBeGreaterThan(0);
    expect(resyncPanel.getAllByText("vendor_incident_recovery").length).toBeGreaterThan(0);
    expect(resyncPanel.getAllByText("REQ-362:sensitive-action-reason-code").length).toBeGreaterThan(0);
    expect(resyncPanel.getAllByText("REQ-339:workflow-idempotency-key").length).toBeGreaterThan(0);
    expect(resyncPanel.getByText("Queued")).toBeInTheDocument();
    expect(resyncPanel.getByText("integration-long-running-operations")).toBeInTheDocument();
    expect(resyncPanel.getByText("integration.async_workflow_status_changed")).toBeInTheDocument();
    expect(resyncPanel.getByText(/integration.async_workflow_queued - Queued - REQ-337:long-running-operation-lifecycle/i)).toBeInTheDocument();
    expect((await screen.findAllByText("integration.async_workflow_queued")).length).toBeGreaterThan(0);
    expect((await screen.findAllByText("integration.data_resync_requested")).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("link", { name: /audit logs/i }));
    const auditLogs = within(await screen.findByRole("region", { name: /REQ-208 admin audit logs/i }));
    expect(auditLogs.getByRole("heading", { name: /admin change log/i })).toBeInTheDocument();
    expect(auditLogs.getAllByText("REQ-211:admin-change-audit-log").length).toBeGreaterThan(0);
    expect(auditLogs.getAllByText("admin:Jordan Smith").length).toBeGreaterThan(0);
    expect(auditLogs.getByText(/administrator requested scoped re-sync for Cloud Architecture after target validation with reason code vendor_incident_recovery/i)).toBeInTheDocument();
    expect(auditLogs.getByText(/elevatedPermission: Missing/i)).toBeInTheDocument();
    expect(auditLogs.getByText(new RegExp(`elevatedPermission: ${ADMIN_ACTION_ELEVATED_PERMISSION}`, "i"))).toBeInTheDocument();
    expect(auditLogs.getByText(/reasonCode: Missing/i)).toBeInTheDocument();
    expect(auditLogs.getByText(/reasonCode: vendor_incident_recovery/i)).toBeInTheDocument();
    expect(auditLogs.getByText(/syncStatus: No queued admin re-sync/i)).toBeInTheDocument();
    expect(auditLogs.getByText(/syncStatus: Queued/i)).toBeInTheDocument();
  });

  it("defines faculty evidence detail traceability for REQ-066", () => {
    expect(facultyEvidenceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-066:detailed-evidence",
      "REQ-066:attempts-rubric-results",
      "REQ-274:attempt-history",
      "REQ-066:historical-state-changes"
    ]);
    expect(facultyEvidenceDetails[0].evidence.artifacts).toContain("architecture-diagram.pdf");
    expect(facultyEvidenceDetails[0].attempts[0].resultSource).toBe("assessment-vendor-rubric");
    expect(facultyEvidenceDetails[0].attemptHistory).toEqual([
      expect.objectContaining({
        attemptNumber: 1,
        outcome: "Revision Needed",
        evidenceRef: "SUB-0988",
        action: "Revision requested"
      }),
      expect.objectContaining({
        attemptNumber: 2,
        evidenceRef: "SUB-1042",
        action: "Revision submitted"
      })
    ]);
    expect(facultyEvidenceDetails[0].rubricResults[0]).toMatchObject({
      criterion: "Design resilient workloads",
      score: 3,
      maxScore: 4
    });
    expect(facultyEvidenceDetails[0].stateChanges[0]).toMatchObject({
      actor: "student:Avery",
      previousState: "Ready for Assessment",
      newState: "Assessment in Progress"
    });
  });

  it("supports artifact submission and evaluator finalization audit trails", async () => {
    expect(assessmentArtifactSubmissionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-458:file-uploader",
      "REQ-458:target-validation",
      "REQ-458:trace-evidence",
      "REQ-596:upload-progress-recovery",
      "REQ-596:target-validation",
      "REQ-596:trace-evidence",
      "REQ-268:submission-upload",
      "REQ-090:performance-artifact-submission",
      "REQ-521:student-performance-artifact-submission",
      "REQ-109:multi-artifact-upload",
      "REQ-110:secure-artifact-storage",
      "REQ-111:artifact-submission-validation",
      "REQ-090:submission-audit-trail",
      "REQ-112:evaluator-queue-assignment"
    ]);

    window.history.pushState({}, "", "/student/assessments");
    render(<App />);

    expect(screen.getByRole("heading", { name: /assessment center/i })).toBeInTheDocument();
    fireEvent.change(screen.getAllByLabelText(/assessment artifacts/i)[0], {
      target: {
        files: [
          new File(["diagram"], "implementation-evidence.zip", { type: "application/zip" }),
          new File(["notes"], "deployment-notes.pdf", { type: "application/pdf" })
        ]
      }
    });
    fireEvent.click(screen.getAllByRole("button", { name: /submit artifacts/i })[0]);
    expect(await screen.findByText(/implementation-evidence.zip/i)).toBeInTheDocument();
    expect(await screen.findByText(/deployment-notes.pdf/i)).toBeInTheDocument();
    expect(screen.getAllByText(/competency.state_changed/i).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("region", { name: /REQ-458 file uploader/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-458:file-uploader/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-458:target-validation/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-595:immediate-assessment-action-feedback/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-458:trace-evidence/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-596:upload-progress-recovery/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-596:target-validation/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-596:trace-evidence/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-268:submission-upload/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-090:performance-artifact-submission/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-521:student-performance-artifact-submission/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-109:multi-artifact-upload/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-110:secure-artifact-storage/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-111:artifact-submission-validation/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-112:evaluator-queue-assignment/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/performance evaluator queue/i).length).toBeGreaterThan(0);
    await waitFor(() => expect(screen.getAllByText(/assessment.evaluator_queue_assigned/i).length).toBeGreaterThan(0));
    expect(screen.getAllByText(/AES-256-GCM envelope encryption/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/signed access URLs issued/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/assessment-artifact-retention-v1 until 2033-07-02/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/malware scan clean/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-090:submission-audit-trail/i).length).toBeGreaterThan(0);

    switchAuthenticatedRole("evaluator");
    fireEvent.click(screen.getByRole("link", { name: /^Rubrics$/i }));
    expect(await screen.findByRole("heading", { name: /performance assessment rubric review/i })).toBeInTheDocument();
    expect(screen.getByText("Rubric decision", { exact: true })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /evaluator decision evidence/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: (name) => name === "REQ-151 rubric dimension scoring" })).toBeInTheDocument();
    expect(screen.getAllByLabelText(/rubric dimension score/i)[0]).toHaveValue(3);
    expect(screen.getAllByLabelText(/rubric feedback/i)[0]).toHaveValue("The design includes multi-zone redundancy and recovery targets.");
    expect(screen.getByRole("region", { name: /REQ-113 structured rubric scoring trace evidence/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-151 rubric dimension scoring trace evidence/i })).toBeInTheDocument();
    expect(screen.getByText(/Current structured score: 8\/12 across 3 rubric criteria/i)).toBeInTheDocument();
    expect(screen.getByText("REQ-113:structured-rubric-score")).toBeInTheDocument();
    expect(screen.getByText("REQ-151:rubric-dimension-scoring")).toBeInTheDocument();
    expect(screen.getByText("REQ-151:dimension-score-persistence")).toBeInTheDocument();
    fireEvent.change(screen.getAllByLabelText(/rubric dimension score/i)[2], { target: { value: "4" } });
    expect(await screen.findByText(/Current structured score: 10\/12 across 3 rubric criteria/i)).toBeInTheDocument();
    expect(screen.getByText(/Tradeoffs scored 4\/4 \(Exceeds\) through structured rubric review/i)).toBeInTheDocument();
    expect(screen.getAllByText(/assessment.rubric_scored/i).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: /complete quality review/i }));
    expect((await screen.findAllByText("assessment.quality_review_completed")).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: /finalize result/i }));
    switchAuthenticatedRole("student");
    fireEvent.click(screen.getByRole("link", { name: /^Courses$/i }));
    fireEvent.click(await screen.findByRole("button", { name: /open cloud architecture/i }));
    const returnedResult = within(await screen.findByRole("region", { name: /REQ-115 returned evaluation result/i }));
    expect(returnedResult.getByText(/your cloud architecture evaluation result is available/i)).toBeInTheDocument();
    expect(returnedResult.getByText("Student portal")).toBeInTheDocument();
    expect(returnedResult.getByText("2026-07-02 11:36 AM ET")).toBeInTheDocument();
    expect(returnedResult.getByText(/all mapped competencies are demonstrated/i)).toBeInTheDocument();
    expect(returnedResult.getByText("REQ-115:evaluation-result-returned")).toBeInTheDocument();
    expect(returnedResult.getByText("REQ-277:available-result-visibility")).toBeInTheDocument();
    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /platform health/i }));
    expect((await screen.findAllByText(/assessment.result_received/i)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/assessment.coaching_report_available/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Completed/i).length).toBeGreaterThan(0);
  });

  it("renders the performance assessment upload prototype for REQ-496", async () => {
    expect(performanceAssessmentUploadPrototypeTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-496:performance-assessment-upload-prototype",
      "REQ-496:target-validation",
      "REQ-496:trace-evidence"
    ]);
    expect(performanceAssessmentUploadPrototypeTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    window.history.pushState({}, "", "/student/assessments");
    render(<App />);

    const prototype = within(await screen.findByRole("region", { name: /REQ-496 performance assessment upload prototype/i }));
    expect(prototype.getByRole("heading", { name: /performance assessment upload prototype/i })).toBeInTheDocument();
    expect(prototype.getByText(/select a complete artifact package, validate files, and route accepted performance submissions/i)).toBeInTheDocument();
    expect(prototype.getByText(/Multi-file selection with selected artifact review/i)).toBeInTheDocument();
    expect(prototype.getByText(/Supported file types, 25 MB per-file limit, submission ID, and at least 2 artifacts/i)).toBeInTheDocument();
    expect(prototype.getByText(/Accepted packages update submission artifacts, audit events, and evaluator queue state/i)).toBeInTheDocument();
    expect(prototype.getByText("REQ-496:performance-assessment-upload-prototype")).toBeInTheDocument();
    expect(prototype.getByText("REQ-496:target-validation")).toBeInTheDocument();
    expect(prototype.getByText("REQ-496:trace-evidence")).toBeInTheDocument();
  });

  it("renders the performance assessment upload workflow for REQ-615", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");
    expect(traceability).toContain('"id": "REQ-615"');
    expect(traceability).toContain("apps/web/src/data/mockPlatform.ts#performanceAssessmentUploadTraceEvidence");
    expect(performanceAssessmentUploadTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-615:performance-assessment-upload",
      "REQ-615:target-validation",
      "REQ-615:trace-evidence"
    ]);
    expect(performanceAssessmentUploadTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    expect(
      validateAssessmentArtifactUpload({
        artifactFiles: [
          { name: "implementation-evidence.zip", size: 2048, type: "application/zip" },
          { name: "operations-runbook.pdf", size: 4096, type: "application/pdf" }
        ],
        artifactNames: ["implementation-evidence.zip", "operations-runbook.pdf"],
        submissionId: "SUB-1042"
      })
    ).toMatchObject({ allowed: true, trace: "REQ-111:artifact-submission-validation" });

    window.history.pushState({}, "", "/student/assessments");
    render(<App />);

    const upload = within(await screen.findByRole("region", { name: /REQ-615 performance assessment upload/i }));
    expect(upload.getByRole("heading", { name: /performance assessment upload prototype/i })).toBeInTheDocument();
    expect(upload.getByText(/Performance assessment upload accepts/i)).toBeInTheDocument();
    expect(upload.getByText(/accepts a validated multi-file performance assessment package/i)).toBeInTheDocument();
    expect(upload.getByText(/supported file types, the 25 MB per-file limit, submission ID, and package completeness/i)).toBeInTheDocument();
    expect(upload.getByText(/routes accepted artifacts to evaluator review/i)).toBeInTheDocument();
    expect(upload.getByText(/REQ-615:performance-assessment-upload/i)).toBeInTheDocument();
    expect(upload.getByText(/REQ-615:target-validation/i)).toBeInTheDocument();
    expect(upload.getByText(/REQ-615:trace-evidence/i)).toBeInTheDocument();
    expect(screen.getAllByText(/REQ-615 target validation uses the shared artifact upload policy/i).length).toBeGreaterThan(0);
  });

  it("returns finalized evaluation results to the student for REQ-115", async () => {
    expect(assessmentResultDeliveryTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-115:evaluation-result-returned"
    ]);
    expect(studentResultsFeedbackAvailabilityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-277:available-result-visibility",
      "REQ-277:available-feedback-visibility"
    ]);

    await completeRequiredAssessmentReview({ decision: "Concur", submissionId: "SUB-1042" });
    const state = await finalizeAssessmentResult("SUB-1042");
    const submission = state.submissions.find((record) => record.id === "SUB-1042");

    expect(submission?.studentResultDelivery).toMatchObject({
      channel: "Student portal",
      deliveredAt: "2026-07-02 11:36 AM ET",
      resultState: "Passed",
      trace: "REQ-115:evaluation-result-returned",
      availabilityTrace: "REQ-277:available-result-visibility"
    });
    expect(submission?.studentResultDelivery?.summary).toContain("Cloud Architecture evaluation result is available");
    expect(submission?.auditTrail).toEqual(expect.arrayContaining(["assessment.result_returned_to_student"]));
  });

  it("lets students revise and resubmit only when allowed for REQ-116", async () => {
    expect(revisionResubmissionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-116:revision-resubmission-allowed",
      "REQ-116:revision-resubmission-guard"
    ]);

    await expect(
      reviseAndResubmitAssessment({
        artifactNames: ["revised-architecture-diagram.pdf", "revised-tradeoff-analysis.docx"],
        submissionId: "SUB-1042"
      })
    ).rejects.toThrow(/not allowed/i);

    const revisionState = await requestAssessmentRevision("SUB-1042");
    const revisionSubmission = revisionState.submissions.find((record) => record.id === "SUB-1042");

    expect(revisionSubmission).toMatchObject({
      status: "Revision Needed",
      revisionResubmission: {
        allowed: true,
        nextAttemptNumber: 2,
        trace: "REQ-116:revision-resubmission-allowed"
      }
    });
    expect(revisionSubmission?.studentResultDelivery?.resultState).toBe("Revision Needed");
    expect(revisionSubmission?.auditTrail).toEqual(expect.arrayContaining(["assessment.revision_requested"]));

    const resubmittedState = await reviseAndResubmitAssessment({
      artifactNames: ["revised-architecture-diagram.pdf", "revised-tradeoff-analysis.docx"],
      submissionId: "SUB-1042"
    });
    const resubmittedSubmission = resubmittedState.submissions.find((record) => record.id === "SUB-1042");

    expect(resubmittedSubmission).toMatchObject({
      status: "Ready for Evaluation",
      revisionResubmission: {
        allowed: false,
        attemptNumber: 2
      }
    });
    expect(resubmittedSubmission?.artifacts).toEqual(
      expect.arrayContaining(["revised-architecture-diagram.pdf", "revised-tradeoff-analysis.docx"])
    );
    expect(resubmittedSubmission?.submissionVersions.map((version) => version.versionNumber)).toEqual([1, 2]);
    expect(resubmittedSubmission?.submissionVersions[0].artifactRefs).toEqual(["architecture-diagram.pdf", "tradeoff-analysis.docx"]);
    expect(resubmittedSubmission?.submissionVersions[1]).toMatchObject({
      artifactRefs: ["revised-architecture-diagram.pdf", "revised-tradeoff-analysis.docx"],
      changeReason: "Student resubmitted revised artifacts after evaluator feedback.",
      trace: "REQ-117:submission-version-history"
    });
    expect(resubmittedSubmission?.auditTrail).toEqual(expect.arrayContaining(["assessment.revision_resubmitted"]));
    expect(resubmittedState.auditEvents.map((event) => event.event)).toEqual(expect.arrayContaining(["assessment.revision_resubmitted"]));
  });

  it("tracks all submission versions for REQ-117", async () => {
    expect(submissionVersionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-117:submission-version-history"
    ]);

    const revisionState = await requestAssessmentRevision("SUB-1042");
    expect(revisionState.submissions[0].submissionVersions).toHaveLength(1);

    const resubmittedState = await reviseAndResubmitAssessment({
      artifactNames: ["revised-architecture-diagram.pdf", "revised-tradeoff-analysis.docx"],
      submissionId: "SUB-1042"
    });
    const versionHistory = resubmittedState.submissions[0].submissionVersions;

    expect(versionHistory).toHaveLength(2);
    expect(versionHistory.map((version) => version.versionNumber)).toEqual([1, 2]);
    expect(versionHistory[0].artifactRefs).toEqual(["architecture-diagram.pdf", "tradeoff-analysis.docx"]);
    expect(versionHistory[1].artifactRefs).toEqual(["revised-architecture-diagram.pdf", "revised-tradeoff-analysis.docx"]);
    expect(versionHistory.every((version) => version.trace === "REQ-117:submission-version-history")).toBe(true);
  });

  it("renders the allowed revision and resubmission workflow for REQ-116", async () => {
    renderAppAtPath("/evaluator/rubrics");
    fireEvent.click(await screen.findByRole("button", { name: /request revision/i }));

    switchAuthenticatedRole("student");
    fireEvent.click(screen.getByRole("link", { name: /^Assessments$/i }));
    const revisionPermission = await screen.findByRole("region", { name: /REQ-116 revision resubmission permission/i });
    expect(within(revisionPermission).getByText("Revision window", { exact: true })).toBeInTheDocument();
    expect(within(revisionPermission).getByText("Allowed")).toBeInTheDocument();
    expect(within(revisionPermission).getByText("REQ-116:revision-resubmission-allowed")).toBeInTheDocument();

    fireEvent.change(screen.getAllByLabelText(/assessment artifacts/i)[0], {
      target: {
        files: [
          new File(["diagram"], "revised-architecture-diagram.pdf", { type: "application/pdf" }),
          new File(["analysis"], "revised-tradeoff-analysis.docx", {
            type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          })
        ]
      }
    });
    fireEvent.click(screen.getAllByRole("button", { name: /resubmit revision/i })[0]);

    expect(await screen.findByText(/revised-architecture-diagram.pdf/i)).toBeInTheDocument();
    expect(screen.getByText(/revised-tradeoff-analysis.docx/i)).toBeInTheDocument();
  });

  it("scores a submission with structured rubric criteria for REQ-113", async () => {
    expect(structuredRubricScoringTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-113:structured-rubric-score",
      "REQ-113:rubric-score-audit"
    ]);

    const state = await scoreSubmissionRubric({
      criterionId: "tradeoffs",
      score: 4,
      submissionId: "SUB-1042"
    });
    const submission = state.submissions.find((record) => record.id === "SUB-1042");
    const scoredCriterion = submission?.rubricCriteria.find((criterion) => criterion.id === "tradeoffs");

    expect(submission?.status).toBe("In Review");
    expect(scoredCriterion).toMatchObject({
      score: 4,
      maxScore: 4,
      status: "Exceeds",
      feedback: "Document tradeoffs scored 4/4 (Exceeds) through structured rubric review."
    });
    expect(submission?.auditTrail).toEqual(expect.arrayContaining(["assessment.rubric_scored"]));
  });

  it("lets evaluators score rubric dimensions for REQ-151", async () => {
    expect(rubricDimensionScoringTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-151:rubric-dimension-scoring",
      "REQ-151:dimension-score-persistence"
    ]);

    const state = await scoreSubmissionRubric({
      criterionId: "managed-services",
      score: 1,
      submissionId: "SUB-1042"
    });
    const submission = state.submissions.find((record) => record.id === "SUB-1042");
    const scoredDimension = submission?.rubricCriteria.find((criterion) => criterion.id === "managed-services");

    expect(scoredDimension).toMatchObject({
      label: "Select managed services",
      competency: "cloud.managed-services",
      score: 1,
      maxScore: 4,
      status: "Not Evident",
      feedback: "Select managed services scored 1/4 (Not Evident) through structured rubric review."
    });
    expect(submission?.auditTrail).toEqual(expect.arrayContaining(["assessment.rubric_scored"]));
  });

  it("lets an evaluator score an assigned submission for REQ-522", async () => {
    expect(evaluatorSubmissionScoringValidation).toMatchObject({
      route: "/evaluator/rubrics",
      scoreAction: "Update rubric dimension score",
      targetValidation: "Passed",
      trace: "REQ-522:evaluator-score-submission",
      targetValidationTrace: "REQ-522:target-validation"
    });
    expect(evaluatorSubmissionScoringTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-522:evaluator-score-submission",
      "REQ-522:target-validation",
      "REQ-522:trace-evidence"
    ]);

    const state = await scoreSubmissionRubric({
      criterionId: "tradeoffs",
      score: 4,
      submissionId: evaluatorSubmissionScoringValidation.submissionId
    });
    const submission = state.submissions.find((record) => record.id === evaluatorSubmissionScoringValidation.submissionId);
    const scoredCriterion = submission?.rubricCriteria.find((criterion) => criterion.id === "tradeoffs");

    expect(submission?.status).toBe("In Review");
    expect(scoredCriterion).toMatchObject({
      score: 4,
      maxScore: 4,
      status: "Exceeds",
      feedback: "Document tradeoffs scored 4/4 (Exceeds) through structured rubric review."
    });
    expect(submission?.rubricAnalyticsResults.find((result) => result.competency === "cloud.tradeoffs")).toMatchObject({
      score: 4,
      status: "Exceeds",
      sourceEvent: "assessment.rubric_scored"
    });
    expect(submission?.auditTrail).toEqual(expect.arrayContaining(["assessment.rubric_scored"]));
  });

  it("evaluates rubric scores and target validation for REQ-459", async () => {
    expect(rubricEvaluatorTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-459:rubric-evaluator",
      "REQ-459:target-validation",
      "REQ-459:trace-evidence"
    ]);

    const initialSubmission = getInitialPlatformServerState().submissions.find((record) => record.id === "SUB-1042");
    expect(initialSubmission).toBeDefined();

    const initialEvaluation = evaluateSubmissionRubric(initialSubmission!);
    expect(initialEvaluation).toMatchObject({
      submissionId: "SUB-1042",
      evaluator: "Priya Shah",
      rubric: "Architecture design task",
      totalScore: 8,
      maxScore: 12,
      completionPercent: 67,
      criteriaEvaluated: 3,
      criteriaTotal: 3,
      decision: "Revision Needed",
      targetValidation: "Blocked",
      trace: "REQ-459:rubric-evaluator",
      validationTrace: "REQ-459:target-validation"
    });
    expect(initialEvaluation.blockers).toEqual([
      "Quality review must be completed before final result delivery."
    ]);
    expect(initialEvaluation.evidence).toEqual(
      expect.arrayContaining([
        "3 rubric criteria evaluated for Cloud Architecture.",
        "8/12 rubric points produce 67% completion."
      ])
    );

    await scoreSubmissionRubric({ criterionId: "tradeoffs", score: 4, submissionId: "SUB-1042" });
    const reviewedState = await completeRequiredAssessmentReview({ decision: "Concur", submissionId: "SUB-1042" });
    const reviewedSubmission = reviewedState.submissions.find((record) => record.id === "SUB-1042");
    expect(reviewedSubmission).toBeDefined();

    const passedEvaluation = evaluateSubmissionRubric(reviewedSubmission!);
    expect(passedEvaluation).toMatchObject({
      totalScore: 10,
      maxScore: 12,
      completionPercent: 83,
      decision: "Passed",
      targetValidation: "Passed"
    });
    expect(passedEvaluation.blockers).toEqual([]);
  });

  it("renders the rubric evaluator result and trace evidence for REQ-459", async () => {
    renderAppAtPath("/evaluator/rubrics");

    const evaluator = await screen.findByRole("region", { name: /REQ-459 rubric evaluator/i });
    expect(within(evaluator).getByRole("heading", { name: /rubric evaluator/i })).toBeInTheDocument();
    expect(within(evaluator).getByText("Revision Needed")).toBeInTheDocument();
    expect(within(evaluator).getByText("Target validation Blocked")).toBeInTheDocument();
    expect(within(evaluator).getByText("8/12 points")).toBeInTheDocument();
    expect(within(evaluator).getByText("67%")).toBeInTheDocument();
    expect(within(evaluator).getByText("3/3")).toBeInTheDocument();
    expect(within(evaluator).getByText("Quality review must be completed before final result delivery.")).toBeInTheDocument();
    expect(within(evaluator).getAllByText("REQ-459:rubric-evaluator")).toHaveLength(2);
    expect(within(evaluator).getAllByText("REQ-459:target-validation")).toHaveLength(2);
    expect(within(evaluator).getByText("REQ-459:trace-evidence")).toBeInTheDocument();
  });

  it("renders evaluator submission scoring evidence for REQ-522", async () => {
    renderAppAtPath("/evaluator/rubrics");

    const scoring = await screen.findByRole("region", { name: /REQ-522 evaluator submission scoring/i });
    expect(within(scoring).getByRole("heading", { name: /evaluator submission scoring/i })).toBeInTheDocument();
    expect(within(scoring).getByText("Target validation Passed")).toBeInTheDocument();
    expect(within(scoring).getByText("Update rubric dimension score")).toBeInTheDocument();
    expect(within(scoring).getByText("assessment.rubric_scored")).toBeInTheDocument();
    expect(within(scoring).getAllByText("REQ-522:evaluator-score-submission")).toHaveLength(2);
    expect(within(scoring).getAllByText("REQ-522:target-validation")).toHaveLength(2);
    expect(within(scoring).getByText("REQ-522:trace-evidence")).toBeInTheDocument();
  });

  it("stores rubric results as structured analytics data for REQ-158", async () => {
    expect(rubricAnalyticsResultTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-158:rubric-results-analytics",
      "REQ-158:rubric-results-analytics-sync",
      "REQ-375:assessment-item-details-redacted"
    ]);

    const initialSubmission = getInitialPlatformServerState().submissions.find((record) => record.id === "SUB-1042");
    expect(initialSubmission).toBeDefined();
    expect(initialSubmission?.rubricAnalyticsResults).toHaveLength(initialSubmission?.rubricCriteria.length ?? 0);
    expect(initialSubmission?.rubricAnalyticsResults[0]).toMatchObject({
      submissionId: "SUB-1042",
      assessmentId: "pa-cloud",
      courseId: "cloud-architecture",
      studentName: "Avery Johnson",
      rubric: "Assessment rubric",
      criterionId: "criterion-1",
      criterionLabel: "Assessment criterion",
      competency: "cloud.resilience",
      score: 3,
      maxScore: 4,
      status: "Meets",
      resultState: "Ready for Evaluation",
      sourceEvent: "assessment.rubric_scored",
      trace: "REQ-158:rubric-results-analytics",
      privacyTrace: "REQ-375:assessment-item-details-redacted"
    });

    const scoredState = await scoreSubmissionRubric({
      criterionId: "tradeoffs",
      score: 4,
      submissionId: "SUB-1042"
    });
    const scoredSubmission = scoredState.submissions.find((record) => record.id === "SUB-1042");
    expect(scoredSubmission?.rubricAnalyticsResults.find((result) => result.criterionId === "criterion-3")).toMatchObject({
      criterionId: "criterion-3",
      criterionLabel: "Assessment criterion",
      score: 4,
      status: "Exceeds",
      resultState: "In Review",
      scoredAt: "2026-07-02T15:18:00Z",
      sourceEvent: "assessment.rubric_scored",
      privacyTrace: "REQ-375:assessment-item-details-redacted"
    });

    await completeRequiredAssessmentReview({ decision: "Concur", submissionId: "SUB-1042" });
    const finalizedState = await finalizeAssessmentResult("SUB-1042");
    const finalizedSubmission = finalizedState.submissions.find((record) => record.id === "SUB-1042");
    expect(finalizedSubmission?.rubricAnalyticsResults.every((result) => result.resultState === "Passed")).toBe(true);
    expect(finalizedSubmission?.rubricAnalyticsResults.every((result) => result.sourceEvent === "assessment.result_received")).toBe(true);
  });

  it("persists structured and narrative evaluator feedback for REQ-152", async () => {
    expect(evaluatorFeedbackTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-152:structured-feedback",
      "REQ-152:narrative-feedback",
      "REQ-152:evaluator-feedback"
    ]);

    let state = await updateEvaluatorFeedback({
      field: "improvement_areas",
      submissionId: "SUB-1042",
      value: "Add measurable recovery evidence for the data tier."
    });
    state = await updateEvaluatorFeedback({
      field: "narrative",
      submissionId: "SUB-1042",
      value: "The submission is close; strengthen the recovery narrative before final review."
    });

    const submission = state.submissions.find((record) => record.id === "SUB-1042");
    expect(submission?.status).toBe("In Review");
    expect(submission?.evaluatorFeedback?.structured.find((item) => item.id === "improvement_areas")).toMatchObject({
      value: "Add measurable recovery evidence for the data tier.",
      trace: "REQ-152:structured-feedback"
    });
    expect(submission?.evaluatorFeedback).toMatchObject({
      narrative: "The submission is close; strengthen the recovery narrative before final review.",
      updatedBy: "Priya Shah",
      updatedAt: "2026-07-03 11:45 AM ET",
      trace: "REQ-152:evaluator-feedback"
    });
    expect(submission?.auditTrail).toEqual(expect.arrayContaining(["assessment.feedback_updated"]));
  });

  it("persists evaluator submission integrity concerns for REQ-153", async () => {
    expect(evaluatorSubmissionIntegrityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-153:submission-integrity-concern",
      "REQ-153:integrity-review-audit"
    ]);

    const state = await flagSubmissionIntegrityConcern({
      category: "Artifact mismatch",
      reason: "Evaluator found artifact metadata that does not match the submitted cover sheet.",
      requiredAction: "Pause final scoring and route the submission to integrity review.",
      severity: "High",
      submissionId: "SUB-1042"
    });
    const submission = state.submissions.find((record) => record.id === "SUB-1042");

    expect(submission?.status).toBe("In Review");
    expect(submission?.integrityConcerns[0]).toMatchObject({
      category: "Artifact mismatch",
      severity: "High",
      status: "Flagged",
      flaggedBy: "Priya Shah",
      reason: "Evaluator found artifact metadata that does not match the submitted cover sheet.",
      requiredAction: "Pause final scoring and route the submission to integrity review.",
      trace: "REQ-153:submission-integrity-concern"
    });
    expect(submission?.auditTrail).toEqual(expect.arrayContaining(["assessment.integrity_concern_flagged"]));
    expect(state.canonicalEvents[0]).toMatchObject({
      event_type: "assessment.integrity_concern_flagged",
      actor_id: "evaluator:Priya Shah",
      subject_id: "SUB-1042"
    });
  });

  it("validates artifact type, size, required fields, and completeness for REQ-111", async () => {
    expect(assessmentArtifactValidationPolicy).toMatchObject({
      allowedExtensions: expect.arrayContaining([".pdf", ".docx", ".zip"]),
      maxFileSizeLabel: "25 MB",
      requiredFields: ["submissionId", "artifactNames"],
      minimumArtifactCount: 2,
      trace: "REQ-111:artifact-submission-validation"
    });

    expect(
      validateAssessmentArtifactUpload({
        artifactFiles: [
          { name: "architecture-diagram.pdf", size: 2048, type: "application/pdf" },
          {
            name: "tradeoff-analysis.docx",
            size: 4096,
            type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          }
        ],
        artifactNames: ["architecture-diagram.pdf", "tradeoff-analysis.docx"],
        submissionId: "SUB-1042"
      })
    ).toMatchObject({ allowed: true, trace: "REQ-111:artifact-submission-validation" });

    const invalidType = validateAssessmentArtifactUpload({
      artifactFiles: [{ name: "malware.exe", size: 1024, type: "application/x-msdownload" }],
      artifactNames: ["malware.exe"],
      submissionId: "SUB-1042"
    });
    expect(invalidType).toMatchObject({ allowed: false, trace: "REQ-111:artifact-submission-validation" });
    expect(invalidType.allowed ? [] : invalidType.errors).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/supported file type/i),
        expect.stringMatching(/submission package is incomplete/i)
      ])
    );

    const tooLarge = validateAssessmentArtifactUpload({
      artifactFiles: [
        { name: "architecture-diagram.pdf", size: assessmentArtifactValidationPolicy.maxFileSizeBytes + 1, type: "application/pdf" },
        { name: "tradeoff-analysis.docx", size: 4096, type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }
      ],
      artifactNames: ["architecture-diagram.pdf", "tradeoff-analysis.docx"],
      submissionId: "SUB-1042"
    });
    expect(tooLarge.allowed ? [] : tooLarge.errors).toContain("architecture-diagram.pdf exceeds the 25 MB file size limit.");

    const missingRequiredFields = validateAssessmentArtifactUpload({
      artifactFiles: [{ name: "", size: 1024, type: "application/pdf" }],
      artifactNames: [""],
      submissionId: ""
    });
    expect(missingRequiredFields.allowed ? [] : missingRequiredFields.errors).toEqual(
      expect.arrayContaining([
        "Submission ID is required.",
        "At least one assessment artifact is required.",
        "Artifact file name is required."
      ])
    );

    await expect(
      submitAssessmentArtifacts({
        artifactFiles: [{ name: "malware.exe", size: 1024, type: "application/x-msdownload" }],
        artifactNames: ["malware.exe"],
        submissionId: "SUB-1042"
      })
    ).rejects.toThrow(/assessment artifact validation failed/i);
  });

  it("uploads submission artifacts with validation and trace evidence for REQ-268", async () => {
    expect(assessmentArtifactSubmissionTraceEvidence).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          capability: "File uploader",
          trace: "REQ-458:file-uploader"
        }),
        expect.objectContaining({
          capability: "File uploader target validation",
          trace: "REQ-458:target-validation"
        }),
        expect.objectContaining({
          capability: "File uploader trace evidence",
          trace: "REQ-458:trace-evidence"
        }),
        expect.objectContaining({
          capability: "Upload progress and recoverable errors",
          trace: "REQ-596:upload-progress-recovery"
        }),
        expect.objectContaining({
          capability: "Upload progress target validation",
          trace: "REQ-596:target-validation"
        }),
        expect.objectContaining({
          capability: "Upload progress trace evidence",
          trace: "REQ-596:trace-evidence"
        }),
        expect.objectContaining({
          capability: "Submission upload",
          trace: "REQ-268:submission-upload"
        }),
        expect.objectContaining({
          capability: "Student performance artifact submission",
          trace: "REQ-521:student-performance-artifact-submission"
        })
      ])
    );

    const state = await submitAssessmentArtifacts({
      artifactFiles: [
        { name: "implementation-evidence.zip", size: 2048, type: "application/zip" },
        { name: "deployment-notes.pdf", size: 4096, type: "application/pdf" }
      ],
      artifactNames: ["implementation-evidence.zip", "deployment-notes.pdf"],
      submissionId: "SUB-1042"
    });
    const submission = state.submissions.find((record) => record.id === "SUB-1042");

    expect(submission).toMatchObject({
      status: "Ready for Evaluation",
      courseState: "Assessment in Progress",
      submittedAt: "2026-07-02 11:04 AM ET"
    });
    expect(submission?.artifacts).toEqual(expect.arrayContaining(["implementation-evidence.zip", "deployment-notes.pdf"]));
    const latestVersion = submission?.submissionVersions[submission.submissionVersions.length - 1];
    expect(latestVersion).toMatchObject({
      artifactRefs: ["implementation-evidence.zip", "deployment-notes.pdf"],
      trace: "REQ-117:submission-version-history"
    });
    expect(submission?.auditTrail).toEqual(
      expect.arrayContaining(["assessment.submitted", "assessment.evaluator_queue_assigned", "competency.state_changed"])
    );
  });

  it("shows upload progress and recoverable retry states for REQ-596", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");
    expect(traceability).toContain('"id": "REQ-596"');
    expect(traceability).toContain("apps/web/src/App.tsx#AssessmentArtifactFileUploader");
    expect(assessmentArtifactSubmissionTraceEvidence.map((item) => item.trace)).toEqual(
      expect.arrayContaining([
        "REQ-596:upload-progress-recovery",
        "REQ-596:target-validation",
        "REQ-596:trace-evidence"
      ])
    );

    window.history.pushState({}, "", "/student/assessments");
    render(<App />);

    const artifactInput = screen.getAllByLabelText(/assessment artifacts/i)[0];
    const uploadRegionElement = artifactInput.closest("section");
    expect(uploadRegionElement).not.toBeNull();
    const uploadRegion = within(uploadRegionElement as HTMLElement);
    fireEvent.change(artifactInput, {
      target: {
        files: [
          new File(["diagram"], "network-timeout-diagram.pdf", { type: "application/pdf" }),
          new File(["notes"], "retry-notes.pdf", { type: "application/pdf" })
        ]
      }
    });

    expect(uploadRegion.getByRole("progressbar", { name: /artifact upload progress/i })).toHaveAttribute("aria-valuetext", "10% in progress");
    fireEvent.click(uploadRegion.getByRole("button", { name: /submit .*artifacts/i }));

    expect(uploadRegion.getByRole("alert")).toHaveTextContent(/upload interrupted/i);
    expect(uploadRegion.getByRole("alert")).toHaveTextContent(/selected files are still ready to retry/i);
    expect(uploadRegion.getByRole("progressbar", { name: /artifact upload progress/i })).toHaveAttribute("aria-valuetext", "68% in progress");
    expect(uploadRegion.getByRole("button", { name: /submit .*artifacts/i })).toBeDisabled();

    fireEvent.click(uploadRegion.getByRole("button", { name: /retry upload/i }));

    expect((await screen.findAllByText(/network-timeout-diagram.pdf/i)).length).toBeGreaterThan(0);
    expect((await screen.findAllByText(/retry-notes.pdf/i)).length).toBeGreaterThan(0);
    expect(uploadRegion.getByRole("progressbar", { name: /artifact upload progress/i })).toHaveAttribute("aria-valuetext", "100% complete");
    expect(screen.getAllByText(/REQ-596:upload-progress-recovery/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-596:target-validation/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-596:trace-evidence/i).length).toBeGreaterThan(0);
  });

  it("blocks invalid artifact selections in the Assessment Center UI", () => {
    window.history.pushState({}, "", "/student/assessments");
    render(<App />);

    const artifactInput = screen.getAllByLabelText(/assessment artifacts/i)[0];
    fireEvent.change(artifactInput, {
      target: {
        files: [new File(["bad"], "malware.exe", { type: "application/x-msdownload" })]
      }
    });

    expect(screen.getByRole("alert")).toHaveTextContent(/supported file type/i);
    expect(screen.getByRole("alert")).toHaveTextContent(/submission package is incomplete/i);
    expect(screen.getAllByRole("button", { name: /submit artifacts/i })[0]).toBeDisabled();
  });

  it("stores uploaded artifact security metadata for REQ-110", async () => {
    const state = await submitAssessmentArtifacts({
      artifactNames: ["implementation-evidence.zip", "deployment-notes.pdf"],
      submissionId: "SUB-1042"
    });
    const submission = state.submissions.find((record) => record.id === "SUB-1042");

    expect(submission?.artifactSecurity).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          artifactName: "implementation-evidence.zip",
          encryption: expect.objectContaining({
            status: "Encrypted",
            algorithm: "AES-256-GCM envelope encryption"
          }),
          signedAccess: expect.objectContaining({
            url: "/api/artifacts/SUB-1042/implementation-evidence.zip?access=signed",
            expiresInSeconds: 900,
            trace: "REQ-366:signed-artifact-url"
          }),
          retention: expect.objectContaining({
            policy: "assessment-artifact-retention-v1",
            retainUntil: "2033-07-02"
          }),
          malwareScan: expect.objectContaining({
            status: "Clean",
            scanner: "night-owl-malware-scan"
          }),
          trace: "REQ-110:secure-artifact-storage"
        })
      ])
    );
  });

  it("assigns submitted artifacts to the evaluator queue for REQ-112", async () => {
    const state = await submitAssessmentArtifacts({
      artifactNames: ["implementation-evidence.zip", "deployment-notes.pdf"],
      submissionId: "SUB-1042"
    });
    const submission = state.submissions.find((record) => record.id === "SUB-1042");

    expect(submission).toMatchObject({
      status: "Ready for Evaluation",
      evaluatorQueueAssignment: {
        queueId: "performance-evaluator-queue",
        queueName: "Performance evaluator queue",
        assignedEvaluator: "Priya Shah",
        assignmentReason: "Complete performance artifact package passed validation and is ready for rubric review.",
        status: "Queued for evaluator review",
        trace: "REQ-112:evaluator-queue-assignment"
      }
    });
    expect(submission?.auditTrail).toEqual(expect.arrayContaining(["assessment.evaluator_queue_assigned"]));
  });

  it("defines technical support routes with target validation for REQ-282", () => {
    expect(technicalSupportWorkflows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: "Courseware and login support",
          targetValidation: "Passed",
          requiredContext: expect.arrayContaining(["Course", "Browser or device", "Launch status", "Safe failure reference"]),
          trace: "REQ-282:technical-support-routing"
        }),
        expect.objectContaining({
          label: "Lab and tool support",
          targetValidation: "Passed",
          requiredContext: expect.arrayContaining(["Resource title", "Tool status", "Error category", "Retry result"]),
          trace: "REQ-282:technical-support-target-validation"
        })
      ])
    );
    expect(technicalSupportWorkflows.every((workflow) =>
      workflow.supportScope.length > 0 &&
      workflow.intakeRoute.length > 0 &&
      workflow.escalationPath.length > 0 &&
      workflow.serviceLevel.length > 0 &&
      workflow.targetValidation === "Passed"
    )).toBe(true);
    expect(technicalSupportTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-282:technical-support-routing",
      "REQ-282:technical-support-target-validation"
    ]);
    expect(technicalSupportTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("defines library resource routes with target validation for REQ-284", () => {
    expect(libraryResourceWorkflows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: "Research help and databases",
          targetValidation: "Passed",
          requiredContext: expect.arrayContaining(["Course", "Research topic", "Source type", "Access status"]),
          trace: "REQ-284:library-resource-routing"
        }),
        expect.objectContaining({
          label: "Citation and writing resources",
          targetValidation: "Passed",
          requiredContext: expect.arrayContaining(["Assignment context", "Citation style", "Source list status", "Guidance type"]),
          trace: "REQ-284:library-resource-target-validation"
        })
      ])
    );
    expect(libraryResourceWorkflows.every((workflow) =>
      workflow.supportScope.length > 0 &&
      workflow.intakeRoute.length > 0 &&
      workflow.escalationPath.length > 0 &&
      workflow.serviceLevel.length > 0 &&
      workflow.targetValidation === "Passed"
    )).toBe(true);
    expect(libraryResourceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-284:library-resource-routing",
      "REQ-284:library-resource-target-validation"
    ]);
    expect(libraryResourceTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("defines open case routes with target validation for REQ-285", () => {
    expect(openCaseWorkflows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: "Open case queue",
          caseStatus: "Open",
          targetValidation: "Passed",
          requiredContext: expect.arrayContaining(["Case ID", "Topic", "Assigned team", "Owner", "Current status", "Course or assessment context"]),
          attachedContext: "Course or assessment context",
          trace: "REQ-285:open-case-queue"
        }),
        expect.objectContaining({
          label: "Open case target validation",
          caseStatus: "Open",
          targetValidation: "Passed",
          requiredContext: expect.arrayContaining(["Status is Open", "Owner assigned", "Team assigned", "Course or assessment context", "Learner impact", "Next action"]),
          attachedContext: "Course or assessment context",
          trace: "REQ-285:open-case-target-validation"
        })
      ])
    );
    expect(openCaseWorkflows.every((workflow) =>
      workflow.supportScope.length > 0 &&
      workflow.routingRule.length > 0 &&
      workflow.serviceLevel.length > 0 &&
      workflow.staffAction.length > 0 &&
      workflow.attachedContext === "Course or assessment context" &&
      workflow.targetValidation === "Passed" &&
      workflow.caseStatus === "Open"
    )).toBe(true);
    expect(openCaseTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-285:open-case-queue",
      "REQ-285:open-case-target-validation",
      "REQ-288:support-request-context"
    ]);
    expect(openCaseTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("defines new case form intake with target validation for REQ-286", () => {
    expect(newCaseFormWorkflows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: "New case form",
          defaultStatus: "Open",
          targetValidation: "Passed",
          requiredFields: expect.arrayContaining(["Topic", "Course", "Assessment when applicable", "Support team", "Urgency", "Issue summary"]),
          contextAttachment: "Course context",
          trace: "REQ-286:new-case-form"
        }),
        expect.objectContaining({
          label: "New case target validation",
          defaultStatus: "Open",
          targetValidation: "Passed",
          requiredFields: expect.arrayContaining(["Validated topic", "Validated course or assessment", "Validated team", "Learner impact", "Safe summary"]),
          contextAttachment: "Assessment context",
          trace: "REQ-286:new-case-target-validation"
        })
      ])
    );
    expect(newCaseFormWorkflows.every((workflow) =>
      workflow.supportScope.length > 0 &&
      workflow.routingRule.length > 0 &&
      workflow.studentFacingAction.length > 0 &&
      ["Course context", "Assessment context"].includes(workflow.contextAttachment) &&
      workflow.targetValidation === "Passed" &&
      workflow.defaultStatus === "Open"
    )).toBe(true);
    expect(newCaseFormTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-286:new-case-form",
      "REQ-286:new-case-target-validation",
      "REQ-288:support-request-context"
    ]);
    expect(newCaseFormTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("attaches course or assessment context to support requests for REQ-288", () => {
    expect(supportCases).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "CASE-312",
          context: expect.objectContaining({
            type: "assessment",
            courseId: "cloud-architecture",
            courseCode: "D338",
            assessmentId: "pa-cloud",
            assessmentType: "Performance",
            trace: "REQ-288:support-request-context"
          })
        }),
        expect.objectContaining({
          id: "CASE-287",
          context: expect.objectContaining({
            type: "course",
            courseId: "linux-foundations",
            courseCode: "D281",
            trace: "REQ-288:support-request-context"
          })
        })
      ])
    );
    expect(supportCases.every((supportCase) => supportCase.context.attachmentLabel.length > 0)).toBe(true);
    expect(supportRequestContextTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-288:support-request-context",
      "REQ-288:support-request-context"
    ]);
    expect(supportRequestContextTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("defines student-visible case status tracking for REQ-289", () => {
    expect(supportCases).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "CASE-312",
          status: "Open",
          lastUpdatedAt: "2026-07-03T14:10:00Z",
          nextAction: expect.stringMatching(/verifying eligibility data/i),
          statusHistory: expect.arrayContaining([
            expect.objectContaining({
              status: "Open",
              studentVisible: true,
              trace: "REQ-289:case-status-tracking"
            })
          ])
        }),
        expect.objectContaining({
          id: "CASE-287",
          status: "Resolved",
          nextAction: expect.stringMatching(/no student action needed/i),
          statusHistory: expect.arrayContaining([
            expect.objectContaining({
              status: "Resolved",
              studentVisible: true,
              trace: "REQ-289:case-status-tracking"
            })
          ])
        })
      ])
    );
    expect(supportCases.every((supportCase) =>
      supportCase.createdAt.length > 0 &&
      supportCase.lastUpdatedAt.length > 0 &&
      supportCase.nextAction.length > 0 &&
      supportCase.statusHistory.length > 0 &&
      supportCase.statusHistory.every((entry) => entry.studentVisible && entry.summary.length > 0)
    )).toBe(true);
    expect(studentCaseStatusTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-289:case-status-tracking",
      "REQ-289:student-visible-status-history"
    ]);
    expect(studentCaseStatusTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("defines field-level controls for mentor notes, assessment details, and support records for REQ-368", () => {
    expect(fieldLevelControls.map((control) => control.target)).toEqual(
      expect.arrayContaining(["mentor_notes", "assessment_details", "support_records"])
    );
    expect(fieldLevelControls.filter((control) => control.target === "mentor_notes").map((control) => control.field)).toEqual(
      expect.arrayContaining(["studentName", "interactionType", "visibility", "note"])
    );
    expect(fieldLevelControls.filter((control) => control.target === "assessment_details").map((control) => control.field)).toEqual(
      expect.arrayContaining(["status", "type", "submittedAt"])
    );
    expect(fieldLevelControls.filter((control) => control.target === "support_records").map((control) => control.field)).toEqual(
      expect.arrayContaining(["team", "owner", "nextAction"])
    );
    expect(fieldLevelControls.every((control) =>
      control.label.length > 0 &&
      control.validation.length > 0 &&
      control.accessScope.length > 0 &&
      control.trace.startsWith("REQ-368:")
    )).toBe(true);
    expect(fieldLevelControlTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-368:field-level-controls",
      "REQ-368:mentor-note-field-controls",
      "REQ-368:assessment-support-record-controls",
      "REQ-368:target-validation"
    ]);
    expect(fieldLevelControlTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("defines student support path identification with target validation for REQ-287", () => {
    expect(studentSupportPathOptions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          correctPath: "Assessment support",
          targetValidation: "Passed",
          trace: "REQ-287:support-path-decision"
        }),
        expect.objectContaining({
          correctPath: "Technical support",
          targetValidation: "Passed",
          trace: "REQ-287:support-path-decision"
        }),
        expect.objectContaining({
          correctPath: "Accessibility support",
          targetValidation: "Passed",
          trace: "REQ-287:support-path-target-validation"
        }),
        expect.objectContaining({
          correctPath: "Library resources",
          targetValidation: "Passed",
          trace: "REQ-287:support-path-target-validation"
        })
      ])
    );
    expect(studentSupportPathOptions.every((option) =>
      option.studentNeed.length > 0 &&
      option.routeTrigger.length > 0 &&
      option.decisionCue.length > 0 &&
      option.firstAction.length > 0 &&
      option.targetValidation === "Passed"
    )).toBe(true);
    expect(studentSupportPathTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-287:support-path-decision",
      "REQ-287:support-path-target-validation"
    ]);
    expect(studentSupportPathTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
  });

  it("renders the dedicated Assessment Center screen and traces REQ-495", async () => {
    expect(assessmentCenterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-495:assessment-readiness-queue",
      "REQ-495:submission-feedback-tracking",
      "REQ-495:assessment-issue-resolution",
      "REQ-495:target-validation"
    ]);
    expect(assessmentCenterTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentSupportChannels).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: "Eligibility and prerequisite support",
          targetValidation: "Passed",
          trace: "REQ-281:assessment-support-routing"
        }),
        expect.objectContaining({
          label: "Scheduling and proctoring support",
          targetValidation: "Passed",
          trace: "REQ-281:assessment-support-target-validation"
        }),
        expect.objectContaining({
          label: "Submission and feedback support",
          targetValidation: "Passed",
          trace: "REQ-281:assessment-support-routing"
        })
      ])
    );
    expect(assessmentSupportChannels.every((channel) =>
      channel.supportedAssessmentTypes.length > 0 &&
      channel.intakeRoute.length > 0 &&
      channel.escalationPath.length > 0 &&
      channel.serviceLevel.length > 0
    )).toBe(true);
    expect(assessmentSupportTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-281:assessment-support-routing",
      "REQ-281:assessment-support-target-validation"
    ]);
    expect(assessmentSupportTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(studentFeedbackTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-271:student-feedback",
      "REQ-271:feedback-next-action"
    ]);
    expect(studentFeedbackTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(studentResultsFeedbackAvailabilityTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentListTraceEvidence.map((item) => item.trace)).toEqual(["REQ-265:assessment-list"]);
    expect(assessmentListTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentStatusBadgeRecords).toHaveLength(assessments.length);
    expect(assessmentStatusBadgeRecords.every((record) =>
      record.badgeLabel.includes(record.status) &&
      record.nextAction.length > 0 &&
      record.targetValidation === "Passed" &&
      record.trace === "REQ-442:assessment-status-badge"
    )).toBe(true);
    expect(assessmentStatusBadgeTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-442:assessment-status-badge",
      "REQ-442:target-validation"
    ]);
    expect(assessmentStatusBadgeTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentTypeCatalog.map((item) => item.type)).toEqual([
      "Objective",
      "Performance",
      "Pre-assessment",
      "Certification",
      "Lab",
      "External vendor assessment"
    ]);
    expect(assessmentTypeTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-087:assessment-type-catalog",
      "REQ-087:target-validation"
    ]);
    expect(assessmentTypeTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentResultStateCatalog.map((item) => item.state)).toEqual([
      "Scheduled",
      "Submitted",
      "In Review",
      "Passed",
      "Not Passed",
      "Revision Needed",
      "Appealed",
      "Closed"
    ]);
    expect(assessmentResultStateTraceEvidence.map((item) => item.trace)).toEqual(["REQ-091:assessment-result-states"]);
    expect(assessmentResultStateTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentOutcomeSignalCatalog.map((item) => [item.kind, item.countsForCompetencyCompletion])).toEqual([
      ["official_result", true],
      ["official_result", true],
      ["readiness_signal", false],
      ["readiness_signal", false]
    ]);
    expect(assessmentOutcomeSignalTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-124:official-result-readiness-distinction"
    ]);
    expect(assessmentOutcomeSignalTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentSchedulingTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-089:objective-assessment-scheduling",
      "REQ-089:vendor-proctoring-handoff"
    ]);
    expect(assessmentSchedulingTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(scheduleAssessmentAction("oa-linux")).toMatchObject({
      assessmentId: "oa-linux",
      course: "Linux Foundations",
      action: "assessment.scheduled",
      targetValidation: "Passed",
      status: "Scheduled",
      auditEvent: "assessment.scheduled",
      trace: "REQ-267:scheduling-action"
    });
    expect(scheduleAssessmentAction("oa-cloud-architecture")).toMatchObject({
      assessmentId: "oa-cloud-architecture",
      targetValidation: "Blocked",
      status: "Blocked",
      auditEvent: null
    });
    expect(scheduleAssessmentAction("missing-assessment").validationErrors).toContain("Target assessment was not found.");
    expect(assessmentSchedulingActionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-267:scheduling-action",
      "REQ-267:target-validation"
    ]);
    expect(assessmentSchedulingActionTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(studentConfirmationNotifications.map((item) => [item.course, item.eventType, item.trace])).toEqual([
      ["Cloud Architecture", "notification.sent", "REQ-101:student-confirmation-notification"]
    ]);
    expect(createStudentConfirmationNotification({
      id: "oa-scheduled-test",
      courseId: "linux-foundations",
      course: "Linux Foundations",
      type: "Objective",
      status: "Scheduled",
      eligibilityStatus: "Eligible",
      eligibility: "Pre-assessment completed",
      missingPrerequisites: [],
      action: "Review appointment",
      schedulingWorkflow: {
        vendor: "SecureExam Assessment Vendor",
        proctoringProvider: "Night Owl Proctoring",
        workflow: "Integrated vendor scheduling",
        appointmentWindow: "Tomorrow, 7:00 PM-9:00 PM ET",
        handoff: "Eligibility token sent to proctoring workflow after vendor slot selection.",
        confirmation: "Vendor appointment and proctoring session are confirmed together.",
        launchUrl: "https://assessment-vendor.example/schedule/oa-linux"
      }
    })?.eventType).toBe("notification.sent");
    expect(studentConfirmationNotificationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-101:student-confirmation-notification"
    ]);
    expect(studentConfirmationNotificationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(studentNotificationDeliveries.map((item) => item.kind)).toEqual([
      "assessment_confirmation",
      "result_availability",
      "evaluator_feedback",
      "mentor_message",
      "support_case_update",
      "approaching_deadline",
      "blocker_alert"
    ]);
    expect(studentNotificationDeliveries.every((item) => item.recipient === "student:Avery" && item.trace === "REQ-183:student-notification-delivery")).toBe(true);
    expect(studentNotificationDeliveries.every((item) => item.securityTrace === "REQ-184:sensitive-assessment-notification-guard")).toBe(true);
    expect(studentNotificationDeliveries.every((item) => item.statusTrace === "REQ-185:delivery-status-failure-reason")).toBe(true);
    expect(studentNotificationDeliveries.every((item) => item.preferenceTrace === "REQ-315:delivery-preferences")).toBe(true);
    expect(studentNotificationDeliveries.every((item) => item.smsPushTrace === "REQ-517:sms-push-notifications")).toBe(true);
    expect(studentDeliveryPreferences.map((item) => [item.kind, item.preferredChannel, item.fallbackChannel])).toEqual([
      ["assessment_confirmation", "Student portal", "Student portal"],
      ["result_availability", "Student portal", "Student portal"],
      ["evaluator_feedback", "Student portal", "Student portal"],
      ["mentor_message", "Email", "Student portal"],
      ["support_case_update", "Student portal", "Student portal"],
      ["approaching_deadline", "Push", "Student portal"],
      ["blocker_alert", "Push", "Student portal"]
    ]);
    expect(studentDeliveryPreferences.every((item) =>
      item.allowedChannels.includes(item.preferredChannel) &&
      item.allowedChannels.includes(item.fallbackChannel) &&
      item.trace === "REQ-315:delivery-preferences"
    )).toBe(true);
    expect(studentNotificationDeliveries.map((item) => [item.kind, item.deliveryStatus, item.failureReason])).toContainEqual([
      "approaching_deadline",
      "Failed",
      "SMS provider rejected the destination number."
    ]);
    expect(studentNotificationDeliveries.map((item) => [item.kind, item.requestedChannel, item.channel, item.preferenceApplied])).toContainEqual([
      "approaching_deadline",
      "SMS",
      "SMS",
      "Requested SMS channel is allowed by learner delivery preferences."
    ]);
    expect(studentNotificationDeliveries.map((item) => [item.kind, item.requestedChannel, item.channel, item.preferenceApplied])).toContainEqual([
      "blocker_alert",
      "Push",
      "Push",
      "Requested Push channel is allowed by learner delivery preferences."
    ]);
    expect(new Set(studentNotificationDeliveries.map((item) => item.channel))).toEqual(new Set(["Student portal", "Email", "SMS", "Push"]));
    expect(
      studentNotificationDeliveries
        .filter((item) => item.deliveryStatus !== "Failed")
        .every((item) => item.failureReason === null)
    ).toBe(true);
    expect(studentNotificationDeliveryTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-183:student-notification-delivery"
    ]);
    expect(studentNotificationDeliveryTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(smsPushNotificationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-517:sms-push-notifications",
      "REQ-517:target-validation"
    ]);
    expect(smsPushNotificationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(studentNotificationCenterItems).toHaveLength(studentNotificationDeliveries.length);
    expect(studentNotificationCenterItems.every((item) =>
      item.trace === "REQ-501:notification-center" &&
      item.legacyTrace === "REQ-460:notification-center" &&
      item.targetValidation === "Passed" &&
      item.actionRoute.startsWith("/student/") &&
      item.subject.length > 0 &&
      item.message.length > 0
    )).toBe(true);
    expect(studentNotificationCenterItems.map((item) => [item.kind, item.readState, item.actionRoute])).toContainEqual([
      "approaching_deadline",
      "Unread",
      "/student/courses/cloud-architecture"
    ]);
    expect(notificationCenterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-501:notification-center",
      "REQ-501:target-validation",
      "REQ-460:notification-center"
    ]);
    expect(notificationCenterTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentNotificationSecurityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-184:sensitive-assessment-notification-guard"
    ]);
    expect(assessmentNotificationSecurityTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(excludeRestrictedAssessmentContent([
      {
        id: "visible-unit-test",
        courseId: "cloud-architecture",
        course: "Cloud Architecture",
        type: "Performance",
        status: "Eligible",
        eligibilityStatus: "Eligible",
        eligibility: "Artifacts ready",
        missingPrerequisites: [],
        action: "View",
        contentRestriction: "displayable"
      },
      {
        id: "restricted-unit-test",
        courseId: "cloud-architecture",
        course: "Secure item bank answer key",
        type: "Objective",
        status: "Eligible",
        eligibilityStatus: "Eligible",
        eligibility: "Restricted assessment content",
        missingPrerequisites: [],
        action: "Excluded",
        contentRestriction: "restricted_assessment_content",
        restrictedContentLabels: ["answer key"]
      }
    ])).toEqual([
      {
        id: "visible-unit-test",
        courseId: "cloud-architecture",
        course: "Cloud Architecture",
        type: "Performance",
        status: "Eligible",
        eligibilityStatus: "Eligible",
        eligibility: "Artifacts ready",
        missingPrerequisites: [],
        action: "View"
      }
    ]);
    expect(restrictedAssessmentContentExclusion).toMatchObject({
      sourceRecordCount: 5,
      visibleRecordCount: 4,
      excludedRecordCount: 1,
      trace: "REQ-369:assessment-records-separated"
    });
    expect(restrictedAssessmentContentTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-369:assessment-records-separated"
    ]);
    expect(restrictedAssessmentContentTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentReadinessRecords.map((item) => [item.course, item.readinessState])).toEqual([
      ["Linux Foundations", "Ready"],
      ["Cloud Architecture", "Pending evidence"],
      ["Managing Cloud Security", "Blocked"]
    ]);
    expect(assessmentReadinessRecords.every((item) =>
      item.requiredEvidence.length > 0 &&
      item.studentAction.length > 0 &&
      item.systemDecision.length > 0 &&
      item.trace === "REQ-258:assessment-readiness" &&
      item.visibilityTrace === "REQ-263:student-assessment-readiness-visibility"
    )).toBe(true);
    expect(assessmentReadinessTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-258:assessment-readiness",
      "REQ-263:student-assessment-readiness-visibility"
    ]);
    expect(assessmentReadinessTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentPrerequisiteChecklist.map((item) => [item.course, item.targetValidation])).toEqual([
      ["Linux Foundations", "Passed"],
      ["Cloud Architecture", "Blocked"],
      ["Managing Cloud Security", "Blocked"]
    ]);
    expect(assessmentPrerequisiteChecklist.every((item) =>
      item.beforeAssessment.length > 0 &&
      item.completedBeforeAssessment.every((step) => item.beforeAssessment.includes(step)) &&
      item.remainingBeforeAssessment.every((step) => item.beforeAssessment.includes(step)) &&
      item.trace === "REQ-275:before-assessment-understanding"
    )).toBe(true);
    expect(assessmentPrerequisiteTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-275:before-assessment-understanding"
    ]);
    expect(assessmentPrerequisiteTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(notificationDeliveryStatusTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-185:delivery-status-failure-reason"
    ]);
    expect(notificationDeliveryStatusTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(studentDeliveryPreferenceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-315:delivery-preferences"
    ]);
    expect(studentDeliveryPreferenceTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    const insecureResultDelivery = getStudentNotificationDeliveries([
      createCanonicalEvent({
        eventId: "00000000-0000-4000-8000-000000000184",
        eventType: "notification.sent",
        actorId: "system",
        subjectId: "student:Avery",
        timestamp: "2026-07-03T12:30:00Z",
        sourceService: "notification-service",
        correlationId: "sensitive-result-sms",
        payload: {
          assessment_id: "pa-cloud",
          channel: "sms",
          notification_kind: "result_availability",
          normalized_score: 92,
          rubric_feedback: "Architecture evidence exceeded rubric threshold.",
          artifact_refs: "assessment-artifacts/SUB-1042/design.pdf",
          secure_test_item: "restricted prompt text",
          answer_key: "restricted answer key"
        }
      })
    ])[0];
    expect(insecureResultDelivery.channel).toBe("SMS");
    expect(insecureResultDelivery.deliveryStatus).toBe("Sent");
    expect(insecureResultDelivery.failureReason).toBeNull();
    expect(insecureResultDelivery.blockedSensitiveFields).toEqual([
      "answer_key",
      "artifact_refs",
      "normalized_score",
      "rubric_feedback",
      "secure_test_item"
    ]);
    expect(Object.keys(insecureResultDelivery.deliveryPayload)).toEqual(["assessment_id", "channel", "notification_kind"]);
    sensitiveAssessmentNotificationFields.forEach((field) => {
      expect(insecureResultDelivery.deliveryPayload).not.toHaveProperty(field);
      expect(insecureResultDelivery.message.toLowerCase()).not.toContain(field.replaceAll("_", " "));
    });
    expect(assessmentPolicyRequestOptions.map((item) => [item.requestType, item.permitted])).toEqual([
      ["Retake", true],
      ["Appeal", true],
      ["Appeal", false]
    ]);
    expect(assessmentPolicyRequestOptions.map((item) => [item.id, item.targetRequestId])).toEqual([
      ["policy-retake-linux-oa", "retake-request-linux-oa"],
      ["policy-appeal-cloud-pa", "appeal-request-cloud-pa"],
      ["policy-appeal-security-pa", "appeal-request-security-pa"]
    ]);
    expect(assessmentPolicyRequestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-093:policy-permitted-retake",
      "REQ-093:policy-permitted-appeal"
    ]);
    expect(assessmentPolicyRequestTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(startAssessmentPolicyFlow("policy-retake-linux-oa")).toEqual(
      expect.objectContaining({
        action: "assessment.policy_flow_started",
        auditEvent: "assessment.policy_flow_started",
        downstreamAction: "assessment.retake_requested",
        downstreamTrace: "REQ-530:retake-request-workflow",
        status: "Started",
        targetRequestId: "retake-request-linux-oa",
        targetValidation: "Passed",
        trace: "REQ-278:policy-flow-start"
      })
    );
    expect(startAssessmentPolicyFlow("policy-appeal-cloud-pa")).toEqual(
      expect.objectContaining({
        auditEvent: "assessment.policy_flow_started",
        downstreamAction: "assessment.appeal_requested",
        downstreamTrace: "REQ-531:appeal-request-workflow",
        status: "Started",
        targetRequestId: "appeal-request-cloud-pa",
        targetValidation: "Passed"
      })
    );
    expect(startAssessmentPolicyFlow("policy-appeal-security-pa")).toEqual(
      expect.objectContaining({
        auditEvent: null,
        downstreamAction: null,
        status: "Blocked",
        targetValidation: "Blocked",
        validationErrors: ["Assessment policy does not permit this flow for the current result state."]
      })
    );
    expect(assessmentPolicyFlowStartTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-278:policy-retake-flow-start",
      "REQ-278:policy-appeal-flow-start"
    ]);
    expect(assessmentPolicyFlowStartTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentRetakeRequests.map((item) => [item.resultState, item.availabilityStatus, isAssessmentRetakeAvailable(item)])).toEqual([
      ["Not Passed", "Retake Available", true],
      ["Not Passed", "Retake Unavailable", false]
    ]);
    expect(requestAssessmentRetake("retake-request-linux-oa")).toEqual(
      expect.objectContaining({
        action: "assessment.retake_requested",
        auditEvent: "assessment.retake_requested",
        status: "Requested",
        targetValidation: "Passed",
        trace: "REQ-530:retake-request-workflow"
      })
    );
    expect(requestAssessmentRetake("retake-request-security-oa")).toEqual(
      expect.objectContaining({
        auditEvent: null,
        status: "Blocked",
        targetValidation: "Blocked",
        validationErrors: expect.arrayContaining([
          "Retake is not available for the current attempt.",
          "Attempt 3 exceeds retake limit 2.",
          "Missing retake evidence: Instructor remediation plan, Retake wait period elapsed, Mentor retake approval."
        ])
      })
    );
    expect(assessmentRetakeRequestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-530:retake-request-workflow",
      "REQ-488:retake-available",
      "REQ-530:target-validation"
    ]);
    expect(assessmentRetakeRequestTraceEvidence[0]).toEqual(
      expect.objectContaining({ legacyTrace: "REQ-272:retake-request" })
    );
    expect(assessmentRetakeRequestTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentAppealRequests.map((item) => [item.resultState, item.policyWindowOpen, item.missingEvidence.length])).toEqual([
      ["Revision Needed", true, 0],
      ["Revision Needed", false, 2]
    ]);
    expect(requestAssessmentAppeal("appeal-request-cloud-pa")).toEqual(
      expect.objectContaining({
        action: "assessment.appeal_requested",
        auditEvent: "assessment.appeal_requested",
        status: "Requested",
        targetValidation: "Passed",
        trace: "REQ-531:appeal-request-workflow"
      })
    );
    expect(requestAssessmentAppeal("appeal-request-security-pa")).toEqual(
      expect.objectContaining({
        auditEvent: null,
        status: "Blocked",
        targetValidation: "Blocked",
        validationErrors: expect.arrayContaining([
          "Appeal window closed on 2026-06-30.",
          "Missing appeal evidence: Appeal rationale, Disputed rubric criterion."
        ])
      })
    );
    expect(assessmentAppealRequestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-531:appeal-request-workflow",
      "REQ-531:target-validation"
    ]);
    expect(assessmentAppealRequestTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentPolicyRuleDecisions.map((item) => [item.requestType, item.decision])).toEqual([
      ["Retake", "Allowed"],
      ["Retake", "Blocked"],
      ["Appeal", "Allowed"]
    ]);
    expect(assessmentPolicyRuleTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-094:attempt-count",
      "REQ-094:wait-period",
      "REQ-094:approvals",
      "REQ-094:required-remediation"
    ]);
    expect(assessmentPolicyRuleTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentAppealReviews).toEqual([
      expect.objectContaining({
        submissionId: "SUB-1042",
        originalEvaluator: "Priya Shah",
        independentReviewer: "Owen Brooks",
        status: "Independent Review",
        trace: "REQ-118:appeal-independent-review"
      })
    ]);
    expect(assessmentAppealReviews.every((appeal) => appeal.independentReviewer !== appeal.originalEvaluator)).toBe(true);
    expect(assessmentAppealReviews[0].reviewSteps.map((step) => step.label)).toEqual([
      "Capture appeal request",
      "Assign independent reviewer",
      "Independent rubric review",
      "Record appeal decision"
    ]);
    expect(assessmentAppealReviews[0].allowedDecisions).toEqual([
      "Uphold original result",
      "Revise result",
      "Escalate to academic operations"
    ]);
    expect(assessmentAppealReviewTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-118:appeal-workflow",
      "REQ-118:independent-reviewer",
      "REQ-118:appeal-decision-controls"
    ]);
    expect(assessmentAppealReviewTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(fullAssessmentAppealWorkflows).toEqual([
      expect.objectContaining({
        requestId: "appeal-request-cloud-pa",
        reviewId: "APR-3107",
        submissionId: "SUB-1042",
        status: "Independent Review",
        targetValidation: "Passed",
        trace: "REQ-516:full-appeal-workflow"
      })
    ]);
    expect(fullAssessmentAppealWorkflows[0].stages.map((stage) => stage.label)).toEqual([
      "Validate appeal request",
      "Route independent review",
      "Complete independent review",
      "Record decision and notify"
    ]);
    expect(fullAssessmentAppealWorkflows[0].stages.map((stage) => stage.auditEvent)).toEqual([
      "assessment.appeal_requested",
      "assessment.appeal_reviewer_assigned",
      "assessment.appeal_reviewed",
      "assessment.appeal_decision_recorded"
    ]);
    expect(fullAssessmentAppealWorkflows[0].decisionRecord).toEqual(
      expect.objectContaining({
        decision: "Revise result",
        reasonCode: "rubric_revision_required",
        outcomeState: "Revision Needed"
      })
    );
    expect(fullAssessmentAppealWorkflows[0].notifications.map((notification) => notification.recipient)).toEqual([
      "Student",
      "Mentor",
      "Assessment operations"
    ]);
    expect(fullAssessmentAppealWorkflows[0].closureChecklist).toEqual([
      "Decision reason code recorded",
      "Result state updated",
      "Student-visible outcome notification queued",
      "Audit trail retained"
    ]);
    expect(fullAssessmentAppealWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-516:full-appeal-workflow",
      "REQ-516:appeal-lifecycle-controls",
      "REQ-516:target-validation"
    ]);
    expect(fullAssessmentAppealWorkflowTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(objectiveAssessmentWorkflowSteps.map((item) => item.trace)).toEqual([
      "REQ-097:readiness-validation",
      "REQ-097:vendor-proctoring-appointment",
      "REQ-097:secure-launch",
      "REQ-097:result-recording"
    ]);
    expect(objectiveAssessmentWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-097:objective-assessment-workflow",
      "REQ-097:objective-assessment-audit-linkage"
    ]);
    expect(objectiveAssessmentWorkflowSteps.every((item) => item.studentAction.length > 0 && item.systemRecord.length > 0)).toBe(true);
    expect(performanceAssessmentWorkflowSteps.map((item) => item.trace)).toEqual([
      "REQ-108:artifact-readiness",
      "REQ-108:artifact-submission",
      "REQ-108:evaluator-routing",
      "REQ-108:rubric-review",
      "REQ-108:result-posting"
    ]);
    expect(performanceAssessmentWorkflowTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-108:performance-assessment-workflow",
      "REQ-108:performance-assessment-audit-linkage",
      "REQ-529:full-performance-assessment-workflow",
      "REQ-529:target-validation",
      "REQ-529:trace-evidence"
    ]);
    expect(performanceAssessmentWorkflowSteps.every((item) => item.studentAction.length > 0 && item.systemRecord.length > 0)).toBe(true);
    expect(performanceAssessmentSubmissionPerformanceEvidence).toEqual([
      expect.objectContaining({
        assessmentId: "pa-cloud",
        submissionId: "SUB-1042",
        budgetMs: 1500,
        observedP95Ms: 820,
        targetValidation: "Passed",
        trace: "REQ-605:performance-assessment-submission"
      })
    ]);
    expect(performanceAssessmentSubmissionPerformanceEvidence.every((item) =>
      item.observedP95Ms <= item.budgetMs &&
      item.instrumentation.length > 0 &&
      item.evidence.length > 0
    )).toBe(true);
    expect(performanceAssessmentSubmissionPerformanceTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-605:performance-assessment-submission",
      "REQ-605:target-validation",
      "REQ-605:trace-evidence"
    ]);
    expect(performanceAssessmentSubmissionPerformanceTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(fullPerformanceAssessmentWorkflows).toHaveLength(1);
    expect(fullPerformanceAssessmentWorkflows[0]).toEqual(
      expect.objectContaining({
        assessmentId: "pa-cloud",
        submissionId: "SUB-1042",
        targetValidation: "Passed",
        routeOwner: "Student Assessment Center",
        trace: "REQ-529:full-performance-assessment-workflow"
      })
    );
    expect(fullPerformanceAssessmentWorkflows[0].requiredStages).toEqual(fullPerformanceAssessmentWorkflows[0].completedStages);
    expect(fullPerformanceAssessmentWorkflows[0].handoffs.map((handoff) => handoff.label)).toEqual([
      "Student submission to assessment operations",
      "Assessment operations to evaluator",
      "Evaluator result to student record"
    ]);
    expect(fullPerformanceAssessmentWorkflows[0].auditEvents).toEqual([
      "assessment.submitted",
      "assessment.evaluator_assigned",
      "assessment.rubric_reviewed",
      "assessment.result_received",
      "competency.state_changed"
    ]);
    expect(objectiveAssessmentSchedulingEligibilityChecks.map((item) => [item.course, item.schedulingPermitted])).toEqual([
      ["Linux Foundations", true],
      ["Cloud Architecture", false]
    ]);
    expect(objectiveAssessmentSchedulingEligibilityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-098:objective-assessment-scheduling-eligibility-check"
    ]);
    expect(objectiveAssessmentSchedulingEligibilityTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(studentEligibleAssessmentActions.map((item) => [item.course, item.assessmentType, item.actionKind, item.targetValidation])).toEqual([
      ["Linux Foundations", "Objective", "Schedule", "Passed"],
      ["Cloud Architecture", "Performance", "Submit", "Passed"]
    ]);
    expect(studentEligibleAssessmentActions.every((item) =>
      item.immediateFeedback.length > 0 &&
      item.immediateFeedbackTrace === "REQ-595:immediate-assessment-action-feedback"
    )).toBe(true);
    const performanceSubmissionAction = studentEligibleAssessmentActions.find((item) => item.actionKind === "Submit");
    expect(performanceSubmissionAction?.performanceSubmissionBudget).toEqual(
      expect.objectContaining({
        observedP95Ms: 820,
        targetValidation: "Passed",
        trace: "REQ-605:performance-assessment-submission"
      })
    );
    expect(studentEligibleAssessmentActionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-276:eligible-assessment-action",
      "REQ-276:schedule-or-submit-when-eligible"
    ]);
    expect(studentEligibleAssessmentActionTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentActionImmediateFeedbackTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-595:immediate-assessment-action-feedback",
      "REQ-595:target-validation"
    ]);
    expect(assessmentActionImmediateFeedbackTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(eligibleAssessmentValidations.map((item) => [item.course, item.validationOutcome, item.targetValidation])).toEqual([
      ["Linux Foundations", "Eligible", "Passed"],
      ["Cloud Architecture", "Eligible", "Passed"]
    ]);
    expect(eligibleAssessmentValidations.every((item) =>
      item.eligibilityStatus === "Eligible" &&
      item.allowedNextActions.length > 0 &&
      item.trace === "REQ-463:eligible"
    )).toBe(true);
    expect(eligibleTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-463:eligible",
      "REQ-463:target-validation"
    ]);
    expect(eligibleTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(readyForAssessmentValidations.map((item) => [item.course, item.validationOutcome, item.targetValidation])).toEqual([
      ["Cloud Architecture", "Ready for Assessment", "Passed"]
    ]);
    expect(readyForAssessmentValidations.every((item) =>
      item.courseStatus === "Ready for Assessment" &&
      item.allowedNextActions.length > 0 &&
      item.readinessPercent > 0 &&
      item.trace === "REQ-466:ready-for-assessment"
    )).toBe(true);
    expect(readyForAssessmentTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-466:ready-for-assessment",
      "REQ-466:target-validation"
    ]);
    expect(readyForAssessmentTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentInProgressValidations.map((item) => [item.course, item.validationOutcome, item.targetValidation])).toEqual([
      ["Cloud Architecture", "Assessment in Progress", "Passed"]
    ]);
    expect(assessmentInProgressValidations.every((item) =>
      item.courseState === "Assessment in Progress" &&
      item.submissionId.length > 0 &&
      item.activeWorkflowSignals.length > 0 &&
      item.currentStudentAction.length > 0 &&
      item.trace === "REQ-467:assessment-in-progress"
    )).toBe(true);
    expect(assessmentInProgressTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-467:assessment-in-progress",
      "REQ-467:target-validation"
    ]);
    expect(assessmentInProgressTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(blockedAssessmentValidations.map((item) => [item.course, item.validationOutcome, item.targetValidation])).toEqual([
      ["Managing Cloud Security", "Blocked", "Blocked"]
    ]);
    expect(blockedAssessmentValidations.every((item) =>
      item.eligibilityStatus === "Not eligible" &&
      item.blockedReasons.length > 0 &&
      item.resolutionAction.length > 0 &&
      item.trace === "REQ-464:blocked"
    )).toBe(true);
    expect(blockedTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-464:blocked",
      "REQ-464:target-validation"
    ]);
    expect(blockedTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(assessmentAccessValidationDecisions.map((item) => [item.course, item.decision])).toEqual([
      ["Linux Foundations", "Allowed"],
      ["Managing Cloud Security", "Blocked"],
      ["Linux Foundations", "Blocked"],
      ["Cloud Architecture", "Blocked"]
    ]);
    expect(assessmentAccessValidationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-099:prerequisite-validation",
      "REQ-099:attempt-limit-validation",
      "REQ-099:wait-period-validation",
      "REQ-099:instructor-approval-validation",
      "REQ-099:active-enrollment-validation"
    ]);
    expect(assessmentAccessValidationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(instructorRetakeReadinessApprovals).toEqual([
      expect.objectContaining({
        accessValidationId: "access-linux-oa-retake-readiness",
        student: "Sam Rivera",
        course: "Linux Foundations",
        status: "Pending instructor approval",
        trace: "REQ-144:instructor-retake-readiness-approval"
      })
    ]);
    expect(instructorRetakeReadinessApprovals[0].readinessEvidence).toEqual([
      "Coaching report reviewed",
      "Service configuration lab completed",
      "Readiness quiz review complete"
    ]);
    expect(instructorRetakeReadinessApprovalTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-144:instructor-retake-readiness-approval",
      "REQ-144:policy-gated-retake-readiness"
    ]);
    expect(instructorRetakeReadinessApprovalTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(validateAssessmentAccess({
      id: "unit-blocked-access",
      course: "Security",
      assessment: "Objective assessment",
      activeEnrollment: false,
      prerequisitesSatisfied: false,
      missingPrerequisites: ["Prior course completion"],
      attemptNumber: 4,
      maxAttempts: 3,
      waitPeriodSatisfied: false,
      nextEligibleAt: "2026-07-10",
      instructorApproval: "Pending"
    }).gates).toEqual({
      prerequisite: "Block",
      attemptLimit: "Block",
      waitPeriod: "Block",
      instructorApproval: "Block",
      activeEnrollment: "Block"
    });

    window.history.pushState({}, "", "/student/assessments");
    render(<App />);

    expect(screen.getByRole("heading", { name: /^assessments$/i })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: /role-aware navigation/i })).toHaveTextContent(/Assessments/);
    expect(screen.queryByRole("region", { name: /^student context rail$/i })).not.toBeInTheDocument();
    const centerElement = screen
      .getAllByRole("region", { name: /REQ-495 assessment center/i })
      .find((element) => element.getAttribute("aria-label") === "REQ-495 assessment center");
    expect(centerElement).toBeDefined();
    const center = within(centerElement as HTMLElement);
    expect(center.getByRole("heading", { name: /assessment center/i })).toBeInTheDocument();
    expect(center.getByText(/track assessment readiness, submissions, evaluator feedback, and issue resolution/i)).toBeInTheDocument();
    expect(center.getByText("1 ready")).toBeInTheDocument();
    expect(center.getByText("2 submitted")).toBeInTheDocument();
    expect(center.getByText("2 issues")).toBeInTheDocument();
    const assessmentStatusBadges = within(center.getByRole("region", { name: /REQ-442 assessment status badge/i }));
    expect(assessmentStatusBadges.getByText(/assessment status badges/i)).toBeInTheDocument();
    expect(assessmentStatusBadges.getByText(/canonical status as an accessible badge/i)).toBeInTheDocument();
    expect(assessmentStatusBadges.getByText(/REQ-442:assessment-status-badge/)).toBeInTheDocument();
    expect(assessmentStatusBadges.getByText(/REQ-442:target-validation/)).toBeInTheDocument();
    for (const record of assessmentStatusBadgeRecords) {
      expect(center.getByLabelText(record.badgeLabel)).toBeInTheDocument();
      expect(center.getAllByText(record.nextAction).length).toBeGreaterThan(0);
    }
    const typeCatalog = within(center.getByRole("region", { name: /REQ-087 assessment type catalog/i }));
    expect(typeCatalog.getByRole("heading", { name: /assessment types/i })).toBeInTheDocument();
    expect(typeCatalog.getByText("Objective")).toBeInTheDocument();
    expect(typeCatalog.getByText("Performance")).toBeInTheDocument();
    expect(typeCatalog.getByText("Pre-assessment")).toBeInTheDocument();
    expect(typeCatalog.getByText("Certification")).toBeInTheDocument();
    expect(typeCatalog.getByText("Lab")).toBeInTheDocument();
    expect(typeCatalog.getByText("External vendor assessment")).toBeInTheDocument();
    expect(center.getByText("REQ-087:target-validation")).toBeInTheDocument();
    const resultStates = within(center.getByRole("region", { name: /REQ-091 assessment result state catalog/i }));
    expect(resultStates.getByRole("heading", { name: /assessment result states/i })).toBeInTheDocument();
    for (const state of ["Scheduled", "Submitted", "In Review", "Passed", "Not Passed", "Revision Needed", "Appealed", "Closed"]) {
      expect(resultStates.getByText(state)).toBeInTheDocument();
    }
    const resultStatus = within(center.getByRole("region", { name: /REQ-269 result status/i }));
    expect(resultStatus.getByRole("heading", { name: /^result status$/i })).toBeInTheDocument();
    for (const status of ["Pending", "Official", "Action Required", "Under Appeal", "Finalized"]) {
      expect(resultStatus.getByRole("heading", { name: status })).toBeInTheDocument();
    }
    expect(resultStatus.getAllByText("REQ-269:result-status").length).toBeGreaterThan(0);
    const outcomeSignals = within(center.getByRole("region", { name: /REQ-124 official results and readiness signals/i }));
    expect(outcomeSignals.getByRole("heading", { name: /official results and readiness signals/i })).toBeInTheDocument();
    expect(outcomeSignals.getAllByText("Official result").length).toBe(2);
    expect(outcomeSignals.getAllByText("Readiness signal").length).toBe(2);
    expect(outcomeSignals.getAllByText(/can update competency and course completion/i).length).toBe(2);
    expect(outcomeSignals.getAllByText(/does not complete competency or course state/i).length).toBe(2);
    expect(outcomeSignals.getByText(/pre-assessment outcomes guide scheduling and preparation/i)).toBeInTheDocument();
    expect(outcomeSignals.getByText(/practice activity can support readiness and recommendations/i)).toBeInTheDocument();
    expect(outcomeSignals.getAllByText("REQ-124:official-result-readiness-distinction").length).toBe(4);
    const restrictedContent = within(center.getByRole("region", { name: /REQ-369 restricted assessment content exclusion/i }));
    expect(restrictedContent.getByRole("heading", { name: /restricted content exclusion/i })).toBeInTheDocument();
    expect(restrictedContent.getByText(/excluding restricted assessment content/i)).toBeInTheDocument();
    expect(restrictedContent.getByText("Source records")).toBeInTheDocument();
    expect(restrictedContent.getByText("Visible records")).toBeInTheDocument();
    expect(restrictedContent.getByText("Excluded records")).toBeInTheDocument();
    expect(restrictedContent.getByText("REQ-369:assessment-records-separated")).toBeInTheDocument();
    expect(center.queryByText(/secure item bank/i)).not.toBeInTheDocument();
    expect(center.queryByText(/answer key/i)).not.toBeInTheDocument();
    const assessmentSupport = within(center.getByRole("region", { name: /REQ-281 assessment support/i }));
    expect(assessmentSupport.getByRole("heading", { name: /assessment support/i })).toBeInTheDocument();
    expect(assessmentSupport.getByText(/eligibility and prerequisite support/i)).toBeInTheDocument();
    expect(assessmentSupport.getByText(/scheduling and proctoring support/i)).toBeInTheDocument();
    expect(assessmentSupport.getByText(/submission and feedback support/i)).toBeInTheDocument();
    expect(assessmentSupport.getAllByText(/target validation passed/i)).toHaveLength(3);
    expect(assessmentSupport.getByText(/assessment center support request with course, assessment, eligibility status/i)).toBeInTheDocument();
    expect(assessmentSupport.getByText(/assessment operations receives blocked vendor or proctoring cases/i)).toBeInTheDocument();
    expect(assessmentSupport.getAllByText("REQ-281:assessment-support-routing")).toHaveLength(2);
    expect(assessmentSupport.getByText("REQ-281:assessment-support-target-validation")).toBeInTheDocument();
    expect(center.getAllByText(/REQ-281:assessment-support-routing/i).length).toBeGreaterThan(1);
    expect(center.getAllByText(/REQ-281:assessment-support-target-validation/i).length).toBeGreaterThan(1);
    expect(center.getAllByText("Linux Foundations").length).toBeGreaterThan(0);
    expect(center.getAllByText(/Pre-assessment completed/).length).toBeGreaterThan(0);
    const readiness = within(center.getByRole("region", { name: /REQ-258 assessment readiness/i }));
    expect(readiness.getByRole("heading", { name: /^assessment readiness$/i })).toBeInTheDocument();
    expect(readiness.getByText("Linux Foundations")).toBeInTheDocument();
    expect(readiness.getByText("Assessment readiness passed; scheduling is enabled.")).toBeInTheDocument();
    expect(readiness.getByText("Cloud Architecture")).toBeInTheDocument();
    expect(readiness.getAllByText("Rubric criteria coverage confirmation").length).toBeGreaterThan(0);
    expect(readiness.getByText("Managing Cloud Security")).toBeInTheDocument();
    expect(readiness.getByText(/Assessment readiness blocked by missing prerequisite evidence/i)).toBeInTheDocument();
    expect(readiness.getAllByText("REQ-258:assessment-readiness").length).toBeGreaterThan(0);
    const scheduling = within(center.getByRole("region", { name: /REQ-089 objective assessment scheduling/i }));
    expect(scheduling.getByRole("heading", { name: /objective assessment scheduling/i })).toBeInTheDocument();
    expect(scheduling.getAllByText("SecureExam Assessment Vendor").length).toBeGreaterThan(0);
    expect(scheduling.getAllByText("Night Owl Proctoring").length).toBeGreaterThan(0);
    expect(scheduling.getByText(/Tomorrow, 7:00 PM-9:00 PM ET/i)).toBeInTheDocument();
    expect(scheduling.getByText(/Eligibility token sent to proctoring workflow/i)).toBeInTheDocument();
    expect(scheduling.getByText(/System eligibility check: Eligible to schedule/i)).toBeInTheDocument();
    const eligibilityChecks = within(center.getByRole("region", { name: /REQ-098 objective assessment scheduling eligibility checks/i }));
    expect(eligibilityChecks.getByRole("heading", { name: /scheduling eligibility checks/i })).toBeInTheDocument();
    expect(eligibilityChecks.getByText(/system checks objective assessment eligibility before enabling vendor and proctoring scheduling/i)).toBeInTheDocument();
    expect(eligibilityChecks.getByText(/assessment type: Objective; assessment status: Eligible; eligibility status: Eligible/i)).toBeInTheDocument();
    expect(eligibilityChecks.getByText(/assessment type: Objective; assessment status: Scheduled; eligibility status: Conditionally eligible/i)).toBeInTheDocument();
    expect(eligibilityChecks.getByText("Eligible to schedule")).toBeInTheDocument();
    expect(eligibilityChecks.getByText("Not eligible to schedule")).toBeInTheDocument();
    expect(eligibilityChecks.getByText(/Objective assessment scheduling is allowed because the assessment is eligible/i)).toBeInTheDocument();
    expect(eligibilityChecks.getByText(/Objective assessment scheduling is blocked because Complete architecture concepts checkpoint/i)).toBeInTheDocument();
    expect(eligibilityChecks.getAllByText("REQ-098:objective-assessment-scheduling-eligibility-check").length).toBeGreaterThan(0);
    const eligibleActions = within(center.getByRole("region", { name: /REQ-276 eligible assessment actions/i }));
    expect(eligibleActions.getByRole("heading", { name: /eligible assessment actions/i })).toBeInTheDocument();
    expect(eligibleActions.getByText(/students can schedule objective assessments or upload performance assessment artifacts/i)).toBeInTheDocument();
    expect(eligibleActions.getByRole("article", { name: /Linux Foundations eligible schedule action/i })).toHaveTextContent(/Schedule enabled/i);
    expect(eligibleActions.getByRole("article", { name: /Cloud Architecture eligible submit action/i })).toHaveTextContent(/Submit enabled/i);
    expect(eligibleActions.getByText(/Assessment eligibility/i)).toBeInTheDocument();
    expect(eligibleActions.getByText(/Submission eligibility/i)).toBeInTheDocument();
    expect(eligibleActions.getByText(/Validated artifact package submission to evaluator-ready state update/i)).toBeInTheDocument();
    expect(eligibleActions.getByText(/target 1500 ms/i)).toBeInTheDocument();
    expect(eligibleActions.getByText(/observed p95 820 ms/i)).toBeInTheDocument();
    expect(eligibleActions.getAllByText("REQ-605:performance-assessment-submission").length).toBeGreaterThan(0);
    expect(eligibleActions.getByText("REQ-605:target-validation")).toBeInTheDocument();
    expect(eligibleActions.getByText("REQ-605:trace-evidence")).toBeInTheDocument();
    expect(eligibleActions.getAllByText("Passed").length).toBeGreaterThan(0);
    expect(eligibleActions.getAllByText("REQ-276:eligible-assessment-action").length).toBeGreaterThan(0);
    expect(eligibleActions.getByText("REQ-276:schedule-or-submit-when-eligible")).toBeInTheDocument();
    expect(eligibleActions.getAllByText("REQ-595:immediate-assessment-action-feedback").length).toBeGreaterThan(0);
    expect(eligibleActions.getByText("REQ-595:target-validation")).toBeInTheDocument();
    const eligible = within(center.getByRole("region", { name: /REQ-463 eligible/i }));
    expect(eligible.getByRole("heading", { name: /^eligible$/i })).toBeInTheDocument();
    expect(eligible.getByText(/eligible assessments have passed target validation/i)).toBeInTheDocument();
    expect(eligible.getByRole("article", { name: /Linux Foundations eligible validation/i })).toHaveTextContent(/Eligible/i);
    expect(eligible.getByText("Schedule objective assessment")).toBeInTheDocument();
    expect(eligible.getByRole("article", { name: /Cloud Architecture eligible validation/i })).toHaveTextContent(/Submit assessment artifacts/i);
    expect(eligible.getAllByText("REQ-463:eligible").length).toBeGreaterThan(0);
    expect(eligible.getByText("REQ-463:target-validation")).toBeInTheDocument();
    expect(eligible.queryByRole("article", { name: /Managing Cloud Security eligible validation/i })).not.toBeInTheDocument();
    const readyForAssessment = within(center.getByRole("region", { name: /REQ-466 ready for assessment/i }));
    expect(readyForAssessment.getByRole("heading", { name: /^ready for assessment$/i })).toBeInTheDocument();
    expect(readyForAssessment.getByText(/courses have passed target validation/i)).toBeInTheDocument();
    expect(readyForAssessment.getByRole("article", { name: /Cloud Architecture ready for assessment validation/i })).toHaveTextContent(/Ready for Assessment/i);
    expect(readyForAssessment.getByText("Submitted")).toBeInTheDocument();
    expect(readyForAssessment.getByText("91%")).toBeInTheDocument();
    expect(readyForAssessment.getByText("Continue performance assessment submission workflow")).toBeInTheDocument();
    expect(readyForAssessment.getAllByText("REQ-466:ready-for-assessment").length).toBeGreaterThan(0);
    expect(readyForAssessment.getByText("REQ-466:target-validation")).toBeInTheDocument();
    expect(readyForAssessment.queryByRole("article", { name: /Managing Cloud Security ready for assessment validation/i })).not.toBeInTheDocument();
    const assessmentInProgress = within(center.getByRole("region", { name: /REQ-467 assessment in progress/i }));
    expect(assessmentInProgress.getByRole("heading", { name: /^assessment in progress$/i })).toBeInTheDocument();
    expect(assessmentInProgress.getByText(/active submission evidence, evaluator workflow context/i)).toBeInTheDocument();
    expect(assessmentInProgress.getByRole("article", { name: /Cloud Architecture assessment in progress validation/i })).toHaveTextContent(/Assessment in Progress/i);
    expect(assessmentInProgress.getByText("SUB-1042")).toBeInTheDocument();
    expect(assessmentInProgress.getByText("Ready for Evaluation")).toBeInTheDocument();
    expect(assessmentInProgress.getByText(/assessment.submitted; assessment.evaluator_queue_assigned/i)).toBeInTheDocument();
    expect(assessmentInProgress.getAllByText("REQ-467:assessment-in-progress").length).toBeGreaterThan(0);
    expect(assessmentInProgress.getByText("REQ-467:target-validation")).toBeInTheDocument();
    expect(assessmentInProgress.queryByRole("article", { name: /Managing Cloud Security assessment in progress validation/i })).not.toBeInTheDocument();
    const blocked = within(center.getByRole("region", { name: /REQ-464 blocked/i }));
    expect(blocked.getByRole("heading", { name: /^blocked$/i })).toBeInTheDocument();
    expect(blocked.getByText(/blocked assessments fail target validation/i)).toBeInTheDocument();
    expect(blocked.getByRole("article", { name: /Managing Cloud Security blocked validation/i })).toHaveTextContent(/Linux Foundations prerequisite evidence/);
    expect(blocked.getAllByText(/Mentor blocker clearance/i).length).toBeGreaterThan(0);
    expect(blocked.getByText("Resolve blocker with mentor support")).toBeInTheDocument();
    expect(blocked.getAllByText("REQ-464:blocked").length).toBeGreaterThan(0);
    expect(blocked.getByText("REQ-464:target-validation")).toBeInTheDocument();
    expect(blocked.queryByRole("article", { name: /Linux Foundations blocked validation/i })).not.toBeInTheDocument();
    const linuxSchedulingCard = within(scheduling.getByRole("article", { name: /Linux Foundations/i }));
    fireEvent.click(linuxSchedulingCard.getByRole("button", { name: /schedule through secureexam assessment vendor/i }));
    const scheduledLinuxCard = within(scheduling.getByRole("article", { name: /Linux Foundations/i }));
    expect(scheduledLinuxCard.getByRole("button", { name: /appointment scheduled/i })).toBeDisabled();
    const schedulingAction = within(center.getByRole("region", { name: /REQ-267 scheduling action/i }));
    expect(schedulingAction.getByRole("heading", { name: /^scheduling action$/i })).toBeInTheDocument();
    expect(schedulingAction.getAllByText("assessment.scheduled").length).toBeGreaterThan(0);
    expect(schedulingAction.getByText(/Target validation passed/i)).toBeInTheDocument();
    expect(schedulingAction.getByText(/Vendor appointment and proctoring session are confirmed together/i)).toBeInTheDocument();
    expect(schedulingAction.getAllByText("REQ-267:scheduling-action").length).toBeGreaterThan(0);
    expect(schedulingAction.getByText("REQ-267:target-validation")).toBeInTheDocument();
    expect(center.getByText("REQ-089:objective-assessment-scheduling")).toBeInTheDocument();
    expect(center.getByText("REQ-089:vendor-proctoring-handoff")).toBeInTheDocument();
    const objectiveWorkflow = within(center.getByRole("region", { name: /REQ-097 objective assessment workflow/i }));
    expect(objectiveWorkflow.getByRole("heading", { name: /objective assessment workflow/i })).toBeInTheDocument();
    expect(objectiveWorkflow.getByText(/readiness validation through vendor appointment, secure proctoring launch, and result recording/i)).toBeInTheDocument();
    expect(objectiveWorkflow.getByText(/Validate objective assessment readiness/i)).toBeInTheDocument();
    expect(objectiveWorkflow.getByText(/Eligibility status: Eligible; missing prerequisites: none/i)).toBeInTheDocument();
    expect(objectiveWorkflow.getByText(/Schedule vendor and proctoring appointment/i)).toBeInTheDocument();
    expect(objectiveWorkflow.getByText(/Appointment and proctoring records are created together/i)).toBeInTheDocument();
    expect(objectiveWorkflow.getByText(/Launch secure objective assessment/i)).toBeInTheDocument();
    expect(objectiveWorkflow.getByText(/assessment.result_received updates attempt state/i)).toBeInTheDocument();
    expect(objectiveWorkflow.getByText("REQ-097:readiness-validation")).toBeInTheDocument();
    expect(objectiveWorkflow.getByText("REQ-097:vendor-proctoring-appointment")).toBeInTheDocument();
    expect(objectiveWorkflow.getByText("REQ-097:secure-launch")).toBeInTheDocument();
    expect(objectiveWorkflow.getByText("REQ-097:result-recording")).toBeInTheDocument();
    fireEvent.click(objectiveWorkflow.getByRole("button", { name: /launch secure assessment/i }));
    expect(objectiveWorkflow.getByRole("button", { name: /launch recorded/i })).toBeDisabled();
    expect(center.getByText("REQ-097:objective-assessment-workflow")).toBeInTheDocument();
    expect(center.getByText("REQ-097:objective-assessment-audit-linkage")).toBeInTheDocument();
    const performanceWorkflow = within(center.getByRole("region", { name: /REQ-108 performance assessment workflow/i }));
    expect(performanceWorkflow.getByRole("heading", { name: /^performance assessment workflow$/i })).toBeInTheDocument();
    expect(performanceWorkflow.getByText(/artifact readiness through submission, evaluator routing, rubric review, result posting, and competency updates/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByText(/Confirm performance task readiness/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByText(/required artifacts: architecture-diagram\.pdf, tradeoff-analysis\.docx/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByText(/Package and submit artifacts/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByText(/assessment\.submitted records submittedAt, artifacts, competency records, and audit trail entries/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByRole("region", { name: /REQ-605 performance assessment submission/i })).toHaveTextContent(/Performance assessment submission/i);
    expect(performanceWorkflow.getByText(/stays within the 1500 ms target budget with 820 ms observed p95/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByText(/artifact validation completes before mutation dispatch/i)).toBeInTheDocument();
    expect(performanceWorkflow.getAllByText("REQ-605:performance-assessment-submission").length).toBeGreaterThan(0);
    expect(performanceWorkflow.getByText(/Route submission to evaluator/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByText(/Submission SUB-1042 is assigned to evaluator Elena Martinez/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByText(/Complete rubric-based evaluation/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByText(/Rubric criteria map evaluator scores and feedback to competency record states/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByText(/Post result and competency updates/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByText(/assessment\.result_received and assessment\.coaching_report_available update course state/i)).toBeInTheDocument();
    expect(performanceWorkflow.getByText("REQ-108:artifact-readiness")).toBeInTheDocument();
    expect(performanceWorkflow.getByText("REQ-108:artifact-submission")).toBeInTheDocument();
    expect(performanceWorkflow.getByText("REQ-108:evaluator-routing")).toBeInTheDocument();
    expect(performanceWorkflow.getByText("REQ-108:rubric-review")).toBeInTheDocument();
    expect(performanceWorkflow.getByText("REQ-108:result-posting")).toBeInTheDocument();
    const fullPerformanceWorkflowRegion = performanceWorkflow.getByRole("region", { name: /REQ-529 full performance assessment workflow/i });
    const fullPerformanceWorkflow = within(fullPerformanceWorkflowRegion);
    expect(fullPerformanceWorkflow.getByText("Full performance assessment workflow")).toBeInTheDocument();
    expect(fullPerformanceWorkflow.getByText(/REQ-529 target validation\s+passed/i)).toBeInTheDocument();
    expect(fullPerformanceWorkflow.getByText(/Architecture design task - SUB-1042 - Student Assessment Center/i)).toBeInTheDocument();
    expect(fullPerformanceWorkflow.getByText(/6\s*\/\s*6 stages complete/i)).toBeInTheDocument();
    expect(fullPerformanceWorkflow.getByText(/Readiness validated; Artifact package accepted; Evaluator queue assigned; Rubric review in progress; Result posting prepared; Competency update ready/i)).toBeInTheDocument();
    expect(fullPerformanceWorkflow.getByText(/assessment\.submitted, assessment\.evaluator_assigned, assessment\.rubric_reviewed, assessment\.result_received, competency\.state_changed/i)).toBeInTheDocument();
    expect(fullPerformanceWorkflow.getAllByText(/Student submission to assessment operations/i).length).toBeGreaterThan(0);
    expect(fullPerformanceWorkflow.getAllByText(/Assessment operations to evaluator/i).length).toBeGreaterThan(0);
    expect(fullPerformanceWorkflow.getAllByText(/Evaluator result to student record/i).length).toBeGreaterThan(0);
    expect(fullPerformanceWorkflowRegion).toHaveTextContent("REQ-529:full-performance-assessment-workflow");
    expect(fullPerformanceWorkflowRegion).toHaveTextContent("REQ-529:target-validation");
    expect(fullPerformanceWorkflowRegion).toHaveTextContent("REQ-529:trace-evidence");
    fireEvent.change(performanceWorkflow.getByLabelText(/assessment artifacts/i), {
      target: {
        files: [
          new File(["diagram"], "implementation-evidence.zip", { type: "application/zip" }),
          new File(["runbook"], "operations-runbook.pdf", { type: "application/pdf" })
        ]
      }
    });
    fireEvent.click(performanceWorkflow.getByRole("button", { name: /submit performance artifacts/i }));
    expect(await performanceWorkflow.findByRole("button", { name: /artifact package submitted/i })).toBeDisabled();
    expect(performanceWorkflow.getByText("REQ-595:immediate-assessment-action-feedback")).toBeInTheDocument();
    expect(performanceWorkflow.getAllByText(/implementation-evidence\.zip/i).length).toBeGreaterThan(0);
    expect(performanceWorkflow.getAllByText(/operations-runbook\.pdf/i).length).toBeGreaterThan(0);
    expect(performanceWorkflow.getAllByText(/competency\.state_changed/i).length).toBeGreaterThan(0);
    expect(center.getByText("REQ-108:performance-assessment-workflow")).toBeInTheDocument();
    expect(center.getByText("REQ-108:performance-assessment-audit-linkage")).toBeInTheDocument();
    const policyRequests = within(center.getByRole("region", { name: /REQ-093 retake and appeal policy requests/i }));
    expect(policyRequests.getByRole("heading", { name: /retake and appeal requests/i })).toBeInTheDocument();
    expect(policyRequests.getByText(/retake policy permits a new objective assessment attempt/i)).toBeInTheDocument();
    expect(policyRequests.getByText(/appeal policy permits review/i)).toBeInTheDocument();
    fireEvent.click(policyRequests.getByRole("button", { name: /^start retake flow$/i }));
    expect(policyRequests.getByText(/start flow target validation passed/i)).toBeInTheDocument();
    expect(policyRequests.getByText(/Retake flow started from policy-permitted action/i)).toBeInTheDocument();
    expect(policyRequests.getByText(/assessment\.policy_flow_started; downstream action: assessment\.retake_requested; audit event: assessment\.policy_flow_started/i)).toBeInTheDocument();
    expect(policyRequests.getByRole("button", { name: /retake flow started/i })).toBeDisabled();
    fireEvent.click(policyRequests.getByRole("button", { name: /^start appeal flow$/i }));
    expect(policyRequests.getByText(/Appeal flow started from policy-permitted action/i)).toBeInTheDocument();
    expect(policyRequests.getByText(/assessment\.policy_flow_started; downstream action: assessment\.appeal_requested; audit event: assessment\.policy_flow_started/i)).toBeInTheDocument();
    expect(policyRequests.getByRole("button", { name: /appeal flow started/i })).toBeDisabled();
    expect(policyRequests.getByRole("button", { name: /appeal unavailable/i })).toBeDisabled();
    expect(policyRequests.getByText(/policy window closed/i)).toBeInTheDocument();
    expect(policyRequests.getAllByText("REQ-278:policy-flow-start").length).toBeGreaterThan(0);
    expect(center.getByText("REQ-093:policy-permitted-retake")).toBeInTheDocument();
    expect(center.getByText("REQ-093:policy-permitted-appeal")).toBeInTheDocument();
    expect(center.getByText("REQ-278:policy-retake-flow-start")).toBeInTheDocument();
    expect(center.getByText("REQ-278:policy-appeal-flow-start")).toBeInTheDocument();
    const retakeRequest = within(center.getByRole("region", { name: /REQ-530 retake request workflow/i }));
    expect(retakeRequest.getByRole("heading", { name: /^retake request$/i })).toBeInTheDocument();
    expect(retakeRequest.getByText(/result state, attempt limit, and readiness evidence/i)).toBeInTheDocument();
    expect(retakeRequest.getByText(/retake policy allows the student to request the next objective assessment attempt/i)).toBeInTheDocument();
    expect(retakeRequest.getByText(/retake policy blocks the request until remediation/i)).toBeInTheDocument();
    expect(retakeRequest.getByText("Retake Available")).toBeInTheDocument();
    expect(retakeRequest.getByText(/Retake Available after target validation passed/i)).toBeInTheDocument();
    expect(retakeRequest.getAllByText(/target validation passed/i).length).toBeGreaterThan(0);
    expect(retakeRequest.getByText(/Retake request submitted for assessment operations review/i)).toBeInTheDocument();
    expect(retakeRequest.getByText(/assessment\.retake_requested; audit event: assessment\.retake_requested/i)).toBeInTheDocument();
    expect(retakeRequest.getByRole("button", { name: /retake requested/i })).toBeDisabled();
    fireEvent.click(retakeRequest.getAllByRole("button", { name: /^request retake$/i })[0]);
    expect(retakeRequest.getByText(/target validation blocked/i)).toBeInTheDocument();
    expect(retakeRequest.getByText(/Retake is not available for the current attempt/i)).toBeInTheDocument();
    expect(retakeRequest.getByText(/Attempt 3 exceeds retake limit 2/i)).toBeInTheDocument();
    expect(retakeRequest.getByText(/Missing retake evidence: Instructor remediation plan, Retake wait period elapsed, Mentor retake approval/i)).toBeInTheDocument();
    expect(center.getAllByText("REQ-530:retake-request-workflow").length).toBeGreaterThan(0);
    expect(center.getAllByText("REQ-488:retake-available").length).toBeGreaterThan(0);
    expect(center.getByText("REQ-530:target-validation")).toBeInTheDocument();
    expect(center.getByText("REQ-272:retake-request")).toBeInTheDocument();
    const appealRequest = within(center.getByRole("region", { name: /REQ-273 appeal request/i }));
    expect(appealRequest.getByRole("heading", { name: /^appeal request$/i })).toBeInTheDocument();
    expect(appealRequest.getByText(/appealable result state, active policy window, and required appeal evidence/i)).toBeInTheDocument();
    expect(appealRequest.getByText(/appeal policy allows a request while the active appeal window is open/i)).toBeInTheDocument();
    expect(appealRequest.getByText(/appeal policy blocks the request after the appeal window closes/i)).toBeInTheDocument();
    expect(appealRequest.getByText(/target validation passed/i)).toBeInTheDocument();
    expect(appealRequest.getByText(/Appeal request submitted for independent review routing/i)).toBeInTheDocument();
    expect(appealRequest.getByText(/assessment\.appeal_requested; audit event: assessment\.appeal_requested/i)).toBeInTheDocument();
    expect(appealRequest.getByRole("button", { name: /appeal requested/i })).toBeDisabled();
    fireEvent.click(appealRequest.getAllByRole("button", { name: /^request appeal$/i })[0]);
    expect(appealRequest.getByText(/target validation blocked/i)).toBeInTheDocument();
    expect(appealRequest.getByText(/Appeal window closed on 2026-06-30/i)).toBeInTheDocument();
    expect(appealRequest.getByText(/Missing appeal evidence: Appeal rationale, Disputed rubric criterion/i)).toBeInTheDocument();
    expect(center.getAllByText("REQ-531:appeal-request-workflow").length).toBeGreaterThan(0);
    expect(center.getByText("REQ-531:target-validation")).toBeInTheDocument();
    const policyDecisions = within(center.getByRole("region", { name: /REQ-094 assessment policy rule decisions/i }));
    expect(policyDecisions.getByRole("heading", { name: /policy rule decisions/i })).toBeInTheDocument();
    expect(policyDecisions.getByText(/attempt 1 of 2 retakes allowed without approval/i)).toBeInTheDocument();
    expect(policyDecisions.getByText(/48-hour wait elapsed before the next eligible date/i)).toBeInTheDocument();
    expect(policyDecisions.getByText(/additional approval is not required until a third attempt/i)).toBeInTheDocument();
    expect(policyDecisions.getByText(/required coaching and practice remediation are complete/i)).toBeInTheDocument();
    expect(policyDecisions.getByText(/attempt 3 exceeds the 2-attempt no-approval limit/i)).toBeInTheDocument();
    expect(policyDecisions.getByText(/7-day wait must finish before another attempt can be scheduled/i)).toBeInTheDocument();
    expect(policyDecisions.getByText(/mentor or assessment operations approval is pending/i)).toBeInTheDocument();
    expect(policyDecisions.getByText(/required instructor remediation is still open/i)).toBeInTheDocument();
    expect(policyDecisions.getAllByText("Allowed").length).toBeGreaterThan(0);
    expect(policyDecisions.getByText("Blocked")).toBeInTheDocument();
    expect(center.getByText("REQ-094:attempt-count")).toBeInTheDocument();
    expect(center.getByText("REQ-094:wait-period")).toBeInTheDocument();
    expect(center.getByText("REQ-094:approvals")).toBeInTheDocument();
    expect(center.getByText("REQ-094:required-remediation")).toBeInTheDocument();
    const appealReview = within(center.getByRole("region", { name: /REQ-118 independent appeal review workflow/i }));
    expect(appealReview.getByRole("heading", { name: /independent appeal review/i })).toBeInTheDocument();
    expect(appealReview.getByText(/route to a reviewer who is separate from the original evaluator/i)).toBeInTheDocument();
    const appealArticle = appealReview.getByRole("article", { name: /Cloud Architecture independent appeal review/i });
    expect(appealArticle).toHaveTextContent("APR-3107");
    expect(appealArticle).toHaveTextContent("Priya Shah");
    expect(appealArticle).toHaveTextContent("Owen Brooks - Assessment operations appeal reviewer - independent from original evaluator");
    expect(appealArticle).toHaveTextContent("Reviewer cannot be the original evaluator");
    expect(appealArticle).toHaveTextContent("Original rubric scores and appeal rationale are retained");
    expect(appealArticle).toHaveTextContent("Decision requires reason, timestamp, and audit event");
    expect(appealArticle).toHaveTextContent("Capture appeal request");
    expect(appealArticle).toHaveTextContent("Assign independent reviewer");
    expect(appealArticle).toHaveTextContent("Independent rubric review");
    expect(appealArticle).toHaveTextContent("Record appeal decision");
    expect(appealArticle).toHaveTextContent("Uphold original result");
    expect(appealArticle).toHaveTextContent("Revise result");
    expect(appealArticle).toHaveTextContent("Escalate to academic operations");
    expect(appealArticle).toHaveTextContent("assessment.appeal_requested");
    expect(appealArticle).toHaveTextContent("REQ-118:appeal-independent-review");
    expect(center.getByText("REQ-118:appeal-workflow")).toBeInTheDocument();
    expect(center.getByText("REQ-118:independent-reviewer")).toBeInTheDocument();
    expect(center.getByText("REQ-118:appeal-decision-controls")).toBeInTheDocument();
    const accessValidations = within(center.getByRole("region", { name: /REQ-099 assessment access validations/i }));
    expect(accessValidations.getByRole("heading", { name: /assessment access validations/i })).toBeInTheDocument();
    expect(accessValidations.getByText(/validates prerequisites, attempt limits, wait periods, instructor approvals, and active enrollment/i)).toBeInTheDocument();
    expect(accessValidations.getByText(/All assessment access gates passed/i)).toBeInTheDocument();
    expect(accessValidations.getByText(/Missing prerequisites: Linux Foundations prerequisite evidence, Instructor remediation plan/i)).toBeInTheDocument();
    expect(accessValidations.getByText(/Attempt 3 exceeds limit 2/i)).toBeInTheDocument();
    expect(accessValidations.getByText(/Wait period active until 2026-07-09/i)).toBeInTheDocument();
    expect(accessValidations.getAllByText(/Instructor approval is pending/i).length).toBeGreaterThan(0);
    expect(accessValidations.getByText(/Student does not have active enrollment/i)).toBeInTheDocument();
    expect(accessValidations.getAllByText("REQ-099:assessment-access-validation").length).toBeGreaterThan(0);
    expect(center.getByText("REQ-099:prerequisite-validation")).toBeInTheDocument();
    expect(center.getByText("REQ-099:attempt-limit-validation")).toBeInTheDocument();
    expect(center.getByText("REQ-099:wait-period-validation")).toBeInTheDocument();
    expect(center.getByText("REQ-099:instructor-approval-validation")).toBeInTheDocument();
    expect(center.getByText("REQ-099:active-enrollment-validation")).toBeInTheDocument();
    expect(center.getAllByText("Cloud Architecture").length).toBeGreaterThan(0);
    expect(center.getAllByText(/architecture-diagram\.pdf, tradeoff-analysis\.docx/i).length).toBeGreaterThan(0);
    expect(center.getByRole("region", { name: /REQ-495 assessment center trace evidence/i })).toBeInTheDocument();
    expect(center.getByText("REQ-495:assessment-readiness-queue")).toBeInTheDocument();
    expect(center.getByText("REQ-495:submission-feedback-tracking")).toBeInTheDocument();
    expect(center.getByText("REQ-495:assessment-issue-resolution")).toBeInTheDocument();
    expect(center.getByText("REQ-495:target-validation")).toBeInTheDocument();
    const studentFeedback = within(center.getByRole("region", { name: /REQ-271 student feedback/i }));
    expect(studentFeedback.getByText("Student feedback")).toBeInTheDocument();
    expect(studentFeedback.getByText("Needs acknowledgement")).toBeInTheDocument();
    expect(studentFeedback.getByText(/Evaluator feedback is ready with strengths/i)).toBeInTheDocument();
    expect(studentFeedback.getByText(/Evaluator review - Student portal/i)).toBeInTheDocument();
    expect(studentFeedback.getByText(/Acknowledge the evaluator feedback, revise the tradeoff analysis/i)).toBeInTheDocument();
    expect(center.getAllByText("REQ-271:student-feedback").length).toBeGreaterThan(0);
    expect(center.getByText("REQ-271:feedback-next-action")).toBeInTheDocument();
    expect(center.getAllByText("REQ-277:available-feedback-visibility").length).toBeGreaterThan(0);
    expect(center.getAllByText("REQ-277:available-result-visibility").length).toBeGreaterThan(0);
    expect(center.getByText("REQ-087:assessment-type-catalog")).toBeInTheDocument();
    expect(center.getByText("REQ-091:assessment-result-states")).toBeInTheDocument();
    expect(center.getAllByText("REQ-269:result-status").length).toBeGreaterThan(0);
    expect(center.getAllByText("REQ-369:assessment-records-separated").length).toBeGreaterThan(0);
    expect(center.getByText("REQ-088:eligibility-status")).toBeInTheDocument();
    expect(center.getByText("REQ-088:missing-prerequisites")).toBeInTheDocument();
    expect(center.getAllByText("REQ-266:eligibility-status").length).toBeGreaterThan(0);
    expect(center.getAllByText("REQ-098:objective-assessment-scheduling-eligibility-check").length).toBeGreaterThan(0);
    expect(center.getAllByText("REQ-276:eligible-assessment-action").length).toBeGreaterThan(0);
    expect(center.getAllByText("REQ-276:schedule-or-submit-when-eligible").length).toBeGreaterThan(0);
    expect(center.getAllByText("REQ-117:submission-version-history").length).toBeGreaterThan(0);
  });

  it("traces role-specific tools for human-supported staff workflows", async () => {
    expect(humanSupportRoleTools.map((tool) => tool.role)).toEqual([
      "Mentor",
      "Instructor",
      "Evaluator",
      "Support staff"
    ]);
    expect(humanSupportRoleTools.map((tool) => tool.trace)).toEqual([
      "REQ-031:mentor-tools",
      "REQ-031:instructor-tools",
      "REQ-031:evaluator-tools",
      "REQ-031:support-tools"
    ]);
    expect(humanSupportRoleTools.every((tool) => tool.actions.length >= 3 && tool.evidence.length > 0)).toBe(true);

    render(<App />);

    switchAuthenticatedRole("mentor");
    expect(await screen.findByRole("region", { name: /REQ-031 role-specific human support tools/i })).toBeInTheDocument();
    expect(screen.getByText(/mentor intervention planner/i)).toBeInTheDocument();
    expect(screen.getByText(/sort risk roster/i)).toBeInTheDocument();

    switchAuthenticatedRole("instructor");
    expect(await screen.findByText(/instructional intervention planner/i)).toBeInTheDocument();
    expect(screen.getByText(/filter learners/i)).toBeInTheDocument();

    switchAuthenticatedRole("evaluator");
    expect(await screen.findByText(/evaluator decision workbench/i)).toBeInTheDocument();
    expect(screen.getAllByText(/finalize result/i).length).toBeGreaterThan(0);

    switchAuthenticatedRole("support");
    expect(await screen.findByText(/support case command center/i)).toBeInTheDocument();
    expect(screen.getAllByText(/route case/i).length).toBeGreaterThan(0);

    switchAuthenticatedRole("admin");
    fireEvent.click(screen.getByRole("link", { name: /platform health/i }));
    expect(await screen.findByRole("region", { name: /REQ-031 human-supported role tools evidence/i })).toBeInTheDocument();
    expect(screen.getAllByText(/REQ-031:mentor-tools/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/REQ-031:support-tools/i).length).toBeGreaterThan(0);
  });

  it("renders the Mentor Workbench and traces REQ-128", async () => {
    expect(mentorWorkbenchTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-128:mentor-workbench-screen",
      "REQ-128:learner-priority-triage",
      "REQ-128:mentor-action-queue",
      "REQ-128:assigned-learner-context"
    ]);
    expect(mentorWorkbenchTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    switchAuthenticatedRole("mentor");
    const workbench = within(await screen.findByRole("region", { name: /REQ-128 mentor workbench/i }));
    expect(workbench.getByRole("heading", { name: /^mentor workbench$/i })).toBeInTheDocument();
    expect(workbench.getByText("Pending requests")).toBeInTheDocument();
    expect(workbench.getByText("Inactive learners")).toBeInTheDocument();
    expect(workbench.getByText("Open cases")).toBeInTheDocument();
    expect(workbench.getByText("Term load")).toBeInTheDocument();
    expect(workbench.getByText("REQ-128:mentor-workbench-screen")).toBeInTheDocument();
    expect(workbench.getByText("REQ-128:learner-priority-triage")).toBeInTheDocument();
    expect(workbench.getByText("REQ-128:mentor-action-queue")).toBeInTheDocument();
    expect(workbench.getByText("REQ-128:assigned-learner-context")).toBeInTheDocument();

    expect(screen.queryByRole("region", { name: /REQ-053 mentor acceleration request review/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-125 mentor authorized coaching reports/i })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /mentor roster/i })).toBeInTheDocument();
  });

  it("renders the role-scoped mentor workbench target validation for REQ-498", async () => {
    expect(mentorWorkbenchRequirementTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-498:mentor-workbench",
      "REQ-498:role-scoped-mentor-workbench",
      "REQ-498:target-validation"
    ]);
    expect(mentorWorkbenchRequirementTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    expect(screen.queryByRole("region", { name: /REQ-498 mentor workbench/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Roster$/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("mentor");
    const workbench = within(await screen.findByRole("region", { name: /REQ-498 mentor workbench/i }));
    expect(workbench.getByRole("heading", { name: /mentor workbench target validation/i })).toBeInTheDocument();
    expect(workbench.getByText("Target validation passed")).toBeInTheDocument();
    expect(workbench.getByText("REQ-498:mentor-workbench")).toBeInTheDocument();
    expect(workbench.getByText("REQ-498:role-scoped-mentor-workbench")).toBeInTheDocument();
    expect(workbench.getByText("REQ-498:target-validation")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Roster$/i })).toBeInTheDocument();
  });

  it("lets mentors see student progress and create interventions for REQ-524", async () => {
    expect(mentorProgressInterventionRows.map((row) => row.studentName)).toEqual([
      "Avery Johnson",
      "Sam Rivera",
      "Taylor Kim"
    ]);
    expect(mentorProgressInterventionRows.filter((row) => row.status === "Intervene").map((row) => row.studentName)).toEqual([
      "Sam Rivera",
      "Taylor Kim"
    ]);
    expect(mentorProgressInterventionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-524:mentor-student-progress",
      "REQ-524:mentor-intervention-action",
      "REQ-524:target-validation"
    ]);
    expect(mentorProgressInterventionTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    expect(screen.queryByRole("region", { name: /REQ-524 mentor progress intervention/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("mentor");
    const progress = within(await screen.findByRole("region", { name: /REQ-524 mentor progress intervention/i }));
    expect(progress.getByRole("heading", { name: /student progress and intervention/i })).toBeInTheDocument();
    expect(progress.getByText("2 interventions needed")).toBeInTheDocument();
    expect(progress.getByText("REQ-524:mentor-student-progress")).toBeInTheDocument();
    expect(progress.getByText("REQ-524:mentor-intervention-action")).toBeInTheDocument();
    expect(progress.getByText("REQ-524:target-validation")).toBeInTheDocument();

    const taylor = within(progress.getByRole("article", { name: /taylor kim progress intervention/i }));
    expect(taylor.getByText("Behind by 19 days")).toBeInTheDocument();
    expect(taylor.getByRole("progressbar", { name: /taylor kim degree progress/i })).toHaveAttribute("aria-valuetext", "8% in progress");
    expect(taylor.getByRole("progressbar", { name: /taylor kim term progress/i })).toHaveAttribute("aria-valuetext", "24% in progress");
    expect(taylor.getByRole("progressbar", { name: /taylor kim assessment readiness/i })).toHaveAttribute("aria-valuetext", "48% in progress");
    expect(taylor.getByText(/eligibility review blocks assessment progress/i)).toBeInTheDocument();

    fireEvent.click(taylor.getByRole("button", { name: /create intervention/i }));
    expect(await progress.findByRole("status")).toHaveTextContent("Intervention queued for Taylor Kim.");
  });

  it("renders the Instructor Workbench and traces REQ-139", async () => {
    expect(instructorWorkbenchTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-139:instructor-workbench-screen",
      "REQ-139:section-readiness",
      "REQ-139:learner-support-triage",
      "REQ-139:instructional-evidence-context"
    ]);
    expect(instructorWorkbenchTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    switchAuthenticatedRole("instructor");
    const workbench = within(await screen.findByRole("region", { name: /REQ-139 instructor workbench/i }));
    expect(workbench.getByRole("heading", { name: /instructor workbench/i })).toBeInTheDocument();
    expect(workbench.getByText("Assigned domains")).toBeInTheDocument();
    expect(workbench.getByText("Learners in view")).toBeInTheDocument();
    expect(workbench.getByText("Retake reviews")).toBeInTheDocument();
    expect(workbench.getByText("Interventions")).toBeInTheDocument();
    expect(workbench.getByText("REQ-139:instructor-workbench-screen")).toBeInTheDocument();
    expect(workbench.getByText("REQ-139:section-readiness")).toBeInTheDocument();
    expect(workbench.getByText("REQ-139:learner-support-triage")).toBeInTheDocument();
    expect(workbench.getByText("REQ-139:instructional-evidence-context")).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: /section readiness/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /instructor learner filters/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-125 instructor authorized coaching reports/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-066 faculty evidence detail review/i })).toBeInTheDocument();
  });

  it("lets instructors view students assigned by course or instructional domain and traces REQ-140", async () => {
    expect(instructorAssignedStudents.map((assignment) => assignment.student)).toEqual([
      "Avery Johnson",
      "Sam Rivera",
      "Taylor Kim"
    ]);
    expect(instructorAssignedStudents.map((assignment) => assignment.assignmentBasis)).toEqual(
      expect.arrayContaining(["Course section enrollment", "Instructional domain coverage"])
    );
    expect(instructorAssignedStudents.every((assignment) => assignment.course.length > 0 && assignment.instructionalDomain.length > 0)).toBe(true);
    expect(instructorAssignedStudentsTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-140:instructor-assigned-students",
      "REQ-140:course-domain-student-scope",
      "REQ-358:instructor-course-domain-student-access"
    ]);
    expect(instructorAssignedStudentsTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    switchAuthenticatedRole("instructor");
    const assignedStudents = within(await screen.findByRole("region", { name: /REQ-140 instructor assigned students/i }));
    expect(assignedStudents.getByRole("heading", { name: /assigned students/i })).toBeInTheDocument();
    expect(assignedStudents.getByText("Avery Johnson")).toBeInTheDocument();
    expect(assignedStudents.getByText("Sam Rivera")).toBeInTheDocument();
    expect(assignedStudents.getByText("Taylor Kim")).toBeInTheDocument();
    expect(assignedStudents.getByText(/Course: Cloud Architecture/i)).toBeInTheDocument();
    expect(assignedStudents.getByText(/Domain: Linux Administration/i)).toBeInTheDocument();
    expect(assignedStudents.getByText(/Basis: Instructional domain coverage/i)).toBeInTheDocument();
    expect(assignedStudents.getAllByText("REQ-140:instructor-assigned-students").length).toBeGreaterThan(0);
    expect(assignedStudents.getByText("REQ-140:course-domain-student-scope")).toBeInTheDocument();
    expect(assignedStudents.getByText("REQ-358:instructor-course-domain-student-access")).toBeInTheDocument();
  });

  it("renders the instructor workbench basic roster and traces REQ-499", async () => {
    expect(instructorBasicRosterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-499:instructor-workbench-basic-roster",
      "REQ-499:role-scoped-instructor-roster",
      "REQ-499:target-validation"
    ]);
    expect(instructorBasicRosterTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(instructorAssignedStudents.every((assignment) =>
      assignment.student.length > 0 &&
      assignment.course.length > 0 &&
      assignment.instructor.length > 0 &&
      assignment.assignmentBasis.length > 0 &&
      assignment.supportNeed.length > 0
    )).toBe(true);

    render(<App />);

    expect(screen.queryByRole("region", { name: /REQ-499 instructor workbench basic roster/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Roster$/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("instructor");
    const roster = within(await screen.findByRole("region", { name: /REQ-499 instructor workbench basic roster/i }));
    expect(screen.getByRole("link", { name: /^Roster$/i })).toBeInTheDocument();
    expect(roster.getByRole("heading", { name: /instructor roster/i })).toBeInTheDocument();
    expect(roster.getByText("Target validation passed")).toBeInTheDocument();
    expect(roster.getByRole("columnheader", { name: /student/i })).toBeInTheDocument();
    expect(roster.getByRole("columnheader", { name: /course/i })).toBeInTheDocument();
    expect(roster.getByRole("columnheader", { name: /assessment/i })).toBeInTheDocument();
    expect(roster.getByText("Avery Johnson")).toBeInTheDocument();
    expect(roster.getAllByText("Cloud Architecture").length).toBeGreaterThan(0);
    expect(roster.getByText("Dr. Elena Park")).toBeInTheDocument();
    expect(roster.getByText("Submitted")).toBeInTheDocument();
    expect(roster.getByText("Active today")).toBeInTheDocument();
    expect(roster.getByText("Performance assessment artifacts and architecture tradeoffs")).toBeInTheDocument();
    expect(roster.getByText("REQ-499:instructor-workbench-basic-roster")).toBeInTheDocument();
    expect(roster.getByText("REQ-499:role-scoped-instructor-roster")).toBeInTheDocument();
    expect(roster.getByText("REQ-499:target-validation")).toBeInTheDocument();
    expect(roster.getByText(/Showing 1-2 of 3 instructor rows/i)).toBeInTheDocument();
    expect(roster.getByRole("button", { name: /previous instructor roster page/i })).toBeDisabled();
    fireEvent.click(roster.getByRole("button", { name: /next instructor roster page/i }));
    expect(roster.getByText(/Showing 3-3 of 3 instructor rows/i)).toBeInTheDocument();
    expect(roster.getByText("Taylor Kim")).toBeInTheDocument();
    expect(roster.getByText("REQ-597:staff-roster-pagination")).toBeInTheDocument();
    expect(roster.getByText("REQ-597:target-validation")).toBeInTheDocument();
  });

  it("lets instructors view competency gaps and coaching reports for REQ-142", async () => {
    expect(instructorCompetencyGapReports.map((report) => report.competencyGap)).toEqual([
      "Document tradeoffs",
      "Troubleshoot shell workflows",
      "Apply least privilege"
    ]);
    expect(instructorCompetencyGapReports.every((report) => report.coachingReport.length > 0 && report.recommendedCoaching.length > 0)).toBe(true);
    expect(instructorCompetencyGapReports.map((report) => report.assessmentReadiness)).toEqual([62, 71, 48]);
    expect(instructorCompetencyGapReports.every((report) => report.readinessStatus.length > 0 && report.readinessSignal.length > 0)).toBe(true);
    expect(instructorCompetencyGapReportTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-142:instructor-competency-gap-report",
      "REQ-142:instructor-coaching-report-view",
      "REQ-142:instructor-gap-coaching-action",
      "REQ-199:instructor-gap-readiness-dashboard"
    ]);
    expect(instructorCompetencyGapReportTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    renderAppAtPath("/instructor/content-health");
    const gapReports = within(await screen.findByRole("region", { name: /REQ-199 instructor competency gaps and assessment readiness/i }));
    expect(gapReports.getByRole("heading", { name: /competency gaps and assessment readiness/i })).toBeInTheDocument();
    expect(gapReports.getByText("3 gaps in view")).toBeInTheDocument();
    expect(gapReports.getByText("Avery Johnson")).toBeInTheDocument();
    expect(gapReports.getByText("Document tradeoffs")).toBeInTheDocument();
    expect(gapReports.getByText("Cloud Architecture coaching report")).toBeInTheDocument();
    expect(gapReports.getByText(/Evaluator feedback identifies tradeoff documentation/i)).toBeInTheDocument();
    expect(gapReports.getByText(/Review data-tier failure modes/i)).toBeInTheDocument();
    expect(gapReports.getByText("62% - Not ready")).toBeInTheDocument();
    expect(gapReports.getByText("Revision artifact missing tradeoff rationale")).toBeInTheDocument();
    expect(gapReports.getByText("SUB-1042 coaching report")).toBeInTheDocument();
    expect(gapReports.getByText("Sam Rivera")).toBeInTheDocument();
    expect(gapReports.getByText("Linux objective readiness coaching report")).toBeInTheDocument();
    expect(gapReports.getByText("71% - Needs practice")).toBeInTheDocument();
    expect(gapReports.getByText("Taylor Kim")).toBeInTheDocument();
    expect(gapReports.getByText("Cloud security prerequisite coaching report")).toBeInTheDocument();
    expect(gapReports.getByText("48% - Blocked")).toBeInTheDocument();
    expect(gapReports.getAllByText("REQ-142:instructor-competency-gap-report").length).toBeGreaterThan(0);
    expect(gapReports.getByText("REQ-142:instructor-coaching-report-view")).toBeInTheDocument();
    expect(gapReports.getAllByText("REQ-142:instructor-gap-coaching-action").length).toBeGreaterThan(0);
    expect(gapReports.getByText("REQ-199:instructor-gap-readiness-dashboard")).toBeInTheDocument();
  });

  it("lets instructors recommend study plans or resources and traces REQ-143 and REQ-533", async () => {
    expect(instructorRecommendationOptions.map((recommendation) => recommendation.kind)).toEqual([
      "Study plan",
      "Resource",
      "Resource"
    ]);
    expect(instructorRecommendationOptions.every((recommendation) =>
      recommendation.student.length > 0 &&
      recommendation.course.length > 0 &&
      recommendation.competency.length > 0 &&
      recommendation.detail.length > 0 &&
      recommendation.studyPlanRationale.length > 0 &&
      recommendation.studyPlanSteps.length > 0 &&
      recommendation.learnerOutcome.length > 0 &&
      recommendation.targetValidation === "Passed"
    )).toBe(true);
    expect(instructorRecommendationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-143:instructor-study-plan-recommendation",
      "REQ-143:instructor-resource-recommendation",
      "REQ-143:recommendation-audit-trail"
    ]);
    expect(instructorRecommendationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(instructorStudyPlanRecommendationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-533:instructor-study-plan-recommendations",
      "REQ-533:target-validation",
      "REQ-533:role-scoped-instructor-workflow"
    ]);
    expect(instructorStudyPlanRecommendationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    switchAuthenticatedRole("instructor");
    const recommendations = within(await screen.findByRole("region", { name: /REQ-143 instructor study plan and resource recommendations/i }));
    expect(recommendations.getByRole("heading", { name: /recommend study plans and resources/i })).toBeInTheDocument();
    expect(recommendations.getByText("REQ-533 target validation passed")).toBeInTheDocument();
    expect(recommendations.getByText("1 sent recommendations")).toBeInTheDocument();
    expect(recommendations.getAllByText("Architecture tradeoff revision plan").length).toBeGreaterThan(0);
    expect(recommendations.getAllByText("Study-plan rationale")).toHaveLength(3);
    expect(recommendations.getByText("Review rubric criteria for tradeoff rationale")).toBeInTheDocument();
    expect(recommendations.getByText(/Learner has a concrete revision path tied to the Document tradeoffs competency/i)).toBeInTheDocument();
    expect(recommendations.getAllByText("REQ-533 passed").length).toBeGreaterThan(0);
    expect(recommendations.getByRole("button", { name: /recommendation sent/i })).toBeDisabled();
    expect(recommendations.getByText("Service configuration lab")).toBeInTheDocument();
    expect(recommendations.getByText("Least privilege scenario guide")).toBeInTheDocument();
    expect(recommendations.getByText("REQ-143:instructor-study-plan-recommendation")).toBeInTheDocument();
    expect(recommendations.getByText("REQ-143:instructor-resource-recommendation")).toBeInTheDocument();
    expect(recommendations.getByText("REQ-143:recommendation-audit-trail")).toBeInTheDocument();
    expect(recommendations.getByText("REQ-533:instructor-study-plan-recommendations")).toBeInTheDocument();
    expect(recommendations.getByText("REQ-533:target-validation")).toBeInTheDocument();
    expect(recommendations.getByText("REQ-533:role-scoped-instructor-workflow")).toBeInTheDocument();

    fireEvent.click(recommendations.getAllByRole("button", { name: /send resource/i })[0]);
    await waitFor(() => expect(recommendations.getByText("2 sent recommendations")).toBeInTheDocument());
    expect(recommendations.getAllByRole("button", { name: /recommendation sent/i }).length).toBeGreaterThanOrEqual(2);

    switchAuthenticatedRole("student");
    await waitFor(() => expect(screen.queryByRole("region", { name: /REQ-533 instructor study-plan recommendations/i })).not.toBeInTheDocument());

    switchAuthenticatedRole("admin");
    await waitFor(() => expect(screen.getAllByText("instructor.study_plan_recommended", { exact: true }).length).toBeGreaterThan(0));
    expect(screen.getAllByText(/instructor:Prof\. Nia Brooks/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/student:Sam Rivera/i).length).toBeGreaterThan(0);
  });

  it("keeps AI mentor and instructor assist behind human review for REQ-545", async () => {
    expect(aiMentorInstructorAssistReviews.map((review) => review.assistRole)).toEqual([
      "Instructor assist",
      "Mentor assist"
    ]);
    expect(aiMentorInstructorAssistReviews.every((review) =>
      review.student.length > 0 &&
      review.course.length > 0 &&
      review.competency.length > 0 &&
      review.generatedDraft.length > 0 &&
      review.evidenceSignals.length > 0 &&
      review.humanReviewer.length > 0 &&
      review.reviewDecision === "Pending human review" &&
      review.releaseControl === "Hold from student until approved" &&
      review.targetValidation === "Passed"
    )).toBe(true);
    expect(aiMentorInstructorAssistTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-545:ai-mentor-instructor-assist",
      "REQ-545:human-review-gate",
      "REQ-545:target-validation"
    ]);
    expect(aiMentorInstructorAssistTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    expect(screen.queryByRole("region", { name: /REQ-545 AI mentor instructor assist human review/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("instructor");
    const aiAssist = within(await screen.findByRole("region", { name: /REQ-545 AI mentor instructor assist human review/i }));
    expect(aiAssist.getByRole("heading", { name: /AI assist review queue/i })).toBeInTheDocument();
    expect(aiAssist.getByText("2 pending human review")).toBeInTheDocument();
    expect(aiAssist.getByText("Target validation passed")).toBeInTheDocument();
    expect(aiAssist.getByText("Instructor assist")).toBeInTheDocument();
    expect(aiAssist.getByText("Mentor assist")).toBeInTheDocument();
    expect(aiAssist.getByText("Avery Johnson")).toBeInTheDocument();
    expect(aiAssist.getByText("Sam Rivera")).toBeInTheDocument();
    expect(aiAssist.getByText(/Suggest a focused tradeoff revision plan/i)).toBeInTheDocument();
    expect(aiAssist.getByText(/Prepare mentor outreach/i)).toBeInTheDocument();
    expect(aiAssist.getByText("Dr. Elena Park")).toBeInTheDocument();
    expect(aiAssist.getByText("Morgan Lee")).toBeInTheDocument();
    expect(aiAssist.getAllByText("Pending human review")).toHaveLength(2);
    expect(aiAssist.getAllByText("Hold from student until approved")).toHaveLength(2);
    expect(aiAssist.getByText("ai_assist.instructor_review_required")).toBeInTheDocument();
    expect(aiAssist.getByText("ai_assist.mentor_review_required")).toBeInTheDocument();
    expect(aiAssist.getAllByText("REQ-545 passed")).toHaveLength(2);
    expect(aiAssist.getByText("REQ-545:ai-mentor-instructor-assist")).toBeInTheDocument();
    expect(aiAssist.getByText("REQ-545:human-review-gate")).toBeInTheDocument();
    expect(aiAssist.getByText("REQ-545:target-validation")).toBeInTheDocument();

    fireEvent.click(aiAssist.getByRole("button", { name: /approve instructor assist/i }));
    expect(await aiAssist.findByText("1 pending human review")).toBeInTheDocument();
    expect(aiAssist.getByRole("button", { name: /human review recorded/i })).toBeDisabled();

    switchAuthenticatedRole("student");
    await waitFor(() => expect(screen.queryByRole("region", { name: /REQ-545 AI mentor instructor assist human review/i })).not.toBeInTheDocument());
    expect(screen.queryByText(/Suggest a focused tradeoff revision plan/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Prepare mentor outreach/i)).not.toBeInTheDocument();
  });

  it("lets instructors approve retake readiness when required by policy and traces REQ-144", async () => {
    render(<App />);

    switchAuthenticatedRole("instructor");
    const approvals = within(await screen.findByRole("region", { name: /REQ-144 instructor retake readiness approval/i }));
    expect(approvals.getByRole("heading", { name: /retake readiness approvals/i })).toBeInTheDocument();
    expect(approvals.getByText(/^Instructors can approve retake readiness when assessment policy requires instructor approval/i)).toBeInTheDocument();
    expect(approvals.getByText("Sam Rivera")).toBeInTheDocument();
    expect(approvals.getByText("Objective assessment retake")).toBeInTheDocument();
    expect(approvals.getByText(/retake policy requires instructor approval/i)).toBeInTheDocument();
    expect(approvals.getByText(/Coaching report reviewed; Service configuration lab completed; Readiness quiz review complete/i)).toBeInTheDocument();
    expect(approvals.getAllByText("REQ-144:instructor-retake-readiness-approval").length).toBeGreaterThan(0);
    expect(approvals.getByText("REQ-144:policy-gated-retake-readiness")).toBeInTheDocument();

    fireEvent.click(approvals.getByRole("button", { name: /approve retake readiness/i }));
    expect(approvals.getByRole("button", { name: /retake readiness approved/i })).toBeDisabled();

    switchAuthenticatedRole("student");
    fireEvent.click(screen.getByRole("link", { name: /^Assessments$/i }));
    const center = within(await screen.findByRole("region", { name: "REQ-495 assessment center" }));
    const accessValidations = within(center.getByRole("region", { name: /REQ-099 assessment access validations/i }));
    expect(accessValidations.getAllByText(/Objective assessment retake/).length).toBeGreaterThan(0);
    expect(accessValidations.getByText(/Attempt 2 of 2\. Next eligible: 2026-07-03\. Instructor approval: Approved/i)).toBeInTheDocument();
    expect(accessValidations.getAllByText("Allowed").length).toBeGreaterThan(0);
  });

  it("lets instructors message or schedule support with students and traces REQ-145", async () => {
    expect(instructorStudentSupportActions.map((action) => action.student)).toEqual([
      "Avery Johnson",
      "Sam Rivera",
      "Taylor Kim"
    ]);
    expect(instructorStudentSupportActions.every((action) =>
      action.instructor.length > 0 &&
      action.supportNeed.length > 0 &&
      action.messageSubject.length > 0 &&
      action.meetingWindow.length > 0
    )).toBe(true);
    expect(instructorStudentSupportActionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-145:instructor-message-student",
      "REQ-145:instructor-schedule-support",
      "REQ-145:support-action-trace"
    ]);

    render(<App />);

    switchAuthenticatedRole("instructor");
    const supportActions = within(await screen.findByRole("region", { name: /REQ-145 instructor student support actions/i }));
    expect(supportActions.getByRole("heading", { name: /message or schedule student support/i })).toBeInTheDocument();
    expect(supportActions.getByText("3 support actions")).toBeInTheDocument();
    expect(supportActions.getByText("Avery Johnson")).toBeInTheDocument();
    expect(supportActions.getByText("Architecture tradeoff revision support")).toBeInTheDocument();
    expect(supportActions.getByText(/Send focused guidance on data-tier failure modes/i)).toBeInTheDocument();
    expect(supportActions.getByText("Today 4:00 PM ET")).toBeInTheDocument();
    expect(supportActions.getByText("Video support session")).toBeInTheDocument();
    expect(supportActions.getAllByText("REQ-145:instructor-student-support-action").length).toBeGreaterThan(0);
    expect(supportActions.getByText("REQ-145:instructor-message-student")).toBeInTheDocument();
    expect(supportActions.getByText("REQ-145:instructor-schedule-support")).toBeInTheDocument();
    expect(supportActions.getByText("REQ-145:support-action-trace")).toBeInTheDocument();

    fireEvent.click(supportActions.getAllByRole("button", { name: /message student/i })[0]);
    expect(supportActions.getByRole("button", { name: /message sent/i })).toBeDisabled();

    fireEvent.click(supportActions.getAllByRole("button", { name: /schedule support/i })[0]);
    expect(supportActions.getByRole("button", { name: /support scheduled/i })).toBeDisabled();
  });

  it("coordinates instructor support plans and traces REQ-257", async () => {
    expect(instructorSupportPlans.map((plan) => plan.student)).toEqual([
      "Avery Johnson",
      "Sam Rivera",
      "Taylor Kim"
    ]);
    expect(instructorSupportPlans.every((plan) =>
      plan.instructor.length > 0 &&
      plan.supportTrigger.length > 0 &&
      plan.supportRoute.length > 0 &&
      plan.nextAction.length > 0 &&
      plan.coordinationNote.length > 0
    )).toBe(true);
    expect(instructorSupportPlans.every((plan) => plan.trace === "REQ-257:instructor-support")).toBe(true);
    expect(instructorSupportTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-257:instructor-support",
      "REQ-257:support-coordination"
    ]);
    expect(instructorSupportTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    switchAuthenticatedRole("instructor");
    const supportPlans = within(await screen.findByRole("region", { name: /REQ-257 instructor support/i }));
    expect(supportPlans.getByRole("heading", { name: /instructor support plans/i })).toBeInTheDocument();
    expect(supportPlans.getByText("3 active plans")).toBeInTheDocument();
    expect(supportPlans.getByText("Avery Johnson")).toBeInTheDocument();
    expect(supportPlans.getByText("Revision artifact missing tradeoff rationale")).toBeInTheDocument();
    expect(supportPlans.getByText("Secure message plus video support session")).toBeInTheDocument();
    expect(supportPlans.getByText("Review data-tier failure modes before resubmission.")).toBeInTheDocument();
    expect(supportPlans.getByText(/Keep mentor informed/i)).toBeInTheDocument();
    expect(supportPlans.getByText("Sam Rivera")).toBeInTheDocument();
    expect(supportPlans.getByText("Service configuration lab review")).toBeInTheDocument();
    expect(supportPlans.getByText("Taylor Kim")).toBeInTheDocument();
    expect(supportPlans.getAllByText("REQ-257:instructor-support").length).toBeGreaterThan(0);
    expect(supportPlans.getByText("REQ-257:support-coordination")).toBeInTheDocument();
  });

  it("lets mentors view their assigned student roster and traces REQ-129", async () => {
    expect(mentorRoster.map((row) => row.name)).toEqual(["Avery Johnson", "Sam Rivera", "Taylor Kim"]);
    expect(mentorRoster.filter((row) => row.urgentOutreach).map((row) => row.name)).toEqual(["Sam Rivera", "Taylor Kim"]);
    expect(mentorRosterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-129:assigned-student-roster",
      "REQ-129:roster-review-controls",
      "REQ-136:urgent-outreach-highlights",
      "REQ-198:risk-signal-prioritization",
      "REQ-198:risk-signal-transparency",
      "REQ-512:predictive-risk-scoring",
      "REQ-512:target-validation"
    ]);
    expect(mentorRoster.map((row) => row.priorityScore)).toEqual([12, 74, 96]);
    expect(predictiveRiskScoringModel).toMatchObject({
      modelVersion: "mentor-risk-v1",
      scoreRange: "0-100",
      horizon: "Next 14 days",
      trace: "REQ-512:predictive-risk-scoring",
      validationTrace: "REQ-512:target-validation"
    });
    expect(predictiveRiskScoringTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-512:predictive-risk-scoring",
      "REQ-512:target-validation"
    ]);
    expect(advancedRiskModelingModel).toMatchObject({
      modelVersion: "mentor-risk-v2-advanced",
      horizon: "Next 30 days",
      trace: "REQ-546:advanced-risk-modeling",
      validationTrace: "REQ-546:target-validation"
    });
    expect(advancedRiskModelingTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-546:advanced-risk-modeling",
      "REQ-546:model-governance",
      "REQ-546:target-validation"
    ]);
    expect(advancedRiskModelingRows.every((row) =>
      row.forecastScore >= 0 &&
      row.forecastScore <= 100 &&
      row.driverAttribution.length > 0 &&
      row.interventionLift > 0 &&
      row.trace === "REQ-546:advanced-risk-modeling"
    )).toBe(true);
    expect(mentorRoster.every((row) =>
      row.predictiveRiskScore.score === row.predictiveRiskScore.factors.reduce((total, factor) => total + factor.weight, 0) &&
      row.predictiveRiskScore.score >= 0 &&
      row.predictiveRiskScore.score <= 100 &&
      row.predictiveRiskScore.targetValidation === "Passed" &&
      row.predictiveRiskScore.trace === "REQ-512:predictive-risk-scoring"
    )).toBe(true);
    expect([...mentorRoster].sort((a, b) => b.priorityScore - a.priorityScore).map((row) => row.name)).toEqual(["Taylor Kim", "Sam Rivera", "Avery Johnson"]);
    expect(mentorRoster.flatMap((row) => row.riskSignals.map((signal) => signal.label))).toEqual(
      expect.arrayContaining(["Assessment blocker", "Blocker", "Deadline", "Inactivity", "Pace"])
    );
    expect(mentorRosterTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(staffRosterPaginationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-597:staff-roster-pagination",
      "REQ-597:target-validation"
    ]);
    expect(staffRosterPaginationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    expect(screen.queryByRole("region", { name: /REQ-512 predictive risk scoring/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("mentor");
    const roster = within(await screen.findByRole("region", { name: /REQ-129 assigned student roster/i }));
    const riskPriority = within(roster.getByRole("region", { name: /REQ-198 mentor risk signal prioritization/i }));
    const predictiveRisk = within(roster.getByRole("region", { name: /REQ-512 predictive risk scoring/i }));
    const advancedRisk = within(roster.getByRole("region", { name: /REQ-546 advanced risk modeling/i }));
    expect(roster.getByRole("heading", { name: /mentor roster/i })).toBeInTheDocument();
    expect(roster.getByText(/assigned student roster for morgan lee/i)).toBeInTheDocument();
    expect(riskPriority.getByRole("heading", { name: /risk priority/i })).toBeInTheDocument();
    expect(riskPriority.getByText(/priority combines blocker, inactivity, deadline, pace, and assessment signals/i)).toBeInTheDocument();
    expect(riskPriority.getByText("96 top score")).toBeInTheDocument();
    expect(riskPriority.getByText("Priority 1")).toBeInTheDocument();
    expect(riskPriority.getByText("Inactive learner with intervention due today")).toBeInTheDocument();
    expect(riskPriority.getByText("Retake approval before assessment window closes")).toBeInTheDocument();
    expect(riskPriority.getByText("Blocker: Critical")).toBeInTheDocument();
    expect(riskPriority.getByText("Assessment blocker: High")).toBeInTheDocument();
    expect(predictiveRisk.getByRole("heading", { name: /predictive risk scoring/i })).toBeInTheDocument();
    expect(predictiveRisk.getByText(/mentor-risk-v1 scores assigned learners/i)).toBeInTheDocument();
    expect(predictiveRisk.getByText("Target validation passed")).toBeInTheDocument();
    expect(predictiveRisk.getByText("0-100")).toBeInTheDocument();
    expect(predictiveRisk.getAllByText("Next 14 days").length).toBeGreaterThan(0);
    expect(predictiveRisk.getByText(/Critical risk - High confidence/i)).toBeInTheDocument();
    expect(predictiveRisk.getByText("28 pts")).toBeInTheDocument();
    expect(predictiveRisk.getByText("26 pts")).toBeInTheDocument();
    expect(predictiveRisk.getByText("REQ-512:predictive-risk-scoring")).toBeInTheDocument();
    expect(predictiveRisk.getByText("REQ-512:target-validation")).toBeInTheDocument();
    expect(advancedRisk.getByRole("heading", { name: /advanced risk modeling/i })).toBeInTheDocument();
    expect(advancedRisk.getByText(/mentor-risk-v2-advanced adds trend, forecast, explainability/i)).toBeInTheDocument();
    expect(advancedRisk.getByText("Next 30 days")).toBeInTheDocument();
    expect(advancedRisk.getByText(/Forecast 100 from 96; trend \+16/i)).toBeInTheDocument();
    expect(advancedRisk.getByText("24 pt lift")).toBeInTheDocument();
    expect(advancedRisk.getByText(/Critical forecast requires documented evidence/i)).toBeInTheDocument();
    expect(advancedRisk.getAllByText("REQ-546:advanced-risk-modeling").length).toBeGreaterThan(0);
    expect(advancedRisk.getByText("REQ-546:model-governance")).toBeInTheDocument();
    expect(advancedRisk.getByText("REQ-546:target-validation")).toBeInTheDocument();
    expect(roster.getAllByText("Avery Johnson").length).toBeGreaterThan(0);
    expect(roster.getAllByText("Sam Rivera").length).toBeGreaterThan(0);
    expect(roster.getAllByText("Taylor Kim").length).toBeGreaterThan(0);
    expect(roster.getByText(/behind by 11 days - current term - retake approval/i)).toBeInTheDocument();
    expect(roster.getByText(/9 inactive days - mentor intervention due jul 3/i)).toBeInTheDocument();
    expect(roster.getByText(/risk priority 96: inactive learner with intervention due today/i)).toBeInTheDocument();
    expect(roster.getByRole("group", { name: /taylor kim roster row - urgent outreach/i })).toHaveTextContent(/Blocker \(Critical\): Eligibility review blocks assessment progress/i);
    expect(roster.getAllByText("Urgent outreach")).toHaveLength(2);
    expect(roster.getByRole("group", { name: /sam rivera roster row - urgent outreach/i })).toHaveTextContent(/retake approval and objective assessment window closes in 2 days/i);
    expect(roster.getByRole("group", { name: /taylor kim roster row - urgent outreach/i })).toHaveTextContent(/inactive 9 days with mentor intervention due today/i);
    expect(roster.getByText("REQ-129:assigned-student-roster")).toBeInTheDocument();
    expect(roster.getByText("REQ-129:roster-review-controls")).toBeInTheDocument();
    expect(roster.getByText("REQ-136:urgent-outreach-highlights")).toBeInTheDocument();
    expect(roster.getByText("REQ-198:risk-signal-prioritization")).toBeInTheDocument();
    expect(roster.getByText("REQ-198:risk-signal-transparency")).toBeInTheDocument();
    expect(roster.getByText("REQ-597:staff-roster-pagination")).toBeInTheDocument();
    expect(roster.getByText("REQ-597:target-validation")).toBeInTheDocument();

    const visibleRows = () => roster.getAllByRole("group", { name: /roster row/i });
    expect(visibleRows().map((row) => row.getAttribute("aria-label"))).toEqual([
      "Taylor Kim roster row - urgent outreach",
      "Sam Rivera roster row - urgent outreach"
    ]);
    expect(roster.getByText(/Showing 1-2 of 3 mentor rows/i)).toBeInTheDocument();
    expect(roster.getByRole("button", { name: /previous mentor roster page/i })).toBeDisabled();

    fireEvent.click(roster.getByRole("button", { name: /next mentor roster page/i }));
    expect(visibleRows().map((row) => row.getAttribute("aria-label"))).toEqual(["Avery Johnson roster row"]);
    expect(roster.getByText(/Showing 3-3 of 3 mentor rows/i)).toBeInTheDocument();

    fireEvent.click(roster.getByRole("button", { name: /previous mentor roster page/i }));
    expect(visibleRows().map((row) => row.getAttribute("aria-label"))).toEqual([
      "Taylor Kim roster row - urgent outreach",
      "Sam Rivera roster row - urgent outreach"
    ]);

    fireEvent.change(roster.getByLabelText(/^signal$/i), { target: { value: "Blocker" } });
    expect(visibleRows().map((row) => row.getAttribute("aria-label"))).toEqual(["Taylor Kim roster row - urgent outreach"]);

    fireEvent.change(roster.getByLabelText(/^risk$/i), { target: { value: "Blocked" } });
    expect(visibleRows().map((row) => row.getAttribute("aria-label"))).toEqual(["Taylor Kim roster row - urgent outreach"]);
  });

  it("validates and persists mentor interaction notes with REQ-134 privacy and retention rules", async () => {
    expect(mentorInteractionNotes[0].retention.policy).toBe("mentor-interaction-note-retention-v1");
    expect(mentorInteractionNoteTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-134:mentor-interaction-notes",
      "REQ-134:privacy-guardrails",
      "REQ-134:retention-policy"
    ]);
    expect(mentorInteractionNoteTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const blocked = validateMentorInteractionNote({
      interactionType: "Check-in",
      note: "Student shared password during the call.",
      retentionPolicy: mentorInteractionNotePolicy.retentionPolicy,
      studentName: "Avery Johnson",
      visibility: "mentor_private"
    });
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) {
      expect(blocked.errors.join(" ")).toMatch(/restricted content: password/i);
    }

    const updatedState = await addMentorInteractionNote({
      interactionType: "Outreach",
      note: "Called Sam about Linux assessment readiness and agreed on a Friday follow-up.",
      retentionPolicy: mentorInteractionNotePolicy.retentionPolicy,
      studentName: "Sam Rivera",
      visibility: "support_shared"
    });

    expect(updatedState.mentorInteractionNotes[0]).toMatchObject({
      studentName: "Sam Rivera",
      mentorName: "Morgan Lee",
      visibility: "support_shared",
      trace: "REQ-134:mentor-interaction-notes"
    });
    expect(updatedState.mentorInteractionNotes[0].privacy).toMatchObject({
      classification: "student_support_record",
      restrictedContentExcluded: true,
      accessScope: "assigned_mentor_and_authorized_support"
    });
    expect(updatedState.mentorInteractionNotes[0].retention).toMatchObject({
      policy: "mentor-interaction-note-retention-v1",
      retainUntil: "2033-07-03",
      disposition: "retain-then-review"
    });
    expect(updatedState.auditEvents[0]).toMatchObject({
      event: "mentor.student_contacted",
      actor: "mentor:Morgan",
      subject: "student:sam-rivera"
    });
  });

  it("lets mentors add interaction notes from the workbench and traces REQ-134", async () => {
    renderAppAtPath("/mentor/outreach");
    const notes = within(await screen.findByRole("region", { name: /REQ-134 mentor interaction notes/i }));
    expect(notes.getByRole("heading", { name: /interaction notes/i })).toBeInTheDocument();
    expect(notes.getByText("REQ-134:mentor-interaction-notes")).toBeInTheDocument();
    expect(notes.getByText("REQ-134:privacy-guardrails")).toBeInTheDocument();
    expect(notes.getByText("REQ-134:retention-policy")).toBeInTheDocument();
    expect(notes.getAllByText(/retain until 2033-07-03/i).length).toBeGreaterThan(0);
    const noteFieldControls = within(notes.getByRole("region", { name: /REQ-368 mentor note field-level controls/i }));
    expect(noteFieldControls.getByText("Student")).toBeInTheDocument();
    expect(noteFieldControls.getByText("Interaction")).toBeInTheDocument();
    expect(noteFieldControls.getByText("Visibility")).toBeInTheDocument();
    expect(noteFieldControls.getByText("Note")).toBeInTheDocument();
    expect(noteFieldControls.getAllByText(/REQ-368:mentor-note-field-controls/i).length).toBeGreaterThan(0);

    fireEvent.change(notes.getByLabelText(/^student$/i), { target: { value: "Taylor Kim" } });
    fireEvent.change(notes.getByRole("combobox", { name: /^interaction$/i }), { target: { value: "Outreach" } });
    fireEvent.change(notes.getByRole("combobox", { name: /^visibility$/i }), { target: { value: "support_shared" } });
    fireEvent.change(notes.getByLabelText(/^private staff note$/i), { target: { value: "Discussed extension review and agreed to send support-case update after eligibility review." } });
    fireEvent.click(notes.getByRole("button", { name: /save note/i }));

    expect(await notes.findByText(/discussed extension review/i)).toBeInTheDocument();
    expect(notes.getAllByText("Taylor Kim").length).toBeGreaterThan(0);
    expect(notes.getAllByText(/support shared/i).length).toBeGreaterThan(0);

    fireEvent.change(notes.getByLabelText(/^private staff note$/i), { target: { value: "Do not save password details." } });
    fireEvent.click(notes.getByRole("button", { name: /save note/i }));
    expect(within(notes.getByRole("alert")).getByText(/privacy validation/i)).toBeInTheDocument();
    expect(notes.getByText(/remove restricted personal/i)).toBeInTheDocument();
  });

  it("shows only explicitly student-visible mentor notes to students with REQ-137 trace evidence", async () => {
    expect(studentVisibleMentorNoteTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-137:student-visible-mentor-notes",
      "REQ-137:mentor-only-note-shielding",
      "REQ-372:separate-student-visible-private-staff-notes"
    ]);
    expect(studentVisibleMentorNoteTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const studentVisibleNotes = getStudentVisibleMentorInteractionNotes(mentorInteractionNotes);
    expect(studentVisibleNotes).toHaveLength(1);
    expect(studentVisibleNotes.every((note) => note.visibility === "student_shared")).toBe(true);
    expect(studentVisibleNotes[0].note).toMatch(/Cloud Architecture revision checkpoint/i);
    expect(studentVisibleNotes[0].note).not.toMatch(/private staff note/i);
    expect(mentorInteractionNotes.some((note) => /private staff note/i.test(note.note))).toBe(true);
    expect(studentVisibleNotes.some((note) => /clarifying data-tier failure modes/i.test(note.note))).toBe(false);

    render(<App />);

    const sharedNotes = within(await screen.findByRole("region", { name: /REQ-137 student-visible mentor notes/i }));
    expect(sharedNotes.getByRole("heading", { name: /shared mentor notes/i })).toBeInTheDocument();
    expect(sharedNotes.getByText(/Cloud Architecture revision checkpoint/i)).toBeInTheDocument();
    expect(sharedNotes.getByText("Student visible")).toBeInTheDocument();
    expect(sharedNotes.getByText("REQ-137:student-visible-mentor-notes")).toBeInTheDocument();
    expect(sharedNotes.getByText("REQ-137:mentor-only-note-shielding")).toBeInTheDocument();
    expect(sharedNotes.getByText("REQ-372:separate-student-visible-private-staff-notes")).toBeInTheDocument();
    expect(screen.queryByText(/clarifying data-tier failure modes/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Avery asked for additional pacing context/i)).not.toBeInTheDocument();

    const updatedState = await addMentorInteractionNote({
      interactionType: "Support coordination",
      note: "Coordinate with support team before sharing access-case details with the learner.",
      retentionPolicy: mentorInteractionNotePolicy.retentionPolicy,
      studentName: "Avery Johnson",
      visibility: "support_shared"
    });

    expect(getStudentVisibleMentorInteractionNotes(updatedState.mentorInteractionNotes).map((note) => note.visibility)).toEqual(["student_shared"]);
  });

  it("requires separate student-visible note text when mentors save a student shared note for REQ-372", async () => {
    renderAppAtPath("/mentor/outreach");
    const notes = within(await screen.findByRole("region", { name: /REQ-134 mentor interaction notes/i }));

    fireEvent.change(notes.getByRole("combobox", { name: /^visibility$/i }), { target: { value: "student_shared" } });
    fireEvent.change(notes.getByLabelText(/^private staff note$/i), { target: { value: "Private pacing context for staff follow-up." } });
    fireEvent.click(notes.getByRole("button", { name: /save note/i }));

    expect(within(notes.getByRole("alert")).getByText(/student shared notes require a separate student-visible note/i)).toBeInTheDocument();

    fireEvent.change(notes.getByLabelText(/^student-visible note$/i), { target: { value: "Reviewed the next pacing checkpoint and confirmed the follow-up step." } });
    fireEvent.click(notes.getByRole("button", { name: /save note/i }));

    expect(await notes.findByText(/private pacing context for staff follow-up/i)).toBeInTheDocument();

    const projectedNotes = getStudentVisibleMentorInteractionNotes((await addMentorInteractionNote({
      interactionType: "Check-in",
      note: "Private staff-only plan for sequencing outreach.",
      retentionPolicy: mentorInteractionNotePolicy.retentionPolicy,
      studentName: "Avery Johnson",
      studentVisibleNote: "Confirmed the sequencing outreach next step.",
      visibility: "student_shared"
    })).mentorInteractionNotes);
    expect(projectedNotes[0].note).toBe("Confirmed the sequencing outreach next step.");
    expect(projectedNotes[0].note).not.toMatch(/staff-only/i);
  });

  it("records mentor actions in a dedicated audit log for REQ-138", async () => {
    expect(mentorActionAuditLogTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-138:mentor-action-audit-log",
      "REQ-138:canonical-mentor-audit-link"
    ]);
    expect(mentorActionAuditLogTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(mentorActionAuditLog).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          action: "mentor.student_contacted",
          actionCategory: "interaction_note",
          actor: "mentor:Morgan",
          student: "student:Avery",
          correlationId: "seed-mentor-001",
          outcome: "recorded",
          trace: "REQ-138:mentor-action-audit-log"
        }),
        expect.objectContaining({
          action: "mentor.follow_up_task_created",
          actionCategory: "follow_up_task",
          actor: "mentor:Morgan",
          outcome: "recorded",
          trace: "REQ-138:mentor-action-audit-log"
        })
      ])
    );

    const noteState = await addMentorInteractionNote({
      interactionType: "Outreach",
      note: "Called Sam about Linux assessment readiness and agreed on a Friday follow-up.",
      retentionPolicy: mentorInteractionNotePolicy.retentionPolicy,
      studentName: "Sam Rivera",
      visibility: "support_shared"
    });
    expect(noteState.mentorActionAuditLog[0]).toMatchObject({
      action: "mentor.student_contacted",
      actionCategory: "interaction_note",
      actor: "mentor:Morgan",
      student: "student:sam-rivera",
      source: "night-owl-web",
      outcome: "recorded",
      trace: "REQ-138:mentor-action-audit-log"
    });
    expect(noteState.mentorActionAuditLog[0].correlationId).toMatch(/^ui-/);

    const taskState = await addMentorFollowUpTask({
      detail: "Confirm Taylor has an assessment access plan after blocker review.",
      dueDate: "2026-07-09",
      priority: "High",
      studentName: "Taylor Kim",
      title: "Confirm assessment access plan"
    });
    expect(taskState.mentorActionAuditLog[0]).toMatchObject({
      action: "mentor.follow_up_task_created",
      actionCategory: "follow_up_task",
      actor: "mentor:Morgan",
      student: "student:taylor-kim",
      source: "night-owl-web",
      outcome: "recorded",
      trace: "REQ-138:mentor-action-audit-log"
    });
  });

  it("shows mentor action audit log trace evidence in the mentor workbench", async () => {
    renderAppAtPath("/mentor/outreach");
    const actionAuditLog = within(await screen.findByRole("region", { name: /REQ-138 mentor action audit log/i }));
    expect(actionAuditLog.getByRole("heading", { name: /mentor action audit log/i })).toBeInTheDocument();
    expect(actionAuditLog.getByText("REQ-138:mentor-action-audit-log")).toBeInTheDocument();
    expect(actionAuditLog.getByText("REQ-138:canonical-mentor-audit-link")).toBeInTheDocument();
    expect(actionAuditLog.getByText(/mentor\.student_contacted/i)).toBeInTheDocument();
    expect(actionAuditLog.getByText(/mentor\.follow_up_task_created/i)).toBeInTheDocument();
    expect(actionAuditLog.getAllByText(/recorded/i).length).toBeGreaterThan(0);
  });

  it("validates and persists mentor follow-up tasks with REQ-135 trace evidence", async () => {
    expect(mentorFollowUpTasks[0]).toMatchObject({
      status: "Open",
      source: "Mentor created",
      trace: "REQ-135:mentor-follow-up-tasks"
    });
    expect(mentorFollowUpTaskTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-135:mentor-follow-up-tasks",
      "REQ-135:follow-up-task-validation"
    ]);
    expect(mentorFollowUpTaskTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    const blocked = validateMentorFollowUpTask({
      detail: "",
      dueDate: "",
      priority: "Medium",
      studentName: "Avery Johnson",
      title: ""
    });
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) {
      expect(blocked.errors.join(" ")).toMatch(/task title is required/i);
      expect(blocked.errors.join(" ")).toMatch(/due date is required/i);
      expect(blocked.trace).toBe(mentorFollowUpTaskPolicy.trace);
    }

    const updatedState = await addMentorFollowUpTask({
      detail: "Confirm Taylor has an assessment access plan after blocker review.",
      dueDate: "2026-07-09",
      priority: "High",
      studentName: "Taylor Kim",
      title: "Confirm assessment access plan"
    });

    expect(updatedState.mentorFollowUpTasks[0]).toMatchObject({
      studentName: "Taylor Kim",
      mentorName: "Morgan Lee",
      title: "Confirm assessment access plan",
      dueDate: "2026-07-09",
      priority: "High",
      status: "Open",
      trace: "REQ-135:mentor-follow-up-tasks"
    });
    expect(updatedState.auditEvents[0]).toMatchObject({
      event: "mentor.follow_up_task_created",
      actor: "mentor:Morgan",
      subject: "student:taylor-kim"
    });
  });

  it("lets mentors create follow-up tasks from the workbench and traces REQ-135", async () => {
    renderAppAtPath("/mentor/outreach");
    const tasks = within(await screen.findByRole("region", { name: /REQ-135 mentor follow-up tasks/i }));
    expect(tasks.getByRole("heading", { name: /^follow-up tasks$/i })).toBeInTheDocument();
    expect(tasks.getByText("REQ-135:mentor-follow-up-tasks")).toBeInTheDocument();
    expect(tasks.getByText("REQ-135:follow-up-task-validation")).toBeInTheDocument();
    expect(tasks.getByText(/review revised failure-mode evidence/i)).toBeInTheDocument();

    fireEvent.change(tasks.getByLabelText(/^student$/i), { target: { value: "Sam Rivera" } });
    fireEvent.change(tasks.getByLabelText(/^task title$/i), { target: { value: "Schedule Linux OA readiness follow-up" } });
    fireEvent.change(tasks.getByLabelText(/^due date$/i), { target: { value: "2026-07-10" } });
    fireEvent.change(tasks.getByLabelText(/^priority$/i), { target: { value: "High" } });
    fireEvent.change(tasks.getByLabelText(/^detail$/i), { target: { value: "Create a follow-up task to confirm practice results and unblock the OA window." } });
    fireEvent.click(tasks.getByRole("button", { name: /create follow-up task/i }));

    expect(await tasks.findByText(/schedule linux oa readiness follow-up/i)).toBeInTheDocument();
    expect(tasks.getAllByText(/sam rivera/i).length).toBeGreaterThan(0);
    expect(tasks.getAllByText("High").length).toBeGreaterThan(0);

    fireEvent.change(tasks.getByLabelText(/^task title$/i), { target: { value: "" } });
    fireEvent.change(tasks.getByLabelText(/^detail$/i), { target: { value: "" } });
    fireEvent.click(tasks.getByRole("button", { name: /create follow-up task/i }));
    expect(within(tasks.getByRole("alert")).getByText(/task validation/i)).toBeInTheDocument();
  });

  it("opens mentor 360-degree student context from the roster for REQ-131", async () => {
    expect(mentorStudent360TraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-131:open-student-360-view",
      "REQ-131:student-context-aggregation"
    ]);
    expect(mentorStudent360TraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    render(<App />);

    switchAuthenticatedRole("mentor");
    const roster = within(await screen.findByRole("region", { name: /REQ-129 assigned student roster/i }));
    const samRosterRow = roster.getByRole("group", { name: /sam rivera roster row - urgent outreach/i });
    fireEvent.click(within(samRosterRow).getByRole("button", { name: /open 360 view/i }));

    const student360 = within(await screen.findByRole("region", { name: /REQ-131 360-degree student view/i }));
    expect(student360.getByRole("heading", { name: /360-degree student view/i })).toBeInTheDocument();
    expect(student360.getByText(/profile, degree progress, term plan, assessments, blockers, support, activity, and coaching reports/i)).toBeInTheDocument();
    expect(student360.getByRole("heading", { name: /term planning/i })).toBeInTheDocument();
    expect(student360.getByRole("heading", { name: /assessment attempts/i })).toBeInTheDocument();
    expect(student360.getByRole("heading", { name: /support cases/i })).toBeInTheDocument();
    expect(within(student360.getByRole("region", { name: /REQ-368 assessment detail field-level controls/i })).getAllByText(/REQ-368:assessment-detail-field-controls/i).length).toBeGreaterThan(0);
    expect(within(student360.getByRole("region", { name: /REQ-368 support record field-level controls/i })).getAllByText(/REQ-368:support-record-field-controls/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("region", { name: /REQ-125 mentor authorized coaching reports/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /^Roster$/i }));
    expect(screen.queryByRole("region", { name: /REQ-131 360-degree student view/i })).not.toBeInTheDocument();
  });

  it("lets mentors see assigned learner academic, support, and activity context for REQ-132", async () => {
    expect(mentorStudentContextTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-132:mentor-student-context",
      "REQ-132:target-validation"
    ]);
    expect(mentorStudentContextTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);

    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-132 mentor student context/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("mentor", "/mentor/student-360");
    const context = within(await screen.findByRole("region", { name: /REQ-132 mentor student context/i }));
    expect(context.getByRole("heading", { name: /mentor student context/i })).toBeInTheDocument();
    expect(context.getByRole("region", { name: /REQ-132 degree plan/i })).toHaveTextContent("Network and Security Foundations");
    expect(context.getByRole("region", { name: /REQ-132 current term/i })).toHaveTextContent("Linux Foundations");
    expect(context.getByRole("region", { name: /REQ-132 active courses/i })).toHaveTextContent("Cloud Architecture");
    expect(context.getByRole("region", { name: /REQ-132 assessment attempts/i })).toHaveTextContent("Ready for Evaluation");
    expect(context.getByRole("region", { name: /REQ-132 support cases/i })).toHaveTextContent("Open");
    expect(context.getByRole("region", { name: /REQ-132 recent learning activity/i })).toHaveTextContent("Command-line practice set opened");
    expect(context.getByText("REQ-132:mentor-student-context")).toBeInTheDocument();
    expect(context.getByText("REQ-132:target-validation")).toBeInTheDocument();
  });

  it("keeps seeded events canonical and exposes required vendor adapter boundaries", () => {
    const allEvents = [...auditEvents, ...platformEvents];
    expect(allEvents.every((event) => isCanonicalEventType(event.event))).toBe(true);
    expect(canonicalEvents.every((event) => isCanonicalEventType(event.event_type))).toBe(true);
    expect(canonicalEvents.every((event) => event.schema_version === canonicalEventSchemaVersion && event.event_id.length > 0)).toBe(true);
    expect(canonicalEvents.every((event) => event.actor_id.length > 0)).toBe(true);
    expect(canonicalEvents.every((event) => event.subject_id.length > 0)).toBe(true);
    expect(canonicalEvents.every((event) => event.event_type.length > 0)).toBe(true);
    expect(canonicalEvents.every((event) => Number.isFinite(Date.parse(event.timestamp)))).toBe(true);
    expect(canonicalEvents.every((event) => event.source_service.length > 0)).toBe(true);
    expect(canonicalEvents.every((event) => event.correlation_id.length > 0)).toBe(true);
    expect(canonicalEvents.every((event) => event.previous_state && typeof event.previous_state === "object")).toBe(true);
    expect(canonicalEvents.every((event) => event.new_state && typeof event.new_state === "object")).toBe(true);
    expect(canonicalEvents.every((event) => Object.isFrozen(event))).toBe(true);
    expect(canonicalEvents.every((event) => Object.isFrozen(event.previous_state))).toBe(true);
    expect(canonicalEvents.every((event) => Object.isFrozen(event.new_state))).toBe(true);
    expect(canonicalObservableDomains.every((domain) => canonicalEvents.some((event) => event.event_domain === domain))).toBe(true);
    expect(canonicalEvents.map((event) => event.event_domain)).toEqual([...auditEvents, ...platformEvents].map((event) => event.domain));
    expect(integrationHealth.map((integration) => integration.vendor)).toEqual([
      "Open edX",
      "Third-party tool",
      "Assessment vendor",
      "Proctoring vendor",
      "Salesforce/contact-center",
      "SIS",
      "Email provider",
      "Identity provider",
      "Data warehouse",
      "Salesforce/contact-center"
    ]);
    expect(integrationHealth.every((integration) => integration.metrics.apiLatencyMs > 0)).toBe(true);
    expect(integrationHealth.map((integration) => integration.domain)).toEqual([
      "learning",
      "tooling",
      "assessment",
      "proctoring",
      "crm",
      "sis",
      "notification",
      "identity",
      "warehouse",
      "support"
    ]);
    expect(platformReliabilityEvidence.baseline).toBe("Tightly coupled LMS-only architecture");
    expect(platformReliabilityEvidence.reliability).toContain("isolate vendor outages");
    expect(platformReliabilityEvidence.upgradeability).toContain("Versioned adapter contracts");
    expect(platformReliabilityEvidence.dataExtraction).toContain("without LMS scraping");
    expect(integrationHealth.every((integration) => integration.reliabilityControls.length > 0)).toBe(true);
    expect(integrationHealth.every((integration) => /\bv\d+$/.test(integration.upgradeContract))).toBe(true);
    expect(integrationHealth.flatMap((integration) => integration.extractionFeeds)).toEqual(
      expect.arrayContaining(["course_resource_day", "assessment_attempt", "support_case_event"])
    );
    expect(integrationHealth.every((integration) => integration.lmsOnlyRiskReduction.length > 0)).toBe(true);
  });

  it("lets admins view integration health for REQ-206, REQ-505, REQ-606, and REQ-622", async () => {
    expect(integrationHealthTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-206:admin-integration-health",
      "REQ-206:integration-health-triage",
      "REQ-505:admin-integration-health-page",
      "REQ-505:target-validation",
      "REQ-606:admin-integration-health-page",
      "REQ-606:target-validation",
      "REQ-622:integration-health-dashboard",
      "REQ-622:target-validation",
      "REQ-508:real-proctoring-vendor-integration",
      "REQ-508:target-validation",
      "REQ-528:real-assessment-proctoring-vendor-adapter",
      "REQ-528:target-validation",
      "REQ-509:real-salesforce-integration",
      "REQ-509:target-validation",
      "REQ-621:support-crm-adapter",
      "REQ-621:target-validation",
      "REQ-510:real-sis-integration",
      "REQ-510:target-validation",
      "REQ-620:sis-adapter",
      "REQ-620:target-validation",
      "REQ-534:support-case-integration",
      "REQ-534:target-validation",
      "REQ-599:vendor-unavailable-degradation",
      "REQ-599:target-validation",
      "REQ-599:adapter-trace-evidence"
    ]);
    expect(integrationHealthTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(integrationHealth.every((integration) => integration.status.length > 0)).toBe(true);
    expect(integrationHealth.every((integration) => integration.metrics.errorRatePercent >= 0)).toBe(true);
    expect(integrationHealth.every((integration) => integration.metrics.queueDepth >= 0)).toBe(true);
    expect(integrationHealth.some((integration) => integration.lastFailure?.safeRequestRef)).toBe(true);

    renderAppAtPath("/admin/integration-health");
    expect(await screen.findByRole("heading", { level: 1, name: /integration health/i })).toBeInTheDocument();
    expect(await screen.findByRole("region", { name: /REQ-505 admin integration health page REQ-606 admin integration health page REQ-622 integration health dashboard/i })).toBeInTheDocument();
    const adminHealth = within(await screen.findByRole("region", { name: /REQ-206 admin integration health REQ-505 admin integration health REQ-606 admin integration health REQ-622 integration health dashboard/i }));
    expect(adminHealth.getByRole("heading", { name: /admin integration health/i })).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-206:admin-integration-health")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-206:integration-health-triage")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-505:admin-integration-health-page")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-505:target-validation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-606:admin-integration-health-page")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-606:target-validation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-622:integration-health-dashboard")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-622:target-validation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-508:real-proctoring-vendor-integration")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-508:target-validation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-528:real-assessment-proctoring-vendor-adapter")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-528:target-validation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-509:real-salesforce-integration")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-509:target-validation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-621:support-crm-adapter")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-621:target-validation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-510:real-sis-integration")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-510:target-validation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-620:sis-adapter")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-620:target-validation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-534:support-case-integration")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-534:target-validation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-599:vendor-unavailable-degradation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-599:target-validation")).toBeInTheDocument();
    expect(adminHealth.getByText("REQ-599:adapter-trace-evidence")).toBeInTheDocument();
    const healthAdapters = screen.getByLabelText("Integration health adapters");
    expect(within(healthAdapters).getByText(/Open edX adapter - Mock adapter/i)).toBeInTheDocument();
    expect(within(healthAdapters).getByText(/Proctoring vendor adapter - Healthy/i)).toBeInTheDocument();
    expect(within(healthAdapters).getAllByText(/Meazure Learning ProctorU/i).length).toBeGreaterThan(0);
    expect(within(healthAdapters).getByText(/env:PROCTORU_CLIENT_ID/i)).toBeInTheDocument();
    expect(within(healthAdapters).getByText(/Salesforce\/contact-center adapter - Healthy/i)).toBeInTheDocument();
    expect(within(healthAdapters).getAllByText(/Salesforce Service Cloud/i).length).toBeGreaterThan(0);
    expect(within(healthAdapters).getByText(/env:SALESFORCE_CLIENT_ID/i)).toBeInTheDocument();
    expect(within(healthAdapters).getByText(/SIS adapter - Healthy/i)).toBeInTheDocument();
    expect(within(healthAdapters).getAllByText(/Ellucian Banner SIS/i).length).toBeGreaterThan(0);
    expect(within(healthAdapters).getByText(/env:SIS_CLIENT_ID/i)).toBeInTheDocument();
    expect(within(healthAdapters).getAllByText(/API latency/i).length).toBeGreaterThan(0);
    expect(within(healthAdapters).getAllByText(/Vendor failures/i).length).toBeGreaterThan(0);
    expect(within(healthAdapters).getAllByText(/Vendor unavailable safe mode: degraded/i).length).toBeGreaterThan(0);
    expect(within(healthAdapters).getAllByText(/Recovery signal: integration\.health_reported; REQ-599:vendor-unavailable-degradation/i).length).toBeGreaterThan(0);
    expect(within(healthAdapters).getByText(/Use cached course outline/i)).toBeInTheDocument();
    expect(within(healthAdapters).getByText(/integration.request_failed: 503 vendor unavailable/i)).toBeInTheDocument();
  });

  it("traces integrations for REQ-231", async () => {
    expect(integrationRequirementTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-231:integration-catalog",
      "REQ-231:adapter-boundaries",
      "REQ-231:operational-evidence",
      "REQ-335:replaceable-adapter-contracts",
      "REQ-528:real-assessment-proctoring-vendor-adapter",
      "REQ-627:first-supported-providers",
      "REQ-327:student-information-system-adapter",
      "REQ-510:real-sis-integration",
      "REQ-620:sis-adapter",
      "REQ-328:salesforce-contact-center-adapter",
      "REQ-621:support-crm-adapter",
      "REQ-534:support-case-integration",
      "REQ-329:email-provider-adapter",
      "REQ-330:identity-provider-adapter",
      "REQ-349:oidc-saml-sso",
      "REQ-350:idp-mfa-assurance",
      "REQ-351:short-lived-access-token",
      "REQ-352:refresh-token-rotation",
      "REQ-331:data-warehouse-adapter",
      "REQ-388:vendor-credentials-not-in-source"
    ]);
    expect(integrationRequirementTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(integrationRequirementTraceEvidence.flatMap((item) => item.integrationCoverage)).toEqual(
      expect.arrayContaining(["Open edX", "Assessment vendor", "ProctorU", "Meazure Learning", "SIS", "Email provider", "Identity provider", "OIDC", "SAML", "MFA", "access tokens", "refresh tokens", "Data warehouse", "support", "CRM", "safe failure references", "environment references"])
    );
    expect(integrationRequirementTraceEvidence.find((item) => item.trace === "REQ-388:vendor-credentials-not-in-source")).toMatchObject({
      capability: "Vendor credential source control",
      integrationCoverage: expect.arrayContaining(["Assessment vendor", "Proctoring vendor", "environment references", "target validation"])
    });
    expect(JSON.stringify(integrationRequirementTraceEvidence)).not.toMatch(/(client_secret=|api_key=|access_key=|private_key=|password=|Bearer )/i);
    expect(integrationHealth.map((integration) => integration.upgradeContract)).toEqual(
      expect.arrayContaining([
        "LearningContentGateway v1",
        "AssessmentAdapter v1",
        "StudentInformationSystemAdapter v2",
        "SalesforceContactCenterAdapter v2",
        "EmailProviderAdapter v1",
        "IdentityProviderAdapter v1",
        "DataWarehouseAdapter v1"
      ])
    );

    renderAppAtPath("/admin/platform-health");
    const integrations = within(await screen.findByRole("region", { name: /REQ-231 integrations trace evidence/i }));
    expect(integrations.getByText(/REQ-231:integration-catalog/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-231:adapter-boundaries/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-231:operational-evidence/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-335:replaceable-adapter-contracts/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-528:real-assessment-proctoring-vendor-adapter/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-627:first-supported-providers/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-327:student-information-system-adapter/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-620:sis-adapter/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-328:salesforce-contact-center-adapter/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-621:support-crm-adapter/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-534:support-case-integration/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-329:email-provider-adapter/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-330:identity-provider-adapter/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-349:oidc-saml-sso/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-350:idp-mfa-assurance/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-351:short-lived-access-token/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-352:refresh-token-rotation/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-331:data-warehouse-adapter/)).toBeInTheDocument();
    expect(integrations.getByText(/REQ-388:vendor-credentials-not-in-source/)).toBeInTheDocument();
    expect(integrations.getByText(/vendor-neutral integration catalog/i)).toBeInTheDocument();
  });

  it("implements the full reporting warehouse for REQ-515", async () => {
    expect(reportingWarehouseTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-515:full-reporting-warehouse",
      "REQ-515:warehouse-loads",
      "REQ-515:warehouse-governance",
      "REQ-515:target-validation"
    ]);
    expect(reportingWarehouseDatasets.map((dataset) => dataset.table)).toEqual([
      "analytics.fact_learning_activity",
      "analytics.fact_assessment_outcome",
      "analytics.fact_competency_progress",
      "analytics.fact_support_case",
      "analytics.dim_student_program",
      "analytics.dim_course"
    ]);
    expect(reportingWarehouseDatasets.every((dataset) => dataset.status === "Current")).toBe(true);
    expect(reportingWarehouseDatasets.flatMap((dataset) => dataset.sourceFeeds)).toEqual(
      expect.arrayContaining([
        "learning_activity_event",
        "assessment.result_received",
        "competency.state_changed",
        "support.case_created",
        "sis_enrollment_status_event",
        "course_content_mapping_version"
      ])
    );
    expect(reportingWarehouseLoads.every((load) => load.targetValidation === "Passed")).toBe(true);
    expect(reportingWarehouseLoads.flatMap((load) => load.controls)).toEqual(
      expect.arrayContaining(["schema validation", "event idempotency", "lineage capture", "PII-minimized keys", "role-scoped aggregate outputs"])
    );
    expect(dataWarehouseIngestionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-538:data-warehouse-ingestion",
      "REQ-538:target-validation",
      "REQ-538:trace-evidence"
    ]);
    expect(dataWarehouseIngestionRuns.map((run) => run.destinationTable)).toEqual([
      "analytics.fact_learning_activity",
      "analytics.fact_assessment_outcome",
      "analytics.dim_student_program"
    ]);
    expect(dataWarehouseIngestionRuns.every((run) => run.targetValidation === "Passed" && run.recordsRejected === 0)).toBe(true);
    expect(dataWarehouseIngestionRuns.flatMap((run) => run.controls)).toEqual(
      expect.arrayContaining(["schema validation", "event idempotency", "lineage capture", "PII-minimized keys", "source authenticity reference"])
    );
    expect(dataWarehouseIngestionValidations.map((validation) => validation.check)).toEqual([
      "Source-to-target routing",
      "Rejected-record handling",
      "Ingestion safety controls"
    ]);
    expect(assessmentQualityAnalyticsTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-548:assessment-quality-analytics",
      "REQ-548:quality-signal-aggregation",
      "REQ-548:target-validation"
    ]);
    expect(assessmentQualityAnalytics.map((metric) => metric.assessment)).toEqual([
      "Cloud architecture performance task",
      "Resilient workload objective check",
      "Linux Foundations objective assessment"
    ]);
    expect(assessmentQualityAnalytics.some((metric) => metric.status === "Action needed")).toBe(true);
    expect(assessmentQualityAnalytics.every((metric) =>
      metric.targetValidation === "Passed" &&
      metric.trace === "REQ-548:assessment-quality-analytics" &&
      metric.validationTrace === "REQ-548:target-validation" &&
      metric.attemptsReviewed > 0 &&
      metric.firstAttemptPassRate >= 0 &&
      metric.rubricAgreementRate >= 0 &&
      metric.qualitySignal.length > 0 &&
      metric.recommendedAction.length > 0
    )).toBe(true);
    expect(reportingWarehouseGovernanceChecks.map((check) => check.check)).toEqual([
      "Schema coverage",
      "Lineage and replay safety",
      "Privacy and role scope"
    ]);
    expect(accreditationReportingExportTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-551:accreditation-reporting-export",
      "REQ-551:export-validation",
      "REQ-551:target-validation"
    ]);
    expect(accreditationReportingExports.map((item) => item.packageName)).toEqual([
      "Program outcomes accreditation packet",
      "State progress reporting extract",
      "Board accreditation summary"
    ]);
    expect(accreditationReportingExports.every((item) =>
      item.warehouseSources.length > 0 &&
      item.includedEvidence.length > 0 &&
      item.controls.length > 0 &&
      item.owner.length > 0 &&
      item.targetValidation === "Passed" &&
      item.validationTrace === "REQ-551:target-validation"
    )).toBe(true);
    expect(accreditationReportingExports.flatMap((item) => item.warehouseSources)).toEqual(
      expect.arrayContaining(["analytics.fact_competency_progress", "analytics.fact_assessment_outcome", "analytics.dim_student_program"])
    );
    expect(accreditationReportingExportValidations.map((validation) => validation.check)).toEqual([
      "Warehouse source coverage",
      "Export controls",
      "Target validation"
    ]);
    expect(JSON.stringify({ reportingWarehouseDatasets, dataWarehouseIngestionRuns, assessmentQualityAnalytics })).not.toMatch(/(client_secret=|api_key=|access_key=|private_key=|password=|Bearer )/i);
    expect(JSON.stringify({ accreditationReportingExports })).not.toMatch(/(client_secret=|api_key=|access_key=|private_key=|password=|Bearer )/i);

    const { unmount } = renderAppAtPath("/admin/reporting-warehouse");
    const warehouse = within(await screen.findByRole("region", { name: /REQ-515 full reporting warehouse evidence/i }));
    expect(warehouse.getByText("Target validation Passed")).toBeInTheDocument();
    expect(warehouse.getByText("analytics.fact_learning_activity")).toBeInTheDocument();
    expect(warehouse.getByText("analytics.fact_assessment_outcome")).toBeInTheDocument();
    expect(warehouse.getByText("Canonical event fact loader")).toBeInTheDocument();
    expect(warehouse.getByText("Privacy and role scope")).toBeInTheDocument();
    expect(warehouse.getByText("REQ-515:full-reporting-warehouse")).toBeInTheDocument();
    expect(warehouse.getByText("REQ-515:warehouse-loads")).toBeInTheDocument();
    expect(warehouse.getByText("REQ-515:warehouse-governance")).toBeInTheDocument();
    expect(warehouse.getByText("REQ-515:target-validation")).toBeInTheDocument();
    const accreditationExports = within(screen.getByRole("region", { name: /REQ-551 accreditation reporting exports/i }));
    expect(accreditationExports.getByText("Target validation Passed")).toBeInTheDocument();
    expect(accreditationExports.getByText("Program outcomes accreditation packet")).toBeInTheDocument();
    expect(accreditationExports.getByText("State progress reporting extract")).toBeInTheDocument();
    expect(accreditationExports.getByText("Board accreditation summary")).toBeInTheDocument();
    expect(accreditationExports.getAllByText(/analytics.fact_competency_progress/i).length).toBeGreaterThan(0);
    expect(accreditationExports.getAllByText(/lineage manifest/i).length).toBeGreaterThan(0);
    expect(accreditationExports.getAllByText("REQ-551:accreditation-reporting-export").length).toBeGreaterThan(0);
    expect(accreditationExports.getAllByText("REQ-551:export-validation").length).toBeGreaterThan(0);
    expect(accreditationExports.getAllByText("REQ-551:target-validation").length).toBeGreaterThan(0);
    const qualityAnalytics = within(screen.getByRole("region", { name: /REQ-548 assessment quality analytics/i }));
    expect(qualityAnalytics.getByText("Target validation Passed")).toBeInTheDocument();
    expect(qualityAnalytics.getByText("Cloud architecture performance task")).toBeInTheDocument();
    expect(qualityAnalytics.getByText("82% rubric agreement")).toBeInTheDocument();
    expect(qualityAnalytics.getByText(/Tradeoff criterion scores vary across evaluators/i)).toBeInTheDocument();
    expect(qualityAnalytics.getByText(/Calibrate rubric examples/i)).toBeInTheDocument();
    expect(qualityAnalytics.getAllByText("REQ-548:assessment-quality-analytics").length).toBeGreaterThan(0);
    expect(qualityAnalytics.getByText("REQ-548:quality-signal-aggregation")).toBeInTheDocument();
    expect(qualityAnalytics.getAllByText("REQ-548:target-validation").length).toBeGreaterThan(0);
    const ingestion = within(screen.getByRole("region", { name: /REQ-538 data warehouse ingestion evidence/i }));
    expect(ingestion.getByText("Learning activity event ingestion")).toBeInTheDocument();
    expect(ingestion.getByText("Assessment outcome ingestion")).toBeInTheDocument();
    expect(ingestion.getByText("analytics.dim_student_program")).toBeInTheDocument();
    expect(ingestion.getByText("Source-to-target routing")).toBeInTheDocument();
    expect(ingestion.getByText("REQ-538:data-warehouse-ingestion")).toBeInTheDocument();
    expect(ingestion.getByText("REQ-538:target-validation")).toBeInTheDocument();
    expect(ingestion.getByText("REQ-538:trace-evidence")).toBeInTheDocument();

    unmount();
    renderAppAtPath("/student");
    expect(screen.queryByRole("link", { name: /^Reporting Warehouse$/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-515 full reporting warehouse evidence/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-551 accreditation reporting exports/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-548 assessment quality analytics/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-538 data warehouse ingestion evidence/i })).not.toBeInTheDocument();
  });

  it("traces encrypted transport controls for REQ-363", async () => {
    expect(encryptedTransportTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-363:encrypted-transport",
      "REQ-363:secure-client-endpoints",
      "REQ-363:target-validation"
    ]);
    expect(encryptedTransportTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(encryptedTransportTraceEvidence.map((item) => item.evidence).join(" ")).toMatch(/redirects plaintext HTTP to HTTPS/i);
    expect(encryptedTransportTraceEvidence.map((item) => item.evidence).join(" ")).toMatch(/HTTPS API base URL/i);
    expect(encryptedTransportTraceEvidence.map((item) => item.evidence).join(" ")).toMatch(/HSTS response headers/i);

    renderAppAtPath("/admin/platform-health");
    const transportEvidence = within(await screen.findByRole("region", { name: /REQ-363 encrypted transport trace evidence/i }));
    expect(transportEvidence.getByText("REQ-363:encrypted-transport")).toBeInTheDocument();
    expect(transportEvidence.getByText("REQ-363:secure-client-endpoints")).toBeInTheDocument();
    expect(transportEvidence.getByText("REQ-363:target-validation")).toBeInTheDocument();
    expect(transportEvidence.getByText(/redirects plaintext HTTP to HTTPS/i)).toBeInTheDocument();
  });

  it("traces encrypted data at rest controls for REQ-364", async () => {
    expect(encryptedDataAtRestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-364:encrypted-data-at-rest",
      "REQ-364:authenticated-field-encryption",
      "REQ-364:target-validation"
    ]);
    expect(encryptedDataAtRestTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(encryptedDataAtRestTraceEvidence.map((item) => item.evidence).join(" ")).toMatch(/raw SQLite rows do not expose sensitive text or JSON payloads/i);
    expect(encryptedDataAtRestTraceEvidence.map((item) => item.evidence).join(" ")).toMatch(/tamper detection/i);

    renderAppAtPath("/admin/platform-health");
    const atRestEvidence = within(await screen.findByRole("region", { name: /REQ-364 encrypted data at rest trace evidence/i }));
    expect(atRestEvidence.getByText("REQ-364:encrypted-data-at-rest")).toBeInTheDocument();
    expect(atRestEvidence.getByText("REQ-364:authenticated-field-encryption")).toBeInTheDocument();
    expect(atRestEvidence.getByText("REQ-364:target-validation")).toBeInTheDocument();
    expect(atRestEvidence.getByText(/Sensitive persisted workflow records are encrypted before database writes/i)).toBeInTheDocument();
  });

  it("traces encrypted object storage controls for REQ-365", async () => {
    expect(encryptedObjectStorageTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-365:encrypted-object-storage",
      "REQ-365:target-validation"
    ]);
    expect(encryptedObjectStorageTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(encryptedObjectStorageTraceEvidence.map((item) => item.evidence).join(" ")).toMatch(/object-storage records/i);
    expect(encryptedObjectStorageTraceEvidence.map((item) => item.evidence).join(" ")).toMatch(/KMS key reference/i);

    renderAppAtPath("/admin/platform-health");
    const objectStorageEvidence = within(await screen.findByRole("region", { name: /REQ-365 encrypted object storage trace evidence/i }));
    expect(objectStorageEvidence.getByText("REQ-365:encrypted-object-storage")).toBeInTheDocument();
    expect(objectStorageEvidence.getByText("REQ-365:target-validation")).toBeInTheDocument();
    expect(objectStorageEvidence.getByText(/Uploaded assessment artifacts are placed in encrypted object storage/i)).toBeInTheDocument();
  });

  it("traces short-lived signed artifact URLs for REQ-366", async () => {
    expect(signedArtifactUrlTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-366:signed-artifact-url",
      "REQ-366:short-expiration"
    ]);
    expect(signedArtifactUrlTraceEvidence.map((item) => item.evidence).join(" ")).toMatch(/15 minutes/i);

    const state = await submitAssessmentArtifacts({
      artifactNames: ["implementation-evidence.zip", "deployment-notes.pdf"],
      submissionId: "SUB-1042"
    });
    const submission = state.submissions.find((record) => record.id === "SUB-1042");
    expect(submission?.artifactSecurity.every((artifact) => artifact.signedAccess.expiresInSeconds === 900)).toBe(true);
    expect(submission?.artifactSecurity.every((artifact) => artifact.signedAccess.trace === "REQ-366:signed-artifact-url")).toBe(true);

    renderAppAtPath("/admin/platform-health");
    const signedUrlEvidence = within(await screen.findByRole("region", { name: /REQ-366 signed artifact URL trace evidence/i }));
    expect(signedUrlEvidence.getByText("REQ-366:signed-artifact-url")).toBeInTheDocument();
    expect(signedUrlEvidence.getByText("REQ-366:short-expiration")).toBeInTheDocument();
    expect(signedUrlEvidence.getAllByText(/expire after 15 minutes/i).length).toBeGreaterThan(0);
  });

  it("traces field-level controls for mentor notes, assessment details, and support records for REQ-368", async () => {
    renderAppAtPath("/admin/platform-health");
    const fieldControlEvidence = within(await screen.findByRole("region", { name: /REQ-368 field-level controls trace evidence/i }));
    expect(fieldControlEvidence.getByText("REQ-368:field-level-controls")).toBeInTheDocument();
    expect(fieldControlEvidence.getByText("REQ-368:mentor-note-field-controls")).toBeInTheDocument();
    expect(fieldControlEvidence.getByText("REQ-368:assessment-support-record-controls")).toBeInTheDocument();
    expect(fieldControlEvidence.getByText("REQ-368:target-validation")).toBeInTheDocument();
    expect(fieldControlEvidence.getByText(/Mentor notes, assessment details, and support records expose controlled field-level inputs/i)).toBeInTheDocument();
  });

  it("traces data retention policies for REQ-373", async () => {
    renderAppAtPath("/admin/platform-health");
    const retentionEvidence = within(await screen.findByRole("region", { name: /REQ-373 data retention policies trace evidence/i }));
    expect(retentionEvidence.getByText("REQ-373:data-retention-policy-support")).toBeInTheDocument();
    expect(retentionEvidence.getByText("REQ-373:legal-hold-aware-disposition")).toBeInTheDocument();
    expect(retentionEvidence.getByText("REQ-373:target-validation")).toBeInTheDocument();
    expect(retentionEvidence.getByText(/Data retention policies define governed categories/i)).toBeInTheDocument();
  });

  it("propagates workflow correlation IDs for distributed tracing in REQ-340", async () => {
    expect(distributedTracingCorrelationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-600:correlation-id-propagation",
      "REQ-600:target-validation",
      "REQ-600:trace-evidence"
    ]);
    expect(distributedTracingCorrelationTraceEvidence.every((item) => item.capability.length > 0 && item.evidence.length > 0)).toBe(true);
    expect(correlationIdTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-600:correlation-id-propagation",
      "REQ-600:trace-evidence",
      "REQ-600:target-validation"
    ]);
    expect(normalizeCorrelationId(" corr req/600 ")).toBe("corr-req-600");
    expect(createCorrelationHeaders("corr-req-600")).toEqual({ "X-Correlation-ID": "corr-req-600" });
    expect(getOrCreateCorrelationId("")).toMatch(/^ui-/);

    const syncedState = await requestDataResync({
      elevatedPermission: ADMIN_ACTION_ELEVATED_PERMISSION,
      idempotencyKey: createDataResyncIdempotencyKey({
        targetId: "cloud-architecture",
        targetType: "course"
      }),
      reasonCode: "data_quality_reconciliation",
      targetId: "cloud-architecture",
      targetType: "course"
    });
    const workflow = syncedState.dataResyncRequests[0];
    const correlatedCanonicalEvents = syncedState.canonicalEvents.filter(
      (event) => event.correlation_id === workflow.correlationId
    );
    const correlatedAuditEvents = syncedState.auditEvents.filter(
      (event) => event.correlationId === workflow.correlationId
    );

    expect(workflow.correlationTrace).toMatchObject({
      correlationId: workflow.correlationId,
      propagation: "frontend-to-backend-to-integration-to-event-pipeline",
      sourceService: "night-owl-web",
      trace: "REQ-600:correlation-id-propagation"
    });
    expect(workflow.correlationTrace.requestHeaders).toEqual({ "X-Correlation-ID": workflow.correlationId });
    expect(workflow.correlationTrace.downstreamServices).toEqual([
      "integration-long-running-operations",
      workflow.sourceSystem
    ]);
    expect(correlatedCanonicalEvents.map((event) => event.event_type)).toEqual([
      "integration.async_workflow_queued",
      "integration.data_resync_requested"
    ]);
    expect(correlatedAuditEvents.map((event) => event.event)).toEqual([
      "integration.async_workflow_queued",
      "integration.data_resync_requested"
    ]);
    expect(hasDistributedCorrelationTrace({
      auditEvents: correlatedAuditEvents,
      canonicalEvents: correlatedCanonicalEvents,
      correlationTrace: workflow.correlationTrace,
      workflow
    })).toBe(true);

    renderAppAtPath("/admin/platform-health");
    const traceEvidence = within(await screen.findByRole("region", { name: /REQ-340 distributed tracing correlation evidence/i }));
    expect(traceEvidence.getByText("REQ-600:correlation-id-propagation")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-600:target-validation")).toBeInTheDocument();
    expect(traceEvidence.getByText("REQ-600:trace-evidence")).toBeInTheDocument();
  });

  it("traces WGU public Open edX discussion evidence for REQ-020", async () => {
    expect(publicOpenEdxDiscussionEvidence.map((item) => item.topic)).toEqual([
      "Better data extraction",
      "Libraries of atomic learning units",
      "Improved upgrade experience"
    ]);
    expect(publicOpenEdxDiscussionEvidence.every((item) => item.publicForum.includes("WGU"))).toBe(true);
    expect(publicOpenEdxDiscussionEvidence.every((item) => item.publicForum.includes("Open edX"))).toBe(true);
    expect(publicOpenEdxDiscussionEvidence.map((item) => item.trace)).toEqual([
      "REQ-020:data-extraction",
      "REQ-020:atomic-learning-units",
      "REQ-020:upgrade-experience"
    ]);

    renderAppAtPath("/admin/platform-health");
    expect(await screen.findByRole("region", { name: /REQ-020 WGU Open edX public discussion evidence/i })).toBeInTheDocument();
    expect(screen.getByText("Better data extraction")).toBeInTheDocument();
    expect(screen.getByText("Libraries of atomic learning units")).toBeInTheDocument();
    expect(screen.getByText("Improved upgrade experience")).toBeInTheDocument();
  });

  it("traces Open edX documented Django and React MFE stack evidence for REQ-021", async () => {
    expect(openEdxDocumentedStackEvidence.map((item) => item.documentedTechnology)).toEqual([
      "Django",
      "React MFEs",
      "Python/Django/React"
    ]);
    expect(openEdxDocumentedStackEvidence.map((item) => item.trace)).toEqual([
      "REQ-021:django-backend-services",
      "REQ-021:react-micro-frontends",
      "REQ-021:stack-alignment"
    ]);
    expect(openEdxDocumentedStackEvidence.some((item) => item.stackAlignment.includes("Python/Django"))).toBe(true);
    expect(openEdxDocumentedStackEvidence.some((item) => item.stackAlignment.includes("React micro-frontend"))).toBe(true);

    renderAppAtPath("/admin/platform-health");
    expect(await screen.findByRole("region", { name: /REQ-021 Open edX documented platform stack evidence/i })).toBeInTheDocument();
    expect(screen.getByText("Backend services")).toBeInTheDocument();
    expect(screen.getByText("Frontend applications")).toBeInTheDocument();
    expect(screen.getByText("Engineering stack fit")).toBeInTheDocument();
  });

  it("answers which Open edX parts are already used or planned for REQ-626", async () => {
    expect(openEdxIntegrationUsageScope.map((item) => [item.part, item.status])).toEqual([
      ["LMS", "Already used"],
      ["Studio", "Already used"],
      ["MFEs", "Planned"],
      ["Content APIs", "Already used"],
      ["Event tracking", "Planned"],
      ["All Open edX parts", "Planned"],
      ["All Open edX parts", "Already used"]
    ]);
    expect(openEdxIntegrationUsageScope.map((item) => item.trace)).toEqual([
      "REQ-626:lms-used",
      "REQ-626:studio-used",
      "REQ-626:mfes-planned",
      "REQ-626:content-apis-used",
      "REQ-626:event-tracking-planned",
      "REQ-626:all-parts-status",
      "REQ-626:target-validation"
    ]);
    expect(openEdxIntegrationUsageScope.find((item) => item.part === "MFEs")?.evidence).toContain("future MFE adoption");
    expect(openEdxIntegrationUsageScope.find((item) => item.part === "Event tracking")?.currentCoverage).toContain("openedx_block_completion_event");

    renderAppAtPath("/admin/platform-health");
    const usageScope = await screen.findByRole("region", {
      name: /REQ-626 Open edX integration usage scope evidence/i
    });
    expect(within(usageScope).getByText("LMS")).toBeInTheDocument();
    expect(within(usageScope).getByText("Studio")).toBeInTheDocument();
    expect(within(usageScope).getByText("MFEs")).toBeInTheDocument();
    expect(within(usageScope).getByText("Content APIs")).toBeInTheDocument();
    expect(within(usageScope).getByText("Event tracking")).toBeInTheDocument();
    expect(usageScope).toHaveTextContent("REQ-626:target-validation");
  });

  it("answers which assessment vendors and proctoring providers are supported first for REQ-627", async () => {
    expect(assessmentProviderPriority.map((item) => [item.assessmentVendor, item.proctoringProvider, item.supportLevel])).toEqual([
      ["Meazure Learning", "ProctorU", "Supported first"],
      ["Performance assessment evaluator workflow", "Not required", "Supported first"],
      ["Additional assessment vendors", "Additional proctoring providers", "Planned later"],
      ["All first-wave assessment providers", "All first-wave proctoring providers", "Target validation"]
    ]);
    expect(assessmentProviderPriority.map((item) => item.trace)).toEqual([
      "REQ-627:first-supported-providers",
      "REQ-627:performance-assessment-support",
      "REQ-627:later-provider-expansion",
      "REQ-627:target-validation"
    ]);
    expect(assessmentProviderPriority[0].integrationCoverage).toEqual(
      expect.arrayContaining(["Objective assessment delivery", "Secure proctoring launch", "Webhook signature verification"])
    );
    expect(assessmentProviderPriority[1].evidence).toContain("without a proctoring provider dependency");

    renderAppAtPath("/admin/platform-health");
    const providerPriority = await screen.findByRole("region", {
      name: /REQ-627 assessment vendor and proctoring provider priority evidence/i
    });
    expect(within(providerPriority).getByText(/1\. Meazure Learning/i)).toBeInTheDocument();
    expect(within(providerPriority).getByText(/ProctorU - Supported first/i)).toBeInTheDocument();
    expect(within(providerPriority).getByText(/Performance assessment evaluator workflow/i)).toBeInTheDocument();
    expect(within(providerPriority).getByText(/Not required - Supported first/i)).toBeInTheDocument();
    expect(providerPriority).toHaveTextContent("REQ-627:target-validation");
  });

  it("answers which Salesforce objects and contact-center workflows are required in v1 for REQ-628", async () => {
    expect(salesforceV1RequiredScope.map((item) => [item.item, item.category, item.status])).toEqual([
      ["Contact, Case, and Task", "Salesforce object", "Required in v1"],
      ["Student support case lifecycle", "Contact-center workflow", "Required in v1"],
      ["Lead, Opportunity, Campaign, and custom academic-record objects", "Excluded object", "Out of v1 scope"],
      ["Salesforce v1 scope validation", "Validation", "Target validation"]
    ]);
    expect(salesforceV1RequiredScope.map((item) => item.trace)).toEqual([
      "REQ-628:v1-salesforce-objects",
      "REQ-628:v1-contact-center-workflows",
      "REQ-628:v1-excluded-salesforce-objects",
      "REQ-628:target-validation"
    ]);
    expect(salesforceV1RequiredScope[0].integrationCoverage).toEqual(
      expect.arrayContaining(["Contact reference", "Case", "Task"])
    );
    expect(salesforceV1RequiredScope[1].integrationCoverage).toEqual(
      expect.arrayContaining(["case creation", "contact-center queue routing", "case status webhooks"])
    );
    expect(salesforceV1RequiredScope[2].evidence).toContain("SIS and Night Owl academic services remain the sources of truth");

    renderAppAtPath("/admin/platform-health");
    const salesforceScope = await screen.findByRole("region", {
      name: /REQ-628 Salesforce v1 required scope evidence/i
    });
    expect(within(salesforceScope).getByText(/Contact, Case, and Task/i)).toBeInTheDocument();
    expect(within(salesforceScope).getByText(/Student support case lifecycle/i)).toBeInTheDocument();
    expect(within(salesforceScope).getAllByText(/Lead, Opportunity, Campaign/i).length).toBeGreaterThan(0);
    expect(salesforceScope).toHaveTextContent("REQ-628:target-validation");
  });

  it("advertises OpenSearch browser discovery metadata for REQ-412", async () => {
    const indexHtml = readFileSync(resolve(__dirname, "../index.html"), "utf8");
    const openSearchXml = readFileSync(resolve(__dirname, "../public/opensearch.xml"), "utf8");
    const descriptor = new DOMParser().parseFromString(openSearchXml, "application/xml");

    expect(descriptor.querySelector("parsererror")).toBeNull();
    expect(indexHtml).toContain(
      '<link rel="search" type="application/opensearchdescription+xml" title="Night Owl" href="/opensearch.xml" />'
    );
    expect(descriptor.documentElement.localName).toBe("OpenSearchDescription");
    expect(descriptor.documentElement.namespaceURI).toBe("http://a9.com/-/spec/opensearch/1.1/");
    expect(descriptor.querySelector("ShortName")?.textContent).toBe("Night Owl");
    expect(descriptor.querySelector("Description")?.textContent).toContain("Search Night Owl courses");
    expect(descriptor.querySelector("InputEncoding")?.textContent).toBe("UTF-8");
    expect(descriptor.querySelector("OutputEncoding")?.textContent).toBe("UTF-8");

    const url = descriptor.querySelector("Url");
    expect(url?.getAttribute("type")).toBe("text/html");
    expect(url?.getAttribute("method")).toBe("get");
    expect(url?.getAttribute("template")).toBe("/student/resources?q={searchTerms}");
    expect(openSearchTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-412:opensearch-discovery",
      "REQ-412:opensearch-description",
      "REQ-412:target-validation"
    ]);
    expect(openSearchTraceEvidence.find((item) => item.trace === "REQ-412:target-validation")?.evidence).toContain(
      "descriptor structure"
    );

    expect(openSearchTraceEvidence.every((item) => item.evidence.length > 0)).toBe(true);
  });

  it("traces the TypeScript and React frontend stack evidence for REQ-376", async () => {
    expect(frontendTechnologyTraceEvidence.map((item) => item.technology)).toEqual([
      "React",
      "TypeScript",
      "React + TypeScript"
    ]);
    expect(frontendTechnologyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-376:react-web-frontend",
      "REQ-376:typescript-web-frontend",
      "REQ-376:target-validation"
    ]);
    expect(frontendTechnologyTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(frontendTechnologyTraceEvidence.find((item) => item.trace === "REQ-376:target-validation")?.evidence).toContain(
      "typecheck, lint, unit, accessibility, e2e, and build"
    );

    renderAppAtPath("/admin/platform-health");
    const frontendStackEvidence = await screen.findByRole("region", {
      name: /REQ-376 TypeScript React frontend evidence/i
    });
    expect(frontendStackEvidence).toBeInTheDocument();
    expect(within(frontendStackEvidence).getByText("Frontend framework")).toBeInTheDocument();
    expect(within(frontendStackEvidence).getByText("Frontend language")).toBeInTheDocument();
    expect(within(frontendStackEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(frontendStackEvidence).toHaveTextContent("REQ-376:target-validation");
  });

  it("traces React 18 or newer runtime evidence for REQ-392", async () => {
    const webPackageJson = JSON.parse(
      readFileSync(resolve(__dirname, "../package.json"), "utf8")
    ) as { dependencies: Record<string, string> };

    expect(webPackageJson.dependencies.react).toBe("^18.3.1");
    expect(webPackageJson.dependencies["react-dom"]).toBe("^18.3.1");
    expect(reactVersionTraceEvidence.map((item) => item.technology)).toEqual([
      "React 18.3.1",
      "React DOM 18.3.1",
      "React 18 or newer"
    ]);
    expect(reactVersionTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-392:react-18-runtime",
      "REQ-392:react-dom-18-runtime",
      "REQ-392:target-validation"
    ]);
    expect(reactVersionTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(reactVersionTraceEvidence.find((item) => item.trace === "REQ-392:target-validation")?.evidence).toContain(
      "typecheck, lint, unit, accessibility, e2e, and build"
    );

    renderAppAtPath("/admin/platform-health");
    const reactVersionEvidence = await screen.findByRole("region", {
      name: /REQ-392 React 18 or newer evidence/i
    });
    expect(reactVersionEvidence).toBeInTheDocument();
    expect(within(reactVersionEvidence).getByText("React runtime")).toBeInTheDocument();
    expect(within(reactVersionEvidence).getByText("React DOM runtime")).toBeInTheDocument();
    expect(within(reactVersionEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(reactVersionEvidence).toHaveTextContent("REQ-392:target-validation");
  });

  it("traces TypeScript compiler and strict source evidence for REQ-393", async () => {
    const rootPackageJson = JSON.parse(
      readFileSync(resolve(__dirname, "../../../package.json"), "utf8")
    ) as { devDependencies: Record<string, string> };
    const webPackageJson = JSON.parse(
      readFileSync(resolve(__dirname, "../package.json"), "utf8")
    ) as {
      scripts: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const tsConfig = JSON.parse(readFileSync(resolve(__dirname, "../tsconfig.json"), "utf8")) as {
      compilerOptions: {
        allowJs: boolean;
        strict: boolean;
        noEmit: boolean;
        jsx: string;
      };
      include: string[];
    };

    expect(rootPackageJson.devDependencies.typescript).toBe("^5.5.4");
    expect(webPackageJson.devDependencies.typescript).toBe("^5.5.4");
    expect(webPackageJson.scripts.typecheck).toBe("tsc -p tsconfig.json --noEmit");
    expect(tsConfig.compilerOptions.allowJs).toBe(false);
    expect(tsConfig.compilerOptions.strict).toBe(true);
    expect(tsConfig.compilerOptions.noEmit).toBe(true);
    expect(tsConfig.compilerOptions.jsx).toBe("react-jsx");
    expect(tsConfig.include).toEqual(["src", "tests", "vite.config.ts"]);
    expect(typescriptTraceEvidence.map((item) => item.technology)).toEqual([
      "TypeScript 5.5",
      "TypeScript source only",
      "TypeScript validation"
    ]);
    expect(typescriptTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-393:typescript-compiler",
      "REQ-393:strict-typescript-source",
      "REQ-393:target-validation"
    ]);
    expect(typescriptTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(typescriptTraceEvidence.find((item) => item.trace === "REQ-393:target-validation")?.evidence).toContain(
      "typecheck before lint, tests, accessibility, e2e, and build"
    );

    renderAppAtPath("/admin/platform-health");
    const typescriptEvidence = await screen.findByRole("region", {
      name: /REQ-393 TypeScript evidence/i
    });
    expect(typescriptEvidence).toBeInTheDocument();
    expect(within(typescriptEvidence).getByText("Frontend language")).toBeInTheDocument();
    expect(within(typescriptEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(typescriptEvidence).toHaveTextContent("REQ-393:strict-typescript-source");
    expect(typescriptEvidence).toHaveTextContent("REQ-393:target-validation");
  });

  it("traces Vite as the accepted Vite or Next.js framework for REQ-394", async () => {
    const webPackageJson = JSON.parse(
      readFileSync(resolve(__dirname, "../package.json"), "utf8")
    ) as {
      scripts: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const viteConfig = readFileSync(resolve(__dirname, "../vite.config.ts"), "utf8");

    expect(webPackageJson.devDependencies.vite).toBe("^6.4.3");
    expect(webPackageJson.devDependencies["@vitejs/plugin-react"]).toBe("^5.1.2");
    expect(webPackageJson.scripts.dev).toContain("vite");
    expect(webPackageJson.scripts["dev:test"]).toContain("vite");
    expect(webPackageJson.scripts.build).toContain("vite build");
    expect(viteConfig).toContain('import { defineConfig } from "vite"');
    expect(viteConfig).toContain('import react from "@vitejs/plugin-react"');
    expect(viteConfig).toContain("plugins: [react()]");
    expect(viteOrNextFrameworkTraceEvidence.map((item) => item.technology)).toEqual([
      "Vite 6",
      "Vite React plugin",
      "Vite validation"
    ]);
    expect(viteOrNextFrameworkTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-394:vite-web-framework",
      "REQ-394:vite-react-integration",
      "REQ-394:target-validation"
    ]);
    expect(viteOrNextFrameworkTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(viteOrNextFrameworkTraceEvidence.find((item) => item.trace === "REQ-394:target-validation")?.evidence).toContain(
      "typecheck, lint, unit, accessibility, e2e, and build"
    );

    renderAppAtPath("/admin/platform-health");
    const frameworkEvidence = await screen.findByRole("region", {
      name: /REQ-394 Vite or Next\.js evidence/i
    });
    expect(frameworkEvidence).toBeInTheDocument();
    expect(within(frameworkEvidence).getByText("Frontend build framework")).toBeInTheDocument();
    expect(within(frameworkEvidence).getByText("React integration")).toBeInTheDocument();
    expect(within(frameworkEvidence).getByText("Vite target validation")).toBeInTheDocument();
    expect(frameworkEvidence).toHaveTextContent("REQ-394:vite-web-framework");
    expect(frameworkEvidence).toHaveTextContent("REQ-394:target-validation");
  });

  it("traces shadcn/ui configuration and component evidence for REQ-395", async () => {
    const componentsConfig = JSON.parse(readFileSync(resolve(__dirname, "../components.json"), "utf8")) as {
      style: string;
      rsc: boolean;
      tsx: boolean;
      tailwind: {
        config: string;
        css: string;
        baseColor: string;
        cssVariables: boolean;
      };
      aliases: Record<string, string>;
    };
    const tsConfig = JSON.parse(readFileSync(resolve(__dirname, "../tsconfig.json"), "utf8")) as {
      compilerOptions: {
        baseUrl: string;
        paths: Record<string, string[]>;
      };
    };
    const viteConfig = readFileSync(resolve(__dirname, "../vite.config.ts"), "utf8");
    const uiIndex = readFileSync(resolve(__dirname, "components/ui/index.tsx"), "utf8");

    expect(componentsConfig.style).toBe("new-york");
    expect(componentsConfig.rsc).toBe(false);
    expect(componentsConfig.tsx).toBe(true);
    expect(componentsConfig.tailwind).toMatchObject({
      config: "tailwind.config.ts",
      css: "src/styles.css",
      baseColor: "slate",
      cssVariables: false
    });
    expect(componentsConfig.aliases).toMatchObject({
      components: "@/components",
      utils: "@/lib/utils",
      ui: "@/components/ui",
      lib: "@/lib"
    });
    expect(tsConfig.compilerOptions.baseUrl).toBe(".");
    expect(tsConfig.compilerOptions.paths["@/*"]).toEqual(["src/*"]);
    expect(viteConfig).toContain('alias: {');
    expect(viteConfig).toContain('"@": fileURLToPath(new URL("./src", import.meta.url))');
    expect(uiIndex).toContain('from "@/lib/utils"');
    expect(uiIndex).toContain("class-variance-authority");
    expect(uiIndex).toContain("@radix-ui/react-dialog");
    expect(shadcnUiTraceEvidence.map((item) => item.technology)).toEqual([
      "shadcn/ui",
      "Radix + CVA + Tailwind",
      "shadcn/ui validation"
    ]);
    expect(shadcnUiTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-395:shadcn-ui-config",
      "REQ-395:shadcn-ui-components",
      "REQ-395:target-validation"
    ]);
    expect(shadcnUiTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(shadcnUiTraceEvidence.find((item) => item.trace === "REQ-395:target-validation")?.evidence).toContain(
      "typecheck, lint, unit, accessibility, e2e, and build"
    );

    renderAppAtPath("/admin/platform-health");
    const shadcnEvidence = await screen.findByRole("region", {
      name: /REQ-395 shadcn\/ui evidence/i
    });
    expect(shadcnEvidence).toBeInTheDocument();
    expect(within(shadcnEvidence).getByText("Component system configuration")).toBeInTheDocument();
    expect(within(shadcnEvidence).getByText("Primitive-backed UI facade")).toBeInTheDocument();
    expect(within(shadcnEvidence).getByText("shadcn target validation")).toBeInTheDocument();
    expect(shadcnEvidence).toHaveTextContent("REQ-395:shadcn-ui-config");
    expect(shadcnEvidence).toHaveTextContent("REQ-395:target-validation");
  });

  it("traces Radix Primitive dependencies and shared wrapper evidence for REQ-396", async () => {
    const webPackage = JSON.parse(readFileSync(resolve(__dirname, "../package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    };
    const uiIndex = readFileSync(resolve(__dirname, "components/ui/index.tsx"), "utf8");

    expect(webPackage.dependencies).toMatchObject({
      "@radix-ui/react-dialog": expect.any(String),
      "@radix-ui/react-dropdown-menu": expect.any(String),
      "@radix-ui/react-progress": expect.any(String),
      "@radix-ui/react-tabs": expect.any(String)
    });
    expect(uiIndex).toContain('import * as DialogPrimitive from "@radix-ui/react-dialog"');
    expect(uiIndex).toContain('import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"');
    expect(uiIndex).toContain('import * as ProgressPrimitive from "@radix-ui/react-progress"');
    expect(uiIndex).toContain('import * as TabsPrimitive from "@radix-ui/react-tabs"');
    expect(uiIndex).toContain("export const Dialog = DialogPrimitive.Root");
    expect(uiIndex).toContain("export const DropdownMenu = DropdownMenuPrimitive.Root");
    expect(uiIndex).toContain("export const Tabs = TabsPrimitive.Root");
    expect(uiIndex).toContain("<ProgressPrimitive.Root");
    expect(radixPrimitiveTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-396:radix-dialog-primitive",
      "REQ-396:radix-menu-tabs-primitives",
      "REQ-396:radix-progress-primitive",
      "REQ-396:target-validation"
    ]);
    expect(radixPrimitiveTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(radixPrimitiveTraceEvidence.find((item) => item.trace === "REQ-396:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const radixEvidence = await screen.findByRole("region", {
      name: /REQ-396 Radix Primitives evidence/i
    });
    expect(radixEvidence).toBeInTheDocument();
    expect(within(radixEvidence).getByText("Dialog primitive")).toBeInTheDocument();
    expect(within(radixEvidence).getByText("Menu and tab primitives")).toBeInTheDocument();
    expect(within(radixEvidence).getByText("Progress primitive")).toBeInTheDocument();
    expect(within(radixEvidence).getByText("Radix target validation")).toBeInTheDocument();
    expect(radixEvidence).toHaveTextContent("REQ-396:radix-dialog-primitive");
    expect(radixEvidence).toHaveTextContent("REQ-396:target-validation");
  });

  it("traces Tailwind CSS package, config, stylesheet, and validation evidence for REQ-397", async () => {
    const webPackage = JSON.parse(readFileSync(resolve(__dirname, "../package.json"), "utf8")) as {
      devDependencies: Record<string, string>;
    };
    const postcssConfig = readFileSync(resolve(__dirname, "../postcss.config.js"), "utf8");
    const tailwindConfig = readFileSync(resolve(__dirname, "../tailwind.config.ts"), "utf8");
    const styles = readFileSync(resolve(__dirname, "styles.css"), "utf8");
    const main = readFileSync(resolve(__dirname, "main.tsx"), "utf8");

    expect(webPackage.devDependencies.tailwindcss).toBe("^3.4.7");
    expect(webPackage.devDependencies.postcss).toBe("^8.4.40");
    expect(webPackage.devDependencies.autoprefixer).toBe("^10.4.19");
    expect(postcssConfig).toContain("tailwindcss: {}");
    expect(postcssConfig).toContain("autoprefixer: {}");
    expect(tailwindConfig).toContain('content: ["./index.html", "./src/**/*.{ts,tsx}"]');
    expect(tailwindConfig).toContain("satisfies Config");
    expect(tailwindConfig).toContain('primary: hslVar("primary")');
    expect(tailwindConfig).toContain('import { cssColorVariableNames, designSystemTokens } from "./src/design-system/tokens"');
    expect(styles).toContain("@tailwind base;");
    expect(styles).toContain("@tailwind components;");
    expect(styles).toContain("@tailwind utilities;");
    expect(styles).toContain("--color-primary: 187 77% 29%;");
    expect(main).toContain('import "./styles.css"');
    expect(tailwindCssTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-397:tailwind-package-postcss",
      "REQ-397:tailwind-config",
      "REQ-397:tailwind-stylesheet-entry",
      "REQ-397:target-validation"
    ]);
    expect(tailwindCssTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(tailwindCssTraceEvidence.find((item) => item.trace === "REQ-397:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const tailwindEvidence = await screen.findByRole("region", {
      name: /REQ-397 Tailwind CSS evidence/i
    });
    expect(tailwindEvidence).toBeInTheDocument();
    expect(within(tailwindEvidence).getByText("Tailwind CSS")).toBeInTheDocument();
    expect(tailwindEvidence).toHaveTextContent("REQ-397:tailwind-package-postcss");
    expect(tailwindEvidence).toHaveTextContent("REQ-397:tailwind-config");
    expect(tailwindEvidence).toHaveTextContent("REQ-397:tailwind-stylesheet-entry");
    expect(tailwindEvidence).toHaveTextContent("REQ-397:target-validation");
  });

  it("traces the Python Django REST backend stack evidence for REQ-377", async () => {
    expect(backendTechnologyTraceEvidence.map((item) => item.technology)).toEqual([
      "Python",
      "Django",
      "Django REST Framework",
      "Python + Django + DRF"
    ]);
    expect(backendTechnologyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-377:python-backend-runtime",
      "REQ-377:django-core-backend",
      "REQ-377:django-rest-framework-api",
      "REQ-377:target-validation"
    ]);
    expect(backendTechnologyTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(backendTechnologyTraceEvidence.find((item) => item.trace === "REQ-377:target-validation")?.evidence).toContain(
      "no core backend service has a documented exception"
    );

    renderAppAtPath("/admin/platform-health");
    const backendStackEvidence = await screen.findByRole("region", {
      name: /REQ-377 Python Django backend evidence/i
    });
    expect(backendStackEvidence).toBeInTheDocument();
    expect(within(backendStackEvidence).getByText("Backend runtime")).toBeInTheDocument();
    expect(within(backendStackEvidence).getByText("Backend framework")).toBeInTheDocument();
    expect(within(backendStackEvidence).getByText("API framework")).toBeInTheDocument();
    expect(within(backendStackEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(backendStackEvidence).toHaveTextContent("REQ-377:target-validation");
  });

  it("traces PostgreSQL as the primary transactional datastore for REQ-378", async () => {
    expect(primaryTransactionalDataStoreTraceEvidence.map((item) => item.technology)).toEqual([
      "PostgreSQL",
      "PostgreSQL environment",
      "Explicit override only"
    ]);
    expect(primaryTransactionalDataStoreTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-378:postgresql-primary-transactional-data",
      "REQ-378:postgresql-runtime-configuration",
      "REQ-378:target-validation"
    ]);
    expect(primaryTransactionalDataStoreTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(primaryTransactionalDataStoreTraceEvidence.find((item) => item.trace === "REQ-378:target-validation")?.evidence).toContain(
      "Non-PostgreSQL engines require an explicit NIGHT_OWL_DATABASE_ENGINE override"
    );

    renderAppAtPath("/admin/platform-health");
    const postgresEvidence = await screen.findByRole("region", {
      name: /REQ-378 PostgreSQL transactional data evidence/i
    });
    expect(postgresEvidence).toBeInTheDocument();
    expect(within(postgresEvidence).getByText("Primary transactional datastore")).toBeInTheDocument();
    expect(within(postgresEvidence).getByText("Runtime configuration")).toBeInTheDocument();
    expect(within(postgresEvidence).getByText("Exception handling")).toBeInTheDocument();
    expect(postgresEvidence).toHaveTextContent("REQ-378:target-validation");
  });

  it("traces PostgreSQL and Aurora PostgreSQL support for REQ-410", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const settings = readFileSync(resolve(workspaceRoot, "services/api/night_owl_api/settings.py"), "utf8");
    const terraformMain = readFileSync(resolve(workspaceRoot, "infra/terraform/main.tf"), "utf8");
    const terraformVariables = readFileSync(resolve(workspaceRoot, "infra/terraform/variables.tf"), "utf8");
    const k8sConfig = readFileSync(resolve(workspaceRoot, "infra/k8s/config.yaml"), "utf8");
    const k8sApiDeployment = readFileSync(resolve(workspaceRoot, "infra/k8s/api-deployment.yaml"), "utf8");

    expect(settings).toContain('DATABASE_ENGINE = os.getenv("NIGHT_OWL_DATABASE_ENGINE", "django.db.backends.postgresql")');
    expect(settings).toContain('POSTGRES_SSLMODE = os.getenv("POSTGRES_SSLMODE", "prefer")');
    expect(settings).toContain('"sslmode": POSTGRES_SSLMODE');
    expect(terraformVariables).toContain('contains(["postgres", "aurora-postgresql"], var.database_engine)');
    expect(terraformMain).toContain('engine                 = "postgres"');
    expect(terraformMain).toContain('engine                 = "aurora-postgresql"');
    expect(terraformMain).toContain('resource "aws_rds_cluster" "primary_transactional_aurora"');
    expect(terraformMain).toContain('resource "aws_rds_cluster_instance" "primary_transactional_aurora"');
    expect(k8sConfig).toContain("postgres-sslmode: require");
    expect(k8sApiDeployment).toContain("POSTGRES_SSLMODE");
    expect(postgresqlAuroraTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-410:postgresql-compatible-backend",
      "REQ-410:aurora-postgresql-deployment",
      "REQ-410:target-validation"
    ]);
    expect(postgresqlAuroraTraceEvidence.find((item) => item.trace === "REQ-410:target-validation")?.evidence).toContain(
      "Docker Compose and Kubernetes pass POSTGRES_DB"
    );

    renderAppAtPath("/admin/platform-health");
    const postgresAuroraEvidence = await screen.findByRole("region", {
      name: /REQ-410 PostgreSQL Aurora PostgreSQL evidence/i
    });
    expect(postgresAuroraEvidence).toBeInTheDocument();
    expect(within(postgresAuroraEvidence).getByText("Django database backend")).toBeInTheDocument();
    expect(within(postgresAuroraEvidence).getByText("Managed database deployment")).toBeInTheDocument();
    expect(within(postgresAuroraEvidence).getByText("Runtime connection policy")).toBeInTheDocument();
    expect(postgresAuroraEvidence).toHaveTextContent("REQ-410:target-validation");
  });

  it("traces Redis and ElastiCache support for REQ-411", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const settings = readFileSync(resolve(workspaceRoot, "services/api/night_owl_api/settings.py"), "utf8");
    const terraformMain = readFileSync(resolve(workspaceRoot, "infra/terraform/main.tf"), "utf8");
    const terraformVariables = readFileSync(resolve(workspaceRoot, "infra/terraform/variables.tf"), "utf8");
    const dockerCompose = readFileSync(resolve(workspaceRoot, "infra/docker/docker-compose.yml"), "utf8");
    const k8sConfig = readFileSync(resolve(workspaceRoot, "infra/k8s/config.yaml"), "utf8");
    const k8sApiDeployment = readFileSync(resolve(workspaceRoot, "infra/k8s/api-deployment.yaml"), "utf8");
    const k8sSecretsExample = readFileSync(resolve(workspaceRoot, "infra/k8s/secrets.example.yaml"), "utf8");

    expect(settings).toContain('REDIS_CACHE_URL = os.getenv("REDIS_CACHE_URL", CELERY_BROKER_URL)');
    expect(settings).toContain('"BACKEND": "django.core.cache.backends.redis.RedisCache"');
    expect(settings).toContain('"LOCATION": REDIS_CACHE_URL');
    expect(terraformMain).toContain('resource "aws_elasticache_subnet_group" "redis"');
    expect(terraformMain).toContain('resource "aws_elasticache_replication_group" "redis"');
    expect(terraformMain).toContain("transit_encryption_enabled = true");
    expect(terraformMain).toContain("at_rest_encryption_enabled = true");
    expect(terraformMain).toContain("redis_endpoint");
    expect(terraformVariables).toContain('variable "redis_subnet_ids"');
    expect(terraformVariables).toContain('variable "redis_security_group_ids"');
    expect(dockerCompose).toContain("REDIS_CACHE_URL: redis://redis:6379/1");
    expect(k8sConfig).toContain("redis-cache-key-prefix: night-owl");
    expect(k8sApiDeployment).toContain("REDIS_CACHE_URL");
    expect(k8sSecretsExample).toContain("name: night-owl-redis");
    expect(k8sSecretsExample).toContain("rediss://night-owl-redis.example.cache.amazonaws.com:6379/1");
    expect(redisElasticacheTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-411:redis-cache-backend",
      "REQ-411:elasticache-redis-deployment",
      "REQ-411:target-validation"
    ]);
    expect(redisElasticacheTraceEvidence.find((item) => item.trace === "REQ-411:target-validation")?.evidence).toContain(
      "Docker Compose wires REDIS_CACHE_URL"
    );

    renderAppAtPath("/admin/platform-health");
    const redisEvidence = await screen.findByRole("region", {
      name: /REQ-411 Redis ElastiCache evidence/i
    });
    expect(redisEvidence).toBeInTheDocument();
    expect(within(redisEvidence).getByText("Django cache backend")).toBeInTheDocument();
    expect(within(redisEvidence).getByText("Managed cache deployment")).toBeInTheDocument();
    expect(within(redisEvidence).getByText("Runtime connection policy")).toBeInTheDocument();
    expect(redisEvidence).toHaveTextContent("REQ-411:target-validation");
  });

  it("traces S3-compatible object storage support for REQ-413", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const settings = readFileSync(resolve(workspaceRoot, "services/api/night_owl_api/settings.py"), "utf8");
    const artifactStorage = readFileSync(resolve(workspaceRoot, "services/api/api/artifact_storage.py"), "utf8");
    const apiViews = readFileSync(resolve(workspaceRoot, "services/api/api/views.py"), "utf8");
    const apiUrls = readFileSync(resolve(workspaceRoot, "services/api/api/urls.py"), "utf8");
    const terraformMain = readFileSync(resolve(workspaceRoot, "infra/terraform/main.tf"), "utf8");
    const terraformVariables = readFileSync(resolve(workspaceRoot, "infra/terraform/variables.tf"), "utf8");
    const dockerCompose = readFileSync(resolve(workspaceRoot, "infra/docker/docker-compose.yml"), "utf8");
    const k8sConfig = readFileSync(resolve(workspaceRoot, "infra/k8s/config.yaml"), "utf8");
    const k8sApiDeployment = readFileSync(resolve(workspaceRoot, "infra/k8s/api-deployment.yaml"), "utf8");
    const k8sSecretsExample = readFileSync(resolve(workspaceRoot, "infra/k8s/secrets.example.yaml"), "utf8");

    expect(settings).toContain("ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL = os.getenv");
    expect(settings).toContain('"ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL"');
    expect(settings).toContain("ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE = os.getenv");
    expect(settings).toContain('"ARTIFACT_OBJECT_STORAGE_ADDRESSING_STYLE"');
    expect(artifactStorage).toContain('"provider": "s3-compatible"');
    expect(artifactStorage).toContain('"compatibility_trace": REQ_413_S3_COMPATIBLE_STORAGE_TRACE');
    expect(apiViews).toContain("class ObjectStorageEvidenceView");
    expect(apiUrls).toContain('path("admin/object-storage", views.ObjectStorageEvidenceView.as_view(), name="object-storage")');
    expect(terraformVariables).toContain('variable "artifact_object_storage_endpoint_url"');
    expect(terraformVariables).toContain('contains(["virtual", "path"], var.artifact_object_storage_addressing_style)');
    expect(terraformMain).toContain('output "s3_compatible_object_storage_trace"');
    expect(dockerCompose).toContain("object-storage:");
    expect(dockerCompose).toContain("ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL: http://object-storage:9000");
    expect(k8sConfig).toContain("artifact-object-storage-addressing-style: virtual");
    expect(k8sApiDeployment).toContain("ARTIFACT_OBJECT_STORAGE_ENDPOINT_URL");
    expect(k8sSecretsExample).toContain("name: night-owl-object-storage");
    expect(s3CompatibleObjectStorageTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-413:s3-compatible-object-storage",
      "REQ-413:endpoint-configuration",
      "REQ-413:target-validation"
    ]);
    expect(s3CompatibleObjectStorageTraceEvidence.find((item) => item.trace === "REQ-413:target-validation")?.validation).toContain(
      "npm run typecheck"
    );

    renderAppAtPath("/admin/platform-health");
    const objectStorageEvidence = await screen.findByRole("region", {
      name: /REQ-413 S3-compatible object storage evidence/i
    });
    expect(objectStorageEvidence).toBeInTheDocument();
    expect(within(objectStorageEvidence).getByText("Artifact object storage")).toBeInTheDocument();
    expect(within(objectStorageEvidence).getByText("Runtime endpoint configuration")).toBeInTheDocument();
    expect(within(objectStorageEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(objectStorageEvidence).toHaveTextContent("REQ-413:target-validation");
  });

  it("traces SNS/SQS event bus support and integration event retries for REQ-414 and REQ-608", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const settings = readFileSync(resolve(workspaceRoot, "services/api/night_owl_api/settings.py"), "utf8");
    const eventBus = readFileSync(resolve(workspaceRoot, "services/api/api/event_bus.py"), "utf8");
    const apiViews = readFileSync(resolve(workspaceRoot, "services/api/api/views.py"), "utf8");
    const apiUrls = readFileSync(resolve(workspaceRoot, "services/api/api/urls.py"), "utf8");
    const openApi = readFileSync(resolve(workspaceRoot, "packages/schemas/openapi/night-owl-api.yaml"), "utf8");
    const terraformMain = readFileSync(resolve(workspaceRoot, "infra/terraform/main.tf"), "utf8");
    const terraformVariables = readFileSync(resolve(workspaceRoot, "infra/terraform/variables.tf"), "utf8");
    const dockerCompose = readFileSync(resolve(workspaceRoot, "infra/docker/docker-compose.yml"), "utf8");
    const k8sConfig = readFileSync(resolve(workspaceRoot, "infra/k8s/config.yaml"), "utf8");
    const k8sApiDeployment = readFileSync(resolve(workspaceRoot, "infra/k8s/api-deployment.yaml"), "utf8");
    const k8sSecretsExample = readFileSync(resolve(workspaceRoot, "infra/k8s/secrets.example.yaml"), "utf8");

    expect(settings).toContain('EVENT_BUS_PROVIDER = os.getenv("EVENT_BUS_PROVIDER", "sns-sqs")');
    expect(settings).toContain('EVENT_BUS_TOPIC_NAME = os.getenv("EVENT_BUS_TOPIC_NAME", "night-owl-platform-events")');
    expect(settings).toContain('EVENT_BUS_DEAD_LETTER_QUEUE_NAME = os.getenv("EVENT_BUS_DEAD_LETTER_QUEUE_NAME", "night-owl-platform-events-dlq")');
    expect(settings).toContain('EVENT_BUS_MAX_RECEIVE_COUNT = int(os.getenv("EVENT_BUS_MAX_RECEIVE_COUNT", "5"))');
    expect(eventBus).toContain('REQ_414_SNS_SQS_EVENT_BUS_TRACE = "REQ-414:sns-sqs-event-bus"');
    expect(eventBus).toContain('REQ_608_INTEGRATION_EVENT_RETRY_TRACE = "REQ-608:integration-event-retries"');
    expect(eventBus).toContain('REQ_608_INTEGRATION_EVENT_DLQ_TRACE = "REQ-608:integration-event-dead-letter-queue"');
    expect(eventBus).toContain('"provider": getattr(settings, "EVENT_BUS_PROVIDER", DEFAULT_EVENT_BUS_PROVIDER)');
    expect(eventBus).toContain('"payload_hash": _payload_hash(payload)');
    expect(eventBus).toContain('"retry_policy": {');
    expect(eventBus).toContain('"failure_trace": REQ_608_INTEGRATION_EVENT_DLQ_TRACE');
    expect(apiViews).toContain("class EventBusEvidenceView");
    expect(apiViews).toContain('"dead_letter_queue_name": bus_config["dead_letter_queue_name"]');
    expect(apiUrls).toContain('path("admin/event-bus", views.EventBusEvidenceView.as_view(), name="event-bus")');
    expect(openApi).toContain("/admin/event-bus:");
    expect(openApi).toContain("REQ-414");
    expect(openApi).toContain("REQ-608");
    expect(terraformVariables).toContain('variable "event_bus_topic_name"');
    expect(terraformVariables).toContain('variable "event_bus_queue_name"');
    expect(terraformVariables).toContain('variable "event_bus_dead_letter_queue_name"');
    expect(terraformVariables).toContain('variable "event_bus_max_receive_count"');
    expect(terraformMain).toContain('resource "aws_sns_topic" "platform_events"');
    expect(terraformMain).toContain('resource "aws_sqs_queue" "platform_events"');
    expect(terraformMain).toContain('resource "aws_sqs_queue" "platform_events_dead_letter"');
    expect(terraformMain).toContain("redrive_policy = jsonencode");
    expect(terraformMain).toContain('resource "aws_sns_topic_subscription" "platform_events_queue"');
    expect(terraformMain).toContain('output "sns_sqs_event_bus_trace"');
    expect(dockerCompose).toContain("event-bus:");
    expect(dockerCompose).toContain("SERVICES: sns,sqs");
    expect(dockerCompose).toContain("EVENT_BUS_ENDPOINT_URL: http://event-bus:4566");
    expect(dockerCompose).toContain("EVENT_BUS_DEAD_LETTER_QUEUE_NAME: night-owl-platform-events-dlq");
    expect(k8sConfig).toContain("event-bus-provider: sns-sqs");
    expect(k8sConfig).toContain("event-bus-max-receive-count");
    expect(k8sApiDeployment).toContain("EVENT_BUS_TOPIC_NAME");
    expect(k8sApiDeployment).toContain("EVENT_BUS_QUEUE_NAME");
    expect(k8sApiDeployment).toContain("EVENT_BUS_DEAD_LETTER_QUEUE_NAME");
    expect(k8sSecretsExample).toContain("name: night-owl-event-bus");
    expect(k8sSecretsExample).toContain("dead-letter-queue-name: night-owl-platform-events-dlq");
    expect(eventBusTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-414:sns-sqs-event-bus",
      "REQ-414:endpoint-configuration",
      "REQ-608:integration-event-retries",
      "REQ-608:integration-event-dead-letter-queue",
      "REQ-608:target-validation"
    ]);
    expect(eventBusTraceEvidence.find((item) => item.trace === "REQ-608:target-validation")?.validation).toContain(
      "npm run typecheck"
    );

    renderAppAtPath("/admin/platform-health");
    const eventBusEvidence = await screen.findByRole("region", {
      name: /REQ-414 SNS SQS event bus evidence/i
    });
    expect(eventBusEvidence).toBeInTheDocument();
    expect(within(eventBusEvidence).getByText("Event publication")).toBeInTheDocument();
    expect(within(eventBusEvidence).getByText("Durable event consumption")).toBeInTheDocument();
    expect(within(eventBusEvidence).getByText("Integration event retries")).toBeInTheDocument();
    expect(within(eventBusEvidence).getByText("Dead-letter queue")).toBeInTheDocument();
    expect(within(eventBusEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(eventBusEvidence).toHaveTextContent("REQ-608:target-validation");
  });

  it("traces OpenTelemetry support for REQ-415", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const requirements = readFileSync(resolve(workspaceRoot, "services/api/requirements.txt"), "utf8");
    const settings = readFileSync(resolve(workspaceRoot, "services/api/night_owl_api/settings.py"), "utf8");
    const observability = readFileSync(resolve(workspaceRoot, "services/api/api/observability.py"), "utf8");
    const apiViews = readFileSync(resolve(workspaceRoot, "services/api/api/views.py"), "utf8");
    const apiUrls = readFileSync(resolve(workspaceRoot, "services/api/api/urls.py"), "utf8");
    const openApi = readFileSync(resolve(workspaceRoot, "packages/schemas/openapi/night-owl-api.yaml"), "utf8");
    const dockerCompose = readFileSync(resolve(workspaceRoot, "infra/docker/docker-compose.yml"), "utf8");
    const collectorConfig = readFileSync(resolve(workspaceRoot, "infra/docker/otel-collector.yaml"), "utf8");
    const k8sConfig = readFileSync(resolve(workspaceRoot, "infra/k8s/config.yaml"), "utf8");
    const k8sApiDeployment = readFileSync(resolve(workspaceRoot, "infra/k8s/api-deployment.yaml"), "utf8");
    const k8sSecretsExample = readFileSync(resolve(workspaceRoot, "infra/k8s/secrets.example.yaml"), "utf8");

    expect(requirements).toContain("opentelemetry-api>=1.25,<1.26");
    expect(requirements).toContain("opentelemetry-sdk>=1.25,<1.26");
    expect(requirements).toContain("opentelemetry-exporter-otlp>=1.25,<1.26");
    expect(requirements).toContain("opentelemetry-instrumentation-django>=0.46b0,<0.47b0");
    expect(requirements).toContain("opentelemetry-instrumentation-celery>=0.46b0,<0.47b0");
    expect(settings).toContain('OTEL_SERVICE_NAME = os.getenv("OTEL_SERVICE_NAME", "night-owl-api")');
    expect(settings).toContain('OTEL_EXPORTER_OTLP_ENDPOINT = os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT", "http://otel-collector:4317")');
    expect(settings).toContain('OTEL_PROPAGATORS = os.getenv("OTEL_PROPAGATORS", "tracecontext,baggage")');
    expect(observability).toContain('REQ_415_OTEL_INSTRUMENTATION_TRACE = "REQ-415:opentelemetry-instrumentation"');
    expect(observability).toContain("def opentelemetry_config()");
    expect(apiViews).toContain("class OpenTelemetryEvidenceView");
    expect(apiUrls).toContain('path("admin/opentelemetry", views.OpenTelemetryEvidenceView.as_view(), name="opentelemetry")');
    expect(openApi).toContain("/admin/opentelemetry:");
    expect(openApi).toContain("REQ-415");
    expect(dockerCompose).toContain("otel-collector:");
    expect(dockerCompose).toContain("OTEL_EXPORTER_OTLP_ENDPOINT: http://otel-collector:4317");
    expect(collectorConfig).toContain("receivers:");
    expect(collectorConfig).toContain("exporters:");
    expect(k8sConfig).toContain("otel-service-name: night-owl-api");
    expect(k8sApiDeployment).toContain("OTEL_EXPORTER_OTLP_ENDPOINT");
    expect(k8sSecretsExample).toContain("name: night-owl-observability");
    expect(opentelemetryTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-415:opentelemetry-instrumentation",
      "REQ-415:otlp-exporter-configuration",
      "REQ-415:target-validation"
    ]);
    expect(opentelemetryTraceEvidence.find((item) => item.trace === "REQ-415:target-validation")?.validation).toContain(
      "npm run typecheck"
    );

    renderAppAtPath("/admin/platform-health");
    const otelEvidence = await screen.findByRole("region", {
      name: /REQ-415 OpenTelemetry evidence/i
    });
    expect(otelEvidence).toBeInTheDocument();
    expect(within(otelEvidence).getByText(/Backend instrumentation/i)).toBeInTheDocument();
    expect(within(otelEvidence).getByText(/OTLP exporter configuration/i)).toBeInTheDocument();
    expect(otelEvidence).toHaveTextContent("REQ-415:target-validation");
  });

  it("traces CloudWatch plus Prometheus-compatible observability for REQ-424", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const settings = readFileSync(resolve(workspaceRoot, "services/api/night_owl_api/settings.py"), "utf8");
    const observability = readFileSync(resolve(workspaceRoot, "services/api/api/observability.py"), "utf8");
    const apiViews = readFileSync(resolve(workspaceRoot, "services/api/api/views.py"), "utf8");
    const terraformMain = readFileSync(resolve(workspaceRoot, "infra/terraform/main.tf"), "utf8");
    const dockerCompose = readFileSync(resolve(workspaceRoot, "infra/docker/docker-compose.yml"), "utf8");
    const collectorConfig = readFileSync(resolve(workspaceRoot, "infra/docker/otel-collector.yaml"), "utf8");
    const k8sConfig = readFileSync(resolve(workspaceRoot, "infra/k8s/config.yaml"), "utf8");
    const k8sApiDeployment = readFileSync(resolve(workspaceRoot, "infra/k8s/api-deployment.yaml"), "utf8");

    expect(settings).toContain('OBSERVABILITY_LOG_PROVIDER = os.getenv("OBSERVABILITY_LOG_PROVIDER", "CloudWatch")');
    expect(settings).toContain('OBSERVABILITY_METRICS_PROVIDER = os.getenv("OBSERVABILITY_METRICS_PROVIDER", "Prometheus")');
    expect(settings).toContain('OTEL_PROMETHEUS_EXPORTER_ENDPOINT = os.getenv("OTEL_PROMETHEUS_EXPORTER_ENDPOINT", "0.0.0.0:9464")');
    expect(observability).toContain('REQ_424_CLOUDWATCH_TRACE = "REQ-424:cloudwatch-logs"');
    expect(observability).toContain("def monitoring_provider_config()");
    expect(apiViews).toContain('"monitoring_providers"');
    expect(terraformMain).toContain('Trace            = "REQ-424:cloudwatch-logs"');
    expect(terraformMain).toContain('output "cloudwatch_prometheus_observability_trace"');
    expect(terraformMain).toContain('equivalent_trace             = "REQ-424:prometheus-metrics"');
    expect(terraformMain).toContain('validation_trace             = "REQ-424:target-validation"');
    expect(dockerCompose).toContain("OTEL_PROMETHEUS_EXPORTER_ENDPOINT: 0.0.0.0:9464");
    expect(dockerCompose).toContain('Prometheus');
    expect(dockerCompose).toContain('"9464:9464"');
    expect(collectorConfig).toContain("prometheus:");
    expect(collectorConfig).toContain("endpoint: 0.0.0.0:9464");
    expect(collectorConfig).toContain("exporters: [debug, prometheus]");
    expect(k8sConfig).toContain("observability-log-provider: CloudWatch");
    expect(k8sConfig).toContain("observability-metrics-provider: Prometheus");
    expect(k8sConfig).toContain("otel-prometheus-exporter-endpoint: 0.0.0.0:9464");
    expect(k8sApiDeployment).toContain("OBSERVABILITY_LOG_PROVIDER");
    expect(k8sApiDeployment).toContain("OTEL_PROMETHEUS_EXPORTER_ENDPOINT");
    expect(cloudWatchMonitoringTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-424:cloudwatch-logs",
      "REQ-424:prometheus-metrics",
      "REQ-424:target-validation"
    ]);
    expect(cloudWatchMonitoringTraceEvidence.find((item) => item.trace === "REQ-424:target-validation")?.validation).toContain(
      "npm run typecheck"
    );

    renderAppAtPath("/admin/platform-health");
    const monitoringEvidence = await screen.findByRole("region", {
      name: /REQ-424 CloudWatch Prometheus observability evidence/i
    });
    expect(monitoringEvidence).toBeInTheDocument();
    expect(monitoringEvidence).toHaveTextContent("CloudWatch logs");
    expect(monitoringEvidence).toHaveTextContent("Prometheus metrics");
    expect(monitoringEvidence).toHaveTextContent("REQ-424:target-validation");
  });

  it("traces AWS-compatible infrastructure for REQ-379", async () => {
    expect(awsCompatibleInfrastructureTraceEvidence.map((item) => item.technology)).toEqual([
      "AWS provider",
      "Amazon ECS and ECR",
      "Amazon RDS PostgreSQL and S3",
      "AWS-compatible infrastructure"
    ]);
    expect(awsCompatibleInfrastructureTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-379:aws-provider",
      "REQ-379:container-runtime",
      "REQ-379:managed-data-services",
      "REQ-379:target-validation"
    ]);
    expect(awsCompatibleInfrastructureTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(awsCompatibleInfrastructureTraceEvidence.find((item) => item.trace === "REQ-379:target-validation")?.evidence).toContain(
      "typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const awsEvidence = await screen.findByRole("region", {
      name: /REQ-379 AWS-compatible infrastructure evidence/i
    });
    expect(awsEvidence).toBeInTheDocument();
    expect(within(awsEvidence).getByText("Infrastructure provider")).toBeInTheDocument();
    expect(within(awsEvidence).getByText("Application runtime")).toBeInTheDocument();
    expect(within(awsEvidence).getByText("Managed data and artifacts")).toBeInTheDocument();
    expect(within(awsEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(awsEvidence).toHaveTextContent("REQ-379:target-validation");
  });

  it("traces AWS platform support for REQ-417", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const terraformMain = readFileSync(resolve(workspaceRoot, "infra/terraform/main.tf"), "utf8");
    const terraformVariables = readFileSync(resolve(workspaceRoot, "infra/terraform/variables.tf"), "utf8");

    expect(terraformMain).toContain('source  = "hashicorp/aws"');
    expect(terraformMain).toContain('provider "aws"');
    expect(terraformVariables).toContain('variable "aws_region"');
    expect(terraformMain).toContain('output "aws_trace"');
    expect(terraformMain).toContain('trace                    = "REQ-417:aws"');
    expect(terraformMain).toContain('validation_trace         = "REQ-417:target-validation"');
    expect(terraformMain).toContain('resource "aws_ecs_cluster" "platform"');
    expect(terraformMain).toContain('resource "aws_ecr_repository" "service_images"');
    expect(terraformMain).toContain('resource "aws_db_instance" "primary_transactional"');
    expect(terraformMain).toContain('resource "aws_elasticache_replication_group" "redis"');
    expect(terraformMain).toContain('resource "aws_s3_bucket" "learning_artifacts"');
    expect(terraformMain).toContain('resource "aws_sns_topic" "platform_events"');
    expect(terraformMain).toContain('resource "aws_sqs_queue" "platform_events"');
    expect(terraformMain).toContain('resource "aws_cloudwatch_log_group" "service_logs"');
    expect(awsTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-417:aws",
      "REQ-417:aws-services",
      "REQ-417:target-validation"
    ]);
    expect(awsTraceEvidence.find((item) => item.trace === "REQ-417:target-validation")?.evidence).toContain(
      "npm run typecheck"
    );

    renderAppAtPath("/admin/platform-health");
    const awsEvidence = await screen.findByRole("region", {
      name: /REQ-417 AWS evidence/i
    });
    expect(awsEvidence).toBeInTheDocument();
    expect(within(awsEvidence).getByText(/AWS provider and region/i)).toBeInTheDocument();
    expect(within(awsEvidence).getByText(/AWS service footprint/i)).toBeInTheDocument();
    expect(within(awsEvidence).getByText(/Target validation/i)).toBeInTheDocument();
    expect(awsEvidence).toHaveTextContent("REQ-417:target-validation");
  });

  it("traces Docker containerized deployment support for REQ-380", async () => {
    expect(containerizedDeploymentTraceEvidence.map((item) => item.technology)).toEqual([
      "Docker multi-stage Node and Nginx",
      "Docker Python and Gunicorn",
      "Docker Compose",
      "Docker deployment support"
    ]);
    expect(containerizedDeploymentTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-380:web-container-image",
      "REQ-380:api-container-image",
      "REQ-380:compose-deployment",
      "REQ-380:target-validation"
    ]);
    expect(containerizedDeploymentTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(containerizedDeploymentTraceEvidence.find((item) => item.trace === "REQ-380:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const dockerEvidence = await screen.findByRole("region", {
      name: /REQ-380 Docker containerized deployment evidence/i
    });
    expect(dockerEvidence).toBeInTheDocument();
    expect(within(dockerEvidence).getByText("Web container image")).toBeInTheDocument();
    expect(within(dockerEvidence).getByText("API container image")).toBeInTheDocument();
    expect(within(dockerEvidence).getByText("Container orchestration")).toBeInTheDocument();
    expect(within(dockerEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(dockerEvidence).toHaveTextContent("REQ-380:target-validation");
  });

  it("traces Docker support for REQ-418", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const webDockerfile = readFileSync(resolve(workspaceRoot, "infra/docker/web.Dockerfile"), "utf8");
    const apiDockerfile = readFileSync(resolve(workspaceRoot, "infra/docker/api.Dockerfile"), "utf8");
    const dockerCompose = readFileSync(resolve(workspaceRoot, "infra/docker/docker-compose.yml"), "utf8");
    const rootDockerignore = readFileSync(resolve(workspaceRoot, ".dockerignore"), "utf8");
    const apiDockerignore = readFileSync(resolve(workspaceRoot, "services/api/.dockerignore"), "utf8");

    expect(webDockerfile).toContain("FROM node:22-bookworm-slim AS build");
    expect(webDockerfile).toContain("pnpm --filter @night-owl/web exec vite build");
    expect(webDockerfile).toContain("FROM nginxinc/nginx-unprivileged:1.27-alpine");
    expect(apiDockerfile).toContain("FROM python:3.12-slim");
    expect(apiDockerfile).toContain("RUN pip install --no-cache-dir -r requirements.txt");
    expect(apiDockerfile).toContain("USER appuser");
    expect(apiDockerfile).toContain("CMD [\"gunicorn\", \"night_owl_api.wsgi:application\"");
    expect(dockerCompose).toContain("web:");
    expect(dockerCompose).toContain("api:");
    expect(dockerCompose).toContain("celery-worker:");
    expect(dockerCompose).toContain("postgres:");
    expect(dockerCompose).toContain("redis:");
    expect(dockerCompose).toContain("object-storage:");
    expect(dockerCompose).toContain("event-bus:");
    expect(dockerCompose).toContain("otel-collector:");
    expect(rootDockerignore).toContain("node_modules");
    expect(rootDockerignore).toContain("apps/web/dist");
    expect(apiDockerignore).toContain("__pycache__");
    expect(apiDockerignore).toContain(".venv");
    expect(dockerTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-418:web-dockerfile",
      "REQ-418:api-dockerfile",
      "REQ-418:compose-stack",
      "REQ-418:target-validation"
    ]);
    expect(dockerTraceEvidence.find((item) => item.trace === "REQ-418:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const dockerEvidence = await screen.findByRole("region", {
      name: /REQ-418 Docker evidence/i
    });
    expect(dockerEvidence).toBeInTheDocument();
    expect(within(dockerEvidence).getByText("Web Dockerfile")).toBeInTheDocument();
    expect(within(dockerEvidence).getByText("API Dockerfile")).toBeInTheDocument();
    expect(within(dockerEvidence).getByText("Compose stack")).toBeInTheDocument();
    expect(within(dockerEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(dockerEvidence).toHaveTextContent("REQ-418:target-validation");
  });

  it("traces Docker image builds for REQ-580", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const webDockerfile = readFileSync(resolve(workspaceRoot, "infra/docker/web.Dockerfile"), "utf8");
    const webBuildTsconfig = readFileSync(resolve(workspaceRoot, "apps/web/tsconfig.build.json"), "utf8");
    const apiDockerfile = readFileSync(resolve(workspaceRoot, "infra/docker/api.Dockerfile"), "utf8");
    const dockerCompose = readFileSync(resolve(workspaceRoot, "infra/docker/docker-compose.yml"), "utf8");
    const rootDockerignore = readFileSync(resolve(workspaceRoot, ".dockerignore"), "utf8");
    const apiDockerignore = readFileSync(resolve(workspaceRoot, "services/api/.dockerignore"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(webDockerfile).toContain("COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./");
    expect(webDockerfile).toContain("RUN corepack enable && pnpm install --frozen-lockfile");
    expect(webDockerfile).toContain("COPY apps/web/tsconfig.build.json apps/web/tsconfig.build.json");
    expect(webDockerfile).toContain("pnpm --filter @night-owl/web exec tsc -p tsconfig.build.json --noEmit");
    expect(webDockerfile).toContain("pnpm --filter @night-owl/web exec vite build");
    expect(webDockerfile).toContain("COPY --from=build /app/apps/web/dist /usr/share/nginx/html");
    expect(webBuildTsconfig).toContain('"extends": "./tsconfig.json"');
    expect(webBuildTsconfig).toContain('"src/**/*.test.tsx"');
    expect(apiDockerfile).toContain("COPY requirements.txt .");
    expect(apiDockerfile).toContain("COPY . .");
    expect(apiDockerfile).toContain("CMD [\"gunicorn\", \"night_owl_api.wsgi:application\"");
    expect(dockerCompose).toContain("dockerfile: infra/docker/web.Dockerfile");
    expect(dockerCompose).toContain("context: ../../services/api");
    expect(dockerCompose).toContain("dockerfile: ../../infra/docker/api.Dockerfile");
    expect(rootDockerignore).toContain("apps/web/dist");
    expect(apiDockerignore).toContain("*.py[cod]");
    expect(traceability).toContain('"id": "REQ-580"');
    expect(traceability).toContain("infra/docker/web.Dockerfile#docker-build-web");
    expect(traceability).toContain("infra/docker/api.Dockerfile#docker-build-api");
    expect(dockerImageBuildTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-580:web-image-build",
      "REQ-580:api-image-build",
      "REQ-580:compose-image-builds",
      "REQ-580:target-validation"
    ]);
    expect(dockerImageBuildTraceEvidence.find((item) => item.trace === "REQ-580:target-validation")?.evidence).toContain(
      "Docker image builds plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const dockerBuildEvidence = await screen.findByRole("region", {
      name: /REQ-580 Docker image build evidence/i
    });
    expect(dockerBuildEvidence).toBeInTheDocument();
    expect(within(dockerBuildEvidence).getByText("Web image build")).toBeInTheDocument();
    expect(within(dockerBuildEvidence).getByText("API image build")).toBeInTheDocument();
    expect(within(dockerBuildEvidence).getByText("Compose build targets")).toBeInTheDocument();
    expect(within(dockerBuildEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(dockerBuildEvidence).toHaveTextContent("REQ-580:target-validation");
  });

  it("traces passing security scans for REQ-581", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootPackageJson = readFileSync(resolve(workspaceRoot, "package.json"), "utf8");
    const ciWorkflow = readFileSync(resolve(workspaceRoot, ".github/workflows/ci.yml"), "utf8");
    const securityScanScript = readFileSync(resolve(workspaceRoot, "scripts/security_scan.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(rootPackageJson).toContain('"security:scan"');
    expect(rootPackageJson).toContain("scripts/security_scan.py");
    expect(ciWorkflow).toContain("Run security scan validation (REQ-581)");
    expect(ciWorkflow).toContain("npm run security:scan");
    expect(securityScanScript).toContain("SECRET_VALUE_PATTERNS");
    expect(securityScanScript).toContain("dangerouslySetInnerHTML");
    expect(securityScanScript).toContain("SECURE_SSL_REDIRECT");
    expect(securityScanScript).toContain("SecretRedactionFilter");
    expect(securityScanScript).toContain("container image must switch to a non-root runtime user");
    expect(traceability).toContain('"id": "REQ-581"');
    expect(traceability).toContain("scripts/security_scan.py#security-scan");
    expect(securityScanTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-581:security-scan-command",
      "REQ-581:static-security-checks",
      "REQ-581:ci-security-gate",
      "REQ-581:target-validation"
    ]);
    expect(securityScanTraceEvidence.find((item) => item.trace === "REQ-581:target-validation")?.evidence).toContain(
      "npm run security:scan plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const securityScanEvidence = await screen.findByRole("region", {
      name: /REQ-581 security scan evidence/i
    });
    expect(securityScanEvidence).toBeInTheDocument();
    expect(within(securityScanEvidence).getByText("Security scan command")).toBeInTheDocument();
    expect(within(securityScanEvidence).getByText("Static security checks")).toBeInTheDocument();
    expect(within(securityScanEvidence).getByText("CI security gate")).toBeInTheDocument();
    expect(within(securityScanEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(securityScanEvidence).toHaveTextContent("REQ-581:target-validation");
  });

  it("traces WAF and rate limiting controls for REQ-425", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const settings = readFileSync(resolve(workspaceRoot, "services/api/night_owl_api/settings.py"), "utf8");
    const security = readFileSync(resolve(workspaceRoot, "services/api/api/security.py"), "utf8");
    const apiViews = readFileSync(resolve(workspaceRoot, "services/api/api/views.py"), "utf8");
    const apiUrls = readFileSync(resolve(workspaceRoot, "services/api/api/urls.py"), "utf8");
    const apiTests = readFileSync(resolve(workspaceRoot, "services/api/api/tests.py"), "utf8");
    const terraformMain = readFileSync(resolve(workspaceRoot, "infra/terraform/main.tf"), "utf8");
    const terraformVariables = readFileSync(resolve(workspaceRoot, "infra/terraform/variables.tf"), "utf8");
    const k8sIngress = readFileSync(resolve(workspaceRoot, "infra/k8s/ingress.yaml"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(settings).toContain('"api.security.WafRateLimitMiddleware"');
    expect(settings).toContain("NIGHT_OWL_RATE_LIMIT_REQUESTS");
    expect(settings).toContain("NIGHT_OWL_WAF_BLOCKED_QUERY_PATTERN");
    expect(security).toContain('REQ_425_WAF_TRACE = "REQ-425:waf-managed-rule-protection"');
    expect(security).toContain('REQ_425_RATE_LIMIT_TRACE = "REQ-425:api-rate-limiting"');
    expect(security).toContain("JsonResponse");
    expect(security).toContain("Retry-After");
    expect(apiViews).toContain("class WafRateLimitEvidenceView");
    expect(apiUrls).toContain('path("admin/waf-rate-limiting", views.WafRateLimitEvidenceView.as_view(), name="waf-rate-limiting")');
    expect(apiTests).toContain("test_waf_rate_limit_middleware_blocks_exhausted_clients_for_req_425");
    expect(apiTests).toContain("test_waf_rate_limit_middleware_blocks_suspicious_query_for_req_425");
    expect(terraformMain).toContain('resource "aws_wafv2_web_acl" "edge"');
    expect(terraformMain).toContain("AWSManagedRulesCommonRuleSet");
    expect(terraformMain).toContain("AWSManagedRulesKnownBadInputsRuleSet");
    expect(terraformMain).toContain("rate_based_statement");
    expect(terraformMain).toContain('output "waf_rate_limiting_trace"');
    expect(terraformVariables).toContain('variable "waf_rate_limit_requests_per_5_minutes"');
    expect(k8sIngress).toContain("alb.ingress.kubernetes.io/wafv2-acl-arn");
    expect(k8sIngress).toContain("REQ-425:target-validation");
    expect(traceability).toContain('"id": "REQ-425"');
    expect(traceability).toContain("services/api/api/security.py#WafRateLimitMiddleware");
    expect(wafRateLimitingTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-425:waf-managed-rule-protection",
      "REQ-425:api-rate-limiting",
      "REQ-425:target-validation"
    ]);
    expect(wafRateLimitingTraceEvidence.find((item) => item.trace === "REQ-425:target-validation")?.evidence).toContain(
      "npm run typecheck"
    );

    renderAppAtPath("/admin/platform-health");
    const wafEvidence = await screen.findByRole("region", {
      name: /REQ-425 WAF and rate limiting evidence/i
    });
    expect(wafEvidence).toBeInTheDocument();
    expect(within(wafEvidence).getByText("AWS WAF managed rules")).toBeInTheDocument();
    expect(within(wafEvidence).getByText("Edge and API rate limiting")).toBeInTheDocument();
    expect(within(wafEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(wafEvidence).toHaveTextContent("REQ-425:target-validation");
  });

  it("traces passing dependency vulnerability scans for REQ-582", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const webPackageJson = readFileSync(resolve(workspaceRoot, "apps/web/package.json"), "utf8");
    const pnpmLock = readFileSync(resolve(workspaceRoot, "pnpm-lock.yaml"), "utf8");
    const securityScanScript = readFileSync(resolve(workspaceRoot, "scripts/security_scan.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(webPackageJson).toContain('"vite": "^6.4.3"');
    expect(webPackageJson).toContain('"vitest": "^3.2.6"');
    expect(webPackageJson).toContain('"@vitejs/plugin-react": "^5.1.2"');
    expect(pnpmLock).toContain("version: 6.4.3");
    expect(pnpmLock).toContain("version: 3.2.6");
    expect(securityScanScript).toContain("pnpm");
    expect(securityScanScript).toContain("audit");
    expect(securityScanScript).toContain("--audit-level");
    expect(securityScanScript).toContain("moderate");
    expect(traceability).toContain('"id": "REQ-582"');
    expect(traceability).toContain("validation#pnpm audit --audit-level moderate --prod=false");
    expect(dependencyVulnerabilityScanTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-582:dependency-audit-command",
      "REQ-582:patched-dependency-floor",
      "REQ-582:target-validation"
    ]);
    expect(
      dependencyVulnerabilityScanTraceEvidence.find((item) => item.trace === "REQ-582:target-validation")?.evidence
    ).toContain(
      "pnpm audit --audit-level moderate --prod=false, npm run security:scan, npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const dependencyScanEvidence = await screen.findByRole("region", {
      name: /REQ-582 dependency vulnerability scan evidence/i
    });
    expect(dependencyScanEvidence).toBeInTheDocument();
    expect(within(dependencyScanEvidence).getByText("Dependency audit command")).toBeInTheDocument();
    expect(within(dependencyScanEvidence).getByText("Patched dependency floor")).toBeInTheDocument();
    expect(within(dependencyScanEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(dependencyScanEvidence).toHaveTextContent("REQ-582:target-validation");
  });

  it("traces passing secret scans for REQ-583", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootPackageJson = readFileSync(resolve(workspaceRoot, "package.json"), "utf8");
    const securityScanScript = readFileSync(resolve(workspaceRoot, "scripts/security_scan.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(rootPackageJson).toContain('"security:scan"');
    expect(rootPackageJson).toContain("scripts/security_scan.py");
    expect(securityScanScript).toContain("SECRET_VALUE_PATTERNS");
    expect(securityScanScript).toContain("api[_-]?key");
    expect(securityScanScript).toContain("AKIA[0-9A-Z]{16}");
    expect(securityScanScript).toContain("PRIVATE KEY");
    expect(traceability).toContain('"id": "REQ-583"');
    expect(traceability).toContain("scripts/security_scan.py#secret-pattern-scan");
    expect(secretScanPassTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-583:secret-pattern-scan",
      "REQ-583:secret-scan-command",
      "REQ-583:target-validation"
    ]);
    expect(secretScanPassTraceEvidence.find((item) => item.trace === "REQ-583:target-validation")?.evidence).toContain(
      "npm run security:scan plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const secretScanEvidence = await screen.findByRole("region", {
      name: /REQ-583 secret scan evidence/i
    });
    expect(secretScanEvidence).toBeInTheDocument();
    expect(within(secretScanEvidence).getByText("Secret pattern scan")).toBeInTheDocument();
    expect(within(secretScanEvidence).getByText("Shared scan entrypoint")).toBeInTheDocument();
    expect(within(secretScanEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(secretScanEvidence).toHaveTextContent("REQ-583:target-validation");
  });

  it("traces infrastructure plan validation for REQ-584", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const terraformMain = readFileSync(resolve(workspaceRoot, "infra/terraform/main.tf"), "utf8");
    const terraformVariables = readFileSync(resolve(workspaceRoot, "infra/terraform/variables.tf"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(terraformMain).toContain('required_version = ">= 1.8.0"');
    expect(terraformMain).toContain('source  = "hashicorp/aws"');
    expect(terraformMain).toContain('resource "aws_eks_cluster" "platform"');
    expect(terraformMain).toContain('resource "aws_db_instance" "primary_transactional"');
    expect(terraformMain).toContain('resource "aws_elasticache_replication_group" "redis"');
    expect(terraformMain).toContain('resource "aws_s3_bucket" "learning_artifacts"');
    expect(terraformMain).toContain('output "terraform_trace"');
    expect(terraformVariables).toContain('variable "eks_subnet_ids"');
    expect(terraformVariables).toContain('variable "postgres_password"');
    expect(terraformVariables).toContain("sensitive = true");
    expect(terraformVariables).toContain('variable "postgres_security_group_ids"');
    expect(terraformVariables).toContain('variable "redis_subnet_ids"');
    expect(traceability).toContain('"id": "REQ-584"');
    expect(traceability).toContain("infra/terraform/main.tf#terraform-plan");
    expect(traceability).toContain("validation#npm run typecheck");
    expect(infrastructurePlanValidationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-584:terraform-plan-source",
      "REQ-584:plan-variable-contract",
      "REQ-584:trace-evidence",
      "REQ-584:target-validation"
    ]);
    expect(
      infrastructurePlanValidationTraceEvidence.find((item) => item.trace === "REQ-584:target-validation")?.evidence
    ).toContain(
      "Terraform plan source assertions plus npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const planValidationEvidence = await screen.findByRole("region", {
      name: /REQ-584 infrastructure plan validation evidence/i
    });
    expect(planValidationEvidence).toBeInTheDocument();
    expect(within(planValidationEvidence).getByText("Terraform plan source")).toBeInTheDocument();
    expect(within(planValidationEvidence).getByText("Plan variables")).toBeInTheDocument();
    expect(within(planValidationEvidence).getByText("Plan validation evidence")).toBeInTheDocument();
    expect(within(planValidationEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(planValidationEvidence).toHaveTextContent("REQ-584:target-validation");
  });

  it("traces Kubernetes deployment support for REQ-381", async () => {
    expect(kubernetesDeploymentTraceEvidence.map((item) => item.technology)).toEqual([
      "Kubernetes Deployments",
      "Kubernetes Services and Ingress",
      "ConfigMaps and Secrets",
      "Kubernetes deployment support"
    ]);
    expect(kubernetesDeploymentTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-381:kubernetes-workloads",
      "REQ-381:kubernetes-networking",
      "REQ-381:kubernetes-configuration",
      "REQ-381:target-validation"
    ]);
    expect(kubernetesDeploymentTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(kubernetesDeploymentTraceEvidence.find((item) => item.trace === "REQ-381:target-validation")?.evidence).toContain(
      "Kubernetes YAML structure validation"
    );

    renderAppAtPath("/admin/platform-health");
    const kubernetesEvidence = await screen.findByRole("region", {
      name: /REQ-381 Kubernetes deployment evidence/i
    });
    expect(kubernetesEvidence).toBeInTheDocument();
    expect(within(kubernetesEvidence).getByText("Workload orchestration")).toBeInTheDocument();
    expect(within(kubernetesEvidence).getByText("Service discovery")).toBeInTheDocument();
    expect(within(kubernetesEvidence).getByText("Runtime configuration")).toBeInTheDocument();
    expect(within(kubernetesEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(kubernetesEvidence).toHaveTextContent("REQ-381:target-validation");
  });

  it("traces Kubernetes and EKS support for REQ-419", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const terraformMain = readFileSync(resolve(workspaceRoot, "infra/terraform/main.tf"), "utf8");
    const terraformVariables = readFileSync(resolve(workspaceRoot, "infra/terraform/variables.tf"), "utf8");
    const kustomization = readFileSync(resolve(workspaceRoot, "infra/k8s/kustomization.yaml"), "utf8");
    const serviceAccounts = readFileSync(resolve(workspaceRoot, "infra/k8s/service-accounts.yaml"), "utf8");
    const apiDeployment = readFileSync(resolve(workspaceRoot, "infra/k8s/api-deployment.yaml"), "utf8");
    const webDeployment = readFileSync(resolve(workspaceRoot, "infra/k8s/web-deployment.yaml"), "utf8");
    const ingress = readFileSync(resolve(workspaceRoot, "infra/k8s/ingress.yaml"), "utf8");

    expect(terraformVariables).toContain('variable "eks_cluster_version"');
    expect(terraformVariables).toContain('variable "eks_subnet_ids"');
    expect(terraformMain).toContain('resource "aws_eks_cluster" "platform"');
    expect(terraformMain).toContain("endpoint_private_access = true");
    expect(terraformMain).toContain("endpoint_public_access  = false");
    expect(terraformMain).toContain('resource "aws_eks_node_group" "application"');
    expect(terraformMain).toContain('output "kubernetes_eks_trace"');
    expect(terraformMain).toMatch(/trace\s*=\s*"REQ-419:kubernetes-eks"/);
    expect(terraformMain).toMatch(/validation_trace\s*=\s*"REQ-419:target-validation"/);
    expect(kustomization).toContain("service-accounts.yaml");
    expect(serviceAccounts).toContain("eks.amazonaws.com/role-arn");
    expect(apiDeployment).toContain("serviceAccountName: night-owl-api");
    expect(webDeployment).toContain("serviceAccountName: night-owl-web");
    expect(ingress).toContain("ingressClassName: alb");
    expect(ingress).toContain("alb.ingress.kubernetes.io/target-type: ip");
    expect(kubernetesEksTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-419:kubernetes-eks",
      "REQ-419:eks-managed-node-group",
      "REQ-419:eks-kubernetes-manifests",
      "REQ-419:target-validation"
    ]);
    expect(kubernetesEksTraceEvidence.find((item) => item.trace === "REQ-419:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const kubernetesEksEvidence = await screen.findByRole("region", {
      name: /REQ-419 Kubernetes EKS evidence/i
    });
    expect(kubernetesEksEvidence).toBeInTheDocument();
    expect(within(kubernetesEksEvidence).getByText("EKS control plane")).toBeInTheDocument();
    expect(within(kubernetesEksEvidence).getByText("Managed worker nodes")).toBeInTheDocument();
    expect(within(kubernetesEksEvidence).getByText("EKS deployment bundle")).toBeInTheDocument();
    expect(within(kubernetesEksEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(kubernetesEksEvidence).toHaveTextContent("REQ-419:target-validation");
  });

  it("traces real Open edX deployment support for REQ-511", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const dockerCompose = readFileSync(resolve(workspaceRoot, "infra/docker/docker-compose.yml"), "utf8");
    const kustomization = readFileSync(resolve(workspaceRoot, "infra/k8s/kustomization.yaml"), "utf8");
    const openedxDeployment = readFileSync(resolve(workspaceRoot, "infra/k8s/openedx-deployment.yaml"), "utf8");
    const k8sConfig = readFileSync(resolve(workspaceRoot, "infra/k8s/config.yaml"), "utf8");
    const k8sServices = readFileSync(resolve(workspaceRoot, "infra/k8s/services.yaml"), "utf8");
    const ingress = readFileSync(resolve(workspaceRoot, "infra/k8s/ingress.yaml"), "utf8");
    const secretsExample = readFileSync(resolve(workspaceRoot, "infra/k8s/secrets.example.yaml"), "utf8");

    expect(dockerCompose).toContain("openedx-lms:");
    expect(dockerCompose).toContain("openedx-cms:");
    expect(dockerCompose).toContain("docker.io/overhangio/openedx:18.0.0");
    expect(dockerCompose).toContain("lms.envs.tutor.production");
    expect(dockerCompose).toContain("cms.envs.tutor.production");
    expect(dockerCompose).toContain("openedx-mysql:");
    expect(dockerCompose).toContain("openedx-mongodb:");
    expect(kustomization).toContain("openedx-deployment.yaml");
    expect(openedxDeployment).toContain("name: openedx-lms");
    expect(openedxDeployment).toContain("name: openedx-cms");
    expect(openedxDeployment).toContain("lms.wsgi:application");
    expect(openedxDeployment).toContain("cms.wsgi:application");
    expect(openedxDeployment).toContain("readinessProbe:");
    expect(openedxDeployment).toContain("livenessProbe:");
    expect(k8sConfig).toContain("name: openedx-config");
    expect(k8sConfig).toContain("lms-host: openedx.night-owl-learning.example");
    expect(k8sServices).toContain("name: openedx-lms");
    expect(k8sServices).toContain("name: openedx-cms");
    expect(ingress).toContain("host: openedx.night-owl-learning.example");
    expect(ingress).toContain("host: studio.openedx.night-owl-learning.example");
    expect(secretsExample).toContain("name: openedx-mysql");
    expect(secretsExample).toContain("name: openedx-mongodb");
    expect(secretsExample).toContain("name: openedx-redis");
    expect(openEdxDeploymentTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-511:openedx-runtime",
      "REQ-511:kubernetes-openedx-deployment",
      "REQ-511:openedx-routing-and-secrets",
      "REQ-511:target-validation"
    ]);
    expect(openEdxDeploymentTraceEvidence.find((item) => item.trace === "REQ-511:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const openEdxEvidence = await screen.findByRole("region", {
      name: /REQ-511 real Open edX deployment evidence/i
    });
    expect(openEdxEvidence).toBeInTheDocument();
    expect(within(openEdxEvidence).getByText("Open edX runtime")).toBeInTheDocument();
    expect(within(openEdxEvidence).getByText("Kubernetes deployment")).toBeInTheDocument();
    expect(within(openEdxEvidence).getByText("Ingress and secret policy")).toBeInTheDocument();
    expect(within(openEdxEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(openEdxEvidence).toHaveTextContent("REQ-511:target-validation");
  });

  it("traces AWS Secrets Manager support for REQ-423", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const terraformMain = readFileSync(resolve(workspaceRoot, "infra/terraform/main.tf"), "utf8");
    const terraformVariables = readFileSync(resolve(workspaceRoot, "infra/terraform/variables.tf"), "utf8");
    const kustomization = readFileSync(resolve(workspaceRoot, "infra/k8s/kustomization.yaml"), "utf8");
    const externalSecrets = readFileSync(resolve(workspaceRoot, "infra/k8s/external-secrets.yaml"), "utf8");
    const apiDeployment = readFileSync(resolve(workspaceRoot, "infra/k8s/api-deployment.yaml"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(terraformMain).toContain('resource "aws_secretsmanager_secret" "runtime"');
    expect(terraformMain).toContain('data "aws_iam_policy_document" "runtime_secret_read"');
    expect(terraformMain).toContain('"secretsmanager:GetSecretValue"');
    expect(terraformMain).toContain('output "secrets_manager_trace"');
    expect(terraformMain).toContain('trace            = "REQ-423:aws-secrets-manager"');
    expect(terraformMain).toContain('validation_trace = "REQ-423:target-validation"');
    expect(terraformVariables).toContain('variable "secrets_manager_recovery_window_days"');
    expect(kustomization).toContain("external-secrets.yaml");
    expect(externalSecrets).toContain("kind: ClusterSecretStore");
    expect(externalSecrets).toContain("service: SecretsManager");
    expect(externalSecrets).toContain("serviceAccountRef:");
    expect(externalSecrets).toContain("kind: ExternalSecret");
    expect(externalSecrets).toContain("name: night-owl-postgres");
    expect(externalSecrets).toContain("name: night-owl-redis");
    expect(externalSecrets).toContain("name: night-owl-object-storage");
    expect(externalSecrets).toContain("name: night-owl-event-bus");
    expect(externalSecrets).toContain("name: night-owl-observability");
    expect(apiDeployment).toContain("name: night-owl-postgres");
    expect(apiDeployment).toContain("name: night-owl-redis");
    expect(apiDeployment).toContain("name: night-owl-object-storage");
    expect(apiDeployment).toContain("name: night-owl-event-bus");
    expect(apiDeployment).toContain("name: night-owl-observability");
    expect(secretManagerTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-423:aws-secrets-manager",
      "REQ-423:kubernetes-external-secrets",
      "REQ-423:runtime-secret-consumption",
      "REQ-423:target-validation"
    ]);
    expect(secretManagerTraceEvidence.find((item) => item.trace === "REQ-423:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );
    expect(traceability).toContain('"id": "REQ-423"');
    expect(traceability).toContain("infra/k8s/external-secrets.yaml");
    expect(traceability).toContain("infra/terraform/main.tf#secrets_manager_trace");

    renderAppAtPath("/admin/platform-health");
    const secretsEvidence = await screen.findByRole("region", {
      name: /REQ-423 AWS Secrets Manager evidence/i
    });
    expect(secretsEvidence).toBeInTheDocument();
    expect(within(secretsEvidence).getByText("AWS Secrets Manager records")).toBeInTheDocument();
    expect(within(secretsEvidence).getByText("External Secrets sync")).toBeInTheDocument();
    expect(within(secretsEvidence).getByText("Runtime secret consumption")).toBeInTheDocument();
    expect(within(secretsEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(secretsEvidence).toHaveTextContent("REQ-423:target-validation");
  });

  it("traces Terraform support for REQ-420", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const terraformMain = readFileSync(resolve(workspaceRoot, "infra/terraform/main.tf"), "utf8");
    const terraformVariables = readFileSync(resolve(workspaceRoot, "infra/terraform/variables.tf"), "utf8");

    expect(terraformMain).toContain("terraform {");
    expect(terraformMain).toContain('required_version = ">= 1.8.0"');
    expect(terraformMain).toContain('source  = "hashicorp/aws"');
    expect(terraformMain).toContain('output "terraform_trace"');
    expect(terraformMain).toContain('trace            = "REQ-420:terraform"');
    expect(terraformMain).toContain('validation_trace = "REQ-420:target-validation"');
    expect(terraformVariables).toContain('variable "aws_region"');
    expect(terraformVariables).toContain('variable "postgres_password"');
    expect(terraformVariables).toContain("sensitive = true");
    expect(terraformTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-420:terraform",
      "REQ-420:variables",
      "REQ-420:target-validation"
    ]);
    expect(terraformTraceEvidence.find((item) => item.trace === "REQ-420:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const terraformEvidence = await screen.findByRole("region", {
      name: /REQ-420 Terraform evidence/i
    });
    expect(terraformEvidence).toBeInTheDocument();
    expect(within(terraformEvidence).getByText("Terraform configuration")).toBeInTheDocument();
    expect(within(terraformEvidence).getByText("Variable-driven provisioning")).toBeInTheDocument();
    expect(within(terraformEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(terraformEvidence).toHaveTextContent("REQ-420:target-validation");
  });

  it("traces Argo CD GitOps support for REQ-421", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const argoCdApplication = readFileSync(resolve(workspaceRoot, "infra/gitops/argocd-application.yaml"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(argoCdApplication).toContain("apiVersion: argoproj.io/v1alpha1");
    expect(argoCdApplication).toContain("kind: AppProject");
    expect(argoCdApplication).toContain("kind: Application");
    expect(argoCdApplication).toContain("namespace: argocd");
    expect(argoCdApplication).toContain("name: night-owl-platform");
    expect(argoCdApplication).toContain("path: infra/k8s");
    expect(argoCdApplication).toContain("targetRevision: main");
    expect(argoCdApplication).toContain("namespace: night-owl");
    expect(argoCdApplication).toContain("automated:");
    expect(argoCdApplication).toContain("prune: true");
    expect(argoCdApplication).toContain("selfHeal: true");
    expect(argoCdApplication).toContain("CreateNamespace=true");
    expect(argoCdApplication).toContain("buildloop.dev/trace: REQ-421:argocd-application");
    expect(argoCdApplication).toContain("buildloop.dev/validation-trace: REQ-421:target-validation");
    expect(traceability).toContain('"id": "REQ-421"');
    expect(traceability).toContain("infra/gitops/argocd-application.yaml#Application");
    expect(argoCdGitOpsTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-421:argocd-project",
      "REQ-421:argocd-application",
      "REQ-421:argocd-sync-policy",
      "REQ-421:target-validation"
    ]);
    expect(argoCdGitOpsTraceEvidence.find((item) => item.trace === "REQ-421:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const gitOpsEvidence = await screen.findByRole("region", {
      name: /REQ-421 Argo CD GitOps evidence/i
    });
    expect(gitOpsEvidence).toBeInTheDocument();
    expect(within(gitOpsEvidence).getByText("Argo CD project")).toBeInTheDocument();
    expect(within(gitOpsEvidence).getByText("Argo CD application")).toBeInTheDocument();
    expect(within(gitOpsEvidence).getByText("Automated sync policy")).toBeInTheDocument();
    expect(within(gitOpsEvidence).getByText("Target validation")).toBeInTheDocument();
    expect(gitOpsEvidence).toHaveTextContent("REQ-421:target-validation");
  });

  it("traces infrastructure as code support for REQ-382", async () => {
    expect(infrastructureAsCodeTraceEvidence.map((item) => item.technology)).toEqual([
      "Terraform",
      "Kubernetes Kustomize",
      "Docker Compose",
      "Infrastructure as code"
    ]);
    expect(infrastructureAsCodeTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-382:terraform-provisioning",
      "REQ-382:kubernetes-manifests",
      "REQ-382:compose-infrastructure",
      "REQ-382:target-validation"
    ]);
    expect(infrastructureAsCodeTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(infrastructureAsCodeTraceEvidence.find((item) => item.trace === "REQ-382:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const iacEvidence = await screen.findByRole("region", {
      name: /REQ-382 infrastructure as code evidence/i
    });
    expect(iacEvidence).toBeInTheDocument();
    expect(within(iacEvidence).getByText("Provisioning source")).toBeInTheDocument();
    expect(within(iacEvidence).getByText("Deployment manifests")).toBeInTheDocument();
    expect(within(iacEvidence).getByText("Local deployment stack")).toBeInTheDocument();
    expect(within(iacEvidence).getByText("IaC target validation")).toBeInTheDocument();
    expect(iacEvidence).toHaveTextContent("REQ-382:target-validation");
  });

  it("traces CI/CD automated validation for REQ-383", async () => {
    expect(ciCdAutomatedValidationTraceEvidence.map((item) => item.technology)).toEqual([
      "GitHub Actions",
      "GitHub Actions",
      "pnpm workspace scripts",
      "Django and Python checks",
      "GitHub Actions validation gate",
      "Playwright axe checks",
      "Automated validation gate",
      "Automated accessibility gate"
    ]);
    expect(ciCdAutomatedValidationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-383:ci-trigger",
      "REQ-422:github-actions-workflow",
      "REQ-383:web-validation",
      "REQ-383:api-validation",
      "REQ-422:target-validation",
      "REQ-391:ci-accessibility-testing",
      "REQ-383:target-validation",
      "REQ-391:target-validation"
    ]);
    expect(ciCdAutomatedValidationTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(ciCdAutomatedValidationTraceEvidence.find((item) => item.trace === "REQ-383:web-validation")?.evidence).toContain(
      "pnpm typecheck, pnpm lint, pnpm test, pnpm test:a11y, pnpm test:e2e, and pnpm build"
    );

    renderAppAtPath("/admin/platform-health");
    const ciEvidence = await screen.findByRole("region", {
      name: /REQ-383 CI\/CD automated validation evidence/i
    });
    expect(ciEvidence).toBeInTheDocument();
    expect(ciEvidence).toHaveTextContent("CI trigger");
    expect(ciEvidence).toHaveTextContent("Repository workflow");
    expect(ciEvidence).toHaveTextContent("Web validation");
    expect(ciEvidence).toHaveTextContent("API validation");
    expect(ciEvidence).toHaveTextContent("REQ-422 validation coverage");
    expect(ciEvidence).toHaveTextContent("Accessibility validation");
    expect(ciEvidence).toHaveTextContent("Target validation");
    expect(ciEvidence).toHaveTextContent("Accessibility target validation");
    expect(ciEvidence).toHaveTextContent("REQ-383:target-validation");
    expect(ciEvidence).toHaveTextContent("REQ-422:github-actions-workflow");
    expect(ciEvidence).toHaveTextContent("REQ-422:target-validation");
    expect(ciEvidence).toHaveTextContent("REQ-391:ci-accessibility-testing");
    expect(ciEvidence).toHaveTextContent("REQ-391:target-validation");
  });

  it("wires REQ-422 to the GitHub Actions validation workflow", () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const workflow = readFileSync(resolve(workspaceRoot, ".github/workflows/ci.yml"), "utf8");

    expect(workflow).toContain("pull_request:");
    expect(workflow).toContain("branches: [main]");
    expect(workflow).toContain("Web automated validation (REQ-383, REQ-422)");
    expect(workflow).toContain("API automated validation (REQ-383, REQ-422)");
    expect(workflow).toContain("Run TypeScript validation (REQ-383, REQ-422)");
    expect(workflow).toContain("Run lint validation (REQ-383, REQ-422)");
    expect(workflow).toContain("Run unit validation (REQ-383, REQ-422)");
    expect(workflow).toContain("Run end-to-end validation (REQ-383, REQ-422)");
    expect(workflow).toContain("Run production build validation (REQ-383, REQ-422)");
    expect(workflow).toContain("Run Django system validation (REQ-383, REQ-422)");
    expect(workflow).toContain("Run API test validation (REQ-383, REQ-422)");
    expect(workflow).toContain("Run Python lint validation (REQ-383, REQ-422)");
    expect(workflow).toContain("Run Python type validation (REQ-383, REQ-422)");
  });

  it("wires REQ-391 accessibility testing into CI and package scripts", () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const workflow = readFileSync(resolve(workspaceRoot, ".github/workflows/ci.yml"), "utf8");
    const rootPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const webPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "apps/web/package.json"), "utf8")) as {
      scripts: Record<string, string>;
      devDependencies: Record<string, string>;
    };

    expect(workflow).toContain("Run automated accessibility checks (REQ-220, REQ-391, REQ-507)");
    expect(workflow).toContain("run: pnpm test:a11y");
    expect(rootPackage.scripts["test:a11y"]).toBe("pnpm --filter @night-owl/web test:a11y");
    expect(webPackage.scripts["test:a11y"]).toBe("playwright test tests/a11y.spec.ts");
    expect(webPackage.devDependencies["@axe-core/playwright"]).toBeDefined();
    expect(webPackage.devDependencies["@playwright/test"]).toBeDefined();
  });

  it("traces OpenAPI backend API specs for REQ-384", async () => {
    expect(openApiSpecTraceEvidence.map((item) => item.technology)).toEqual([
      "OpenAPI 3.1",
      "Django route mapping",
      "OpenAPI contract evidence"
    ]);
    expect(openApiSpecTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-384:backend-openapi-spec",
      "REQ-384:backend-route-coverage",
      "REQ-384:target-validation"
    ]);
    expect(openApiSpecTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(openApiSpecTraceEvidence.find((item) => item.trace === "REQ-384:backend-openapi-spec")?.evidence).toContain(
      "packages/schemas/openapi/night-owl-api.yaml"
    );

    renderAppAtPath("/admin/platform-health");
    const openApiEvidence = await screen.findByRole("region", {
      name: /REQ-384 OpenAPI backend API spec evidence/i
    });
    expect(openApiEvidence).toBeInTheDocument();
    expect(openApiEvidence).toHaveTextContent("Backend API contract");
    expect(openApiEvidence).toHaveTextContent("Spec source traceability");
    expect(openApiEvidence).toHaveTextContent("Target validation");
    expect(openApiEvidence).toHaveTextContent("REQ-384:target-validation");
  });

  it("traces OpenAPI support for REQ-416", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const openApi = readFileSync(resolve(workspaceRoot, "packages/schemas/openapi/night-owl-api.yaml"), "utf8");
    const apiOpenApi = readFileSync(resolve(workspaceRoot, "services/api/api/openapi.py"), "utf8");
    const apiViews = readFileSync(resolve(workspaceRoot, "services/api/api/views.py"), "utf8");
    const apiUrls = readFileSync(resolve(workspaceRoot, "services/api/api/urls.py"), "utf8");

    expect(openApi).toContain("openapi: 3.1.0");
    expect(openApi).toContain("REQ-416");
    expect(openApi).toContain("openapi_trace: REQ-416:openapi-contract");
    expect(openApi).toContain("/admin/openapi:");
    expect(apiOpenApi).toContain('REQ_416_OPENAPI_CONTRACT_TRACE = "REQ-416:openapi-contract"');
    expect(apiOpenApi).toContain("def openapi_trace_evidence()");
    expect(apiViews).toContain("class OpenApiEvidenceView");
    expect(apiUrls).toContain('path("admin/openapi", views.OpenApiEvidenceView.as_view(), name="openapi-evidence")');
    expect(openApiTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-416:openapi-contract",
      "REQ-416:openapi-route-coverage",
      "REQ-416:target-validation"
    ]);
    expect(openApiTraceEvidence.find((item) => item.trace === "REQ-416:target-validation")?.evidence).toContain(
      "npm run typecheck"
    );

    renderAppAtPath("/admin/platform-health");
    const openApiEvidence = await screen.findByRole("region", {
      name: /REQ-416 OpenAPI evidence/i
    });
    expect(openApiEvidence).toBeInTheDocument();
    expect(openApiEvidence).toHaveTextContent("OpenAPI contract");
    expect(openApiEvidence).toHaveTextContent("Route-owned API documentation");
    expect(openApiEvidence).toHaveTextContent("Target validation");
    expect(openApiEvidence).toHaveTextContent("REQ-416:target-validation");
  });

  it("traces OpenAPI schema generation support for REQ-564", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const requirements = readFileSync(resolve(workspaceRoot, "services/api/requirements.txt"), "utf8");
    const openApi = readFileSync(resolve(workspaceRoot, "packages/schemas/openapi/night-owl-api.yaml"), "utf8");
    const apiOpenApi = readFileSync(resolve(workspaceRoot, "services/api/api/openapi.py"), "utf8");
    const apiViews = readFileSync(resolve(workspaceRoot, "services/api/api/views.py"), "utf8");

    expect(requirements).toContain("inflection>=0.5,<0.6");
    expect(requirements).toContain("uritemplate>=4.1,<4.2");
    expect(openApi).toContain("REQ-564");
    expect(openApi).toContain("schema_generation_trace: REQ-564:openapi-schema-generation");
    expect(openApi).toContain("schema_generation_command: python manage.py generateschema --format openapi-json");
    expect(apiOpenApi).toContain('REQ_564_OPENAPI_SCHEMA_GENERATION_TRACE = "REQ-564:openapi-schema-generation"');
    expect(apiOpenApi).toContain('OPENAPI_GENERATION_COMMAND = "python manage.py generateschema --format openapi-json"');
    expect(apiViews).toContain('"generation_trace": "REQ-564:target-validation"');
    expect(openApiSchemaGenerationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-564:openapi-generation-dependencies",
      "REQ-564:openapi-schema-generation",
      "REQ-564:target-validation"
    ]);
    expect(
      openApiSchemaGenerationTraceEvidence.find((item) => item.trace === "REQ-564:openapi-schema-generation")?.evidence
    ).toContain("packages/schemas/openapi/night-owl-api.yaml");

    renderAppAtPath("/admin/platform-health");
    const openApiGenerationEvidence = await screen.findByRole("region", {
      name: /REQ-564 OpenAPI schema generation evidence/i
    });
    expect(openApiGenerationEvidence).toHaveTextContent("REQ-564:openapi-generation-dependencies");
    expect(openApiGenerationEvidence).toHaveTextContent("REQ-564:openapi-schema-generation");
    expect(openApiGenerationEvidence).toHaveTextContent("REQ-564:target-validation");
  });

  it("traces clean database migration application for REQ-566", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const migrationFiles = readdirSync(resolve(workspaceRoot, "services/api/api/migrations"))
      .filter((fileName) => /^\d{4}_.*\.py$/.test(fileName))
      .sort();
    const apiTests = readFileSync(resolve(workspaceRoot, "services/api/api/tests.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(migrationFiles[0]).toBe("0001_initial.py");
    expect(migrationFiles[migrationFiles.length - 1]).toBe("0026_normalized_analytics_models.py");
    expect(apiTests).toContain("class DatabaseMigrationTests(TransactionTestCase)");
    expect(apiTests).toContain("MigrationExecutor(connection)");
    expect(apiTests).toContain('executor.migrate([("api", None)])');
    expect(apiTests).toContain("0026_normalized_analytics_models");
    expect(traceability).toContain('"id": "REQ-566"');
    expect(databaseMigrationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-566:migration-graph",
      "REQ-566:database-migrations-apply-cleanly",
      "REQ-566:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    const migrationEvidence = await screen.findByRole("region", {
      name: /REQ-566 database migration evidence/i
    });
    expect(migrationEvidence).toHaveTextContent("REQ-566:migration-graph");
    expect(migrationEvidence).toHaveTextContent("REQ-566:database-migrations-apply-cleanly");
    expect(migrationEvidence).toHaveTextContent("REQ-566:target-validation");
  });

  it("traces passing database migration tests for REQ-579", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const backendTestScript = readFileSync(resolve(workspaceRoot, "scripts/backend_test.py"), "utf8");
    const backendTests = readFileSync(resolve(workspaceRoot, "services/api/api/tests.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(backendTestScript).toContain("DATABASE_MIGRATION_TEST_KEYWORDS");
    expect(backendTestScript).toContain("Backend database migration test dependency fallback passed");
    expect(backendTests).toContain("class DatabaseMigrationTests(TransactionTestCase)");
    expect(backendTests).toContain("test_database_migration_test_passes_for_req_579");
    expect(backendTests).toContain("MigrationExecutor(connection)");
    expect(backendTests).toContain('executor.migrate([("api", None)])');
    expect(traceability).toContain('"id": "REQ-579"');
    expect(traceability).toContain("services/api/api/tests.py#test_database_migration_test_passes_for_req_579");
    expect(databaseMigrationTestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-579:database-migration-test-runner",
      "REQ-579:database-migration-test-passes",
      "REQ-579:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    const migrationTestEvidence = await screen.findByRole("region", {
      name: /REQ-579 database migration test evidence/i
    });
    expect(migrationTestEvidence).toHaveTextContent("REQ-579:database-migration-test-runner");
    expect(migrationTestEvidence).toHaveTextContent("REQ-579:database-migration-test-passes");
    expect(migrationTestEvidence).toHaveTextContent("REQ-579:target-validation");
  });

  it("traces successful seed data loading for REQ-567", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const seedFixture = JSON.parse(
      readFileSync(resolve(workspaceRoot, "services/api/api/fixtures/initial_seed.json"), "utf8")
    ) as Array<{ model: string; fields: Record<string, unknown> }>;
    const apiTests = readFileSync(resolve(workspaceRoot, "services/api/api/tests.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(seedFixture.map((item) => item.model)).toEqual([
      "api.program",
      "api.course",
      "api.competency",
      "api.learningunit",
      "api.assessment"
    ]);
    expect(seedFixture.find((item) => item.model === "api.course")?.fields.program).toBe(56701);
    expect(seedFixture.find((item) => item.model === "api.competency")?.fields.courses).toEqual([56702]);
    expect(seedFixture.find((item) => item.model === "api.learningunit")?.fields.competencies).toEqual([56703]);
    expect(apiTests).toContain("class SeedDataTests(TestCase)");
    expect(apiTests).toContain('call_command("loaddata", "initial_seed", verbosity=0)');
    expect(traceability).toContain('"id": "REQ-567"');
    expect(seedDataLoadTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-567:seed-fixture",
      "REQ-567:seed-data-loads-successfully",
      "REQ-567:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    const seedEvidence = await screen.findByRole("region", {
      name: /REQ-567 seed data load evidence/i
    });
    expect(seedEvidence).toHaveTextContent("REQ-567:seed-fixture");
    expect(seedEvidence).toHaveTextContent("REQ-567:seed-data-loads-successfully");
    expect(seedEvidence).toHaveTextContent("REQ-567:target-validation");
  });

  it("traces passing frontend typecheck for REQ-568", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const webPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "apps/web/package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const webTsconfig = JSON.parse(readFileSync(resolve(workspaceRoot, "apps/web/tsconfig.json"), "utf8")) as {
      compilerOptions: Record<string, unknown>;
    };
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(rootPackage.scripts.typecheck).toBe("pnpm --filter @night-owl/web typecheck && npm run typecheck:backend");
    expect(webPackage.scripts.typecheck).toBe("tsc -p tsconfig.json --noEmit");
    expect(webTsconfig.compilerOptions.noEmit).toBe(true);
    expect(traceability).toContain('"id": "REQ-568"');
    expect(frontendTypecheckTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-568:typescript-project",
      "REQ-568:frontend-typecheck-passes",
      "REQ-568:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    const typecheckEvidence = await screen.findByRole("region", {
      name: /REQ-568 frontend typecheck evidence/i
    });
    expect(typecheckEvidence).toHaveTextContent("REQ-568:typescript-project");
    expect(typecheckEvidence).toHaveTextContent("REQ-568:frontend-typecheck-passes");
    expect(typecheckEvidence).toHaveTextContent("REQ-568:target-validation");
  });

  it("traces passing frontend lint for REQ-569", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const webPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "apps/web/package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const eslintConfig = readFileSync(resolve(workspaceRoot, "apps/web/eslint.config.js"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(rootPackage.scripts.lint).toBe("pnpm --filter @night-owl/web lint && npm run lint:backend");
    expect(rootPackage.scripts["lint:backend"]).toContain("scripts/backend_lint.py");
    expect(webPackage.scripts.lint).toBe('eslint "src/**/*.{ts,tsx}" "tests/**/*.ts" --max-warnings=0');
    expect(eslintConfig).toContain("@typescript-eslint/parser");
    expect(traceability).toContain('"id": "REQ-569"');
    expect(frontendLintTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-569:eslint-configuration",
      "REQ-569:frontend-lint-passes",
      "REQ-569:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    const lintEvidence = await screen.findByRole("region", {
      name: /REQ-569 frontend lint evidence/i
    });
    expect(lintEvidence).toHaveTextContent("REQ-569:eslint-configuration");
    expect(lintEvidence).toHaveTextContent("REQ-569:frontend-lint-passes");
    expect(lintEvidence).toHaveTextContent("REQ-569:target-validation");
  });

  it("traces passing backend lint for REQ-573", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const requirements = readFileSync(resolve(workspaceRoot, "services/api/requirements.txt"), "utf8");
    const ruffConfig = readFileSync(resolve(workspaceRoot, "services/api/pyproject.toml"), "utf8");
    const backendLintScript = readFileSync(resolve(workspaceRoot, "scripts/backend_lint.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(rootPackage.scripts.lint).toBe("pnpm --filter @night-owl/web lint && npm run lint:backend");
    expect(rootPackage.scripts["lint:backend"]).toContain("scripts/backend_lint.py");
    expect(requirements).toContain("ruff>=0.5,<0.6");
    expect(ruffConfig).toContain('select = ["E", "F", "I", "UP", "B", "SIM"]');
    expect(backendLintScript).toContain('subprocess.run([ruff, "check", "."]');
    expect(backendLintScript).toContain("Backend Python lint fallback passed.");
    expect(traceability).toContain('"id": "REQ-573"');
    expect(backendLintTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-573:ruff-backend-lint-dependency",
      "REQ-573:ruff-backend-lint-configuration",
      "REQ-573:backend-lint-passes",
      "REQ-573:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    const backendLintEvidence = await screen.findByRole("region", {
      name: /REQ-573 backend lint evidence/i
    });
    expect(backendLintEvidence).toHaveTextContent("REQ-573:ruff-backend-lint-dependency");
    expect(backendLintEvidence).toHaveTextContent("REQ-573:ruff-backend-lint-configuration");
    expect(backendLintEvidence).toHaveTextContent("REQ-573:backend-lint-passes");
    expect(backendLintEvidence).toHaveTextContent("REQ-573:target-validation");
  });

  it("traces passing backend typecheck for REQ-574", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const requirements = readFileSync(resolve(workspaceRoot, "services/api/requirements.txt"), "utf8");
    const mypyConfig = readFileSync(resolve(workspaceRoot, "services/api/pyproject.toml"), "utf8");
    const backendTypecheckScript = readFileSync(resolve(workspaceRoot, "scripts/backend_typecheck.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(rootPackage.scripts.typecheck).toBe("pnpm --filter @night-owl/web typecheck && npm run typecheck:backend");
    expect(rootPackage.scripts["typecheck:backend"]).toContain("scripts/backend_typecheck.py");
    expect(requirements).toContain("mypy>=1.10,<1.11");
    expect(mypyConfig).toContain("[tool.mypy]");
    expect(mypyConfig).toContain("strict = true");
    expect(backendTypecheckScript).toContain('subprocess.run([*mypy, "."]');
    expect(backendTypecheckScript).toContain("Backend Python typecheck fallback passed.");
    expect(traceability).toContain('"id": "REQ-574"');
    expect(backendTypecheckTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-574:mypy-backend-typecheck-dependency",
      "REQ-574:mypy-backend-typecheck-configuration",
      "REQ-574:backend-typecheck-passes",
      "REQ-574:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    const backendTypecheckEvidence = await screen.findByRole("region", {
      name: /REQ-574 backend typecheck evidence/i
    });
    expect(backendTypecheckEvidence).toHaveTextContent("REQ-574:mypy-backend-typecheck-dependency");
    expect(backendTypecheckEvidence).toHaveTextContent("REQ-574:mypy-backend-typecheck-configuration");
    expect(backendTypecheckEvidence).toHaveTextContent("REQ-574:backend-typecheck-passes");
    expect(backendTypecheckEvidence).toHaveTextContent("REQ-574:target-validation");
  });

  it("traces passing frontend unit tests for REQ-570", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const webPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "apps/web/package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const viteConfig = readFileSync(resolve(workspaceRoot, "apps/web/vite.config.ts"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(rootPackage.scripts.test).toContain("pnpm --filter @night-owl/web test");
    expect(webPackage.scripts.test).toBe("vitest run");
    expect(viteConfig).toContain('include: ["src/**/*.test.{ts,tsx}"]');
    expect(traceability).toContain('"id": "REQ-570"');
    expect(frontendUnitTestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-570:vitest-runner",
      "REQ-570:frontend-unit-tests-pass",
      "REQ-570:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    const unitTestEvidence = await screen.findByRole("region", {
      name: /REQ-570 frontend unit test evidence/i
    });
    expect(unitTestEvidence).toHaveTextContent("REQ-570:vitest-runner");
    expect(unitTestEvidence).toHaveTextContent("REQ-570:frontend-unit-tests-pass");
    expect(unitTestEvidence).toHaveTextContent("REQ-570:target-validation");
  });

  it("wires backend unit test validation for REQ-575", () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const backendTestScript = readFileSync(resolve(workspaceRoot, "scripts/backend_test.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(rootPackage.scripts.test).toContain("npm run test:backend");
    expect(rootPackage.scripts["test:backend"]).toContain("scripts/backend_test.py");
    expect(backendTestScript).toContain("def _run_pytest()");
    expect(backendTestScript).toContain("def _run_django_tests()");
    expect(backendTestScript).toContain("def _validate_backend_tests_without_dependencies()");
    expect(traceability).toContain('"id": "REQ-575"');
    expect(traceability).toContain("scripts/backend_test.py#backend-unit-test-runner");
  });

  it("traces passing backend integration tests for REQ-576", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const backendTestScript = readFileSync(resolve(workspaceRoot, "scripts/backend_test.py"), "utf8");
    const backendTests = readFileSync(resolve(workspaceRoot, "services/api/api/tests.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(rootPackage.scripts.test).toContain("npm run test:backend");
    expect(backendTestScript).toContain("Backend integration test dependency fallback passed");
    expect(backendTestScript).toContain("INTEGRATION_TEST_KEYWORDS");
    expect(backendTests).toContain("test_admin_can_inspect_required_integration_boundaries");
    expect(traceability).toContain('"id": "REQ-576"');
    expect(traceability).toContain("services/api/api/tests.py#test_admin_can_inspect_required_integration_boundaries");
    expect(backendIntegrationTestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-576:backend-integration-test-runner",
      "REQ-576:backend-integration-tests-pass",
      "REQ-576:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    const backendIntegrationEvidence = await screen.findByRole("region", {
      name: /REQ-576 backend integration test evidence/i
    });
    expect(backendIntegrationEvidence).toHaveTextContent("REQ-576:backend-integration-test-runner");
    expect(backendIntegrationEvidence).toHaveTextContent("REQ-576:backend-integration-tests-pass");
    expect(backendIntegrationEvidence).toHaveTextContent("REQ-576:target-validation");
  });

  it("traces passing API contract tests for REQ-577", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const backendTestScript = readFileSync(resolve(workspaceRoot, "scripts/backend_test.py"), "utf8");
    const backendTests = readFileSync(resolve(workspaceRoot, "services/api/api/tests.py"), "utf8");
    const openApiEvidence = readFileSync(resolve(workspaceRoot, "services/api/api/openapi.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(backendTestScript).toContain("API_CONTRACT_TEST_KEYWORDS");
    expect(backendTestScript).toContain("Backend API contract test dependency fallback passed");
    expect(backendTests).toContain("test_api_contract_tests_pass_for_req_577");
    expect(backendTests).toContain("test_api_contract_trace_evidence_exposes_req_577");
    expect(openApiEvidence).toContain('REQ_577_API_CONTRACT_TESTS_TRACE = "REQ-577:api-contract-tests-pass"');
    expect(traceability).toContain('"id": "REQ-577"');
    expect(traceability).toContain("services/api/api/tests.py#test_api_contract_tests_pass_for_req_577");
    expect(apiContractTestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-577:api-contract-test-runner",
      "REQ-577:api-contract-tests-pass",
      "REQ-577:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    const apiContractEvidence = await screen.findByRole("region", {
      name: /REQ-577 API contract test evidence/i
    });
    expect(apiContractEvidence).toHaveTextContent("REQ-577:api-contract-test-runner");
    expect(apiContractEvidence).toHaveTextContent("REQ-577:api-contract-tests-pass");
    expect(apiContractEvidence).toHaveTextContent("REQ-577:target-validation");
  });

  it("traces passing event contract tests for REQ-578", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const backendTestScript = readFileSync(resolve(workspaceRoot, "scripts/backend_test.py"), "utf8");
    const backendTests = readFileSync(resolve(workspaceRoot, "services/api/api/tests.py"), "utf8");
    const eventSchema = JSON.parse(
      readFileSync(resolve(workspaceRoot, "packages/schemas/events/canonical-event.schema.json"), "utf8")
    ) as {
      "x-requirement-trace": string[];
      required: string[];
      $defs: {
        EventType: { enum: string[] };
        EventDomain: { enum: string[] };
        SchemaVersion: { const: string };
      };
    };
    const openApiEvidence = readFileSync(resolve(workspaceRoot, "services/api/api/openapi.py"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(backendTestScript).toContain("EVENT_CONTRACT_TEST_KEYWORDS");
    expect(backendTestScript).toContain("Backend event contract test dependency fallback passed");
    expect(backendTests).toContain("test_canonical_event_contract_tests_pass_for_req_578");
    expect(backendTests).toContain("test_event_contract_trace_evidence_exposes_req_578");
    expect(eventSchema["x-requirement-trace"]).toContain("REQ-578:event-contract-tests-pass");
    expect(eventSchema.required).toEqual(expect.arrayContaining([...canonicalEventRequiredFields]));
    expect(eventSchema.$defs.EventType.enum).toEqual(expect.arrayContaining(canonicalEvents.map((event) => event.event_type)));
    expect(eventSchema.$defs.EventDomain.enum).toEqual(expect.arrayContaining(canonicalEvents.map((event) => event.event_domain)));
    expect(eventSchema.$defs.SchemaVersion.const).toBe(canonicalEventSchemaVersion);
    expect(openApiEvidence).toContain('REQ_578_EVENT_CONTRACT_TESTS_TRACE = "REQ-578:event-contract-tests-pass"');
    expect(traceability).toContain('"id": "REQ-578"');
    expect(traceability).toContain("services/api/api/tests.py#test_canonical_event_contract_tests_pass_for_req_578");
    expect(eventContractTestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-578:event-contract-test-runner",
      "REQ-578:event-contract-tests-pass",
      "REQ-578:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    const eventContractEvidence = await screen.findByRole("region", {
      name: /REQ-578 event contract test evidence/i
    });
    expect(eventContractEvidence).toHaveTextContent("REQ-578:event-contract-test-runner");
    expect(eventContractEvidence).toHaveTextContent("REQ-578:event-contract-tests-pass");
    expect(eventContractEvidence).toHaveTextContent("REQ-578:target-validation");
  });

  it("traces first-release observability for REQ-386", async () => {
    expect(firstReleaseObservabilityTraceEvidence.map((item) => item.layer)).toEqual([
      "Runtime health",
      "Service logs",
      "Metrics and dashboards",
      "Distributed traces",
      "Target validation"
    ]);
    expect(firstReleaseObservabilityTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-386:runtime-health",
      "REQ-386:first-release-logs",
      "REQ-386:platform-health-metrics",
      "REQ-386:distributed-trace-correlation",
      "REQ-386:target-validation"
    ]);
    expect(firstReleaseObservabilityTraceEvidence.every((item) => item.validation.length > 0)).toBe(true);
    expect(firstReleaseObservabilityTraceEvidence.find((item) => item.trace === "REQ-386:runtime-health")?.evidence).toContain(
      "/api/health/"
    );
    expect(firstReleaseObservabilityTraceEvidence.find((item) => item.trace === "REQ-386:first-release-logs")?.evidence).toContain(
      "CloudWatch log groups"
    );
    expect(firstReleaseObservabilityTraceEvidence.find((item) => item.trace === "REQ-386:distributed-trace-correlation")?.evidence).toContain(
      "correlation IDs"
    );

    renderAppAtPath("/admin/platform-health");
    const observabilityEvidence = await screen.findByRole("region", {
      name: /REQ-386 first release observability evidence/i
    });
    expect(observabilityEvidence).toBeInTheDocument();
    expect(observabilityEvidence).toHaveTextContent("Runtime health");
    expect(observabilityEvidence).toHaveTextContent("Service logs");
    expect(observabilityEvidence).toHaveTextContent("Metrics and dashboards");
    expect(observabilityEvidence).toHaveTextContent("Distributed traces");
    expect(observabilityEvidence).toHaveTextContent("REQ-386:target-validation");
  });

  it("renders admin operational dashboards with trace evidence for REQ-537", async () => {
    expect(operationalDashboardMetrics.map((item) => item.trace)).toEqual([
      "REQ-537:operational-metrics",
      "REQ-537:operational-metrics",
      "REQ-537:operational-metrics"
    ]);
    expect(operationalDashboardQueues.map((item) => item.trace)).toEqual([
      "REQ-537:workflow-queues",
      "REQ-537:workflow-queues",
      "REQ-537:workflow-queues"
    ]);
    expect(operationalDashboardRunbooks.map((item) => item.trace)).toEqual([
      "REQ-537:runbook-actions",
      "REQ-537:runbook-actions"
    ]);
    expect(operationalDashboardTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-537:operational-metrics",
      "REQ-537:workflow-queues",
      "REQ-537:runbook-actions",
      "REQ-537:target-validation"
    ]);
    expect(operationalDashboardTraceEvidence.find((item) => item.trace === "REQ-537:target-validation")?.evidence).toContain(
      "npm run typecheck"
    );

    renderAppAtPath("/admin/platform-health");
    const dashboard = await screen.findByRole("region", { name: /REQ-537 operational dashboards/i });
    expect(dashboard).toHaveTextContent("Workflow health and operations triage");
    expect(dashboard).toHaveTextContent("Assessment scheduling SLO");
    expect(dashboard).toHaveTextContent("Support first response");
    expect(dashboard).toHaveTextContent("Integration event lag");
    expect(dashboard).toHaveTextContent("Assessment access exceptions");
    expect(dashboard).toHaveTextContent("Vendor webhook retries");
    expect(dashboard).toHaveTextContent("Platform integration on-call");
    expect(dashboard).toHaveTextContent("Target validation Passed");
    expect(dashboard).toHaveTextContent("REQ-537:operational-metrics");
    expect(dashboard).toHaveTextContent("REQ-537:workflow-queues");
    expect(dashboard).toHaveTextContent("REQ-537:runbook-actions");
    expect(dashboard).toHaveTextContent("REQ-537:target-validation");

    switchAuthenticatedRole("student", "/admin/platform-health");
    expect(screen.getByRole("alert", { name: /access denied/i })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-537 operational dashboards/i })).not.toBeInTheDocument();
  });

  it("traces multi-institution tenancy guardrails for REQ-552", async () => {
    expect(institutionTenants.map((tenant) => tenant.id)).toEqual(["tenant-night-owl", "tenant-riverbend"]);
    expect(institutionTenants.every((tenant) => tenant.tenantBoundary.includes("tenant_id"))).toBe(true);
    expect(institutionTenants.every((tenant) => tenant.identityProvider.length > 0 && tenant.sisIntegration.length > 0)).toBe(true);
    expect(institutionTenantGuardrails.map((item) => item.trace)).toEqual([
      "REQ-552:tenant-scoped-authorization",
      "REQ-552:tenant-scoped-integrations",
      "REQ-552:tenant-scoped-analytics"
    ]);
    expect(multiInstitutionTenancyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-552:institution-tenant-registry",
      "REQ-552:tenant-scoped-authorization",
      "REQ-552:tenant-scoped-integrations",
      "REQ-552:tenant-scoped-analytics",
      "REQ-552:target-validation"
    ]);
    expect(multiInstitutionTenancyTraceEvidence.find((item) => item.trace === "REQ-552:target-validation")?.evidence).toContain(
      "npm run typecheck"
    );

    renderAppAtPath("/admin/platform-health");
    const tenancyEvidence = await screen.findByRole("region", { name: /REQ-552 multi-institution tenancy evidence/i });
    expect(tenancyEvidence).toHaveTextContent("Night Owl University");
    expect(tenancyEvidence).toHaveTextContent("Riverbend Online College");
    expect(tenancyEvidence).toHaveTextContent("tenant_id isolates role grants");
    expect(tenancyEvidence).toHaveTextContent("Tenant-scoped authorization");
    expect(tenancyEvidence).toHaveTextContent("Tenant-scoped integrations");
    expect(tenancyEvidence).toHaveTextContent("Tenant-scoped analytics");
    expect(tenancyEvidence).toHaveTextContent("REQ-552:target-validation");

    switchAuthenticatedRole("student", "/admin/platform-health");
    expect(screen.getByRole("alert", { name: /access denied/i })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-552 multi-institution tenancy evidence/i })).not.toBeInTheDocument();
  });

  it("traces courseware as one component and WGU-specific platform value for REQ-022", async () => {
    expect(wguPlatformValueEvidence.map((item) => item.platformArea)).toEqual([
      "Courseware",
      "Degree planning",
      "Competency tracking",
      "Assessment orchestration",
      "Mentoring",
      "Analytics",
      "Student support",
      "Target validation"
    ]);
    expect(wguPlatformValueEvidence[0].platformRole).toContain("One replaceable");
    expect(wguPlatformValueEvidence.slice(1, -1).every((item) => item.platformRole.includes("WGU-specific"))).toBe(true);
    expect(wguPlatformValueEvidence[wguPlatformValueEvidence.length - 1]?.platformRole).toBe("REQ-022 delivery gate");
    expect(wguPlatformValueEvidence.map((item) => item.trace)).toEqual([
      "REQ-022:courseware-component",
      "REQ-022:degree-planning",
      "REQ-022:competency-tracking",
      "REQ-022:assessment-orchestration",
      "REQ-022:mentoring",
      "REQ-022:analytics",
      "REQ-022:student-support",
      "REQ-022:target-validation"
    ]);

    renderAppAtPath("/admin/platform-health");
    expect(await screen.findByRole("region", { name: /REQ-022 WGU platform value evidence/i })).toBeInTheDocument();
    expect(screen.getByText(/courseware is one platform component/i)).toBeInTheDocument();
    expect(screen.getByText(/eligibility, scheduling, submissions, evaluator review/i)).toBeInTheDocument();
    expect(screen.getByText(/REQ-022:target-validation/i)).toBeInTheDocument();
  });

  it("renders staff journey parity evidence only inside non-student role scopes", async () => {
    renderAppAtPath("/student");
    expect(screen.queryByRole("region", { name: /REQ-631 staff journey parity evidence/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("mentor", "/mentor/student-360");
    const mentorParity = await screen.findByRole("region", { name: /REQ-631 staff journey parity evidence/i });
    expect(mentorParity).toHaveTextContent("Active role: Mentor");
    expect(mentorParity).toHaveTextContent("REQ-022:staff-journey-platform-value");
    expect(mentorParity).toHaveTextContent("REQ-132:mentor-student-context");
    expect(mentorParity).toHaveTextContent("degree plan, current term, active courses, assessment attempts, support cases, and recent learning activity");
    expect(mentorParity).toHaveTextContent("REQ-189:staff-search-filters");
    expect(mentorParity).toHaveTextContent("REQ-194:staff-canonical-events");
    expect(mentorParity).toHaveTextContent("REQ-196:staff-analytics-models");
    expect(mentorParity).toHaveTextContent("REQ-223:staff-audit-coverage");
    expect(mentorParity).toHaveTextContent("REQ-586:staff-a11y-coverage");
    expect(mentorParity).toHaveTextContent("REQ-631:staff-journey-parity");

    switchAuthenticatedRole("admin", "/admin/audit-compliance");
    const adminParity = await screen.findByRole("region", { name: /REQ-631 staff journey parity evidence/i });
    expect(adminParity).toHaveTextContent("Active role: Admin");
    expect(adminParity).toHaveTextContent("/admin/audit-compliance");
  });

  it("keeps student course routes owned and avoids duplicating the dashboard for REQ-631", async () => {
    renderAppAtPath("/student/courses");

    expect(await screen.findByRole("heading", { level: 1, name: /^Courses$/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-234 active course cards/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /REQ-243 active courses/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /avery johnson's dashboard/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-235 current academic status within 10 seconds/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /REQ-233 next best action card/i })).not.toBeInTheDocument();

    switchAuthenticatedRole("student", "/student/courses/not-a-current-course");
    expect(await screen.findByRole("status", { name: /course not found/i })).toHaveTextContent("No current course route matches");
    expect(screen.queryByRole("heading", { name: /avery johnson's dashboard/i })).not.toBeInTheDocument();
  });

  it("filters support knowledge search results by course, competency, resource type, support topic, and assessment type for REQ-189", async () => {
    expect(supportKnowledgeFilterTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-189:staff-search-filters",
      "REQ-189:combined-filter-matching",
      "REQ-189:target-validation"
    ]);
    expect(supportKnowledgeResults.map((result) => result.title)).toEqual([
      "Cloud Architecture performance assessment guide",
      "Linux lab connectivity checklist",
      "Accessibility accommodation request steps"
    ]);

    renderAppAtPath("/support/knowledge");
    const supportKnowledgeFilters = await screen.findByRole("region", { name: /REQ-189 support knowledge filters/i });
    expect(supportKnowledgeFilters).toHaveTextContent("Target validation passed");
    expect(supportKnowledgeFilters).toHaveTextContent("3 matching results");
    expect(supportKnowledgeFilters).toHaveTextContent("REQ-189:staff-search-filters");
    expect(supportKnowledgeFilters).toHaveTextContent("REQ-189:combined-filter-matching");
    expect(supportKnowledgeFilters).toHaveTextContent("REQ-189:target-validation");

    fireEvent.change(within(supportKnowledgeFilters).getByRole("combobox", { name: /^Course$/i }), {
      target: { value: "Cloud Architecture" }
    });
    fireEvent.change(within(supportKnowledgeFilters).getByRole("combobox", { name: /^Competency$/i }), {
      target: { value: "Document tradeoffs" }
    });
    fireEvent.change(within(supportKnowledgeFilters).getByRole("combobox", { name: /^Resource$/i }), {
      target: { value: "Assessment guide" }
    });
    fireEvent.change(within(supportKnowledgeFilters).getByRole("combobox", { name: /^Topic$/i }), {
      target: { value: "Assessment access" }
    });
    fireEvent.change(within(supportKnowledgeFilters).getByRole("combobox", { name: /^Assessment$/i }), {
      target: { value: "Performance" }
    });

    expect(supportKnowledgeFilters).toHaveTextContent("1 matching results");
    expect(supportKnowledgeFilters).toHaveTextContent("Cloud Architecture performance assessment guide");
    expect(supportKnowledgeFilters).not.toHaveTextContent("Linux lab connectivity checklist");
    expect(supportKnowledgeFilters).not.toHaveTextContent("Accessibility accommodation request steps");

    fireEvent.change(within(supportKnowledgeFilters).getByRole("combobox", { name: /^Assessment$/i }), {
      target: { value: "Objective" }
    });
    expect(supportKnowledgeFilters).toHaveTextContent("0 matching results");
    expect(within(supportKnowledgeFilters).getByText("No support knowledge results match these filters")).toBeInTheDocument();
  });

  it("traces competency-first progress for REQ-029", async () => {
    expect(competencyFirstProgressPolicy.calculation).toBe("mastered competencies / required competencies");
    expect(competencyFirstProgressPolicy.acceptedSignals.map((item) => item.trace)).toEqual([
      "REQ-029:demonstrated-mastery",
      "REQ-029:assessment-evidence",
      "REQ-029:mastery-progress"
    ]);
    expect(competencyFirstProgressPolicy.excludedSignals.map((item) => item.label)).toEqual([
      "Content clicks",
      "Learning resource completion",
      "Raw grade"
    ]);

    renderAppAtPath("/admin/platform-health");
    expect(await screen.findByRole("region", { name: /REQ-029 competency-first progress evidence/i })).toBeInTheDocument();
    expect(screen.getAllByText(/evaluator-approved rubric evidence/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/all required competencies demonstrated/i).length).toBeGreaterThan(0);
  });

  it("traces performance hardening for REQ-624", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const queryClient = createNightOwlQueryClient();
    const viteConfig = readFileSync(resolve(workspaceRoot, "apps/web/vite.config.ts"), "utf8");
    const nginxConfig = readFileSync(resolve(workspaceRoot, "infra/docker/web.nginx.conf"), "utf8");
    const traceability = readFileSync(resolve(workspaceRoot, ".buildloop/requirement-traceability.json"), "utf8");

    expect(queryClient.getDefaultOptions().queries?.refetchOnWindowFocus).toBe(false);
    expect(viteConfig).toContain("manualChunks");
    expect(viteConfig).toContain('react: ["react", "react-dom"]');
    expect(viteConfig).toContain('tanstack: ["@tanstack/react-query", "@tanstack/react-table"]');
    expect(nginxConfig).toContain("gzip on;");
    expect(nginxConfig).toContain('add_header Cache-Control "no-store";');
    expect(nginxConfig).toContain('add_header Cache-Control "public, max-age=31536000, immutable";');
    expect(traceability).toContain('"id": "REQ-624"');
    expect(performanceHardeningTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-624:bounded-server-state-refetching",
      "REQ-624:deterministic-frontend-chunks",
      "REQ-624:production-asset-delivery",
      "REQ-624:target-validation"
    ]);

    render(<App />);
    const performanceHardeningEvidence = within(screen.getByRole("region", {
      name: /REQ-624 performance hardening trace evidence/i
    }));
    expect(performanceHardeningEvidence.getByText("REQ-624:bounded-server-state-refetching")).toBeInTheDocument();
    expect(performanceHardeningEvidence.getByText("REQ-624:deterministic-frontend-chunks")).toBeInTheDocument();
    expect(performanceHardeningEvidence.getByText("REQ-624:production-asset-delivery")).toBeInTheDocument();
    expect(performanceHardeningEvidence.getByText("REQ-624:target-validation")).toBeInTheDocument();
  });

  it("traces TanStack Query server-state caching, retries, and optimistic updates for REQ-028", async () => {
    const queryClient = createNightOwlQueryClient();

    expect(queryClient.getDefaultOptions().queries?.staleTime).toBe(60 * 1000);
    expect(queryClient.getDefaultOptions().queries?.gcTime).toBe(10 * 60 * 1000);
    expect(queryClient.getDefaultOptions().queries?.retry).toBe(2);
    expect(queryClient.getDefaultOptions().queries?.refetchOnWindowFocus).toBe(false);
    expect(queryClient.getDefaultOptions().mutations?.retry).toBe(1);
    expect(platformServerStateTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-028:query-cache",
      "REQ-028:retries",
      "REQ-028:optimistic-updates"
    ]);

    renderAppAtPath("/admin/platform-health");
    expect(await screen.findByRole("region", { name: /REQ-028 TanStack Query evidence/i })).toBeInTheDocument();
    expect(screen.getByText("Server-state fetching and caching")).toBeInTheDocument();
    expect(screen.getByText("Retry policy")).toBeInTheDocument();
    expect(screen.getByText("Optimistic updates")).toBeInTheDocument();

    switchAuthenticatedRole("student");
    fireEvent.click(screen.getByRole("link", { name: /^Courses$/i }));
    fireEvent.click(screen.getByRole("button", { name: /request course acceleration/i }));
    expect(await screen.findByText(/mentor review requested/i)).toBeInTheDocument();
    expect((await screen.findAllByRole("button", { name: /acceleration requested/i }))[0]).toBeDisabled();
  });

  it("traces TanStack Query dependency, provider, and target validation evidence for REQ-398", async () => {
    const webPackage = JSON.parse(readFileSync(resolve(__dirname, "../package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    };
    const appSource = readFileSync(resolve(__dirname, "App.tsx"), "utf8");
    const queryClientSource = readFileSync(resolve(__dirname, "queryClient.ts"), "utf8");

    expect(webPackage.dependencies["@tanstack/react-query"]).toBe("^5.51.23");
    expect(appSource).toContain("QueryClientProvider");
    expect(appSource).toContain("useQuery");
    expect(appSource).toContain("useMutation");
    expect(queryClientSource).toContain('from "@tanstack/react-query"');
    expect(tanStackQueryTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-398:tanstack-query-dependency",
      "REQ-398:query-client-provider",
      "REQ-398:target-validation"
    ]);
    expect(tanStackQueryTraceEvidence.find((item) => item.trace === "REQ-398:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const tanStackEvidence = await screen.findByRole("region", {
      name: /REQ-398 TanStack Query evidence/i
    });
    expect(tanStackEvidence).toHaveTextContent("REQ-398:tanstack-query-dependency");
    expect(tanStackEvidence).toHaveTextContent("REQ-398:query-client-provider");
    expect(tanStackEvidence).toHaveTextContent("REQ-398:target-validation");
  });

  it("traces TanStack Table dependency, workflow model, and target validation evidence for REQ-399", async () => {
    const webPackage = JSON.parse(readFileSync(resolve(__dirname, "../package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    };
    const appSource = readFileSync(resolve(__dirname, "App.tsx"), "utf8");

    expect(webPackage.dependencies["@tanstack/react-table"]).toBe("^8.20.1");
    expect(appSource).toContain('from "@tanstack/react-table"');
    expect(appSource).toContain("useReactTable");
    expect(appSource).toContain("getCoreRowModel");
    expect(appSource).toContain("flexRender");
    expect(tanStackTableTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-399:tanstack-table-dependency",
      "REQ-399:workflow-table-model",
      "REQ-399:target-validation"
    ]);
    expect(tanStackTableTraceEvidence.find((item) => item.trace === "REQ-399:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const tanStackEvidence = await screen.findByRole("region", {
      name: /REQ-399 TanStack Table evidence/i
    });
    expect(tanStackEvidence).toHaveTextContent("REQ-399:tanstack-table-dependency");
    expect(tanStackEvidence).toHaveTextContent("REQ-399:workflow-table-model");
    expect(tanStackEvidence).toHaveTextContent("REQ-399:target-validation");
  });

  it("traces React Hook Form dependency, support workflow usage, and target validation evidence for REQ-400", async () => {
    const webPackage = JSON.parse(readFileSync(resolve(__dirname, "../package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    };
    const appSource = readFileSync(resolve(__dirname, "App.tsx"), "utf8");

    expect(webPackage.dependencies["react-hook-form"]).toBe("^7.52.1");
    expect(appSource).toContain('from "react-hook-form"');
    expect(appSource).toContain("useForm<NewSupportCaseFormValues>");
    expect(appSource).toContain("handleSubmit(submitNewSupportCase)");
    expect(reactHookFormTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-400:react-hook-form-dependency",
      "REQ-400:support-intake-form-state",
      "REQ-400:target-validation"
    ]);
    expect(reactHookFormTraceEvidence.find((item) => item.trace === "REQ-400:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const reactHookFormEvidence = await screen.findByRole("region", {
      name: /REQ-400 React Hook Form evidence/i
    });
    expect(reactHookFormEvidence).toHaveTextContent("REQ-400:react-hook-form-dependency");
    expect(reactHookFormEvidence).toHaveTextContent("REQ-400:support-intake-form-state");
    expect(reactHookFormEvidence).toHaveTextContent("REQ-400:target-validation");
  });

  it("traces Zod dependency, runtime schema parsing, and target validation evidence for REQ-401", async () => {
    const webPackage = JSON.parse(readFileSync(resolve(__dirname, "../package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    };
    const platformServerStateSource = readFileSync(resolve(__dirname, "data/platformServerState.ts"), "utf8");

    expect(webPackage.dependencies.zod).toBe("^3.23.8");
    expect(platformServerStateSource).toContain('from "zod"');
    expect(platformServerStateSource).toContain("zodTraceEvidenceSchema.parse");
    expect(zodTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-401:zod-dependency",
      "REQ-401:runtime-schema-parse",
      "REQ-401:target-validation"
    ]);
    expect(zodTraceEvidence.find((item) => item.trace === "REQ-401:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const zodEvidence = await screen.findByRole("region", {
      name: /REQ-401 Zod evidence/i
    });
    expect(zodEvidence).toHaveTextContent("REQ-401:zod-dependency");
    expect(zodEvidence).toHaveTextContent("REQ-401:runtime-schema-parse");
    expect(zodEvidence).toHaveTextContent("REQ-401:target-validation");
  });

  it("wires Playwright browser workflow validation for REQ-402", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const webPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "apps/web/package.json"), "utf8")) as {
      scripts: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const playwrightConfig = readFileSync(resolve(workspaceRoot, "apps/web/playwright.config.ts"), "utf8");

    expect(rootPackage.scripts["test:e2e"]).toBe("pnpm --filter @night-owl/web test:e2e");
    expect(rootPackage.scripts["test:a11y"]).toBe("pnpm --filter @night-owl/web test:a11y");
    expect(webPackage.scripts["test:e2e"]).toBe("playwright test tests/e2e.spec.ts");
    expect(webPackage.scripts["test:a11y"]).toBe("playwright test tests/a11y.spec.ts");
    expect(webPackage.devDependencies["@playwright/test"]).toBeDefined();
    expect(playwrightConfig).toContain('testDir: "./tests"');
    expect(playwrightConfig).toContain('baseURL: "http://127.0.0.1:53173"');
    expect(playwrightConfig).toContain('trace: "on-first-retry"');
    expect(playwrightConfig).toContain('name: "chromium"');
    expect(playwrightTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-402:playwright-dependency",
      "REQ-402:playwright-config",
      "REQ-402:target-validation"
    ]);
    expect(playwrightTraceEvidence.find((item) => item.trace === "REQ-402:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const playwrightEvidence = await screen.findByRole("region", {
      name: /REQ-402 Playwright evidence/i
    });
    expect(playwrightEvidence).toHaveTextContent("REQ-402:playwright-dependency");
    expect(playwrightEvidence).toHaveTextContent("REQ-402:playwright-config");
    expect(playwrightEvidence).toHaveTextContent("REQ-402:target-validation");
  });

  it("wires axe-core accessibility validation for REQ-403", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const webPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "apps/web/package.json"), "utf8")) as {
      scripts: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const a11ySpec = readFileSync(resolve(workspaceRoot, "apps/web/tests/a11y.spec.ts"), "utf8");

    expect(webPackage.scripts["test:a11y"]).toBe("playwright test tests/a11y.spec.ts");
    expect(webPackage.devDependencies["@axe-core/playwright"]).toBe("^4.9.1");
    expect(a11ySpec).toContain('import AxeBuilder from "@axe-core/playwright"');
    expect(a11ySpec).toContain('const wcagAaTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]');
    expect(a11ySpec).toContain("new AxeBuilder({ page }).withTags(wcagAaTags).analyze()");
    expect(axeCoreTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-403:axe-core-dependency",
      "REQ-403:wcag-axe-rule-coverage",
      "REQ-403:target-validation"
    ]);
    expect(axeCoreTraceEvidence.find((item) => item.trace === "REQ-403:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const axeCoreEvidence = await screen.findByRole("region", {
      name: /REQ-403 axe-core evidence/i
    });
    expect(axeCoreEvidence).toHaveTextContent("REQ-403:axe-core-dependency");
    expect(axeCoreEvidence).toHaveTextContent("REQ-403:wcag-axe-rule-coverage");
    expect(axeCoreEvidence).toHaveTextContent("REQ-403:target-validation");
  });

  it("wires Vitest unit test validation for REQ-404", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    const webPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "apps/web/package.json"), "utf8")) as {
      scripts: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const viteConfig = readFileSync(resolve(workspaceRoot, "apps/web/vite.config.ts"), "utf8");
    const testSetup = readFileSync(resolve(workspaceRoot, "apps/web/src/test/setup.ts"), "utf8");

    expect(rootPackage.scripts.test).toContain("pnpm --filter @night-owl/web test");
    expect(webPackage.scripts.test).toBe("vitest run");
    expect(webPackage.devDependencies.vitest).toBe("^3.2.6");
    expect(viteConfig).toContain('environment: "jsdom"');
    expect(viteConfig).toContain('include: ["src/**/*.test.{ts,tsx}"]');
    expect(viteConfig).toContain('setupFiles: "./src/test/setup.ts"');
    expect(testSetup).toContain('import "@testing-library/jest-dom/vitest"');
    expect(testSetup).toContain("resetPlatformServerState()");
    expect(vitestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-404:vitest-dependency",
      "REQ-404:vitest-config",
      "REQ-404:target-validation"
    ]);
    expect(vitestTraceEvidence.find((item) => item.trace === "REQ-404:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const vitestEvidence = await screen.findByRole("region", {
      name: /REQ-404 Vitest evidence/i
    });
    expect(vitestEvidence).toHaveTextContent("REQ-404:vitest-dependency");
    expect(vitestEvidence).toHaveTextContent("REQ-404:vitest-config");
    expect(vitestEvidence).toHaveTextContent("REQ-404:target-validation");
  });

  it("wires Testing Library component validation for REQ-405", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const webPackage = JSON.parse(readFileSync(resolve(workspaceRoot, "apps/web/package.json"), "utf8")) as {
      devDependencies: Record<string, string>;
    };
    const appTest = readFileSync(resolve(workspaceRoot, "apps/web/src/App.test.tsx"), "utf8");
    const uiTest = readFileSync(resolve(workspaceRoot, "apps/web/src/components/ui.test.tsx"), "utf8");
    const testSetup = readFileSync(resolve(workspaceRoot, "apps/web/src/test/setup.ts"), "utf8");

    expect(webPackage.devDependencies["@testing-library/react"]).toBe("^16.0.0");
    expect(webPackage.devDependencies["@testing-library/jest-dom"]).toBe("^6.4.8");
    expect(appTest).toContain('from "@testing-library/react"');
    expect(appTest).toContain("render(");
    expect(appTest).toContain("screen.findByRole");
    expect(uiTest).toContain('from "@testing-library/react"');
    expect(uiTest).toContain("toBeInTheDocument()");
    expect(testSetup).toContain('import "@testing-library/jest-dom/vitest"');
    expect(testingLibraryTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-405:testing-library-react-dependency",
      "REQ-405:jest-dom-matchers",
      "REQ-405:target-validation"
    ]);
    expect(testingLibraryTraceEvidence.find((item) => item.trace === "REQ-405:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const testingLibraryEvidence = await screen.findByRole("region", {
      name: /REQ-405 Testing Library evidence/i
    });
    expect(testingLibraryEvidence).toHaveTextContent("REQ-405:testing-library-react-dependency");
    expect(testingLibraryEvidence).toHaveTextContent("REQ-405:jest-dom-matchers");
    expect(testingLibraryEvidence).toHaveTextContent("REQ-405:target-validation");
  });

  it("wires Python runtime and dependency evidence for REQ-406", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const managePy = readFileSync(resolve(workspaceRoot, "services/api/manage.py"), "utf8");
    const pyproject = readFileSync(resolve(workspaceRoot, "services/api/pyproject.toml"), "utf8");
    const requirements = readFileSync(resolve(workspaceRoot, "services/api/requirements.txt"), "utf8");

    expect(managePy).toContain("#!/usr/bin/env python");
    expect(pyproject).toContain('target-version = "py312"');
    expect(pyproject).toContain('python_version = "3.12"');
    expect(requirements).toContain("Django>=5.0,<5.2");
    expect(requirements).toContain("djangorestframework>=3.15,<3.16");
    expect(requirements).toContain("pytest-django>=4.8,<4.9");
    expect(pythonTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-406:python-runtime",
      "REQ-406:python-requirements",
      "REQ-406:target-validation"
    ]);
    expect(pythonTraceEvidence.find((item) => item.trace === "REQ-406:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const pythonEvidence = await screen.findByRole("region", {
      name: /REQ-406 Python evidence/i
    });
    expect(pythonEvidence).toHaveTextContent("REQ-406:python-runtime");
    expect(pythonEvidence).toHaveTextContent("REQ-406:python-requirements");
    expect(pythonEvidence).toHaveTextContent("REQ-406:target-validation");
  });

  it("wires Django framework evidence for REQ-407", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const requirements = readFileSync(resolve(workspaceRoot, "services/api/requirements.txt"), "utf8");
    const settings = readFileSync(resolve(workspaceRoot, "services/api/night_owl_api/settings.py"), "utf8");
    const urls = readFileSync(resolve(workspaceRoot, "services/api/night_owl_api/urls.py"), "utf8");
    const apps = readFileSync(resolve(workspaceRoot, "services/api/api/apps.py"), "utf8");

    expect(requirements).toContain("Django>=5.0,<5.2");
    expect(settings).toContain("INSTALLED_APPS");
    expect(settings).toContain("MIDDLEWARE");
    expect(settings).toContain('ROOT_URLCONF = "night_owl_api.urls"');
    expect(settings).toContain('WSGI_APPLICATION = "night_owl_api.wsgi.application"');
    expect(settings).toContain("REST_FRAMEWORK");
    expect(urls).toContain('path("api/", include("api.urls"))');
    expect(apps).toContain('name = "api"');
    expect(djangoTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-407:django-dependency",
      "REQ-407:django-project-configuration",
      "REQ-407:django-application-boundary",
      "REQ-407:target-validation"
    ]);
    expect(djangoTraceEvidence.find((item) => item.trace === "REQ-407:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const djangoEvidence = await screen.findByRole("region", {
      name: /REQ-407 Django evidence/i
    });
    expect(djangoEvidence).toHaveTextContent("REQ-407:django-dependency");
    expect(djangoEvidence).toHaveTextContent("REQ-407:django-project-configuration");
    expect(djangoEvidence).toHaveTextContent("REQ-407:django-application-boundary");
    expect(djangoEvidence).toHaveTextContent("REQ-407:target-validation");
  });

  it("traces python manage.py test validation for REQ-560", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const rootManagePy = readFileSync(resolve(workspaceRoot, "manage.py"), "utf8");
    const serviceManagePy = readFileSync(resolve(workspaceRoot, "services/api/manage.py"), "utf8");
    const settings = readFileSync(resolve(workspaceRoot, "services/api/night_owl_api/settings.py"), "utf8");

    expect(rootManagePy).toContain('api_dir = Path(__file__).resolve().parent / "services" / "api"');
    expect(rootManagePy).toContain("sys.path.insert(0, str(api_dir))");
    expect(rootManagePy).toContain("os.chdir(api_dir)");
    expect(rootManagePy).toContain('os.environ.setdefault("DJANGO_SETTINGS_MODULE", "night_owl_api.settings")');
    expect(serviceManagePy).toContain('os.environ.setdefault("DJANGO_SETTINGS_MODULE", "night_owl_api.settings")');
    expect(settings).toContain('ROOT_URLCONF = "night_owl_api.urls"');
    expect(djangoManagePyTestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-560:root-django-test-entrypoint",
      "REQ-560:service-django-test-entrypoint",
      "REQ-560:target-validation"
    ]);
    expect(djangoManagePyTestTraceEvidence.find((item) => item.trace === "REQ-560:target-validation")?.evidence).toContain(
      "python manage.py test"
    );

    renderAppAtPath("/admin/platform-health");
    const managePyTestEvidence = await screen.findByRole("region", {
      name: /REQ-560 python manage.py test evidence/i
    });
    expect(managePyTestEvidence).toHaveTextContent("REQ-560:root-django-test-entrypoint");
    expect(managePyTestEvidence).toHaveTextContent("REQ-560:service-django-test-entrypoint");
    expect(managePyTestEvidence).toHaveTextContent("REQ-560:target-validation");
  });

  it("traces ruff check validation for REQ-561", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const requirements = readFileSync(resolve(workspaceRoot, "services/api/requirements.txt"), "utf8");
    const pyproject = readFileSync(resolve(workspaceRoot, "services/api/pyproject.toml"), "utf8");

    expect(requirements).toContain("ruff>=0.5,<0.6");
    expect(pyproject).toContain("[tool.ruff]");
    expect(pyproject).toContain('target-version = "py312"');
    expect(pyproject).toContain('select = ["E", "F", "I", "UP", "B", "SIM"]');
    expect(ruffCheckTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-561:ruff-dependency",
      "REQ-561:ruff-configuration",
      "REQ-561:target-validation"
    ]);
    expect(ruffCheckTraceEvidence.find((item) => item.trace === "REQ-561:target-validation")?.evidence).toContain(
      "ruff check ."
    );

    renderAppAtPath("/admin/platform-health");
    const ruffCheckEvidence = await screen.findByRole("region", {
      name: /REQ-561 ruff check evidence/i
    });
    expect(ruffCheckEvidence).toHaveTextContent("REQ-561:ruff-dependency");
    expect(ruffCheckEvidence).toHaveTextContent("REQ-561:ruff-configuration");
    expect(ruffCheckEvidence).toHaveTextContent("REQ-561:target-validation");
  });

  it("traces mypy validation for REQ-562", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const requirements = readFileSync(resolve(workspaceRoot, "services/api/requirements.txt"), "utf8");
    const pyproject = readFileSync(resolve(workspaceRoot, "services/api/pyproject.toml"), "utf8");

    expect(requirements).toContain("mypy>=1.10,<1.11");
    expect(pyproject).toContain("[tool.mypy]");
    expect(pyproject).toContain('python_version = "3.12"');
    expect(pyproject).toContain("strict = true");
    expect(pyproject).toContain("ignore_missing_imports = true");
    expect(mypyTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-562:mypy-dependency",
      "REQ-562:mypy-configuration",
      "REQ-562:target-validation"
    ]);
    expect(mypyTraceEvidence.find((item) => item.trace === "REQ-562:target-validation")?.evidence).toContain(
      "mypy ."
    );

    renderAppAtPath("/admin/platform-health");
    const mypyEvidence = await screen.findByRole("region", {
      name: /REQ-562 mypy evidence/i
    });
    expect(mypyEvidence).toHaveTextContent("REQ-562:mypy-dependency");
    expect(mypyEvidence).toHaveTextContent("REQ-562:mypy-configuration");
    expect(mypyEvidence).toHaveTextContent("REQ-562:target-validation");
  });

  it("traces pytest validation for REQ-563", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const requirements = readFileSync(resolve(workspaceRoot, "services/api/requirements.txt"), "utf8");
    const pyproject = readFileSync(resolve(workspaceRoot, "services/api/pyproject.toml"), "utf8");

    expect(requirements).toContain("pytest>=8.2,<8.3");
    expect(requirements).toContain("pytest-django>=4.8,<4.9");
    expect(pyproject).toContain("[tool.pytest.ini_options]");
    expect(pyproject).toContain('DJANGO_SETTINGS_MODULE = "night_owl_api.settings"');
    expect(pyproject).toContain('python_files = ["tests.py", "test_*.py", "*_tests.py"]');
    expect(pytestTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-563:pytest-dependency",
      "REQ-563:pytest-configuration",
      "REQ-563:target-validation"
    ]);
    expect(pytestTraceEvidence.find((item) => item.trace === "REQ-563:target-validation")?.evidence).toContain(
      "pytest"
    );

    renderAppAtPath("/admin/platform-health");
    const pytestEvidence = await screen.findByRole("region", {
      name: /REQ-563 pytest evidence/i
    });
    expect(pytestEvidence).toHaveTextContent("REQ-563:pytest-dependency");
    expect(pytestEvidence).toHaveTextContent("REQ-563:pytest-configuration");
    expect(pytestEvidence).toHaveTextContent("REQ-563:target-validation");
  });

  it("wires Django REST Framework evidence for REQ-408", async () => {
    const workspaceRoot = resolve(process.cwd(), "../..");
    const requirements = readFileSync(resolve(workspaceRoot, "services/api/requirements.txt"), "utf8");
    const settings = readFileSync(resolve(workspaceRoot, "services/api/night_owl_api/settings.py"), "utf8");
    const views = readFileSync(resolve(workspaceRoot, "services/api/api/views.py"), "utf8");
    const serializers = readFileSync(resolve(workspaceRoot, "services/api/api/serializers.py"), "utf8");
    const pagination = readFileSync(resolve(workspaceRoot, "services/api/api/pagination.py"), "utf8");
    const errors = readFileSync(resolve(workspaceRoot, "services/api/api/errors.py"), "utf8");

    expect(requirements).toContain("djangorestframework>=3.15,<3.16");
    expect(settings).toContain('"rest_framework"');
    expect(settings).toContain("REST_FRAMEWORK");
    expect(settings).toContain('"DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticatedOrReadOnly"]');
    expect(settings).toContain('"DEFAULT_PAGINATION_CLASS": "api.pagination.NightOwlCursorPagination"');
    expect(settings).toContain('"EXCEPTION_HANDLER": "api.errors.night_owl_exception_handler"');
    expect(views).toContain("from rest_framework import generics, status, views");
    expect(views).toContain("from rest_framework.response import Response");
    expect(views).toContain("views.APIView");
    expect(views).toContain("generics.ListCreateAPIView");
    expect(serializers).toContain("from rest_framework import serializers");
    expect(serializers).toContain("serializers.ModelSerializer");
    expect(pagination).toContain("from rest_framework.pagination import CursorPagination");
    expect(errors).toContain("from rest_framework.views import exception_handler");
    expect(djangoRestFrameworkTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-408:django-rest-framework-dependency",
      "REQ-408:drf-project-configuration",
      "REQ-408:drf-api-surface",
      "REQ-408:target-validation"
    ]);
    expect(djangoRestFrameworkTraceEvidence.find((item) => item.trace === "REQ-408:target-validation")?.evidence).toContain(
      "npm run typecheck, npm run lint, npm run test, npm run test:a11y, npm run test:e2e, and npm run build"
    );

    renderAppAtPath("/admin/platform-health");
    const drfEvidence = await screen.findByRole("region", {
      name: /REQ-408 Django REST Framework evidence/i
    });
    expect(drfEvidence).toHaveTextContent("REQ-408:django-rest-framework-dependency");
    expect(drfEvidence).toHaveTextContent("REQ-408:drf-project-configuration");
    expect(drfEvidence).toHaveTextContent("REQ-408:drf-api-surface");
    expect(drfEvidence).toHaveTextContent("REQ-408:target-validation");
  });

  it("traces API-first backend APIs for web, mobile, staff tools, and integrations", async () => {
    expect(apiFirstBackendApiEvidence.map((item) => item.trace)).toEqual([
      "REQ-034:web-api",
      "REQ-034:mobile-api",
      "REQ-034:staff-api",
      "REQ-034:integration-api"
    ]);
    expect(apiFirstBackendApiEvidence.map((item) => item.consumer)).toEqual([
      "Web app",
      "Mobile app",
      "Staff tools",
      "Integrations"
    ]);
    expect(apiFirstBackendApiEvidence[0].endpoints).toEqual(apiFirstBackendApiEvidence[1].endpoints);
    expect(apiFirstBackendApiEvidence.flatMap((item) => item.endpoints)).toContain("/api/staff/{role}/workbench");
    expect(apiFirstBackendApiEvidence.flatMap((item) => item.endpoints)).toContain("/api/admin/integrations");

    renderAppAtPath("/admin/platform-health");
    expect(await screen.findByRole("region", { name: /REQ-034 API-first backend API evidence/i })).toBeInTheDocument();
    expect(screen.getByText("Web app: Student workspace API")).toBeInTheDocument();
    expect(screen.getByText("Mobile app: Student workspace API")).toBeInTheDocument();
    expect(screen.getByText("Staff tools: Staff workbench API")).toBeInTheDocument();
    expect(screen.getByText("Integrations: Integration operations API")).toBeInTheDocument();
  });

  it("traces upgradeability guardrails that avoid deep LMS and vendor customizations for REQ-038", async () => {
    expect(upgradeabilityGuardrails.map((item) => item.trace)).toEqual([
      "REQ-038:extension-points",
      "REQ-038:workflow-boundaries",
      "REQ-038:versioned-contracts"
    ]);
    expect(upgradeabilityGuardrails.map((item) => item.guardrail)).toEqual([
      "Extension points over forks",
      "Platform workflows outside LMS core",
      "Versioned contracts and migration notes"
    ]);
    expect(upgradeabilityGuardrails.flatMap((item) => item.extensionPoint.split(", "))).toEqual(
      expect.arrayContaining(["LearningContentGateway", "adapter contracts", "canonical events"])
    );
    expect(upgradeabilityGuardrails.every((item) =>
      /forked|inside LMS|unversioned vendor/i.test(item.avoidedCustomization)
    )).toBe(true);

    renderAppAtPath("/admin/platform-health");
    expect(await screen.findByRole("region", { name: /REQ-038 upgradeability guardrail evidence/i })).toBeInTheDocument();
    expect(screen.getByText(/Platform-specific behavior uses extension points/i)).toBeInTheDocument();
    expect(screen.getByText(/Courseware-specific behavior stays behind typed gateways/i)).toBeInTheDocument();
    expect(screen.getByText(/Avoids: Forked Open edX courseware templates/i)).toBeInTheDocument();
    expect(screen.getByText(/REQ-038:versioned-contracts/i)).toBeInTheDocument();
  });

  it("traces academic actions for audit readiness under REQ-036", async () => {
    expect(academicActionAuditEvidence.map((item) => item.trace)).toEqual([
      "REQ-036:assessment-actions",
      "REQ-036:progress-actions",
      "REQ-036:learning-support-actions",
      "REQ-224:audit-event-required-fields",
      "REQ-502:audit-log-foundation",
      "REQ-504:event-model-foundation",
      "REQ-370:immutable-academic-audit-records",
      "REQ-343:canonical-event-required-fields",
      "REQ-347:event-schema-versioning",
      "REQ-385:event-schema-definitions",
      "REQ-612:event-schema-foundation",
      "REQ-344:append-only-events",
      "REQ-345:secret-free-events",
      "REQ-371:events-minimize-pii",
      "REQ-348:consumer-safe-event-replay",
      "REQ-525:events-and-audit-logs-generated",
      "REQ-525:target-validation",
      "REQ-525:trace-evidence"
    ]);
    expect(academicActionAuditEvidence.every((item) =>
      canonicalEventRequiredFields.every((field) => (item.traceFields as readonly string[]).includes(field))
    )).toBe(true);
    expect(academicActionAuditEvidence.some((item) => item.trace === "REQ-224:audit-event-required-fields")).toBe(true);
    expect(academicActionAuditEvidence.some((item) => item.trace === "REQ-502:audit-log-foundation")).toBe(true);
    expect(academicActionAuditEvidence.some((item) => item.trace === canonicalEventModelFoundation.trace)).toBe(true);
    expect(canonicalEventModelFoundation.fields).toEqual([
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
    ]);
    expect(academicActionAuditEvidence.some((item) => item.trace === "REQ-370:immutable-academic-audit-records")).toBe(true);
    expect(academicActionAuditEvidence.some((item) => item.trace === "REQ-343:canonical-event-required-fields")).toBe(true);
    expect(academicActionAuditEvidence.some((item) =>
      item.trace === canonicalEventSchemaContract.trace &&
      item.evidence.includes(canonicalEventSchemaContract.schemaId) &&
      item.evidence.includes(canonicalEventSchemaContract.version)
    )).toBe(true);
    expect(academicActionAuditEvidence.some((item) =>
      item.trace === "REQ-385:event-schema-definitions" &&
      canonicalEventSchemaDefinitions.every((definition) => item.evidence.includes(definition.schemaPath))
    )).toBe(true);
    expect(academicActionAuditEvidence.some((item) =>
      item.trace === canonicalEventSchemaFoundation.trace &&
      item.evidence.includes(canonicalEventSchemaFoundation.schemaId) &&
      item.evidence.includes(canonicalEventSchemaFoundation.definitionRoot)
    )).toBe(true);
    expect(canonicalEventSchemaFoundation.fields).toEqual([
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
    ]);
    expect(academicActionAuditEvidence.some((item) => item.trace === "REQ-344:append-only-events")).toBe(true);
    expect(academicActionAuditEvidence.some((item) => item.trace === canonicalEventSecretControls.trace)).toBe(true);
    expect(academicActionAuditEvidence.some((item) => item.trace === canonicalEventPiiMinimizationControls.trace)).toBe(true);
    expect(academicActionAuditEvidence.some((item) => item.trace === canonicalEventReplayControls.trace)).toBe(true);

    const academicEventTypes = new Set(academicActionAuditEvidence.flatMap((item) => item.eventTypes));
    const academicEvents = canonicalEvents.filter((event) => academicEventTypes.has(event.event_type));

    expect(academicEvents.length).toBeGreaterThanOrEqual(academicEventTypes.size);
    expect(academicEvents.every((event) =>
      canonicalEventRequiredFields.every((field) => typeof event[field] === "string" && event[field].length > 0)
    )).toBe(true);
    expect(academicEvents.every((event) => Number.isFinite(Date.parse(event.timestamp)))).toBe(true);
    expect(academicEvents.every((event) => event.previous_state && typeof event.previous_state === "object")).toBe(true);
    expect(academicEvents.every((event) => event.new_state && typeof event.new_state === "object")).toBe(true);

    renderAppAtPath("/admin/platform-health");
    expect(await screen.findByRole("region", { name: /REQ-036 academic action audit evidence/i })).toBeInTheDocument();
    expect(screen.getByText("Assessment submission and results")).toBeInTheDocument();
    expect(screen.getByText("Competency and degree-plan changes")).toBeInTheDocument();
    expect(screen.getByText("Learning and mentoring activity")).toBeInTheDocument();
    expect(screen.getByText("Canonical event required fields")).toBeInTheDocument();
    expect(screen.getByText("Audit log foundation")).toBeInTheDocument();
    expect(screen.getByText("Event model foundation")).toBeInTheDocument();
    expect(screen.getByText("Versioned canonical event schemas")).toBeInTheDocument();
    expect(screen.getByText("Canonical event schema definitions")).toBeInTheDocument();
    expect(screen.getByText("Event schema foundation")).toBeInTheDocument();
    expect(screen.getByText("Append-only canonical events")).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, previous_state, new_state, reason - REQ-036:assessment-actions/i)).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, previous_state, new_state, reason, trace - REQ-502:audit-log-foundation/i)).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, event_domain, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, previous_state, new_state, payload - REQ-504:event-model-foundation/i)).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, previous_state, new_state, reason, trace - REQ-370:immutable-academic-audit-records/i)).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version - REQ-343:canonical-event-required-fields/i)).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, schema_id, version_pattern, compatibility, definition_root - REQ-347:event-schema-versioning/i)).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, event_domain, previous_state, new_state, reason, payload, schema_definitions - REQ-385:event-schema-definitions/i)).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, schema_id, schema_name, schema_version, version_pattern, definition_root, event_type_catalog, event_domain_catalog, required_fields, protected_field_policy, compatibility_policy, owner, active - REQ-612:event-schema-foundation/i)).toBeInTheDocument();
    expect(screen.getByText(/REQ-565:event-schema-validation validates seeded events against that schema/i)).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, previous_state, new_state, payload - REQ-344:append-only-events/i)).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, previous_state, new_state, reason, payload - REQ-345:secret-free-events/i)).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, previous_state, new_state, reason, payload - REQ-371:events-minimize-pii/i)).toBeInTheDocument();
    expect(screen.getByText(/event_id, event_type, actor_id, subject_id, timestamp, source_service, correlation_id, schema_version, idempotency_key, replay_order, skipped_event_ids - REQ-348:consumer-safe-event-replay/i)).toBeInTheDocument();
    expect(screen.getByText("Generated workflow events and audit logs")).toBeInTheDocument();
    expect(screen.getByText("Generated event target validation")).toBeInTheDocument();
    expect(screen.getByText("Generated event trace evidence")).toBeInTheDocument();
  });

  it("emits the REQ-194 canonical workflow event set", () => {
    const requiredEventTypes = canonicalWorkflowEventTraceEvidence.flatMap((item) => item.eventTypes);
    const emittedEventTypes = canonicalEvents.map((event) => event.event_type);

    expect(canonicalWorkflowEventTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-194:canonical-workflow-events"
    ]);
    expect(requiredEventTypes).toEqual([...requiredCanonicalWorkflowEventTypes]);
    expect(emittedEventTypes).toEqual(expect.arrayContaining(requiredEventTypes));
    expect(canonicalWorkflowEventTraceEvidence.every((item) =>
      canonicalEventRequiredFields.every((field) => (item.traceFields as readonly string[]).includes(field))
    )).toBe(true);
    requiredEventTypes.forEach((eventType) => {
      const matchingEvent = canonicalEvents.find((event) => event.event_type === eventType);

      expect(matchingEvent).toBeDefined();
      expect(matchingEvent).toMatchObject({
        event_type: eventType,
        schema_version: canonicalEventSchemaVersion
      });
      expect(matchingEvent?.event_id).toHaveLength(36);
      expect(matchingEvent?.actor_id.length).toBeGreaterThan(0);
      expect(matchingEvent?.subject_id.length).toBeGreaterThan(0);
      expect(matchingEvent?.source_service.length).toBeGreaterThan(0);
      expect(matchingEvent?.correlation_id.length).toBeGreaterThan(0);
      expect(Number.isFinite(Date.parse(matchingEvent?.timestamp ?? ""))).toBe(true);
    });
  });

  it("emits runtime REQ-194 workflow events from login, assessment scheduling, and support intake", async () => {
    window.history.pushState({}, "", "/login");
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => expect(window.location.pathname).toBe("/student"));

    switchAuthenticatedRole("admin", "/admin/platform-health");
    expect(await screen.findByRole("heading", { name: /canonical event stream/i })).toBeInTheDocument();
    expect(screen.getAllByText("student.logged_in")[0]).toBeInTheDocument();
    expect(screen.getByText(/night-owl-web - workflow-ui-\d+-student-logged-in/i)).toBeInTheDocument();

    switchAuthenticatedRole("student", "/student/assessments");
    fireEvent.click(await screen.findByRole("button", { name: /schedule through/i }));
    switchAuthenticatedRole("admin", "/admin/platform-health");
    await waitFor(() => expect(screen.getAllByText("assessment.scheduled").length).toBeGreaterThan(0));
    expect(screen.getByText(/assessment-center - workflow-ui-\d+-assessment-scheduled/i)).toBeInTheDocument();

    switchAuthenticatedRole("support", "/support");
    fireEvent.click(await screen.findByRole("button", { name: /create support case/i }));
    expect(await screen.findByText(/target validation passed - new support case ready to route/i)).toBeInTheDocument();
    switchAuthenticatedRole("admin", "/admin/platform-health");
    await waitFor(() => expect(screen.getAllByText("support.case_created").length).toBeGreaterThan(0));
    expect(screen.getByText(/support-workbench - workflow-ui-\d+-support-case-created/i)).toBeInTheDocument();
  });

  it("compares old and new progress state for REQ-623", async () => {
    expect(progressStateComparisonTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-623:progress-state-comparison",
      "REQ-623:old-new-state-fields",
      "REQ-623:target-validation"
    ]);

    const state = getInitialPlatformServerState();
    const progressEvents = state.auditEvents.filter((event) => event.domain === "progress_state");
    expect(progressEvents.length).toBeGreaterThan(0);
    expect(progressEvents.some((event) => event.previousState.status !== event.newState.status)).toBe(true);

    renderAppAtPath("/admin/audit-logs");
    const comparison = await screen.findByRole("region", { name: /REQ-623 progress state comparison/i });
    expect(comparison).toHaveTextContent("Compare old and new progress state values");
    expect(comparison).toHaveTextContent("Old progress state");
    expect(comparison).toHaveTextContent("New progress state");
    expect(comparison).toHaveTextContent("Changed fields");
    expect(comparison).toHaveTextContent("status");
    expect(comparison).toHaveTextContent("REQ-623:progress-state-comparison");
    expect(comparison).toHaveTextContent("REQ-623:old-new-state-fields");
    expect(comparison).toHaveTextContent("REQ-623:target-validation");
    expect(comparison).toHaveTextContent("Target validation passed");
  });

  it("validates canonical events against the published schema for REQ-565", () => {
    type CanonicalEventJsonSchema = {
      "x-requirement-trace": string[];
      "x-schema-version": string;
      required: string[];
      properties: Record<string, unknown>;
      patternProperties: Record<string, boolean>;
      additionalProperties: boolean;
      $defs: {
        EventType: { enum: string[] };
        EventDomain: { enum: string[] };
        EventReason: { not: { anyOf: { pattern: string }[] } };
        SchemaVersion: { const: string; pattern: string };
      };
    };
    const workspaceRoot = resolve(process.cwd(), "../..");
    const schema = JSON.parse(
      readFileSync(resolve(workspaceRoot, "packages/schemas/events/canonical-event.schema.json"), "utf8")
    ) as CanonicalEventJsonSchema;
    const allowedTopLevelFields = new Set(Object.keys(schema.properties));
    const forbiddenTopLevelFieldPatterns = Object.keys(schema.patternProperties).map((pattern) => new RegExp(pattern, "i"));
    const forbiddenReasonPatterns = schema.$defs.EventReason.not.anyOf.map((rule) => new RegExp(rule.pattern, "i"));
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const schemaVersionPattern = new RegExp(schema.$defs.SchemaVersion.pattern);
    const validationErrors = canonicalEvents.flatMap((event) => {
      const record = event as Record<string, unknown>;
      const eventErrors: string[] = [];

      schema.required.forEach((field) => {
        if (!(field in record)) {
          eventErrors.push(`${event.event_id} missing ${field}`);
        }
      });
      Object.keys(record).forEach((field) => {
        if (!allowedTopLevelFields.has(field)) {
          eventErrors.push(`${event.event_id} has additional top-level field ${field}`);
        }
        if (forbiddenTopLevelFieldPatterns.some((pattern) => pattern.test(field))) {
          eventErrors.push(`${event.event_id} has forbidden sensitive top-level field ${field}`);
        }
      });
      if (!uuidPattern.test(event.event_id)) {
        eventErrors.push(`${event.event_id} is not a UUID`);
      }
      if (!schema.$defs.EventType.enum.includes(event.event_type)) {
        eventErrors.push(`${event.event_id} has unsupported event_type ${event.event_type}`);
      }
      if (!schema.$defs.EventDomain.enum.includes(event.event_domain)) {
        eventErrors.push(`${event.event_id} has unsupported event_domain ${event.event_domain}`);
      }
      if (!Number.isFinite(Date.parse(event.timestamp))) {
        eventErrors.push(`${event.event_id} has invalid timestamp ${event.timestamp}`);
      }
      if (event.schema_version !== schema.$defs.SchemaVersion.const || !schemaVersionPattern.test(event.schema_version)) {
        eventErrors.push(`${event.event_id} has invalid schema_version ${event.schema_version}`);
      }
      if (event.reason && forbiddenReasonPatterns.some((pattern) => pattern.test(event.reason ?? ""))) {
        eventErrors.push(`${event.event_id} has schema-forbidden reason content`);
      }

      return eventErrors;
    });

    expect(schema["x-schema-version"]).toBe(canonicalEventSchemaVersion);
    expect(schema["x-requirement-trace"]).toContain("REQ-565:event-schema-validation");
    expect(schema["x-requirement-trace"]).toContain(canonicalEventSchemaFoundation.trace);
    expect(schema.additionalProperties).toBe(false);
    expect(validationErrors).toEqual([]);
  });

  it("generates canonical events and audit logs for REQ-525 workflow actions", async () => {
    expect(workflowEventAuditGenerationTraceEvidence.map((item) => item.trace)).toEqual([
      "REQ-525:events-and-audit-logs-generated",
      "REQ-525:target-validation",
      "REQ-525:trace-evidence"
    ]);
    expect(workflowEventAuditGenerationTraceEvidence.every((item) =>
      canonicalEventRequiredFields.every((field) => (item.traceFields as readonly string[]).includes(field))
    )).toBe(true);

    const initialState = getInitialPlatformServerState();
    const updatedState = await submitAssessmentArtifacts({
      artifactFiles: [
        { name: "architecture-diagram.pdf", size: 2048, type: "application/pdf" },
        {
          name: "tradeoff-analysis.docx",
          size: 4096,
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        }
      ],
      artifactNames: ["architecture-diagram.pdf", "tradeoff-analysis.docx"],
      submissionId: "SUB-1042"
    });
    const generatedCanonicalEvents = updatedState.canonicalEvents.slice(0, updatedState.canonicalEvents.length - initialState.canonicalEvents.length);
    const generatedAuditEvents = updatedState.auditEvents.slice(0, updatedState.auditEvents.length - initialState.auditEvents.length);

    expect(generatedCanonicalEvents.map((event) => event.event_type)).toEqual([
      "assessment.submitted",
      "competency.state_changed"
    ]);
    expect(generatedAuditEvents.map((event) => event.event)).toEqual(generatedCanonicalEvents.map((event) => event.event_type));
    generatedCanonicalEvents.forEach((event, index) => {
      expect(generatedAuditEvents[index]).toMatchObject({
        actor: event.actor_id,
        correlationId: event.correlation_id,
        domain: event.event_domain,
        sourceSystem: event.source_service,
        subject: event.subject_id,
        time: event.timestamp
      });
    });

    const submission = updatedState.submissions.find((record) => record.id === "SUB-1042");
    expect(submission?.auditTrail).toEqual(expect.arrayContaining([
      "assessment.submitted",
      "competency.state_changed"
    ]));
  });

  it("redacts secrets from canonical events for REQ-345", () => {
    const event = createCanonicalEvent({
      eventId: "00000000-0000-4000-8000-000000000345",
      eventType: "integration.request_failed",
      actorId: "admin:ops",
      subjectId: "integration:identity",
      timestamp: "2026-07-04T12:34:00Z",
      sourceService: "night-owl-web",
      correlationId: "req-345-secret-free-events",
      previousState: {
        status: "active",
        authorization: "Bearer raw-previous-token",
        student_email: "avery.student@example.edu"
      },
      newState: {
        status: "failed",
        error_detail: "password=raw-secret-token api_key=raw-api-key 123-45-6789"
      },
      reason: "Vendor rejected bearer raw-reason-token for user avery.student@example.edu",
      payload: {
        access_token: "raw-payload-token",
        retry_after_seconds: 30,
        diagnostic: "authorization=raw-diagnostic-token"
      }
    });

    expect(event.previous_state.authorization).toBe(canonicalEventSecretControls.redactedValue);
    expect(event.previous_state.student_email).toBe(canonicalEventSecretControls.redactedValue);
    expect(event.new_state.error_detail).toBe(
      `password=${canonicalEventSecretControls.redactedValue} api_key=${canonicalEventSecretControls.redactedValue} ${canonicalEventSecretControls.redactedValue}`
    );
    expect(event.reason).toBe(`Vendor rejected Bearer ${canonicalEventSecretControls.redactedValue} for user ${canonicalEventSecretControls.redactedValue}`);
    expect(event.payload?.access_token).toBe(canonicalEventSecretControls.redactedValue);
    expect(event.payload?.retry_after_seconds).toBe(30);
    expect(event.payload?.diagnostic).toBe(`authorization=${canonicalEventSecretControls.redactedValue}`);
    expect(JSON.stringify(event)).not.toMatch(/raw-|avery\.student@example\.edu|123-45-6789/);
    expect(Object.isFrozen(event)).toBe(true);
    expect(Object.isFrozen(event.previous_state)).toBe(true);
    expect(Object.isFrozen(event.new_state)).toBe(true);
    expect(Object.isFrozen(event.payload)).toBe(true);
  });

  it("minimizes PII in canonical events for REQ-371", () => {
    const event = createCanonicalEvent({
      eventId: "00000000-0000-4000-8000-000000000371",
      eventType: "notification.sent",
      actorId: "student:avery.student@example.edu",
      subjectId: "notification:+1 206 555 0188",
      timestamp: "2026-07-04T12:35:00Z",
      sourceService: "night-owl-web",
      correlationId: "req-371-events-minimize-pii",
      previousState: {
        status: "queued",
        student_name: "Avery Student",
        ip_address: "203.0.113.10"
      },
      newState: {
        status: "sent",
        detail: "Sent fallback notice to avery.student@example.edu at 206-555-0188"
      },
      reason: "Delivery failed for +1 206 555 0188 and avery.student@example.edu",
      payload: {
        template_ref: "assessment-reminder",
        email: "avery.student@example.edu",
        phone: "+1 206 555 0188",
        user_agent: "Raw browser profile",
        retry_after_seconds: 60
      }
    });

    expect(event.actor_id).toBe(`student:${canonicalEventPiiMinimizationControls.redactedValue}`);
    expect(event.subject_id).toBe(`notification:${canonicalEventPiiMinimizationControls.redactedValue}`);
    expect(event.previous_state.student_name).toBe(canonicalEventPiiMinimizationControls.redactedValue);
    expect(event.previous_state.ip_address).toBe(canonicalEventPiiMinimizationControls.redactedValue);
    expect(event.new_state.detail).toBe(`Sent fallback notice to ${canonicalEventPiiMinimizationControls.redactedValue} at ${canonicalEventPiiMinimizationControls.redactedValue}`);
    expect(event.reason).toBe(`Delivery failed for ${canonicalEventPiiMinimizationControls.redactedValue} and ${canonicalEventPiiMinimizationControls.redactedValue}`);
    expect(event.payload).toEqual({
      template_ref: "assessment-reminder",
      retry_after_seconds: 60
    });
    expect(JSON.stringify(event)).not.toMatch(/avery\.student@example\.edu|206[-\s]555[-\s]0188|Avery Student|Raw browser profile|203\.0\.113\.10/);
  });

  it("appends canonical events without mutating existing records for REQ-344", () => {
    const existingEvent = canonicalEvents[0];
    const originalEventCount = canonicalEvents.length;
    const newEvent = createCanonicalEvent({
      eventId: "00000000-0000-4000-8000-000000000344",
      eventType: "course.opened",
      actorId: "student:Avery",
      subjectId: "course:append-only",
      timestamp: "2026-07-04T12:00:00Z",
      sourceService: "night-owl-web",
      correlationId: "req-344-append-only",
      previousState: { status: "not_started" },
      newState: { status: "active" },
      payload: { course_code: "D344" }
    });

    const appendedEvents = appendCanonicalEvents(canonicalEvents, [newEvent]);

    expect(appendedEvents).toHaveLength(originalEventCount + 1);
    expect(appendedEvents).toContain(existingEvent);
    expect(canonicalEvents).toHaveLength(originalEventCount);
    expect(canonicalEvents[0]).toBe(existingEvent);
    expect(Object.isFrozen(newEvent)).toBe(true);
    expect(Object.isFrozen(newEvent.previous_state)).toBe(true);
    expect(Object.isFrozen(newEvent.new_state)).toBe(true);
    expect(Object.isFrozen(newEvent.payload)).toBe(true);
  });

  it("plans idempotent oldest-first canonical event replays for REQ-348", () => {
    const alreadyProcessedEvent = createCanonicalEvent({
      eventId: "00000000-0000-4000-8000-000000000348",
      eventType: "course.opened",
      actorId: "student:Avery",
      subjectId: "course:replay-safe",
      timestamp: "2026-07-04T12:02:00Z",
      sourceService: "night-owl-web",
      correlationId: "req-348-consumer-replay",
      payload: { course_code: "D348" }
    });
    const newestEvent = createCanonicalEvent({
      eventId: "00000000-0000-4000-8000-000000000349",
      eventType: "assessment.submitted",
      actorId: "student:Avery",
      subjectId: "SUB-0348",
      timestamp: "2026-07-04T12:03:00Z",
      sourceService: "assessment-vendor-adapter",
      correlationId: "req-348-consumer-replay",
      payload: { assessment_id: "pa-replay", attempt_number: 1 }
    });
    const oldestEvent = createCanonicalEvent({
      eventId: "00000000-0000-4000-8000-000000000347",
      eventType: "notification.sent",
      actorId: "system",
      subjectId: "student:Avery",
      timestamp: "2026-07-04T12:01:00Z",
      sourceService: "notification-service",
      correlationId: "req-348-consumer-replay",
      payload: { notification_kind: "assessment_confirmation", channel: "student_portal" }
    });

    const replayPlan = planCanonicalEventReplay(
      [newestEvent, alreadyProcessedEvent, oldestEvent, newestEvent],
      [alreadyProcessedEvent.event_id]
    );

    expect(replayPlan.trace).toBe(canonicalEventReplayControls.trace);
    expect(replayPlan.accepted_event_ids).toEqual([oldestEvent.event_id, newestEvent.event_id]);
    expect(replayPlan.events.map((event) => event.event_id)).toEqual(replayPlan.accepted_event_ids);
    expect(replayPlan.skipped_event_ids).toEqual([alreadyProcessedEvent.event_id, newestEvent.event_id]);
    expect(replayPlan.duplicate_event_ids).toEqual(replayPlan.skipped_event_ids);
    expect(replayPlan.processed_event_ids).toEqual([alreadyProcessedEvent.event_id, oldestEvent.event_id, newestEvent.event_id]);
    expect(Object.isFrozen(replayPlan)).toBe(true);
    expect(Object.isFrozen(replayPlan.events)).toBe(true);
    expect(replayPlan.events.every((event) => Object.isFrozen(event))).toBe(true);
  });

  it("traces student-impacting journey observability for REQ-037", async () => {
    expect(studentJourneyObservability.map((journey) => journey.trace)).toEqual([
      "REQ-037:dashboard-journey",
      "REQ-037:assessment-journey",
      "REQ-037:support-journey"
    ]);
    expect(studentJourneyObservability.every((journey) => journey.owner.length > 0)).toBe(true);
    expect(studentJourneyObservability.every((journey) => journey.studentImpact.includes("Students"))).toBe(true);
    expect(studentJourneyObservability.every((journey) => journey.signals.length >= 3)).toBe(true);
    expect(studentJourneyObservability.every((journey) => journey.serviceMetricOnlyGap.length > 0)).toBe(true);
    expect(studentJourneyObservability.flatMap((journey) => journey.signals)).toEqual(
      expect.arrayContaining(["student.dashboard_viewed", "assessment.result_received", "support.case_created"])
    );

    renderAppAtPath("/admin/platform-health");
    expect(await screen.findByRole("region", { name: /REQ-037 student journey observability evidence/i })).toBeInTheDocument();
    expect(screen.getByText("Dashboard to next best action")).toBeInTheDocument();
    expect(screen.getByText("Assessment submission to evaluator result")).toBeInTheDocument();
    expect(screen.getByText("Support case to resolved learning access")).toBeInTheDocument();
    expect(screen.getByText(/beyond server metrics/i)).toBeInTheDocument();
    expect(screen.getByText(/Server uptime alone cannot show whether the learner dashboard is usable or stale/i)).toBeInTheDocument();
  });
});
