import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const wcagAaTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const coreStudentFlowRoutes = [
  { name: "dashboard", path: "/" },
  { name: "degree plan", path: "/student/degree-plan" },
  { name: "course workspace", path: "/student/courses/linux-foundations" },
  { name: "assessment center", path: "/student/assessments" },
  { name: "coaching reports", path: "/student/coaching-reports" },
  { name: "content gateway", path: "/student/content-gateway" }
];

for (const route of coreStudentFlowRoutes) {
  test(`core student ${route.name} flow meets WCAG A/AA axe rules`, async ({ page }) => {
    await page.goto(route.path);
    const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("student dashboard exposes REQ-213 WCAG 2.2 AA trace evidence", async ({ page }) => {
  await page.goto("/");

  const targetEvidence = page.getByRole("region", { name: /REQ-213 core student flow WCAG 2\.2 AA trace evidence/i });
  await expect(targetEvidence).toBeVisible();
  await expect(targetEvidence).toContainText("Dashboard and next action");
  await expect(targetEvidence).toContainText("Degree plan and course workspace");
  await expect(targetEvidence).toContainText("Assessment, coaching, and content discovery");
  await expect(targetEvidence).toContainText("REQ-213:student-dashboard-wcag-aa");
  await expect(targetEvidence).toContainText("REQ-213:student-course-plan-wcag-aa");
  await expect(targetEvidence).toContainText("REQ-213:student-assessment-support-wcag-aa");
  await expect(targetEvidence).toContainText("wcag22aa");
});

test("student dashboard exposes inclusive navigation and reduced-motion controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /skip to content/i })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main")).toBeFocused();

  const accessibility = page.getByRole("region", { name: /REQ-212 accessibility and inclusive design/i });
  await expect(accessibility).toBeVisible();
  await expect(accessibility).toContainText("REQ-212:keyboard-navigation");
  await expect(accessibility).toContainText("REQ-212:semantic-structure");
  await expect(accessibility).toContainText("REQ-212:non-color-status");
  await expect(accessibility).toContainText("REQ-212:reduced-motion");
  await expect(accessibility).toContainText("REQ-212:inclusive-support");
  await expect(accessibility).toContainText("REQ-213:student-dashboard-wcag-aa");
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i })).toBeVisible();
  await expect(page.getByRole("complementary", { name: /platform context/i })).toBeVisible();

  const transitionDurationMs = await page.getByRole("button", { name: /notifications/i }).evaluate((node) => {
    const duration = window.getComputedStyle(node).transitionDuration;
    return duration.endsWith("ms") ? Number.parseFloat(duration) : Number.parseFloat(duration) * 1000;
  });
  expect(transitionDurationMs).toBeLessThanOrEqual(0.01);
});
