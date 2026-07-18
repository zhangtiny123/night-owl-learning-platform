import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

async function expectNoBlockingViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(
    results.violations.filter((violation) =>
      ["critical", "serious"].includes(violation.impact ?? "")
    )
  ).toEqual([])
}

test("sign-in route has a focused primary action and no blocking accessibility violations", async ({
  page
}) => {
  await page.goto("/login")

  const heading = page.getByRole("heading", { name: /your academic work/i })
  await expect(heading).toBeVisible()
  await expect(heading).toBeFocused()
  await expect(page.getByRole("button", { name: /^sign in$/i })).toBeVisible()
  await expectNoBlockingViolations(page)
})

test("removed legacy URLs use the standard accessible not-found state", async ({ page }) => {
  await page.goto("/legacy/student")

  const heading = page.getByRole("heading", { name: /could not find that page/i })
  await expect(heading).toBeVisible()
  await expect(heading).toBeFocused()
  await expect(page.getByRole("link", { name: /return to night owl/i })).toBeVisible()
  await expect(page.locator("body")).not.toContainText(/legacy preview|generated workflow/i)
  await expectNoBlockingViolations(page)
})
