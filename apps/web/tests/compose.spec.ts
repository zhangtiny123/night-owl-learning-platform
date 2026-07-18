import { expect, test } from "@playwright/test";

test("real Keycloak login completes the owned student learning slice and survives refresh", async ({ page }) => {
  test.setTimeout(60_000);
  const username = process.env.NIGHT_OWL_DEMO_USERNAME ?? "student.avery";
  const password = process.env.NIGHT_OWL_DEMO_PASSWORD ?? "NightOwl123!";

  await page.goto("/student");
  await expect(page).toHaveURL(/\/login\?returnTo=/);
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await expect(page).toHaveURL(
    /localhost:8082\/realms\/night-owl\/protocol\/openid-connect\/auth/,
    { timeout: 15_000 }
  );

  await page.getByRole("textbox", { name: "Username or email" }).fill(username);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  const dashboardResponse = page.waitForResponse((response) => (
    response.url().endsWith("/api/v1/me/dashboard") && response.status() === 200
  ));
  await page.getByRole("button", { name: "Sign In" }).click();

  await dashboardResponse;
  await expect(page).toHaveURL(/localhost:8080\/student$/);
  await expect(page.getByRole("heading", { name: /welcome back, avery/i })).toBeVisible();
  await expect(page.getByText("Seeded B.S. Cloud Computing")).toBeVisible();
  expect(page.url()).not.toMatch(/[?&](?:code|state|access_token)=/);

  const learningContextResponse = page.waitForResponse((response) => (
    response.url().endsWith("/api/v1/me/learning-context") && response.status() === 200
  ));
  await page.getByRole("navigation", { name: "Student workspace" }).getByRole("link", { name: "Courses" }).click();
  await learningContextResponse;
  await expect(page).toHaveURL(/localhost:8080\/student\/courses$/);
  await expect(page.getByRole("heading", { exact: true, name: "Courses" })).toBeVisible();
  await expect(page.getByText("D567 · Seed Data Validation")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open course" })).toHaveCount(1);

  const workspaceResponse = page.waitForResponse((response) => (
    /\/api\/v1\/courses\/\d+\/workspace$/.test(response.url()) && response.status() === 200
  ));
  const masteryResponse = page.waitForResponse((response) => (
    response.url().endsWith("/api/v1/me/mastery") && response.status() === 200
  ));
  await page.getByRole("link", { name: "Open course" }).click();
  await Promise.all([workspaceResponse, masteryResponse]);
  await expect(page).toHaveURL(/localhost:8080\/student\/courses\/56702$/);
  await expect(page.getByRole("heading", { name: "Seed Data Validation" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Learning path" })).toBeVisible();
  await expect(page.getByText("Seed data loading guide")).toBeVisible();

  const resourceLink = page.getByRole("link", { name: /open next resource/i });
  await expect(resourceLink).toHaveAttribute("href", "/school-content/D567/seed-data-loading");
  const [resourcePage] = await Promise.all([page.waitForEvent("popup"), resourceLink.click()]);
  await expect(resourcePage).toHaveURL(/localhost:8080\/school-content\/D567\/seed-data-loading$/);
  await expect(resourcePage.getByRole("heading", { name: "Seed data loading" })).toBeVisible();
  expect(new URL(resourcePage.url()).origin).toBe(new URL(page.url()).origin);
  await resourcePage.close();

  await page.getByRole("navigation", { name: "Student workspace" }).getByRole("link", { name: "Progress" }).click();
  await expect(page).toHaveURL(/localhost:8080\/student\/progress$/);
  await expect(page.getByRole("heading", { name: "Competency progress" })).toBeVisible();
  await expect(page.getByText("Load seed platform data")).toBeVisible();
  await expect(
    page
      .getByLabel("Active-plan competencies")
      .getByText(/^(Not started|Under review|Demonstrated)$/)
  ).toBeVisible();

  await page.evaluate(() => {
    const key = "night-owl.oidc.session.v1";
    const session = JSON.parse(window.sessionStorage.getItem(key) ?? "{}") as { expiresAt?: number };
    window.sessionStorage.setItem(key, JSON.stringify({ ...session, expiresAt: Date.now() - 1 }));
  });
  const refreshResponse = page.waitForResponse((response) => (
    response.url().endsWith("/protocol/openid-connect/token") && response.status() === 200
  ));
  const reloadProgressResponse = page.waitForResponse((response) => (
    response.url().endsWith("/api/v1/me/mastery") && response.status() === 200
  ));
  await page.reload();
  await Promise.all([refreshResponse, reloadProgressResponse]);
  await expect(page.getByRole("heading", { name: "Competency progress" })).toBeVisible();
  await expect(page.getByText("Load seed platform data")).toBeVisible();

  const browserStorage = await page.evaluate(() => ({
    localKeys: Object.keys(window.localStorage),
    hasSession: window.sessionStorage.getItem("night-owl.oidc.session.v1") !== null
  }));
  expect(browserStorage).toEqual({ hasSession: true, localKeys: [] });

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(
    /localhost:8082\/realms\/night-owl\/protocol\/openid-connect\/logout/,
    { timeout: 15_000 }
  );
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/localhost:8080\/login$/);
  await expect(page.getByRole("heading", { name: /your academic work/i })).toBeVisible();
  expect(await page.evaluate(() => window.sessionStorage.getItem("night-owl.oidc.session.v1"))).toBeNull();
});
