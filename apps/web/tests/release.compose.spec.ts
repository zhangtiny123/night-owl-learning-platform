import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const password = process.env.NIGHT_OWL_DEMO_PASSWORD ?? "NightOwl123!";
const wcagAaTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function signIn(page: Page, username: string, returnTo: string) {
  await page.goto(returnTo);
  await expect(page).toHaveURL(/\/login\?returnTo=/);
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await expect(page).toHaveURL(
    /localhost:8082\/realms\/night-owl\/protocol\/openid-connect\/auth/,
    { timeout: 15_000 }
  );
  await page.getByRole("textbox", { name: "Username or email" }).fill(username);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
}

async function signOut(page: Page) {
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(
    /localhost:8082\/realms\/night-owl\/protocol\/openid-connect\/logout/,
    { timeout: 15_000 }
  );
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/localhost:8080\/login$/);
}

async function expectAccessible(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(
    result.violations.filter((violation) =>
      ["critical", "serious"].includes(violation.impact ?? "")
    )
  ).toEqual([]);
}

test("mentor and administrator complete owned workflows with a wrong-role denial", async ({ page }) => {
  test.setTimeout(150_000);

  await signIn(page, "mentor.morgan", "/admin/operations");
  await expect(page).toHaveURL(/localhost:8080\/forbidden$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "This workspace is not available" })).toBeVisible();
  await expectAccessible(page);

  await page.goto("/mentor");
  await expect(
    page.getByRole("heading", { exact: true, name: "Student risk queue" })
  ).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("heading", { exact: true, name: "Avery Johnson" })).toBeVisible();
  await page.getByRole("link", { name: "Review Avery Johnson" }).click();
  await expect(page.getByRole("heading", { name: "Avery Johnson" })).toBeVisible();
  await page
    .getByLabel("Private mentor note")
    .fill("Release gate confirmed the assigned learner context and follow-up path.");
  await page.getByRole("button", { name: "Record interaction" }).click();
  await expect(page.getByText("Interaction recorded")).toBeVisible();
  await expectAccessible(page);
  await signOut(page);

  await signIn(page, "admin.alex", "/admin/operations");
  await expect(page).toHaveURL(/localhost:8080\/admin\/operations$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "Integration operations" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Delivery health" })).toBeVisible();
  await expect(page.getByText("Ready", { exact: true })).toBeVisible();
  await expect(page.getByText("Down", { exact: true })).toHaveCount(0);
  await expectAccessible(page);

  await page.getByRole("link", { name: "Audit trail" }).click();
  await expect(page).toHaveURL(/localhost:8080\/admin\/audit$/);
  await expect(page.getByRole("heading", { name: "Audit trail" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();
  await expectAccessible(page);
  await signOut(page);
});
