import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";

const principal = {
  actor_id: "student:Avery",
  permissions: ["learning:read"],
  role: "student",
  subject: "student-subject"
};

const dashboard = {
  degree_plan: {
    active: true,
    id: 10,
    items: [
      {
        blocker_reason: "",
        code: "D101",
        description: "Course description",
        id: 21,
        status: "in_progress",
        term_label: "Term 1",
        title: "Systems Foundations"
      },
      {
        blocker_reason: "",
        code: "D102",
        description: "Course description",
        id: 22,
        status: "completed",
        term_label: "Term 1",
        title: "Data Foundations"
      }
    ],
    program_code: "BSCS",
    program_title: "Bachelor of Science, Computer Science"
  },
  next_action: {
    href: "/student/courses/21",
    kind: "continue_course",
    label: "Continue D101"
  },
  progress: { completed_courses: 1, completion_percent: 50, total_courses: 2 },
  student: {
    display_name: "Avery Johnson",
    external_ref: "student:Avery",
    program_code: "BSCS",
    program_title: "Bachelor of Science, Computer Science"
  }
};

async function fulfillV1(route: Route, data: unknown) {
  await route.fulfill({
    body: JSON.stringify({ api_version: "v1", data }),
    contentType: "application/json",
    headers: { "X-API-Version": "v1" },
    status: 200
  });
}

async function installAuthenticatedApi(page: Page) {
  await page.addInitScript(() => {
    window.sessionStorage.setItem("night-owl.oidc.session.v1", JSON.stringify({
      accessToken: "browser-access-token",
      expiresAt: Date.now() + 300_000,
      refreshToken: "browser-refresh-token",
      tokenType: "Bearer"
    }));
  });
  await page.route("**/*", async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === "/api/v1/me") {
      await fulfillV1(route, principal);
      return;
    }
    if (pathname === "/api/v1/me/dashboard") {
      await fulfillV1(route, dashboard);
      return;
    }
    await route.continue();
  });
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

test("verified student data survives reload and legacy remains an explicit boundary", async ({ page }) => {
  await installAuthenticatedApi(page);

  await page.goto("/student");
  const dashboardHeading = page.getByRole("heading", { name: /welcome back, avery/i });
  await expect(dashboardHeading).toBeVisible();
  await expect(dashboardHeading).toBeFocused();
  await expect(page.getByText("D101 · Systems Foundations")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Program completion" })).toHaveAttribute("aria-valuenow", "50");
  await expectNoSeriousAccessibilityViolations(page);

  await page.reload();
  await expect(page.getByRole("heading", { name: /welcome back, avery/i })).toBeVisible();
  await expect(page.getByText("D102 · Data Foundations")).toBeVisible();

  await page.getByRole("link", { exact: true, name: "Legacy preview" }).click();
  await expect(page).toHaveURL(/\/legacy\/student$/);
  await expect(page.getByText(/this generated workflow is retained for reference/i)).toBeVisible();
  await expect(page.getByRole("heading", { exact: true, name: "Legacy preview" })).toBeFocused();
  await expect(page.getByRole("link", { name: /return to the rescued workspace/i })).toBeVisible();

  await page.goto("/legacy/admin");
  await expect(page).toHaveURL(/\/forbidden$/);
  await expect(page.getByRole("heading", { name: /workspace is not available/i })).toBeVisible();
});

test("mobile navigation is compact and keeps the overview route owned", async ({ page }) => {
  await installAuthenticatedApi(page);
  await page.setViewportSize({ height: 844, width: 390 });
  await page.goto("/student");

  await expect(page.getByRole("heading", { name: /welcome back, avery/i })).toBeVisible();
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  const navigation = page.getByRole("navigation", { name: "Student workspace" });
  await expect(navigation.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
  await expect(navigation.getByRole("link", { name: "Legacy preview" })).toBeVisible();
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
