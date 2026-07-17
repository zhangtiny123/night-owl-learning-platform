import { describe, expect, it } from "vitest";
import { courseWorkspaceEnvelopeSchema, dashboardEnvelopeSchema } from "./learningContracts";
import { courseWorkspaceFixture } from "@/test/milestone5Fixtures";

const dashboard = {
  degree_plan: {
    active: true,
    id: 10,
    items: [],
    program_code: "BSCS",
    program_title: "Computer Science"
  },
  next_action: {
    href: "/student/courses/21",
    kind: "continue_course",
    label: "Continue D567"
  },
  progress: { completed_courses: 0, completion_percent: 0, total_courses: 0 },
  student: {
    display_name: "Avery Johnson",
    external_ref: "student:Avery",
    program_code: "BSCS",
    program_title: "Computer Science"
  }
};

describe("frontend v1 response contracts", () => {
  it("accepts only owned integer course paths for dashboard next actions", () => {
    expect(dashboardEnvelopeSchema.safeParse({ api_version: "v1", data: dashboard }).success).toBe(true);
    expect(dashboardEnvelopeSchema.safeParse({
      api_version: "v1",
      data: { ...dashboard, next_action: { ...dashboard.next_action, href: "https://attacker.test/course" } }
    }).success).toBe(false);
    expect(dashboardEnvelopeSchema.safeParse({
      api_version: "v1",
      data: { ...dashboard, next_action: { ...dashboard.next_action, href: "/legacy/student" } }
    }).success).toBe(false);
    expect(dashboardEnvelopeSchema.safeParse({
      api_version: "v1",
      data: { ...dashboard, next_action: { ...dashboard.next_action, href: `/student/courses/${Number.MAX_SAFE_INTEGER}0` } }
    }).success).toBe(false);
  });

  it("rejects malformed, credentialed, traversing, or uncontrolled resource links", () => {
    expect(courseWorkspaceEnvelopeSchema.safeParse({ api_version: "v1", data: courseWorkspaceFixture }).success).toBe(true);
    for (const href of [
      "http://attacker.test/resource",
      "/school-content/../api/v1/me",
      "/school-content/D567/%252e%252e/api/v1/me",
      "/school-content/D567/%255c../api/v1/me",
      "/school-content/D567/guide?token=secret",
      "/school-content/D567/guide#private",
      "https://",
      "https://content.school.example/a b",
      "https://allowed.example@evil.example/resource"
    ]) {
      const unsafeWorkspace = structuredClone(courseWorkspaceFixture);
      unsafeWorkspace.learning_units[0].resources[0].href = href;
      expect(courseWorkspaceEnvelopeSchema.safeParse({ api_version: "v1", data: unsafeWorkspace }).success).toBe(false);
    }
  });
});
