import { expect, test } from "@playwright/test";

test("student can reach course and assessment actions", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /active courses/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /upload artifacts/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /schedule/i })).toBeVisible();
});
