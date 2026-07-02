export type CompletionState = "not_started" | "in_progress" | "completed";

export type LearningResource = {
  id: string;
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
  providerCourseKey: string;
  launchUrl: string;
  sections: CourseSection[];
};

export type LearningContentGateway = {
  domain: "learning";
  getCourseOutline: (courseId: string) => CourseOutline;
};

const openEdxCourseware: Record<string, CourseOutline> = {
  "cloud-architecture": {
    courseId: "cloud-architecture",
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
              { id: "resilience-reading", title: "Architecture resilience guide", type: "Reading", url: "https://openedx.example.edu/xblock/resilience-reading", completion: "completed" },
              { id: "resilience-lab", title: "Multi-zone design lab", type: "Lab", url: "https://openedx.example.edu/xblock/resilience-lab", completion: "completed" }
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
              { id: "service-video", title: "Managed service decision patterns", type: "Video", url: "https://openedx.example.edu/xblock/service-video", completion: "completed" },
              { id: "architecture-rubric", title: "Architecture assessment rubric", type: "Rubric", url: "https://openedx.example.edu/xblock/architecture-rubric", completion: "in_progress" }
            ]
          }
        ]
      }
    ]
  },
  "linux-foundations": {
    courseId: "linux-foundations",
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
              { id: "shell-practice", title: "Command-line practice set", type: "Practice", url: "https://openedx.example.edu/xblock/shell-practice", completion: "in_progress" },
              { id: "systemd-lab", title: "Service configuration lab", type: "Lab", url: "https://openedx.example.edu/xblock/systemd-lab", completion: "not_started" }
            ]
          }
        ]
      }
    ]
  },
  security: {
    courseId: "security",
    providerCourseKey: "course-v1:WGU+D320+2026_T2",
    launchUrl: "https://openedx.example.edu/courses/course-v1:WGU+D320+2026_T2/course/",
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
              { id: "iam-reading", title: "Identity and access control guide", type: "Reading", url: "https://openedx.example.edu/xblock/iam-reading", completion: "not_started" },
              { id: "incident-scenario", title: "Incident response scenario", type: "Practice", url: "https://openedx.example.edu/xblock/incident-scenario", completion: "not_started" }
            ]
          }
        ]
      }
    ]
  }
};

export const openEdxLearningContentGateway: LearningContentGateway = {
  domain: "learning",
  getCourseOutline(courseId) {
    return openEdxCourseware[courseId] ?? {
      courseId,
      providerCourseKey: `course-v1:WGU+${courseId}+2026_T2`,
      launchUrl: `https://openedx.example.edu/courses/${courseId}/course/`,
      sections: []
    };
  }
};
