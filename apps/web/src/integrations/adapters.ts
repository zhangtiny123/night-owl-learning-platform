import type { CourseOutline } from "../data/learningContentGateway";

export type IntegrationDomain = "learning" | "tooling" | "assessment" | "proctoring" | "crm" | "sis" | "support";
export type IntegrationStatus = "Healthy" | "Degraded" | "Mock adapter";

export type VendorFailureLog = {
  adapterId: string;
  event: "integration.request_failed";
  statusCode: number;
  reason: string;
  safeRequestRef: string;
};

export type IntegrationMetrics = {
  apiLatencyMs: number;
  errorRatePercent: number;
  queueDepth: number;
  eventLagSeconds: number;
  vendorFailures24h: number;
  assessmentResultIngestionLatencySeconds: number;
  dashboardLoadTimeMs: number;
  contentLaunchFailures24h: number;
};

export type LearningLmsAdapter = {
  domain: "learning";
  getCourseOutline: (courseId: string) => CourseOutline;
};

export type ThirdPartyToolAdapter = {
  domain: "tooling";
  launchTool: (toolId: string, studentRef: string) => { launchUrl: string; toolSessionId: string };
};

export type AssessmentAdapter = {
  domain: "assessment";
  scheduleAssessment: (assessmentId: string, studentRef: string) => { sessionId: string; status: "scheduled" };
  submitAssessment: (submissionId: string) => { status: "submitted" };
};

export type ProctoringAdapter = {
  domain: "proctoring";
  createSession: (assessmentId: string, studentRef: string) => { sessionId: string; launchUrl: string };
};

export type SalesforceAdapter = {
  domain: "crm";
  createStudentInteraction: (studentRef: string, topic: string) => { interactionId: string };
};

export type SisAdapter = {
  domain: "sis";
  getEnrollment: (studentRef: string) => { program: string; status: "active" | "inactive" };
};

export type SupportAdapter = {
  domain: "support";
  createCase: (studentRef: string, topic: string) => { caseId: string; status: "open" };
};

export type VendorAdapter =
  | LearningLmsAdapter
  | ThirdPartyToolAdapter
  | AssessmentAdapter
  | ProctoringAdapter
  | SalesforceAdapter
  | SisAdapter
  | SupportAdapter;

export type IntegrationBoundary = {
  id: string;
  name: string;
  vendor: "Open edX" | "Third-party tool" | "Assessment vendor" | "Proctoring vendor" | "Salesforce/contact-center" | "SIS";
  domain: IntegrationDomain;
  status: IntegrationStatus;
  detail: string;
  adapter: VendorAdapter;
  metrics: IntegrationMetrics;
  lastFailure?: VendorFailureLog;
};

const baselineMetrics: IntegrationMetrics = {
  apiLatencyMs: 180,
  errorRatePercent: 0.1,
  queueDepth: 4,
  eventLagSeconds: 12,
  vendorFailures24h: 0,
  assessmentResultIngestionLatencySeconds: 45,
  dashboardLoadTimeMs: 720,
  contentLaunchFailures24h: 0
};

export function createMockIntegrationBoundaries(learningAdapter: LearningLmsAdapter): IntegrationBoundary[] {
  return [
    {
      id: "open-edx",
      name: "Open edX",
      vendor: "Open edX",
      domain: "learning",
      status: "Mock adapter",
      detail: "Course outlines, unit starts, completions, resources, and launch URLs are normalized behind the LMS boundary.",
      adapter: learningAdapter,
      metrics: { ...baselineMetrics, apiLatencyMs: 145, eventLagSeconds: 8 }
    },
    {
      id: "third-party-tools",
      name: "Third-party tools",
      vendor: "Third-party tool",
      domain: "tooling",
      status: "Mock adapter",
      detail: "LTI-style tool launches are isolated behind a launch adapter with normalized session references.",
      adapter: {
        domain: "tooling",
        launchTool: (toolId) => ({ launchUrl: `https://tools.example/launch/${toolId}`, toolSessionId: `tool-${toolId}` })
      },
      metrics: { ...baselineMetrics, apiLatencyMs: 160, contentLaunchFailures24h: 1 }
    },
    {
      id: "assessment-vendor",
      name: "Assessment",
      vendor: "Assessment vendor",
      domain: "assessment",
      status: "Mock adapter",
      detail: "Scheduling, submissions, and result ingestion are isolated behind an assessment adapter.",
      adapter: {
        domain: "assessment",
        scheduleAssessment: (assessmentId) => ({ sessionId: `assessment-${assessmentId}`, status: "scheduled" }),
        submitAssessment: () => ({ status: "submitted" })
      },
      metrics: { ...baselineMetrics, assessmentResultIngestionLatencySeconds: 38 }
    },
    {
      id: "proctoring",
      name: "Proctoring",
      vendor: "Proctoring vendor",
      domain: "proctoring",
      status: "Mock adapter",
      detail: "Proctoring sessions are created through a vendor-neutral session API.",
      adapter: {
        domain: "proctoring",
        createSession: (assessmentId) => ({ sessionId: `proctor-${assessmentId}`, launchUrl: "https://proctoring.example/session" })
      },
      metrics: { ...baselineMetrics, apiLatencyMs: 220, vendorFailures24h: 1 },
      lastFailure: {
        adapterId: "proctoring",
        event: "integration.request_failed",
        statusCode: 503,
        reason: "Vendor unavailable",
        safeRequestRef: "request:f1c3d8"
      }
    },
    {
      id: "salesforce",
      name: "Salesforce/contact-center",
      vendor: "Salesforce/contact-center",
      domain: "crm",
      status: "Mock adapter",
      detail: "Mentor, contact-center, and student-service interactions are written through the CRM adapter.",
      adapter: {
        domain: "crm",
        createStudentInteraction: () => ({ interactionId: "crm-interaction-1042" })
      },
      metrics: { ...baselineMetrics, apiLatencyMs: 190 }
    },
    {
      id: "sis",
      name: "SIS",
      vendor: "SIS",
      domain: "sis",
      status: "Mock adapter",
      detail: "Enrollment and program facts are read through a student information system boundary.",
      adapter: {
        domain: "sis",
        getEnrollment: () => ({ program: "B.S. Cloud Computing", status: "active" })
      },
      metrics: { ...baselineMetrics, queueDepth: 1 }
    },
    {
      id: "contact-center",
      name: "Contact center",
      vendor: "Salesforce/contact-center",
      domain: "support",
      status: "Mock adapter",
      detail: "Contact-center case creation and status updates are isolated behind a support adapter.",
      adapter: {
        domain: "support",
        createCase: () => ({ caseId: "CASE-312", status: "open" })
      },
      metrics: { ...baselineMetrics, apiLatencyMs: 170 }
    }
  ];
}
