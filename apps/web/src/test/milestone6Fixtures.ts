import type {
  AssessmentAttempt,
  AssessmentList,
  EvaluationQueue,
  EvaluationSubmission
} from "@/api/contracts"

export const assessmentListFixture: AssessmentList = {
  count: 1,
  items: [
    {
      assessment_type: "Performance",
      competency_keys: ["SEED-DATA-001"],
      course_code: "D567",
      course_id: 21,
      id: 31,
      latest_attempt: { attempt_number: 1, id: 41, state: "eligible" },
      title: "Seed Data Validation Check"
    }
  ]
}

export const eligibleAttemptFixture: AssessmentAttempt = {
  assessment_id: 31,
  assessment_title: "Seed Data Validation Check",
  attempt_number: 1,
  competency_state: null,
  course_code: "D567",
  course_id: 21,
  feedback_summary: null,
  id: 41,
  latest_submission: null,
  normalized_score: null,
  notification_state: null,
  result_recorded_at: null,
  result_status: "",
  state: "eligible"
}

export const processingAttemptFixture: AssessmentAttempt = {
  ...eligibleAttemptFixture,
  latest_submission: {
    artifacts: [
      {
        byte_size: 2048,
        content_type: "text/plain",
        display_name: "evidence.txt",
        id: "ff16f4a4-6fa7-4eca-87b2-04b256b0fbd7",
        state: "verified"
      }
    ],
    id: 51,
    processing_state: "completed",
    state: "submitted",
    submitted_at: "2026-07-17T18:00:00Z",
    version_number: 1
  },
  state: "scoring"
}

export const resultAttemptFixture: AssessmentAttempt = {
  ...processingAttemptFixture,
  competency_state: "demonstrated",
  feedback_summary: "The evidence clearly demonstrates the required competency.",
  normalized_score: "94.00",
  notification_state: "delivered",
  result_recorded_at: "2026-07-17T18:15:00Z",
  result_status: "passed",
  state: "passed"
}

export const evaluationQueueFixture: EvaluationQueue = {
  count: 1,
  items: [
    {
      artifact_count: 1,
      assessment_title: "Seed Data Validation Check",
      course_code: "D567",
      decision_outcome: null,
      evidence_id: 61,
      source_ref: "submission:51",
      state: "under_review",
      student_ref: "student:Avery",
      submission_id: 51,
      updated_at: "2026-07-17T18:03:00Z"
    }
  ]
}

export const evaluationSubmissionFixture: EvaluationSubmission = {
  artifacts: [
    {
      byte_size: 2048,
      content_type: "text/plain",
      display_name: "evidence.txt",
      download_url: "/api/v1/assessment-artifacts/ff16f4a4-6fa7-4eca-87b2-04b256b0fbd7",
      id: "ff16f4a4-6fa7-4eca-87b2-04b256b0fbd7"
    }
  ],
  assessment_title: "Seed Data Validation Check",
  course_code: "D567",
  decision_outcome: null,
  decision_score: null,
  evidence_id: 61,
  feedback: null,
  rubric: [
    {
      description: "Evidence demonstrates the required competency.",
      key: "evidence-quality",
      label: "Evidence quality"
    }
  ],
  state: "under_review",
  student_ref: "student:Avery",
  submission_id: 51
}

export const decidedEvaluationFixture: EvaluationSubmission = {
  ...evaluationSubmissionFixture,
  decision_outcome: "passed",
  decision_score: "91.00",
  feedback: "The submitted evidence meets the complete rubric.",
  state: "demonstrated"
}
