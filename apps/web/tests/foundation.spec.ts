import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";
import type { CourseWorkspace, StudentLearningContext } from "../src/api/contracts";

const principal = {
  actor_id: "student:Avery",
  permissions: ["learning:read"],
  role: "student",
  subject: "student-subject"
};

const course = {
  blocker_reason: "",
  code: "D567",
  description: "Validate resilient seed-data workflows.",
  id: 21,
  status: "active",
  term_label: "Term 2",
  title: "Seed Data Validation"
};

const competency = {
  key: "seed.validation",
  plain_language: "Validate repeatable learning data.",
  title: "Seed data validation"
};

const dashboard = {
  degree_plan: {
    active: true,
    id: 10,
    items: [course],
    program_code: "BSCS",
    program_title: "Bachelor of Science, Computer Science"
  },
  next_action: {
    href: "/student/courses/21",
    kind: "continue_course",
    label: "Continue D567"
  },
  progress: { completed_courses: 0, completion_percent: 0, total_courses: 1 },
  student: {
    display_name: "Avery Johnson",
    external_ref: "student:Avery",
    program_code: "BSCS",
    program_title: "Bachelor of Science, Computer Science"
  }
};

const learningContext: StudentLearningContext = {
  academic_context: {
    academic_standing: "good",
    effective_term_id: "2026-T2",
    enrollment_status: "active"
  },
  courses: [course],
  provider: { id: "school-sis", message: null, stale: false, status: "available" }
};

const courseDetail = {
  assessments: [{ assessment_type: "performance", id: 31, title: "Validation check" }],
  code: course.code,
  competencies: [competency],
  description: course.description,
  id: course.id,
  learning_units: [{
    competencies: [competency],
    description: "Practice repeatable data loading.",
    key: "seed-data-loading",
    title: "Seed data loading"
  }],
  status: course.status,
  term_label: course.term_label,
  title: course.title
};

const workspace: CourseWorkspace = {
  course: courseDetail,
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

const mastery = {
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

type AuthenticatedApiOptions = {
  context?: StudentLearningContext;
  courseWorkspace?: CourseWorkspace;
  failLearningContextAfterFirst?: boolean;
};

async function fulfillV1(route: Route, data: unknown) {
  await route.fulfill({
    body: JSON.stringify({ api_version: "v1", data }),
    contentType: "application/json",
    headers: { "X-API-Version": "v1" },
    status: 200
  });
}

async function fulfillCourseNotFound(route: Route) {
  await route.fulfill({
    body: JSON.stringify({
      api_version: "v1",
      error: { code: "not_found", message: "Course workspace was not found." }
    }),
    contentType: "application/json",
    headers: { "X-API-Version": "v1" },
    status: 404
  });
}

async function fulfillServiceUnavailable(route: Route) {
  await route.fulfill({
    body: JSON.stringify({
      api_version: "v1",
      error: { code: "service_unavailable", message: "Learning context is temporarily unavailable." }
    }),
    contentType: "application/json",
    headers: { "X-API-Version": "v1" },
    status: 503
  });
}

async function installAuthenticatedApi(page: Page, options: AuthenticatedApiOptions = {}) {
  let learningContextRequests = 0;
  await page.addInitScript(() => {
    window.sessionStorage.setItem("night-owl.oidc.session.v1", JSON.stringify({
      accessToken: "browser-access-token",
      expiresAt: Date.now() + 300_000,
      refreshToken: "browser-refresh-token",
      tokenType: "Bearer"
    }));
  });
  await page.route("**/api/v1/**", async (route) => {
    expect(route.request().headers().authorization).toBe("Bearer browser-access-token");
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === "/api/v1/me") {
      await fulfillV1(route, principal);
      return;
    }
    if (pathname === "/api/v1/me/dashboard") {
      await fulfillV1(route, dashboard);
      return;
    }
    if (pathname === "/api/v1/me/learning-context") {
      learningContextRequests += 1;
      if (options.failLearningContextAfterFirst && learningContextRequests > 1) {
        await fulfillServiceUnavailable(route);
        return;
      }
      await fulfillV1(route, options.context ?? learningContext);
      return;
    }
    if (pathname === "/api/v1/me/mastery") {
      await fulfillV1(route, mastery);
      return;
    }
    const match = /^\/api\/v1\/courses\/(\d+)\/workspace$/.exec(pathname);
    if (match?.[1] === String(course.id)) {
      await fulfillV1(route, options.courseWorkspace ?? workspace);
      return;
    }
    if (match) {
      await fulfillCourseNotFound(route);
      return;
    }
    await route.abort("failed");
  });
  return { learningContextRequests: () => learningContextRequests };
}

async function expectNoSeriousAccessibilityViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations.filter((violation) => ["critical", "serious"].includes(violation.impact ?? ""));
  expect(blocking).toEqual([]);
}

test("anonymous sign-in is focused, accessible, and starts S256 PKCE", async ({ page }) => {
  await page.route("http://localhost:8082/realms/night-owl/.well-known/openid-configuration", async (route) => {
    await route.fulfill({
      body: JSON.stringify({
        authorization_endpoint: "http://localhost:8082/authorize",
        issuer: "http://localhost:8082/realms/night-owl",
        token_endpoint: "http://localhost:8082/token"
      }),
      contentType: "application/json",
      headers: { "Access-Control-Allow-Origin": "*" }
    });
  });
  await page.route("http://localhost:8082/authorize**", (route) => route.fulfill({ body: "Identity sign-in", contentType: "text/plain" }));

  await page.goto("/student");
  await expect(page).toHaveURL(/\/login\?returnTo=/);
  const loginHeading = page.getByRole("heading", { name: /your academic work/i });
  await expect(loginHeading).toBeVisible();
  await expect(loginHeading).toBeFocused();
  await expectNoSeriousAccessibilityViolations(page);

  await page.getByRole("button", { name: /^sign in$/i }).click();
  await expect(page).toHaveURL(/localhost:8082\/authorize/);
  const authorizationUrl = new URL(page.url());
  expect(authorizationUrl.searchParams.get("response_type")).toBe("code");
  expect(authorizationUrl.searchParams.get("code_challenge_method")).toBe("S256");
  expect(authorizationUrl.searchParams.get("code_challenge")?.length).toBeGreaterThan(30);
  expect(authorizationUrl.searchParams.get("state")?.length).toBeGreaterThan(30);
});

test("dashboard next action opens the rescued workspace and legacy stays explicit", async ({ page }) => {
  await installAuthenticatedApi(page);

  await page.goto("/student");
  const dashboardHeading = page.getByRole("heading", { name: /welcome back, avery/i });
  await expect(dashboardHeading).toBeVisible();
  await expect(dashboardHeading).toBeFocused();
  await expect(page.getByText("Continue D567")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Program completion" })).toHaveAttribute("aria-valuenow", "0");

  await page.getByRole("link", { exact: true, name: "Open course" }).click();
  await expect(page).toHaveURL(/\/student\/courses\/21$/);
  await expect(page.getByRole("heading", { name: "Seed Data Validation" })).toBeFocused();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Seed Data Validation" })).toBeVisible();
  await expectNoSeriousAccessibilityViolations(page);

  await page.getByRole("link", { exact: true, name: "Legacy preview" }).click();
  await expect(page).toHaveURL(/\/legacy\/student$/);
  await expect(page.getByText(/this generated workflow is retained for reference/i)).toBeVisible();
  await expect(page.getByRole("heading", { exact: true, name: "Legacy preview" })).toBeFocused();
  await expect(page.getByRole("link", { name: /return to the rescued workspace/i })).toBeVisible();

  await page.goto("/legacy/admin");
  await expect(page).toHaveURL(/\/forbidden$/);
  await expect(page.getByRole("heading", { name: /workspace is not available/i })).toBeVisible();
});

test("courses lead through an owned workspace and safe resource to progress", async ({ context, page }) => {
  await installAuthenticatedApi(page);
  await context.route("**/school-content/D567/seed-data-loading", async (route) => {
    await route.fulfill({
      body: "<!doctype html><html lang=\"en\"><body><main><h1>Seed data loading</h1></main></body></html>",
      contentType: "text/html",
      status: 200
    });
  });

  await page.goto("/student/courses");
  await expect(page.getByRole("heading", { exact: true, name: "Courses" })).toBeFocused();
  await expect(page.getByText("D567 · Seed Data Validation")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open course" })).toHaveCount(1);
  await expectNoSeriousAccessibilityViolations(page);

  await page.getByRole("link", { name: "Open course" }).click();
  await expect(page).toHaveURL(/\/student\/courses\/21$/);
  await expect(page.getByRole("heading", { name: "Seed Data Validation" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Learning path" })).toBeVisible();
  await expect(page.getByText("Seed data loading practice")).toBeVisible();
  await expectNoSeriousAccessibilityViolations(page);

  const resourceLink = page.getByRole("link", { name: /open next resource/i });
  await expect(resourceLink).toHaveAttribute("href", "/school-content/D567/seed-data-loading");
  const [resourcePage] = await Promise.all([page.waitForEvent("popup"), resourceLink.click()]);
  await expect(resourcePage).toHaveURL(/\/school-content\/D567\/seed-data-loading$/);
  await expect(resourcePage.getByRole("heading", { name: "Seed data loading" })).toBeVisible();
  await resourcePage.close();

  await page.getByRole("navigation", { name: "Student workspace" }).getByRole("link", { name: "Progress" }).click();
  await expect(page).toHaveURL(/\/student\/progress$/);
  await expect(page.getByRole("heading", { name: "Competency progress" })).toBeFocused();
  await expect(page.getByText("Seed data validation", { exact: true })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Competencies completed" })).toHaveAttribute("aria-valuenow", "50");
  await expectNoSeriousAccessibilityViolations(page);
});

test("SIS and LMS degradation keeps persisted learning truthful and usable", async ({ page }) => {
  const degradedContext = {
    ...learningContext,
    academic_context: { academic_standing: null, effective_term_id: null, enrollment_status: null },
    provider: {
      id: "school-sis" as const,
      message: "School enrollment verification is temporarily unavailable. Showing your persisted plan.",
      stale: false as const,
      status: "degraded" as const
    }
  };
  const degradedWorkspace = {
    ...workspace,
    learning_units: workspace.learning_units.map((unit) => ({ ...unit, resources: [] })),
    provider: {
      id: "school-lms" as const,
      message: "School learning resources are temporarily unavailable. Showing the persisted course outline.",
      stale: false as const,
      status: "degraded" as const
    }
  };
  await installAuthenticatedApi(page, { context: degradedContext, courseWorkspace: degradedWorkspace });

  await page.goto("/student/courses");
  await expect(page.getByRole("status", { name: "SIS data degraded" })).toContainText(/showing your persisted plan/i);
  await expect(page.getByText(/persisted-plan courses are awaiting current SIS enrollment verification/i)).toBeVisible();
  await expect(page.getByText("Temporarily unverified")).toHaveCount(3);
  await expect(page.getByText("D567 · Seed Data Validation")).toBeVisible();

  await page.getByRole("link", { name: "Open course" }).click();
  await expect(page.getByRole("status", { name: "LMS data degraded" })).toContainText(/showing the persisted course outline/i);
  await expect(page.getByText("Seed data loading", { exact: true })).toBeVisible();
  await expect(page.getByText(/no school-LMS resources are available/i)).toBeVisible();
  await expect(page.getByRole("link", { name: /open (?:next )?resource/i })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Progress" })).toBeVisible();
  await expectNoSeriousAccessibilityViolations(page);
});

test("healthy-empty and degraded-empty course lists make different truthful claims", async ({ page }) => {
  const emptyContext: StudentLearningContext = { ...learningContext, courses: [] };
  await installAuthenticatedApi(page, { context: emptyContext });

  await page.goto("/student/courses");
  await expect(page.getByRole("status", { name: "No current courses" })).toBeVisible();
  await expect(page.getByText(/the school record is available, but it does not include an active enrollment/i)).toBeVisible();
  await expect(page.getByRole("status", { name: "SIS data degraded" })).toHaveCount(0);

  await page.unroute("**/api/v1/**");
  const degradedEmptyContext: StudentLearningContext = {
    ...emptyContext,
    academic_context: { academic_standing: null, effective_term_id: null, enrollment_status: null },
    provider: {
      id: "school-sis",
      message: "School enrollment verification is temporarily unavailable. Showing your persisted plan.",
      stale: false,
      status: "degraded"
    }
  };
  await installAuthenticatedApi(page, { context: degradedEmptyContext });
  await page.reload();

  await expect(page.getByRole("status", { name: "SIS data degraded" })).toBeVisible();
  await expect(page.getByRole("status", { name: "No current courses" })).toBeVisible();
  await expect(page.getByText(/no persisted courses are currently assigned, and school enrollment verification is temporarily unavailable/i)).toBeVisible();
  await expect(page.getByText(/the school record is available/i)).toHaveCount(0);
});

test("a failed refresh retains the last validated course list", async ({ page }) => {
  const api = await installAuthenticatedApi(page, { failLearningContextAfterFirst: true });

  await page.goto("/student/courses");
  await expect(page.getByText("D567 · Seed Data Validation")).toBeVisible();
  expect(api.learningContextRequests()).toBe(1);

  await page.getByRole("button", { exact: true, name: "Refresh" }).click();
  const staleNotice = page.getByRole("status").filter({ hasText: "Showing the last loaded learning context" });
  await expect(staleNotice).toBeVisible({ timeout: 10_000 });
  await expect(staleNotice).toContainText("Your validated data was retained");
  await expect(page.getByText("D567 · Seed Data Validation")).toBeVisible();
  await expect(page).toHaveURL(/\/student\/courses$/);
  await expect.poll(api.learningContextRequests).toBeGreaterThan(1);
});

test("missing and unowned course identifiers share a non-enumerating 404", async ({ page }) => {
  await installAuthenticatedApi(page);

  await page.goto("/student/courses/999");
  const heading = page.getByRole("heading", { name: "Course workspace not found" });
  await expect(heading).toBeFocused();
  const genericMessage = page.getByText("This course is not available in your current owned learning context.");
  await expect(genericMessage).toBeVisible();
  await expect(page.locator("main")).not.toContainText("999");

  await page.goto("/student/courses/888");
  await expect(page.getByRole("heading", { name: "Course workspace not found" })).toBeFocused();
  await expect(genericMessage).toBeVisible();
  await expect(page.locator("main")).not.toContainText("888");
});

test("blocked courses expose the blocker without a false resource launch", async ({ page }) => {
  const blockedWorkspace = {
    ...workspace,
    course: { ...workspace.course, status: "blocked" }
  };
  await installAuthenticatedApi(page, { courseWorkspace: blockedWorkspace });

  await page.goto("/student/courses/21");
  await expect(page.getByRole("status")).toContainText("Course access is blocked");
  await expect(page.getByText("Available after the blocker clears")).toBeVisible();
  await expect(page.getByRole("link", { name: /open (?:next )?resource/i })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Refresh course" })).toBeVisible();
  await expectNoSeriousAccessibilityViolations(page);
});

test("compatibility redirects and mobile navigation stay in the rescued routes", async ({ page }) => {
  await installAuthenticatedApi(page);

  await page.goto("/student/learning");
  await expect(page).toHaveURL(/\/student\/courses$/);
  await expect(page.getByRole("heading", { exact: true, name: "Courses" })).toBeFocused();
  await page.goto("/student/degree-plan");
  await expect(page).toHaveURL(/\/student\/courses$/);
  await expect(page.getByRole("heading", { exact: true, name: "Courses" })).toBeFocused();

  await page.setViewportSize({ height: 844, width: 390 });
  await page.goto("/student/courses");

  await expect(page.getByRole("heading", { exact: true, name: "Courses" })).toBeVisible();
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  const navigation = page.getByRole("navigation", { name: "Student workspace" });
  await expect(navigation.getByRole("link", { name: "Overview" })).toBeVisible();
  await expect(navigation.getByRole("link", { name: "Courses" })).toHaveAttribute("aria-current", "page");
  await expect(navigation.getByRole("link", { name: "Progress" })).toBeVisible();
  await navigation.getByRole("link", { name: "Progress" }).click();
  await expect(page).toHaveURL(/\/student\/progress$/);
  await expect(page.getByRole("heading", { name: "Competency progress" })).toBeFocused();
  await expectNoSeriousAccessibilityViolations(page);
});

test("a rejected callback removes authorization parameters before showing the error", async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem("night-owl.oidc.transaction.v1", JSON.stringify({
      createdAt: Date.now(),
      returnTo: "/student",
      state: "expected-state",
      verifier: "v".repeat(64)
    }));
  });

  await page.goto("/auth/callback?code=authorization-code&state=wrong-state");

  await expect(page.getByRole("heading", { name: /could not complete sign-in/i })).toBeVisible();
  await expect(page).toHaveURL("/auth/callback");
  expect(page.url()).not.toMatch(/[?&](?:code|state|error)=/);
});
