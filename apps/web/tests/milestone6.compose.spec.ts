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
  await expect(page).toHaveURL(
    new RegExp(`localhost:8080${returnTo.replaceAll("/", "\\/")}$`),
    { timeout: 20_000 }
  );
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
  expect(result.violations).toEqual([]);
}

test("student evidence becomes an evaluated competency result through the real stack", async ({
  page,
  request
}) => {
  test.setTimeout(150_000);
  const initialMailbox = await request.get("http://localhost:8025/api/v1/messages");
  expect(initialMailbox.ok()).toBe(true);
  const initialMessageCount = ((await initialMailbox.json()) as { total: number }).total;

  await signIn(page, "student.avery", "/student/assessments");
  await expect(page.getByRole("heading", { level: 1, name: "Assessments" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Available work" })).toBeVisible({
    timeout: 15_000
  });
  await expectAccessible(page);

  const startNewAttempt = page.getByRole("button", { name: "Start new attempt" });
  if (await startNewAttempt.isVisible()) {
    await startNewAttempt.click();
  } else {
    await page.getByRole("link", { name: "Open assessment" }).click();
  }
  await expect(page).toHaveURL(/localhost:8080\/student\/assessments\/\d+$/);
  await expect(page.getByRole("heading", { name: "Seed Data Validation Check" })).toBeVisible();
  const attemptPath = new URL(page.url()).pathname;
  expect(attemptPath).toMatch(/^\/student\/assessments\/\d+$/);
  await expectAccessible(page);

  await page.getByLabel("Evidence files").setInputFiles({
    buffer: Buffer.alloc(1024 * 1024 + 1024, "E"),
    mimeType: "text/plain",
    name: "milestone-6-evidence.txt"
  });
  const accepted = page.waitForResponse(
    (response) => response.url().endsWith("/submissions") && response.status() === 202
  );
  await page.getByRole("button", { name: "Submit evidence" }).click();
  await accepted;
  await expect(page.getByRole("heading", { name: "Submission status" })).toBeVisible();
  await expect(page.getByText("milestone-6-evidence.txt")).toBeVisible();
  await expect(page.getByText("Completed", { exact: true })).toBeVisible({ timeout: 20_000 });
  await expectAccessible(page);
  await signOut(page);

  await signIn(page, "evaluator.priya", "/evaluator");
  await expect(page.getByRole("heading", { level: 1, name: "Evaluation queue" })).toBeVisible();
  const assigned = page.locator("li").filter({ hasText: "Under review" }).first();
  await expect(assigned).toContainText("Seed Data Validation Check");
  await expectAccessible(page);
  await assigned.getByRole("link", { name: "Review evidence" }).click();
  await expect(page.getByRole("heading", { name: "Seed Data Validation Check" })).toBeVisible();
  await expect(page.getByText("milestone-6-evidence.txt")).toBeVisible();
  await expectAccessible(page);

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  expect((await download).suggestedFilename()).toBe("milestone-6-evidence.txt");
  await page.getByLabel("Evidence quality").selectOption("met");
  await page
    .getByLabel("Evaluator feedback")
    .fill("The submitted evidence clearly demonstrates the required competency.");
  await page.getByLabel("Normalized score").fill("94.00");
  const decided = page.waitForResponse(
    (response) => response.url().endsWith("/decision") && response.status() === 201
  );
  await page.getByRole("button", { name: "Record decision" }).click();
  await decided;
  await expect(page.getByRole("heading", { name: "Decision recorded" })).toBeVisible();
  await expect(page.getByText(/94\.00%/)).toBeVisible();
  await expectAccessible(page);
  await expect
    .poll(async () => {
      const response = await request.get("http://localhost:8025/api/v1/messages");
      return ((await response.json()) as { total: number }).total;
    })
    .toBe(initialMessageCount + 1);
  const mailbox = (await (
    await request.get("http://localhost:8025/api/v1/messages")
  ).json()) as {
    messages: Array<{ Snippet: string; Subject: string }>;
  };
  const notificationContent = `${mailbox.messages[0].Subject}\n${mailbox.messages[0].Snippet}`;
  expect(notificationContent).not.toContain("Seed Data Validation Check");
  expect(notificationContent).not.toContain("94");
  expect(notificationContent.toLowerCase()).not.toContain("competency");
  await signOut(page);

  await signIn(page, "student.avery", `${attemptPath}/result`);
  await expect(page.getByRole("heading", { name: "Seed Data Validation Check" })).toBeVisible();
  await expect(page.getByText("94.00%")).toBeVisible();
  await expect(page.getByText("Demonstrated")).toBeVisible();
  await expect(page.getByText("Delivered")).toBeVisible();
  await expect(page.getByText(/clearly demonstrates/)).toBeVisible();
  await expectAccessible(page);
});
