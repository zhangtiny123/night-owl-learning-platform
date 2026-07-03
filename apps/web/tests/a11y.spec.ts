import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("student dashboard has no critical accessibility violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => ["critical", "serious"].includes(violation.impact ?? ""))).toEqual([]);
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
  await expect(page.getByRole("navigation", { name: /role-aware navigation/i })).toBeVisible();
  await expect(page.getByRole("complementary", { name: /platform context/i })).toBeVisible();

  const transitionDurationMs = await page.getByRole("button", { name: /notifications/i }).evaluate((node) => {
    const duration = window.getComputedStyle(node).transitionDuration;
    return duration.endsWith("ms") ? Number.parseFloat(duration) : Number.parseFloat(duration) * 1000;
  });
  expect(transitionDurationMs).toBeLessThanOrEqual(0.01);
});
