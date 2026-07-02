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
    target: "Upload artifacts",
    courseId: "cloud-architecture"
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
    assessmentStatus: "Submitted" as AssessmentStatus,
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
    assessmentStatus: "Eligible" as AssessmentStatus,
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
    assessmentStatus: "In Review" as AssessmentStatus,
    lastActivity: "Waiting on prerequisite evidence",
    competencies: ["Apply least privilege", "Assess cloud risk", "Monitor incidents"]
  }
];

export const degreePlan = [
  { id: "network-security", course: "Network and Security Foundations", status: "Completed", credits: 3 },
  { id: "linux-foundations", course: "Linux Foundations", status: "Active", credits: 3 },
  { id: "cloud-architecture", course: "Cloud Architecture", status: "Ready for Assessment", credits: 4 },
  { id: "security", course: "Managing Cloud Security", status: "Blocked", credits: 3, blocker: "Complete Linux Foundations" },
  { id: "cloud-operations", course: "Cloud Deployment and Operations", status: "Eligible", credits: 4 }
];

export const blockers = [
  {
    id: "security-prereq",
    title: "Prerequisite evidence required",
    course: "Managing Cloud Security",
    detail: "Complete the Linux Foundations shell workflow evidence before the security task can advance.",
    owner: "Student",
    severity: "Blocked"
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

export const analyticsHealth = {
  state: "degraded",
  summary: "Learning activity is current. Readiness predictions are delayed while the analytics adapter retries."
};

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
  { event: "auth.login", actor: "student:Avery", subject: "session:current", time: "2026-07-02T13:48:00Z" },
  { event: "course.opened", actor: "student:Avery", subject: "course:cloud-architecture", time: "2026-07-02T14:00:00Z" },
  { event: "learning_unit.started", actor: "student:Avery", subject: "unit:cloud-resilience", time: "2026-07-02T14:02:00Z" },
  { event: "learning_unit.completed", actor: "student:Avery", subject: "unit:cloud-resilience", time: "2026-07-02T14:10:00Z" },
  { event: "resource.viewed", actor: "student:Avery", subject: "resource:architecture-rubric", time: "2026-07-02T14:11:00Z" },
  { event: "assessment.scheduled", actor: "student:Avery", subject: "assessment:oa-linux", time: "2026-07-02T14:11:30Z" },
  { event: "assessment.submitted", actor: "student:Avery", subject: "SUB-1042", time: "2026-07-02T14:12:00Z" },
  { event: "assessment.resulted", actor: "evaluator:Priya", subject: "assessment:linux-practice", time: "2026-07-02T14:12:30Z" },
  { event: "competency.state_changed", actor: "system", subject: "cloud.resilience", time: "2026-07-02T14:13:00Z" },
  { event: "mentor.interaction_created", actor: "mentor:Morgan", subject: "student:Avery", time: "2026-07-01T18:30:00Z" },
  { event: "support_case.created", actor: "student:Avery", subject: "case:assessment-access", time: "2026-07-01T19:04:00Z" }
];
