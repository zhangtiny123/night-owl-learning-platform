import {
  assessmentSubmissions,
  auditEvents,
  canonicalEvents,
  type AssessmentSubmission
} from "./mockPlatform";
import {
  canonicalEventToAuditLog,
  createCanonicalEvent,
  type AuditLogEvent,
  type CanonicalEvent,
  type CanonicalEventType
} from "../events/canonicalEvents";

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

export type PlatformServerState = {
  accelerationRequests: AccelerationRequest[];
  auditEvents: AuditLogEvent[];
  canonicalEvents: CanonicalEvent[];
  submissions: AssessmentSubmission[];
};

export const platformServerStateQueryKey = ["platform-server-state"] as const;

const initialPlatformServerState: PlatformServerState = {
  accelerationRequests: [],
  auditEvents,
  canonicalEvents,
  submissions: assessmentSubmissions
};

let serverState = clonePlatformServerState(initialPlatformServerState);

function clonePlatformServerState(state: PlatformServerState): PlatformServerState {
  return {
    accelerationRequests: state.accelerationRequests.map((request) => ({ ...request })),
    auditEvents: state.auditEvents.map((event) => ({ ...event })),
    canonicalEvents: state.canonicalEvents.map((event) => ({ ...event })),
    submissions: state.submissions.map((submission) => ({
      ...submission,
      artifacts: [...submission.artifacts],
      auditTrail: [...submission.auditTrail],
      competencyEvidence: submission.competencyEvidence.map((evidence) => ({ ...evidence })),
      coachingReport: submission.coachingReport
        ? {
            ...submission.coachingReport,
            nextSteps: [...submission.coachingReport.nextSteps],
            strengths: [...submission.coachingReport.strengths]
          }
        : undefined,
      rubricCriteria: submission.rubricCriteria.map((criterion) => ({ ...criterion }))
    }))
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
    canonicalEvents: [...newCanonicalEvents, ...state.canonicalEvents]
  };
}

export async function fetchPlatformServerState() {
  return clonePlatformServerState(serverState);
}

export function getInitialPlatformServerState() {
  return clonePlatformServerState(initialPlatformServerState);
}

export async function submitAssessmentArtifacts(submissionId: string) {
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
              artifacts: Array.from(new Set([...record.artifacts, "implementation-evidence.zip"])),
              competencyEvidence: record.competencyEvidence.map((evidence) => ({ ...evidence, state: "Under Review" })),
              auditTrail: Array.from(new Set([...record.auditTrail, "assessment.submitted", "competency.state_changed"]))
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
  const request: AccelerationRequest = {
    id: `acceleration-${courseId}`,
    requestedCourseId: courseId,
    requestedCourse: courseId === "cloud-operations" ? "Cloud Deployment and Operations" : courseId,
    requestedTerm: "Current term acceleration",
    status: "Pending",
    student: "Avery Johnson",
    submittedAt: "2026-07-02 11:18 AM ET"
  };

  serverState = recordAuditEvents(
    {
      ...serverState,
      accelerationRequests: [
        request,
        ...serverState.accelerationRequests.filter((existingRequest) => existingRequest.requestedCourseId !== courseId)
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
      )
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

export async function finalizeAssessmentResult(submissionId: string) {
  serverState = recordAuditEvents(
    {
      ...serverState,
      submissions: serverState.submissions.map((record) =>
        record.id === submissionId
          ? {
              ...record,
              status: "Passed",
              courseState: "Completed",
              competencyEvidence: record.competencyEvidence.map((evidence) => ({ ...evidence, state: "Demonstrated" })),
              coachingReport: {
                summary: "Assessment result finalized. Competency evidence and course completion are now updated.",
                strengths: ["Architecture requirements are satisfied", "Operational tradeoffs are linked to business constraints"],
                nextSteps: ["Review the coaching report with your mentor", "Archive final artifacts for portfolio evidence"]
              },
              auditTrail: Array.from(
                new Set([...record.auditTrail, "assessment.result_received", "assessment.coaching_report_available", "competency.state_changed"])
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

export function optimisticallyRequestCourseAcceleration(state: PlatformServerState | undefined, courseId: string) {
  const currentState = state ?? clonePlatformServerState(initialPlatformServerState);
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
