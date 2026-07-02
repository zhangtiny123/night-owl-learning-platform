import { expect, test } from "@playwright/test";

test("student can reach course and assessment actions from the shell", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /active courses/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /upload artifacts/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /schedule/i })).toBeVisible();
});

test("navigation uses paths and exposes admin role management", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /role assignments/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { level: 1, name: /role assignments/i })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /feature flags/i })).toBeVisible();
});
