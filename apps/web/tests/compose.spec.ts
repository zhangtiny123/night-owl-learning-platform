import { expect, test } from "@playwright/test";

test("real Keycloak PKCE login reads the persisted v1 dashboard and survives reload", async ({ page }) => {
  const username = process.env.NIGHT_OWL_DEMO_USERNAME ?? "student.avery";
  const password = process.env.NIGHT_OWL_DEMO_PASSWORD ?? "NightOwl123!";

  await page.goto("/student");
  await expect(page).toHaveURL(/\/login\?returnTo=/);
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await expect(page).toHaveURL(/localhost:8082\/realms\/night-owl\/protocol\/openid-connect\/auth/);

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

  await page.evaluate(() => {
    const key = "night-owl.oidc.session.v1";
    const session = JSON.parse(window.sessionStorage.getItem(key) ?? "{}") as { expiresAt?: number };
    window.sessionStorage.setItem(key, JSON.stringify({ ...session, expiresAt: Date.now() - 1 }));
  });
  const refreshResponse = page.waitForResponse((response) => (
    response.url().endsWith("/protocol/openid-connect/token") && response.status() === 200
  ));
  const reloadResponse = page.waitForResponse((response) => (
    response.url().endsWith("/api/v1/me/dashboard") && response.status() === 200
  ));
  await page.reload();
  await refreshResponse;
  await reloadResponse;
  await expect(page.getByRole("heading", { name: /welcome back, avery/i })).toBeVisible();
  const browserStorage = await page.evaluate(() => ({
    localKeys: Object.keys(window.localStorage),
    hasSession: window.sessionStorage.getItem("night-owl.oidc.session.v1") !== null
  }));
  expect(browserStorage).toEqual({ hasSession: true, localKeys: [] });

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/localhost:8082\/realms\/night-owl\/protocol\/openid-connect\/logout/);
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/localhost:8080\/login$/);
  await expect(page.getByRole("heading", { name: /your academic work/i })).toBeVisible();
  expect(await page.evaluate(() => window.sessionStorage.getItem("night-owl.oidc.session.v1"))).toBeNull();
});
