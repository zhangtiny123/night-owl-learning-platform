import type { CourseWorkspace, StudentLearningContext, StudentMastery } from "@/api/contracts";

export const learningContextFixture: StudentLearningContext = {
  academic_context: {
    academic_standing: "good",
    effective_term_id: "2026-T2",
    enrollment_status: "active"
  },
  courses: [{
    blocker_reason: "",
    code: "D567",
    description: "Validate resilient seed-data workflows.",
    id: 21,
    status: "active",
    term_label: "Term 2",
    title: "Seed Data Validation"
  }],
  provider: { id: "school-sis", message: null, stale: false, status: "available" }
};

const competency = {
  key: "seed.validation",
  plain_language: "Validate repeatable learning data.",
  title: "Seed data validation"
};

export const courseWorkspaceFixture: CourseWorkspace = {
  course: {
    assessments: [{ assessment_type: "performance", id: 31, title: "Validation check" }],
    code: "D567",
    competencies: [competency],
    description: "Validate resilient seed-data workflows.",
    id: 21,
    learning_units: [{
      competencies: [competency],
      description: "Practice repeatable data loading.",
      key: "seed-data-loading",
      title: "Seed data loading"
    }],
    status: "active",
    term_label: "Term 2",
    title: "Seed Data Validation"
  },
  learning_units: [{
    competencies: [competency],
    description: "Practice repeatable data loading.",
    key: "seed-data-loading",
    resources: [{
      href: "/school-content/D567/seed-data-loading",
      id: "seed-data-loading-guide",
      resource_type: "practice",
      title: "Seed data loading practice"
    }],
    title: "Seed data loading"
  }],
  provider: { id: "school-lms", message: null, stale: false, status: "available" }
};

export const masteryFixture: StudentMastery = {
  count: 2,
  items: [{
    key: "seed.validation",
    proof: {
      correlation_id: "mastery-proof-1",
      demonstrated_at: "2026-07-17T12:00:00Z",
      evidence_hash: "a".repeat(64),
      evidence_id: 41,
      source_ref: "evidence:41",
      source_system: "night-owl"
    },
    state: "demonstrated",
    title: "Seed data validation"
  }, {
    key: "seed.recovery",
    proof: null,
    state: "learning",
    title: "Seed data recovery"
  }]
};
