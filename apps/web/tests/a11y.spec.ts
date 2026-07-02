import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("student dashboard has no critical accessibility violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => ["critical", "serious"].includes(violation.impact ?? ""))).toEqual([]);
});
