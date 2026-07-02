export type CourseStatus =
  | "Active"
  | "Ready for Assessment"
  | "Completed"
  | "Blocked"
  | "Eligible";

export type AssessmentStatus =
  | "Eligible"
  | "Scheduled"
  | "Submitted"
  | "In Review"
  | "Passed"
  | "Revision Needed";

export const student = {
  name: "Avery Johnson",
  program: "B.S. Cloud Computing",
  termStart: "2026-06-01",
  termEnd: "2026-11-30",
  completedCourses: 21,
  activeCourses: 3,
  remainingCourses: 9,
  mentor: "Morgan Lee",
  nextAction: {
    label: "Submit performance assessment",
    detail: "Cloud Architecture task is ready for evaluator review.",
    target: "Upload artifacts"
  }
};

export const courses = [
  {
    id: "cloud-architecture",
    code: "D338",
    title: "Cloud Architecture",
    status: "Ready for Assessment" as CourseStatus,
    progress: 82,
    readiness: 91,
    lastActivity: "Learning unit completed today",
    competencies: ["Design resilient workloads", "Select managed services", "Document tradeoffs"]
  },
  {
    id: "linux-foundations",
    code: "D281",
    title: "Linux Foundations",
    status: "Active" as CourseStatus,
    progress: 46,
    readiness: 58,
    lastActivity: "Practice lab started yesterday",
    competencies: ["Manage users", "Configure services", "Troubleshoot shell workflows"]
  },
  {
    id: "security",
    code: "D320",
    title: "Managing Cloud Security",
    status: "Blocked" as CourseStatus,
    progress: 12,
    readiness: 21,
    lastActivity: "Waiting on prerequisite evidence",
    competencies: ["Apply least privilege", "Assess cloud risk", "Monitor incidents"]
  }
];

export const degreePlan = [
  { course: "Network and Security Foundations", status: "Completed", credits: 3 },
  { course: "Linux Foundations", status: "Active", credits: 3 },
  { course: "Cloud Architecture", status: "Ready for Assessment", credits: 4 },
  { course: "Managing Cloud Security", status: "Blocked", credits: 3, blocker: "Complete Linux Foundations" },
  { course: "Cloud Deployment and Operations", status: "Eligible", credits: 4 }
];

export const assessments = [
  {
    id: "oa-linux",
    course: "Linux Foundations",
    type: "Objective",
    status: "Eligible" as AssessmentStatus,
    eligibility: "Pre-assessment completed",
    action: "Schedule"
  },
  {
    id: "pa-cloud",
    course: "Cloud Architecture",
    type: "Performance",
    status: "Submitted" as AssessmentStatus,
    eligibility: "Artifacts uploaded",
    action: "View submission"
  },
  {
    id: "pa-security",
    course: "Managing Cloud Security",
    type: "Performance",
    status: "In Review" as AssessmentStatus,
    eligibility: "Evaluator assigned",
    action: "View timeline"
  }
];

export const mentorRoster = [
  { name: "Avery Johnson", risk: "On track", pace: "Ahead by 8 days", blocker: "None" },
  { name: "Sam Rivera", risk: "Needs outreach", pace: "Behind by 11 days", blocker: "Assessment retake approval" },
  { name: "Taylor Kim", risk: "Blocked", pace: "Behind by 19 days", blocker: "Inactive 9 days" }
];

export const evaluatorQueue = [
  { id: "SUB-1042", course: "Cloud Architecture", age: "2h", rubric: "Architecture design task", status: "Ready" },
  { id: "SUB-1041", course: "Data Management", age: "5h", rubric: "SQL performance task", status: "Quality review" }
];

export const auditEvents = [
  { event: "assessment.submitted", actor: "student:Avery", subject: "SUB-1042", time: "2026-07-02T14:12:00Z" },
  { event: "competency.state_changed", actor: "system", subject: "cloud.resilience", time: "2026-07-02T14:13:00Z" },
  { event: "mentor.student_contacted", actor: "mentor:Morgan", subject: "student:Avery", time: "2026-07-01T18:30:00Z" }
];
