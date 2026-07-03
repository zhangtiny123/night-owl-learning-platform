export type CompletionState = "not_started" | "in_progress" | "completed";

export type LearningResource = {
  id: string;
  providerResourceKey: string;
  title: string;
  type: "Reading" | "Lab" | "Video" | "Rubric" | "Practice";
  url: string;
  completion: CompletionState;
};

export type LearningUnit = {
  id: string;
  title: string;
  completion: CompletionState;
  resources: LearningResource[];
};

export type CourseSection = {
  id: string;
  title: string;
  completion: CompletionState;
  units: LearningUnit[];
};

export type CourseOutline = {
  courseId: string;
  providerId: "open-edx" | "third-party-tools";
  providerName: string;
  providerType: "LMS" | "Learning tool";
  providerCourseKey: string;
  launchUrl: string;
  sections: CourseSection[];
};

export type LearningContentGateway = {
  domain: "learning";
  getCourseOutline: (courseId: string) => CourseOutline;
  listProviders: () => Pick<CourseOutline, "providerId" | "providerName" | "providerType">[];
};

const openEdxCourseware: Record<string, CourseOutline> = {
  "cloud-architecture": {
    courseId: "cloud-architecture",
    providerId: "open-edx",
    providerName: "Open edX",
    providerType: "LMS",
    providerCourseKey: "course-v1:WGU+D338+2026_T2",
    launchUrl: "https://openedx.example.edu/courses/course-v1:WGU+D338+2026_T2/course/",
    sections: [
      {
        id: "resilient-workloads",
        title: "Resilient workloads",
        completion: "completed",
        units: [
          {
            id: "cloud-resilience",
            title: "Fault domains and recovery objectives",
            completion: "completed",
            resources: [
              { id: "resilience-reading", providerResourceKey: "block-v1:WGU+D338+2026_T2+type@html+block@resilience-reading", title: "Architecture resilience guide", type: "Reading", url: "https://openedx.example.edu/xblock/resilience-reading", completion: "completed" },
              { id: "resilience-lab", providerResourceKey: "block-v1:WGU+D338+2026_T2+type@vertical+block@resilience-lab", title: "Multi-zone design lab", type: "Lab", url: "https://openedx.example.edu/xblock/resilience-lab", completion: "completed" }
            ]
          }
        ]
      },
      {
        id: "managed-services",
        title: "Managed service selection",
        completion: "in_progress",
        units: [
          {
            id: "service-tradeoffs",
            title: "Cost, reliability, and operations tradeoffs",
            completion: "in_progress",
            resources: [
              { id: "service-video", providerResourceKey: "block-v1:WGU+D338+2026_T2+type@video+block@service-video", title: "Managed service decision patterns", type: "Video", url: "https://openedx.example.edu/xblock/service-video", completion: "completed" },
              { id: "architecture-rubric", providerResourceKey: "block-v1:WGU+D338+2026_T2+type@html+block@architecture-rubric", title: "Architecture assessment rubric", type: "Rubric", url: "https://openedx.example.edu/xblock/architecture-rubric", completion: "in_progress" }
            ]
          }
        ]
      }
    ]
  },
  "linux-foundations": {
    courseId: "linux-foundations",
    providerId: "open-edx",
    providerName: "Open edX",
    providerType: "LMS",
    providerCourseKey: "course-v1:WGU+D281+2026_T2",
    launchUrl: "https://openedx.example.edu/courses/course-v1:WGU+D281+2026_T2/course/",
    sections: [
      {
        id: "linux-shell",
        title: "Shell workflows",
        completion: "in_progress",
        units: [
          {
            id: "users-services",
            title: "Users, permissions, and services",
            completion: "in_progress",
            resources: [
              { id: "shell-practice", providerResourceKey: "block-v1:WGU+D281+2026_T2+type@problem+block@shell-practice", title: "Command-line practice set", type: "Practice", url: "https://openedx.example.edu/xblock/shell-practice", completion: "in_progress" },
              { id: "systemd-lab", providerResourceKey: "block-v1:WGU+D281+2026_T2+type@vertical+block@systemd-lab", title: "Service configuration lab", type: "Lab", url: "https://openedx.example.edu/xblock/systemd-lab", completion: "not_started" }
            ]
          }
        ]
      }
    ]
  },
  security: {
    courseId: "security",
    providerId: "third-party-tools",
    providerName: "Cloud Security Lab Tool",
    providerType: "Learning tool",
    providerCourseKey: "tool-course:cloud-security-lab:D320",
    launchUrl: "https://tools.example/launch/cloud-security-lab/D320",
    sections: [
      {
        id: "cloud-risk",
        title: "Cloud risk controls",
        completion: "not_started",
        units: [
          {
            id: "least-privilege",
            title: "Least privilege and incident monitoring",
            completion: "not_started",
            resources: [
              { id: "iam-reading", providerResourceKey: "tool-resource:cloud-security-lab:iam-reading", title: "Identity and access control guide", type: "Reading", url: "https://tools.example/resource/iam-reading", completion: "not_started" },
              { id: "incident-scenario", providerResourceKey: "tool-resource:cloud-security-lab:incident-scenario", title: "Incident response scenario", type: "Practice", url: "https://tools.example/resource/incident-scenario", completion: "not_started" }
            ]
          }
        ]
      }
    ]
  }
};

const providers: Pick<CourseOutline, "providerId" | "providerName" | "providerType">[] = [
  { providerId: "open-edx", providerName: "Open edX", providerType: "LMS" },
  { providerId: "third-party-tools", providerName: "Cloud Security Lab Tool", providerType: "Learning tool" }
];

export const normalizedLearningContentGateway: LearningContentGateway = {
  domain: "learning",
  getCourseOutline(courseId) {
    return openEdxCourseware[courseId] ?? {
      courseId,
      providerId: "open-edx",
      providerName: "Open edX",
      providerType: "LMS",
      providerCourseKey: `course-v1:WGU+${courseId}+2026_T2`,
      launchUrl: `https://openedx.example.edu/courses/${courseId}/course/`,
      sections: []
    };
  },
  listProviders() {
    return providers.map((provider) => ({ ...provider }));
  }
};

export const courseContentProviderTraceEvidence = [
  {
    capability: "Normalized course-content API",
    evidence: "Course outlines expose the same course, section, unit, resource, completion, launch, provider, and provider-key fields for every learning provider.",
    trace: "REQ-074:normalized-course-content-api"
  },
  {
    capability: "Multiple learning providers",
    evidence: "Courseware and external learning-tool content both resolve through the learning content boundary without changing the student course workspace.",
    trace: "REQ-074:multiple-provider-content"
  }
];

export const portalImplementationDetailTraceEvidence = [
  {
    capability: "Provider-neutral portal labels",
    evidence: "The student course workspace renders learning-source labels and course-material actions instead of LMS names, provider identifiers, provider course keys, or resource keys.",
    trace: "REQ-075:provider-neutral-portal"
  },
  {
    capability: "Internal details stay behind boundaries",
    evidence: "Provider identity, launch URLs, and provider resource keys remain available in the normalized content gateway for integrations without being printed directly in portal learning-resource UI.",
    trace: "REQ-075:internal-details-hidden"
  }
];

export const learningContentGatewayTraceEvidence = [
  {
    capability: "Learning content gateway screen",
    evidence: "The student content gateway lists current courses with provider-neutral learning-source labels, launch readiness, section counts, unit counts, resource counts, and course-workspace actions.",
    trace: "REQ-076:learning-content-gateway-screen"
  },
  {
    capability: "Gateway-backed course access",
    evidence: "Gateway course rows are resolved from the normalized learning content boundary before routing learners into the selected course workspace.",
    trace: "REQ-076:gateway-backed-course-access"
  }
];
