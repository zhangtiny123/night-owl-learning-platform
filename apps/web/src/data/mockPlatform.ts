export type CourseStatus =
  | "Active"
  | "Ready for Assessment"
  | "Completed"
  | "Blocked"
  | "Planned"
  | "Remaining";

export type DegreePlanStatus = "Completed" | "Active" | "Planned" | "Blocked" | "Remaining";

export type AssessmentStatus =
  | "Eligible"
  | "Scheduled"
  | "Submitted"
  | "In Review"
  | "Passed"
  | "Revision Needed";

export type AssessmentSubmissionStatus =
  | "Eligible"
  | "Ready for Evaluation"
  | "In Review"
  | "Passed"
  | "Revision Needed";

export type RubricCriterionStatus = "Exceeds" | "Meets" | "Approaching" | "Not Evident";

export type RubricCriterion = {
  id: string;
  label: string;
  competency: string;
  score: number;
  maxScore: number;
  status: RubricCriterionStatus;
  feedback: string;
};

export type AssessmentSubmission = {
  id: string;
  assessmentId: string;
  studentName: string;
  courseId: string;
  course: string;
  type: "Objective" | "Performance";
  status: AssessmentSubmissionStatus;
  eligibility: string;
  assignedEvaluator: string;
  submittedAt: string;
  artifacts: string[];
  rubric: string;
  rubricCriteria: RubricCriterion[];
  coachingReport?: {
    summary: string;
    strengths: string[];
    nextSteps: string[];
  };
  competencyEvidence: {
    competency: string;
    state: "Ready" | "Under Review" | "Demonstrated" | "Revision Needed";
    source: string;
  }[];
  courseState: "Ready for Assessment" | "Assessment in Progress" | "Completed";
  auditTrail: string[];
};

export const student = {
  name: "Avery Johnson",
  program: "B.S. Cloud Computing",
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
    overview: "Apply cloud design patterns to build resilient workloads and document architecture tradeoffs.",
    nextActions: ["Review evaluator rubric", "Upload final architecture diagram", "Message instructor with rubric questions"],
    instructorContacts: ["Dr. Elena Park, Course Instructor", "Cloud faculty group chat"],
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
    overview: "Build command-line fluency for Linux administration, services, and troubleshooting workflows.",
    nextActions: ["Finish shell workflow lab", "Take readiness quiz", "Schedule objective assessment"],
    instructorContacts: ["Prof. Nia Brooks, Course Instructor", "Linux lab support queue"],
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
    overview: "Use cloud security controls to evaluate risk, apply least privilege, and monitor incidents.",
    nextActions: ["Complete Linux prerequisite evidence", "Review security scenario guide", "Ask mentor to clear blocker"],
    instructorContacts: ["Dr. Mateo Singh, Course Instructor", "Security assessment support"],
    competencies: ["Apply least privilege", "Assess cloud risk", "Monitor incidents"]
  }
];

export const degreePlan = [
  { id: "network-security", course: "Network and Security Foundations", status: "Completed" as DegreePlanStatus, credits: 3, term: "Completed" },
  { id: "linux-foundations", course: "Linux Foundations", status: "Active" as DegreePlanStatus, credits: 3, term: "Current term" },
  { id: "cloud-architecture", course: "Cloud Architecture", status: "Active" as DegreePlanStatus, credits: 4, term: "Current term" },
  { id: "security", course: "Managing Cloud Security", status: "Blocked" as DegreePlanStatus, credits: 3, term: "Current term", blocker: "Complete Linux Foundations" },
  { id: "cloud-operations", course: "Cloud Deployment and Operations", status: "Planned" as DegreePlanStatus, credits: 4, term: "Next term" },
  { id: "data-management", course: "Data Management Foundations", status: "Remaining" as DegreePlanStatus, credits: 3, term: "Unscheduled" }
];

export const supportResources = [
  { label: "Assigned mentor", detail: `${student.mentor}, ${student.mentorAvailability}`, channel: "Schedule mentor call" },
  { label: "Assessment support", detail: "Eligibility, scheduling, and submission questions", channel: "Open assessment help" },
  { label: "Technical support", detail: "Login, lab, browser, and courseware issues", channel: "Start support case" },
  { label: "Accessibility resources", detail: "Accommodation requests and accessible learning materials", channel: "Request accommodation" },
  { label: "Library resources", detail: "Research help, databases, and citation guidance", channel: "Open library" },
  { label: "Student services", detail: "General advising, records, and policy support", channel: "Contact services" }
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

export const assessmentAttempts = [
  { course: "Cloud Architecture", attempt: "Performance assessment", status: "Submitted", submittedAt: "2026-07-02" },
  { course: "Linux Foundations", attempt: "Objective assessment", status: "Eligible", submittedAt: "Not scheduled" },
  { course: "Managing Cloud Security", attempt: "Performance assessment", status: "Blocked", submittedAt: "Waiting on prerequisite" }
];

export const supportCases = [
  { id: "CASE-312", topic: "Assessment access", status: "Open", owner: "Assessment support" },
  { id: "CASE-287", topic: "Linux lab connection", status: "Resolved", owner: "Technical support" }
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
    submittedAt: "2026-07-02 10:12 AM ET",
    artifacts: ["architecture-diagram.pdf", "tradeoff-analysis.docx"],
    rubric: "Architecture design task",
    rubricCriteria: [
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
    ],
    coachingReport: {
      summary: "Evaluator feedback is available for the Cloud Architecture performance task.",
      strengths: ["Resilient architecture pattern is clearly justified", "Managed service selection is appropriate"],
      nextSteps: ["Clarify data-tier failure modes", "Link each tradeoff to a rubric requirement"]
    },
    competencyEvidence: [
      { competency: "Design resilient workloads", state: "Under Review", source: "SUB-1042" },
      { competency: "Select managed services", state: "Under Review", source: "SUB-1042" },
      { competency: "Document tradeoffs", state: "Ready", source: "SUB-1042" }
    ],
    courseState: "Assessment in Progress",
    auditTrail: ["assessment.submitted", "assessment.eligibility_decided", "competency.evidence_received"]
  }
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

export const platformEvents = [
  { event: "course.added", actor: "mentor:Morgan", subject: "course:linux-foundations", time: "2026-06-01T14:00:00Z" },
  { event: "course.completed", actor: "system", subject: "course:network-security", time: "2026-05-28T20:30:00Z" },
  { event: "plan.changed", actor: "mentor:Morgan", subject: "student:Avery", time: "2026-06-20T17:10:00Z" },
  { event: "acceleration.requested", actor: "student:Avery", subject: "course:cloud-operations", time: "2026-07-02T15:00:00Z" }
];
