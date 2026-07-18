export const mentorRosterFixture = {
  count: 1,
  items: [
    {
      active_course_code: "D567",
      active_course_title: "Seed Data Validation",
      assessment_state: "revision_needed",
      display_name: "Avery Johnson",
      last_activity_at: "2026-07-18T12:00:00Z",
      last_contact_at: "2026-07-17T15:00:00Z",
      program_name: "Seeded B.S. Cloud Computing",
      risk_level: "high",
      risk_reasons: ["The latest assessment needs revision or was not passed."],
      student_id: 1,
      student_ref: "student:Avery"
    }
  ],
  queue_count: 1
} as const

export const mentorStudentFixture = {
  courses: [
    {
      code: "D567",
      id: 56702,
      status: "active",
      term_label: "Demo term",
      title: "Seed Data Validation"
    }
  ],
  student: mentorRosterFixture.items[0]
} as const

export const mentorInteractionsFixture = {
  count: 1,
  items: [
    {
      channel: "internal",
      delivery_status: "recorded",
      id: 21,
      interaction_type: "check_in",
      mentor_name: "Morgan Lee",
      note: "Reviewed the assessment recovery plan privately.",
      occurred_at: "2026-07-17T15:00:00Z",
      student_id: 1,
      student_summary: "",
      visibility: "mentor_private"
    }
  ]
} as const

export const sharedSupportFixture = {
  count: 1,
  items: [
    {
      channel: "student_portal",
      delivery_status: "delivered",
      id: 22,
      interaction_type: "study_plan",
      mentor_name: "Morgan Lee",
      occurred_at: "2026-07-18T13:00:00Z",
      summary: "We agreed to revise the recovery assessment this week."
    }
  ]
} as const

export const platformHealthFixture = {
  checked_at: "2026-07-18T14:00:00Z",
  checks: [
    { name: "database", status: "up", status_code: null },
    { name: "cache", status: "up", status_code: null },
    { name: "school_systems", status: "up", status_code: 200 }
  ],
  event_delivery: {
    actionable: [
      {
        attempt_count: 2,
        event_id: "7a38a142-0316-4dfa-969b-c08c6d1cbe36",
        event_type: "integration.request_failed",
        last_error_code: "timeouterror",
        next_attempt_at: "2026-07-18T13:55:00Z",
        outbox_id: 71,
        replay_count: 0,
        state: "failed"
      }
    ],
    counts: { dead_lettered: 0, failed: 1, pending: 2, published: 18, publishing: 0 },
    status: "degraded"
  },
  status: "degraded"
} as const

export const auditFixture = {
  count: 1,
  items: [
    {
      action: "admin.action_recorded",
      actor_id: "admin:Alex",
      correlation_id: "m8-search-target",
      id: 91,
      new_state: { state: "published" },
      previous_state: { state: "failed" },
      reason: "Recovered the failed integration event.",
      source_system: "night-owl-operations",
      subject_id: "integration-outbox:71",
      timestamp: "2026-07-18T14:05:00Z"
    }
  ]
} as const
