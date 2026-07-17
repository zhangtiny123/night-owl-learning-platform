import { expect, type Locator, type Page, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const wcagAaTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const releaseBlockingA11yImpacts = new Set(["critical", "serious"]);

async function switchAuthenticatedRole(page: Page, role: string, path: string) {
  await page.goto(path);
  await page.evaluate(([storageKey, nextRole]) => {
    window.localStorage.setItem(storageKey, nextRole);
  }, ["night-owl.authenticatedRole", role]);
  await page.goto(path);
}

async function expectNoWcagAaAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  const releaseBlockingViolations = results.violations.filter((violation) => (
    violation.impact && releaseBlockingA11yImpacts.has(violation.impact)
  ));
  expect(releaseBlockingViolations).toEqual([]);
  expect(results.violations).toEqual([]);
}

const coreStudentFlowRoutes = [
  { name: "login", path: "/login" },
  { name: "dashboard", path: "/" },
  { name: "degree plan", path: "/student/degree-plan" },
  { name: "learning", path: "/student/learning" },
  { name: "course workspace", path: "/student/courses/linux-foundations" },
  { name: "assessment center", path: "/student/assessments" },
  { name: "notification center", path: "/student/notifications" },
  { name: "resources", path: "/student/resources" },
  { name: "student support", path: "/student/support" },
  { name: "coaching reports", path: "/student/coaching-reports" },
  { name: "content gateway", path: "/student/content-gateway" }
];

const req586AxeRoutes = [
  { name: "student dashboard", path: "/student", role: "student", heading: /avery johnson's dashboard/i },
  { name: "degree plan", path: "/student/degree-plan", role: "student", heading: /^degree plan$/i },
  { name: "course workspace", path: "/student/courses/linux-foundations", role: "student", heading: /course workspace: linux foundations/i },
  { name: "assessment center", path: "/student/assessments", role: "student", heading: /^assessments$/i },
  { name: "support hub", path: "/student/support", role: "student", heading: /^support$/i },
  { name: "mentor dashboard", path: "/mentor", role: "mentor", heading: /mentor workbench/i },
  { name: "evaluator queue", path: "/evaluator", role: "evaluator", heading: /evaluator workbench/i },
  { name: "admin console", path: "/admin", role: "admin", heading: /admin console/i }
];

for (const route of coreStudentFlowRoutes) {
  test(`core student ${route.name} flow meets WCAG A/AA axe rules`, async ({ page }) => {
    await page.goto(route.path);
    const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
    const releaseBlockingViolations = results.violations.filter((violation) => (
      violation.impact && releaseBlockingA11yImpacts.has(violation.impact)
    ));
    expect(releaseBlockingViolations).toEqual([]);
    expect(results.violations).toEqual([]);
  });
}

for (const route of req586AxeRoutes) {
  test(`REQ-586 automated axe check covers ${route.name}`, async ({ page }) => {
    await switchAuthenticatedRole(page, route.role, route.path);
    await expect(page.getByRole("heading", { name: route.heading }).first()).toBeVisible();
    await expectNoWcagAaAxeViolations(page);
  });
}

test("student dashboard exposes REQ-586 automated axe coverage trace evidence", async ({ page }) => {
  await page.goto("/student");

  const staffParity = page.getByRole("region", { name: /REQ-631 staff journey parity evidence/i });
  await expect(staffParity).toHaveCount(0);

  await switchAuthenticatedRole(page, "mentor", "/mentor");
  const mentorParity = page.getByRole("region", { name: /REQ-631 staff journey parity evidence/i });
  await expect(mentorParity).toContainText("REQ-586:staff-a11y-coverage");
  await expect(mentorParity).toContainText("Automated axe checks cover mentor dashboard, evaluator queue, admin console, and representative staff routes alongside the student critical systems.");
});

const representativeStaffAndAdminRoutes = [
  { name: "mentor workbench", path: "/mentor", role: "mentor" },
  { name: "instructor roster", path: "/instructor", role: "instructor" },
  { name: "mentor requests", path: "/mentor/requests", role: "mentor" },
  { name: "mentor student 360", path: "/mentor/student-360", role: "mentor" },
  { name: "instructor content health", path: "/instructor/content-health", role: "instructor" },
  { name: "curriculum authoring", path: "/author", role: "author" },
  { name: "support knowledge", path: "/support/knowledge", role: "support" },
  { name: "evaluator rubrics", path: "/evaluator/rubrics", role: "evaluator" },
  { name: "admin integration health", path: "/admin/integration-health", role: "admin" },
  { name: "admin reporting warehouse", path: "/admin/reporting-warehouse", role: "admin" },
  { name: "admin platform health", path: "/admin/platform-health", role: "admin" }
];

const keyboardNavigableStudentRoutes = [
  { label: "Degree Plan", path: /\/student\/degree-plan$/, heading: /^Degree Plan$/i },
  { label: "Learning", path: /\/student\/learning$/, heading: /^Learning$/i },
  { label: "Courses", path: /\/student\/courses$/, heading: /^Courses$/i },
  { label: "Assessments", path: /\/student\/assessments$/, heading: /^Assessments$/i },
  { label: "Notifications", path: /\/student\/notifications$/, heading: /^Notifications$/i },
  { label: "Resources", path: /\/student\/resources$/, heading: /^Resources$/i },
  { label: "Support", path: /\/student\/support$/, heading: /^Support$/i },
  { label: "Coaching Reports", path: /\/student\/coaching-reports$/, heading: /^Coaching Reports$/i },
  { label: "Content Gateway", path: /\/student\/content-gateway$/, heading: /^Content Gateway$/i }
];

const keyboardNavigableStaffAndAdminRoutes = [
  {
    role: "mentor",
    startPath: "/mentor",
    label: "Requests",
    path: /\/mentor\/requests$/,
    region: /REQ-053 mentor acceleration request review/i
  },
  {
    role: "instructor",
    startPath: "/instructor",
    label: "Content Health",
    path: /\/instructor\/content-health$/,
    region: /REQ-199 instructor competency gaps and assessment readiness/i
  },
  {
    role: "support",
    startPath: "/support",
    label: "Knowledge",
    path: /\/support\/knowledge$/,
    region: /REQ-287 support path finder/i
  },
  {
    role: "evaluator",
    startPath: "/evaluator",
    label: "Rubrics",
    path: /\/evaluator\/rubrics$/,
    region: /performance assessment rubric review/i
  },
  {
    role: "admin",
    startPath: "/admin",
    label: "Integration Health",
    path: /\/admin\/integration-health$/,
    region: /REQ-505 admin integration health page REQ-606 admin integration health page REQ-622 integration health dashboard/i
  },
  {
    role: "admin",
    startPath: "/admin",
    label: "Reporting Warehouse",
    path: /\/admin\/reporting-warehouse$/,
    region: /REQ-515 full reporting warehouse evidence/i
  },
  {
    role: "admin",
    startPath: "/admin",
    label: "Platform Health",
    path: /\/admin\/platform-health$/,
    region: /REQ-209 admin data re-sync/i
  }
] as const;

async function focusWithTab(page: Page, target: Locator, maxTabs = 80, waitState: "attached" | "visible" = "visible") {
  await target.waitFor({ state: waitState });
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });

  for (let index = 0; index < maxTabs; index += 1) {
    await page.keyboard.press("Tab");
    const targetHasFocus = await target.evaluate((element) => element === document.activeElement);

    if (targetHasFocus) {
      return;
    }
  }

  const activeElement = await page.evaluate(() => {
    const element = document.activeElement;

    if (!element) {
      return "none";
    }

    return [
      element.tagName.toLowerCase(),
      element.getAttribute("aria-label"),
      element.textContent?.trim().slice(0, 80)
    ].filter(Boolean).join(" ");
  });

  throw new Error(`Unable to reach target with Tab. Active element: ${activeElement}`);
}

async function activateWithKeyboard(
  page: Page,
  target: Locator,
  key: "Enter" | "Space" = "Enter",
  waitState: "attached" | "visible" = "visible"
) {
  await focusWithTab(page, target, 80, waitState);
  await expect(target).toBeFocused();
  await page.keyboard.press(key);
}

async function expectTabFocusRemainsWithin(page: Page, overlay: Locator, startingControl: Locator) {
  await startingControl.focus();
  await expect(startingControl).toBeFocused();

  for (const key of ["Tab", "Shift+Tab"] as const) {
    await page.keyboard.press(key);
    const focusIsContained = await overlay.evaluate((element) => {
      return document.activeElement instanceof HTMLElement && element.contains(document.activeElement);
    });
    expect(focusIsContained, `${key} should keep focus inside the active overlay`).toBe(true);
  }
}

for (const route of representativeStaffAndAdminRoutes) {
  test(`representative ${route.name} route meets WCAG A/AA axe rules`, async ({ page }) => {
    await switchAuthenticatedRole(page, route.role, route.path);
    const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
    const releaseBlockingViolations = results.violations.filter((violation) => (
      violation.impact && releaseBlockingA11yImpacts.has(violation.impact)
    ));
    expect(releaseBlockingViolations).toEqual([]);
    expect(results.violations).toEqual([]);
  });
}

test("critical flows are reachable and operable with keyboard-only navigation for REQ-587", async ({ page }) => {
  await page.goto("/");
  await activateWithKeyboard(page, page.getByRole("link", { name: /skip to content/i }), "Enter", "attached");
  await expect(page.locator("main")).toBeFocused();
  await expect(page.getByRole("heading", { name: /avery johnson's dashboard/i })).toBeVisible();

  for (const route of keyboardNavigableStudentRoutes) {
    await page.goto("/student");
    const roleNavigation = page.getByRole("navigation", { name: /role-aware navigation/i });
    await activateWithKeyboard(page, roleNavigation.getByRole("link", { name: new RegExp(`^${route.label}$`, "i") }));
    await expect(page).toHaveURL(route.path);
    await expect(page.getByRole("heading", { level: 1, name: route.heading })).toBeVisible();
  }

  await page.goto("/student/learning");
  await activateWithKeyboard(page, page.getByRole("region", { name: /REQ-471 active learning courses/i }).getByRole("button", { name: /open course workspace/i }).nth(1));
  await expect(page).toHaveURL(/\/student\/courses\/linux-foundations$/);
  await expect(page.getByRole("heading", { name: /course workspace: linux foundations/i })).toBeVisible();

  await page.goto("/student");
  const notificationsButton = page.getByRole("button", { name: /notifications, 1 unread/i });
  await activateWithKeyboard(page, notificationsButton);
  const notificationMenu = page.getByRole("menu", { name: /notifications/i });
  await expect(notificationMenu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(notificationMenu).toHaveCount(0);
  await expect(notificationsButton).toBeFocused();

  await page.goto("/student");
  await activateWithKeyboard(page, page.getByRole("button", { name: /contact support/i }), "Space");
  await expect(page).toHaveURL(/\/student\/support$/);
  await expect(page.getByRole("region", { name: /REQ-289 student case status tracker/i })).toBeVisible();

  for (const route of keyboardNavigableStaffAndAdminRoutes) {
    await switchAuthenticatedRole(page, route.role, route.startPath);
    const roleNavigation = page.getByRole("navigation", { name: /role-aware navigation/i });
    await activateWithKeyboard(page, roleNavigation.getByRole("link", { name: new RegExp(`^${route.label}$`, "i") }));
    await expect(page).toHaveURL(route.path);
    await expect(page.getByRole("region", { name: route.region }).or(page.getByRole("heading", { name: route.region }))).toBeVisible();
  }

  await switchAuthenticatedRole(page, "student", "/");
  const keyboardNavigation = page.getByRole("region", { name: /REQ-428 REQ-587 keyboard navigation trace evidence/i });
  await expect(keyboardNavigation).toContainText("REQ-587:student-critical-flow-keyboard-navigation");
  await expect(keyboardNavigation).toContainText("REQ-587:staff-admin-critical-flow-keyboard-navigation");
  await expect(keyboardNavigation).toContainText("REQ-587:keyboard-action-and-overlay-validation");
  await expect(keyboardNavigation).toContainText("REQ-587:target-validation");
});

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

test("student dashboard exposes REQ-526 accessible and consistent UI evidence", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const uiQuality = page.getByRole("region", { name: /REQ-526 accessible and consistent UI trace evidence/i });
  await expect(uiQuality).toContainText("Accessible and consistent UI");
  await expect(uiQuality).toContainText("Target validation passed");
  await expect(uiQuality).toContainText("REQ-526:accessible-shell-structure");
  await expect(uiQuality).toContainText("REQ-526:consistent-interaction-states");
  await expect(uiQuality).toContainText("REQ-526:consistent-visual-language");
  await expect(uiQuality).toContainText("REQ-526:non-color-motion-safe-communication");
  await expect(uiQuality).toContainText("REQ-526:target-validation");
});

test("student dashboard exposes REQ-610 design system foundation evidence", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const designSystemFoundation = page.getByRole("region", { name: /REQ-610 design system foundation trace evidence/i });
  await expect(designSystemFoundation).toContainText("Design system foundation");
  await expect(designSystemFoundation).toContainText("Target validation passed");
  await expect(designSystemFoundation).toContainText("REQ-610:shared-token-source");
  await expect(designSystemFoundation).toContainText("REQ-610:css-variable-contract");
  await expect(designSystemFoundation).toContainText("REQ-610:component-foundation");
  await expect(designSystemFoundation).toContainText("REQ-610:target-validation");
});

test("student dashboard exposes REQ-571 frontend accessibility validation evidence", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const frontendAccessibility = page.getByRole("region", { name: /REQ-571 frontend accessibility validation trace evidence/i });
  await expect(frontendAccessibility).toContainText("Frontend accessibility tests pass");
  await expect(frontendAccessibility).toContainText("Target validation passed");
  await expect(frontendAccessibility).toContainText("Playwright axe WCAG A and AA route scans");
  await expect(frontendAccessibility).toContainText("Trace evidence assertions");
  await expect(frontendAccessibility).toContainText("REQ-571:frontend-a11y-axe-suite");
  await expect(frontendAccessibility).toContainText("REQ-571:trace-evidence-assertions");
  await expect(frontendAccessibility).toContainText("REQ-571:target-validation");
});

test("student dashboard exposes REQ-592 critical and serious accessibility release gate evidence", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  const releaseBlockingViolations = results.violations.filter((violation) => (
    violation.impact && releaseBlockingA11yImpacts.has(violation.impact)
  ));
  expect(releaseBlockingViolations).toEqual([]);

  const releaseGate = page.getByRole("region", {
    name: /REQ-592 critical and serious accessibility release gate trace evidence/i
  });
  await expect(releaseGate).toContainText("No critical or serious accessibility violations");
  await expect(releaseGate).toContainText("Target validation passed");
  await expect(releaseGate).toContainText("REQ-592:critical-serious-a11y-gate");
  await expect(releaseGate).toContainText("REQ-592:role-scoped-release-route-coverage");
  await expect(releaseGate).toContainText("REQ-592:target-validation");
});

test("student dashboard exposes REQ-221 required manual accessibility testing evidence", async ({ page }) => {
  await page.goto("/");

  const manualTesting = page.getByRole("region", { name: /REQ-221 high-risk manual accessibility testing evidence/i });
  await expect(manualTesting).toBeVisible();
  await expect(manualTesting).toContainText("Manual testing required");
  await expect(manualTesting).toContainText("Assessment scheduling");
  await expect(manualTesting).toContainText("Assessment submission");
  await expect(manualTesting).toContainText("Assessment results");
  await expect(manualTesting).toContainText("Assessment appeals");
  await expect(manualTesting).toContainText("Mentor communication");
  await expect(manualTesting).toContainText("REQ-221:manual-a11y-assessment-scheduling");
  await expect(manualTesting).toContainText("REQ-221:manual-a11y-assessment-submission");
  await expect(manualTesting).toContainText("REQ-221:manual-a11y-assessment-results");
  await expect(manualTesting).toContainText("REQ-221:manual-a11y-assessment-appeals");
  await expect(manualTesting).toContainText("REQ-221:manual-a11y-mentor-communication");
});

test("student dashboard exposes REQ-438 student status card evidence", async ({ page }) => {
  await page.goto("/");

  const studentStatus = page.getByRole("region", { name: /REQ-438 student status card/i });
  await expect(studentStatus).toBeVisible();
  await expect(studentStatus).toContainText("Student status");
  await expect(studentStatus).toContainText("Next mentor check-in");
  await expect(studentStatus).toContainText("REQ-438:student-status-card");
  await expect(studentStatus).toContainText("REQ-438:role-scoped-status-signals");
  await expect(studentStatus).toContainText("REQ-438:target-validation");
});

test("student dashboard exposes REQ-443 alert banner evidence", async ({ page }) => {
  await page.goto("/");

  const alertBanner = page.getByRole("region", { name: /REQ-443 alert banner/i });
  await expect(alertBanner).toBeVisible();
  await expect(alertBanner.getByRole("status")).toContainText("Assessment blocker needs attention");
  await expect(alertBanner).toContainText("Review assessment blocker");
  await expect(alertBanner).toContainText("REQ-443:alert-banner");
  await expect(alertBanner).toContainText("REQ-443:target-validation");
});

test("student dashboard exposes REQ-440 degree progress bar evidence", async ({ page }) => {
  await page.goto("/");

  const degreeProgress = page.getByRole("region", { name: /REQ-440 degree progress bar/i });
  await expect(degreeProgress).toBeVisible();
  await expect(degreeProgress).toContainText("Degree progress");
  await expect(degreeProgress).toContainText("3 of 20 competency units complete; 17 CUs remaining.");
  await expect(degreeProgress.getByRole("progressbar", { name: /overall degree progress/i })).toHaveAttribute("aria-valuetext", "15% in progress");
  await expect(degreeProgress).toContainText("REQ-440:degree-progress-bar");
  await expect(degreeProgress).toContainText("REQ-440:target-validation");
});

test("admin reporting warehouse exposes accessible REQ-548 assessment quality analytics evidence", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/reporting-warehouse");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const assessmentQuality = page.getByRole("region", { name: /REQ-548 assessment quality analytics/i });
  await expect(assessmentQuality).toBeVisible();
  await expect(assessmentQuality).toContainText("Assessment quality analytics");
  await expect(assessmentQuality).toContainText("Cloud architecture performance task");
  await expect(assessmentQuality).toContainText("REQ-548:assessment-quality-analytics");
  await expect(assessmentQuality).toContainText("REQ-548:quality-signal-aggregation");
  await expect(assessmentQuality).toContainText("REQ-548:target-validation");
});

test("admin reporting warehouse exposes accessible REQ-551 accreditation reporting exports", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/reporting-warehouse");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const exports = page.getByRole("region", { name: /REQ-551 accreditation reporting exports/i });
  await expect(exports).toBeVisible();
  await expect(exports).toContainText("Accreditation/reporting exports");
  await expect(exports).toContainText("Program outcomes accreditation packet");
  await expect(exports).toContainText("State progress reporting extract");
  await expect(exports).toContainText("REQ-551:accreditation-reporting-export");
  await expect(exports).toContainText("REQ-551:export-validation");
  await expect(exports).toContainText("REQ-551:target-validation");
});

test("instructor roster exposes accessible REQ-533 study-plan recommendation evidence", async ({ page }) => {
  await switchAuthenticatedRole(page, "instructor", "/instructor");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const recommendations = page.getByRole("region", { name: /REQ-533 instructor study-plan recommendations/i });
  await expect(recommendations).toBeVisible();
  await expect(recommendations).toContainText("REQ-533 target validation passed");
  await expect(recommendations).toContainText("Study-plan rationale");
  await expect(recommendations).toContainText("REQ-533:instructor-study-plan-recommendations");
  await expect(recommendations).toContainText("REQ-533:target-validation");
});

test("instructor roster exposes accessible REQ-545 AI assist human review evidence", async ({ page }) => {
  await switchAuthenticatedRole(page, "instructor", "/instructor");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const aiAssist = page.getByRole("region", { name: /REQ-545 AI mentor instructor assist human review/i });
  await expect(aiAssist).toBeVisible();
  await expect(aiAssist).toContainText("AI assist review queue");
  await expect(aiAssist).toContainText("Pending human review");
  await expect(aiAssist).toContainText("Hold from student until approved");
  await expect(aiAssist).toContainText("REQ-545:ai-mentor-instructor-assist");
  await expect(aiAssist).toContainText("REQ-545:human-review-gate");
  await expect(aiAssist).toContainText("REQ-545:target-validation");
});

test("mentor workbench exposes accessible REQ-546 advanced risk modeling evidence", async ({ page }) => {
  await switchAuthenticatedRole(page, "mentor", "/mentor");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const advancedRisk = page.getByRole("region", { name: /REQ-546 advanced risk modeling/i });
  await expect(advancedRisk).toBeVisible();
  await expect(advancedRisk).toContainText("Advanced risk modeling");
  await expect(advancedRisk).toContainText("Target validation passed");
  await expect(advancedRisk).toContainText("Forecast 100 from 96; trend +16");
  await expect(advancedRisk).toContainText("REQ-546:advanced-risk-modeling");
  await expect(advancedRisk).toContainText("REQ-546:model-governance");
  await expect(advancedRisk).toContainText("REQ-546:target-validation");
});

test("author workspace exposes accessible REQ-547 curriculum authoring workflow evidence", async ({ page }) => {
  await switchAuthenticatedRole(page, "author", "/author");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const authoringWorkflows = page.getByRole("region", { name: /REQ-547 curriculum authoring workflows/i });
  await expect(authoringWorkflows).toBeVisible();
  await expect(authoringWorkflows).toContainText("Curriculum authoring workflows");
  await expect(authoringWorkflows).toContainText("Target validation passed");
  await expect(authoringWorkflows).toContainText("REQ-547:curriculum-authoring-workflow");
  await expect(authoringWorkflows).toContainText("REQ-547:authoring-governance-handoff");
  await expect(authoringWorkflows).toContainText("REQ-547:target-validation");
});

test("student dashboard exposes accessible REQ-542 native mobile app evidence", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const nativeMobile = page.getByRole("region", { name: /REQ-542 native mobile app/i });
  await expect(nativeMobile).toBeVisible();
  await expect(nativeMobile).toContainText("Student mobile workspace");
  await expect(nativeMobile).toContainText("REQ-542:native-mobile-student-shell");
  await expect(nativeMobile).toContainText("REQ-542:shared-mobile-api-contract");
  await expect(nativeMobile).toContainText("REQ-541:mobile-ready-api-contract");
  await expect(nativeMobile).toContainText("REQ-542:target-validation");
  await expect(page.getByRole("navigation", { name: /REQ-542 native mobile tab bar/i })).toBeVisible();
});

test("student learning flow exposes accessible REQ-544 AI study recommendation evidence", async ({ page }) => {
  await page.goto("/student/learning");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const aiStudy = page.getByRole("region", { name: /REQ-544 AI study recommendations/i });
  await expect(aiStudy).toBeVisible();
  await expect(aiStudy).toContainText("AI study recommendations");
  await expect(aiStudy).toContainText("Target validation passed");
  await expect(aiStudy).toContainText("Evidence signals");
  await expect(aiStudy).toContainText("Recommended study actions");
  await expect(aiStudy).toContainText("REQ-544:ai-study-recommendations");
  await expect(aiStudy).toContainText("REQ-544:target-validation");
});

test("student courses expose REQ-042 and REQ-439 course card evidence", async ({ page }) => {
  await page.goto("/student/courses");

  const courseCards = page.getByRole("region", { name: /REQ-234 active course cards/i });
  await expect(courseCards).toBeVisible();
  await expect(courseCards.getByRole("article", { name: /cloud architecture active course card/i })).toBeVisible();
  await expect(courseCards).toContainText("Cloud Architecture");
  await expect(courseCards).toContainText("Last activity");
  await expect(courseCards).toContainText(/competency readiness/i);
  await expect(courseCards).toContainText("Assessment");
  await expect(courseCards).toContainText("Next action");
  await expect(courseCards).toContainText("REQ-042:active-course-card-status-summary");
  await expect(courseCards).toContainText("REQ-042:target-validation");
  await expect(courseCards).toContainText("REQ-439:course-card");
  await expect(courseCards).toContainText("REQ-439:target-validation");
});

test("support workspace exposes REQ-283 accessibility support evidence", async ({ page }) => {
  await page.goto("/support/knowledge");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const accessibilitySupport = page.getByRole("region", { name: /REQ-283 accessibility support/i });
  await expect(accessibilitySupport).toBeVisible();
  await expect(accessibilitySupport).toContainText("Accommodation request support");
  await expect(accessibilitySupport).toContainText("Accessible materials support");
  await expect(accessibilitySupport).toContainText("Target validation passed");
  await expect(accessibilitySupport).toContainText("REQ-283:accessibility-support-routing");
  await expect(accessibilitySupport).toContainText("REQ-283:accessibility-support-target-validation");
});

test("support workspace exposes REQ-284 library resources evidence", async ({ page }) => {
  await page.goto("/support/knowledge");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const libraryResources = page.getByRole("region", { name: /REQ-284 library resources/i });
  await expect(libraryResources).toBeVisible();
  await expect(libraryResources).toContainText("Research help and databases");
  await expect(libraryResources).toContainText("Citation and writing resources");
  await expect(libraryResources).toContainText("Target validation passed");
  await expect(libraryResources).toContainText("REQ-284:library-resource-routing");
  await expect(libraryResources).toContainText("REQ-284:library-resource-target-validation");
});

test("support workspace exposes REQ-285 open cases evidence", async ({ page }) => {
  await page.goto("/support");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const openCases = page.getByRole("region", { name: /REQ-285 open cases/i });
  await expect(openCases).toBeVisible();
  await expect(openCases).toContainText("Open case queue");
  await expect(openCases).toContainText("Open case target validation");
  await expect(openCases).toContainText("Target validation passed");
  await expect(openCases).toContainText("1 active open case");
  await expect(openCases).toContainText("CASE-312: Assessment access");
  await expect(openCases).toContainText("REQ-285:open-case-queue");
  await expect(openCases).toContainText("REQ-285:open-case-target-validation");
});

test("support workspace exposes REQ-289 student case status tracking evidence", async ({ page }) => {
  await page.goto("/student/support");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const caseStatusTracker = page.getByRole("region", { name: /REQ-289 student case status tracker/i });
  await expect(caseStatusTracker).toBeVisible();
  await expect(caseStatusTracker).toContainText("Track support cases");
  await expect(caseStatusTracker).toContainText("CASE-312: Assessment access");
  await expect(caseStatusTracker).toContainText("CASE-287: Linux lab connection");
  await expect(caseStatusTracker).toContainText("Assessment support is verifying eligibility data");
  await expect(caseStatusTracker).toContainText("REQ-289:case-status-tracking");
  await expect(caseStatusTracker).toContainText("REQ-289:student-visible-status-history");
  const studentSupportHub = page.getByRole("region", { name: /REQ-169 Student Support Hub/i });
  await expect(studentSupportHub).toBeVisible();
  await expect(studentSupportHub).toContainText("Student Support Hub");
  await expect(studentSupportHub).toContainText("Course instructor contacts");
  await expect(studentSupportHub).toContainText("Assessment support");
  await expect(studentSupportHub).toContainText("Technical support");
  await expect(studentSupportHub).toContainText("Accessibility resources");
  await expect(studentSupportHub).toContainText("Library resources");
  await expect(studentSupportHub).toContainText("Student services");
  await expect(studentSupportHub).toContainText("REQ-169:student-support-hub");
  await expect(studentSupportHub).toContainText("REQ-170:support-contact-workflow");
  await expect(studentSupportHub).toContainText("REQ-170:target-validation");
});

test("support workspace exposes REQ-286 new case form evidence", async ({ page }) => {
  await page.goto("/support");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const newCaseForm = page.getByRole("region", { name: /REQ-286 new case form/i });
  await expect(newCaseForm).toBeVisible();
  await expect(newCaseForm.getByRole("combobox", { name: /^Case topic$/ })).toBeVisible();
  await expect(newCaseForm.getByRole("combobox", { name: /^Affected course$/ })).toBeVisible();
  await expect(newCaseForm.getByRole("combobox", { name: /^Case support team$/ })).toBeVisible();
  await expect(newCaseForm.getByRole("combobox", { name: /^Case urgency$/ })).toBeVisible();
  await expect(newCaseForm.getByRole("textbox", { name: /^Issue summary$/ })).toBeVisible();
  await expect(newCaseForm).toContainText("Target validation passed");
  await expect(newCaseForm).toContainText("REQ-286:new-case-form");
  await expect(newCaseForm).toContainText("REQ-286:new-case-target-validation");
});

test("support workspace exposes REQ-287 support path finder evidence", async ({ page }) => {
  await page.goto("/support/knowledge");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const supportPathFinder = page.getByRole("region", { name: /REQ-287 support path finder/i });
  await expect(supportPathFinder).toBeVisible();
  await expect(supportPathFinder).toContainText("Assessment support");
  await expect(supportPathFinder).toContainText("Technical support");
  await expect(supportPathFinder).toContainText("Accessibility support");
  await expect(supportPathFinder).toContainText("Library resources");
  await expect(supportPathFinder).toContainText("Target validation passed");
  await expect(supportPathFinder).toContainText("REQ-287:support-path-decision");
  await expect(supportPathFinder).toContainText("REQ-287:support-path-target-validation");
});

test("admin audit logs expose REQ-446 accessible data table evidence and REQ-461 viewer evidence", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/audit-logs");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const viewerEvidence = page.getByRole("region", { name: /REQ-461 audit log viewer trace evidence/i });
  await expect(viewerEvidence).toBeVisible();
  await expect(viewerEvidence).toContainText("REQ-461:audit-log-viewer");
  await expect(viewerEvidence).toContainText("REQ-461:admin-scoped-viewer");
  await expect(viewerEvidence).toContainText("REQ-461:target-validation");
  await expect(viewerEvidence).toContainText("Target validation passed");

  const progressComparison = page.getByRole("region", { name: /REQ-623 progress state comparison/i });
  await expect(progressComparison).toBeVisible();
  await expect(progressComparison).toContainText("Old progress state");
  await expect(progressComparison).toContainText("New progress state");
  await expect(progressComparison).toContainText("Changed fields");
  const progressComparisonEvidence = progressComparison.getByRole("region", { name: /REQ-623 compare progress state trace evidence/i });
  await expect(progressComparisonEvidence).toContainText("REQ-623:progress-state-comparison");
  await expect(progressComparisonEvidence).toContainText("REQ-623:old-new-state-fields");
  await expect(progressComparisonEvidence).toContainText("REQ-623:target-validation");
  await expect(progressComparisonEvidence).toContainText("Target validation passed");

  const notStartedEvidence = page.getByRole("region", { name: /REQ-462 not started workflow trace evidence/i });
  await expect(notStartedEvidence).toBeVisible();
  await expect(notStartedEvidence).toContainText("Not Started");
  await expect(notStartedEvidence).toContainText("Target validation passed");
  await expect(notStartedEvidence).toContainText("REQ-462:not-started-workflow-state");
  await expect(notStartedEvidence).toContainText("REQ-462:not-started-status-semantics");
  await expect(notStartedEvidence).toContainText("REQ-462:target-validation");

  const activeEvidence = page.getByRole("region", { name: /REQ-465 active workflow trace evidence/i });
  await expect(activeEvidence).toBeVisible();
  await expect(activeEvidence).toContainText("Active");
  await expect(activeEvidence).toContainText("Target validation passed");
  await expect(activeEvidence).toContainText("REQ-465:active-workflow-state");
  await expect(activeEvidence).toContainText("REQ-465:active-status-semantics");
  await expect(activeEvidence).toContainText("REQ-465:target-validation");

  const underReviewEvidence = page.getByRole("region", { name: /REQ-476 under review workflow trace evidence/i });
  await expect(underReviewEvidence).toBeVisible();
  await expect(underReviewEvidence).toContainText("Under Review");
  await expect(underReviewEvidence).toContainText("Target validation passed");
  await expect(underReviewEvidence).toContainText("REQ-476:under-review-workflow-state");
  await expect(underReviewEvidence).toContainText("REQ-476:under-review-status-semantics");
  await expect(underReviewEvidence).toContainText("REQ-476:target-validation");

  const appealedEvidence = page.getByRole("region", { name: /REQ-477 appealed workflow trace evidence/i });
  await expect(appealedEvidence).toBeVisible();
  await expect(appealedEvidence).toContainText("Appealed");
  await expect(appealedEvidence).toContainText("Target validation passed");
  await expect(appealedEvidence).toContainText("REQ-477:appealed-workflow-state");
  await expect(appealedEvidence).toContainText("REQ-477:appealed-status-semantics");
  await expect(appealedEvidence).toContainText("REQ-477:target-validation");

  const appealedRequirementEvidence = page.getByRole("region", { name: /REQ-489 appealed workflow trace evidence/i });
  await expect(appealedRequirementEvidence).toBeVisible();
  await expect(appealedRequirementEvidence).toContainText("Appealed");
  await expect(appealedRequirementEvidence).toContainText("Target validation passed");
  await expect(appealedRequirementEvidence).toContainText("REQ-489:appealed-workflow-state");
  await expect(appealedRequirementEvidence).toContainText("REQ-489:appealed-status-semantics");
  await expect(appealedRequirementEvidence).toContainText("REQ-489:target-validation");

  const completedEvidence = page.getByRole("region", { name: /REQ-468 completed workflow trace evidence/i });
  await expect(completedEvidence).toBeVisible();
  await expect(completedEvidence).toContainText("Completed");
  await expect(completedEvidence).toContainText("Target validation passed");
  await expect(completedEvidence).toContainText("REQ-468:completed-workflow-state");
  await expect(completedEvidence).toContainText("REQ-468:completed-status-semantics");
  await expect(completedEvidence).toContainText("REQ-468:target-validation");
  const waivedEvidence = page.getByRole("region", { name: /REQ-469 waived workflow trace evidence/i });
  await expect(waivedEvidence).toBeVisible();
  await expect(waivedEvidence).toContainText("Waived");
  await expect(waivedEvidence).toContainText("Target validation passed");
  await expect(waivedEvidence).toContainText("REQ-469:waived-workflow-state");
  await expect(waivedEvidence).toContainText("REQ-469:waived-status-semantics");
  await expect(waivedEvidence).toContainText("REQ-469:target-validation");

  const waivedPolicyEvidence = page.getByRole("region", { name: /REQ-478 waived policy trace evidence/i });
  await expect(waivedPolicyEvidence).toBeVisible();
  await expect(waivedPolicyEvidence).toContainText("Waived");
  await expect(waivedPolicyEvidence).toContainText("Target validation passed");
  await expect(waivedPolicyEvidence).toContainText("REQ-478:waived-policy-state");
  await expect(waivedPolicyEvidence).toContainText("REQ-478:waived-status-semantics");
  await expect(waivedPolicyEvidence).toContainText("REQ-478:target-validation");

  const notEligiblePolicyEvidence = page.getByRole("region", { name: /REQ-479 not eligible policy trace evidence/i });
  await expect(notEligiblePolicyEvidence).toBeVisible();
  await expect(notEligiblePolicyEvidence).toContainText("Not Eligible");
  await expect(notEligiblePolicyEvidence).toContainText("Target validation passed");
  await expect(notEligiblePolicyEvidence).toContainText("REQ-479:not-eligible-policy-state");
  await expect(notEligiblePolicyEvidence).toContainText("REQ-479:not-eligible-status-semantics");
  await expect(notEligiblePolicyEvidence).toContainText("REQ-479:target-validation");

  const eligiblePolicyEvidence = page.getByRole("region", { name: /REQ-480 eligible policy trace evidence/i });
  await expect(eligiblePolicyEvidence).toBeVisible();
  await expect(eligiblePolicyEvidence).toContainText("Eligible");
  await expect(eligiblePolicyEvidence).toContainText("Target validation passed");
  await expect(eligiblePolicyEvidence).toContainText("REQ-480:eligible-policy-state");
  await expect(eligiblePolicyEvidence).toContainText("REQ-480:eligible-status-semantics");
  await expect(eligiblePolicyEvidence).toContainText("REQ-480:target-validation");

  const scheduledPolicyEvidence = page.getByRole("region", { name: /REQ-481 scheduled policy trace evidence/i });
  await expect(scheduledPolicyEvidence).toBeVisible();
  await expect(scheduledPolicyEvidence).toContainText("Scheduled");
  await expect(scheduledPolicyEvidence).toContainText("Target validation passed");
  await expect(scheduledPolicyEvidence).toContainText("REQ-481:scheduled-policy-state");
  await expect(scheduledPolicyEvidence).toContainText("REQ-481:scheduled-status-semantics");
  await expect(scheduledPolicyEvidence).toContainText("REQ-481:target-validation");

  const inProgressEvidence = page.getByRole("region", { name: /REQ-482 in progress workflow trace evidence/i });
  await expect(inProgressEvidence).toBeVisible();
  await expect(inProgressEvidence).toContainText("In Progress");
  await expect(inProgressEvidence).toContainText("Target validation passed");
  await expect(inProgressEvidence).toContainText("REQ-482:in-progress-workflow-state");
  await expect(inProgressEvidence).toContainText("REQ-482:in-progress-status-semantics");
  await expect(inProgressEvidence).toContainText("REQ-482:target-validation");

  const submittedEvidence = page.getByRole("region", { name: /REQ-483 submitted workflow trace evidence/i });
  await expect(submittedEvidence).toBeVisible();
  await expect(submittedEvidence).toContainText("Submitted");
  await expect(submittedEvidence).toContainText("Target validation passed");
  await expect(submittedEvidence).toContainText("REQ-483:submitted-workflow-state");
  await expect(submittedEvidence).toContainText("REQ-483:submitted-status-semantics");
  await expect(submittedEvidence).toContainText("REQ-483:target-validation");

  const inReviewEvidence = page.getByRole("region", { name: /REQ-484 in review workflow trace evidence/i });
  await expect(inReviewEvidence).toBeVisible();
  await expect(inReviewEvidence).toContainText("In Review");
  await expect(inReviewEvidence).toContainText("Target validation passed");
  await expect(inReviewEvidence).toContainText("REQ-484:in-review-workflow-state");
  await expect(inReviewEvidence).toContainText("REQ-484:in-review-status-semantics");
  await expect(inReviewEvidence).toContainText("REQ-484:target-validation");

  const passedEvidence = page.getByRole("region", { name: /REQ-485 passed workflow trace evidence/i });
  await expect(passedEvidence).toBeVisible();
  await expect(passedEvidence).toContainText("Passed");
  await expect(passedEvidence).toContainText("Target validation passed");
  await expect(passedEvidence).toContainText("REQ-485:passed-workflow-state");
  await expect(passedEvidence).toContainText("REQ-485:passed-status-semantics");
  await expect(passedEvidence).toContainText("REQ-485:target-validation");

  const notPassedEvidence = page.getByRole("region", { name: /REQ-486 not passed workflow trace evidence/i });
  await expect(notPassedEvidence).toBeVisible();
  await expect(notPassedEvidence).toContainText("Not Passed");
  await expect(notPassedEvidence).toContainText("Target validation passed");
  await expect(notPassedEvidence).toContainText("REQ-486:not-passed-workflow-state");
  await expect(notPassedEvidence).toContainText("REQ-486:not-passed-status-semantics");
  await expect(notPassedEvidence).toContainText("REQ-486:target-validation");

  const revisionNeededEvidence = page.getByRole("region", { name: /REQ-487 revision needed workflow trace evidence/i });
  await expect(revisionNeededEvidence).toBeVisible();
  await expect(revisionNeededEvidence).toContainText("Revision Needed");
  await expect(revisionNeededEvidence).toContainText("Target validation passed");
  await expect(revisionNeededEvidence).toContainText("REQ-487:revision-needed-workflow-state");
  await expect(revisionNeededEvidence).toContainText("REQ-487:revision-needed-status-semantics");
  await expect(revisionNeededEvidence).toContainText("REQ-487:target-validation");

  const attemptedEvidence = page.getByRole("region", { name: /REQ-473 attempted workflow trace evidence/i });
  await expect(attemptedEvidence).toBeVisible();
  await expect(attemptedEvidence).toContainText("Attempted");
  await expect(attemptedEvidence).toContainText("Target validation passed");
  await expect(attemptedEvidence).toContainText("REQ-473:attempted-workflow-state");
  await expect(attemptedEvidence).toContainText("REQ-473:attempted-status-semantics");
  await expect(attemptedEvidence).toContainText("REQ-473:target-validation");

  const readyEvidence = page.getByRole("region", { name: /REQ-472 ready requirement trace evidence/i });
  await expect(readyEvidence).toBeVisible();
  await expect(readyEvidence).toContainText("Ready");
  await expect(readyEvidence).toContainText("Target validation passed");
  await expect(readyEvidence).toContainText("REQ-472:ready-requirement-state");
  await expect(readyEvidence).toContainText("REQ-472:ready-status-semantics");
  await expect(readyEvidence).toContainText("REQ-472:target-validation");

  const demonstratedEvidence = page.getByRole("region", { name: /REQ-474 demonstrated requirement trace evidence/i });
  await expect(demonstratedEvidence).toBeVisible();
  await expect(demonstratedEvidence).toContainText("Demonstrated");
  await expect(demonstratedEvidence).toContainText("Target validation passed");
  await expect(demonstratedEvidence).toContainText("REQ-474:demonstrated-requirement-state");
  await expect(demonstratedEvidence).toContainText("REQ-474:demonstrated-status-semantics");
  await expect(demonstratedEvidence).toContainText("REQ-474:target-validation");

  const filterBar = page.getByRole("region", { name: /REQ-447 filter bar/i });
  await expect(filterBar).toBeVisible();
  await expect(filterBar.getByRole("searchbox", { name: /search audit logs/i })).toBeVisible();
  await expect(filterBar.getByRole("combobox", { name: /domain/i })).toBeVisible();
  await expect(filterBar.getByRole("combobox", { name: /source/i })).toBeVisible();
  await expect(filterBar.getByRole("combobox", { name: /reason/i })).toBeVisible();
  await expect(filterBar.getByRole("button", { name: /clear/i })).toBeDisabled();
  await expect(filterBar).toContainText("REQ-447:filter-bar");
  await expect(filterBar).toContainText("REQ-447:filtered-table-workflow");
  await expect(filterBar).toContainText("REQ-447:target-validation");
  const searchInputEvidence = filterBar.getByRole("region", { name: /REQ-448 search input trace evidence/i });
  await expect(searchInputEvidence).toBeVisible();
  await expect(searchInputEvidence).toContainText("REQ-448:search-input");
  await expect(searchInputEvidence).toContainText("REQ-448:search-input-filtering");
  await expect(searchInputEvidence).toContainText("REQ-448:target-validation");
  await expect(searchInputEvidence).toContainText("Target validation passed");

  const dataTable = page.getByRole("region", { name: /REQ-446 data table/i });
  await expect(dataTable).toBeVisible();
  await expect(dataTable.getByRole("table")).toBeVisible();
  await expect(dataTable.getByRole("button", { name: /sort by event/i })).toBeVisible();
  await expect(dataTable).toContainText("Target validation");
  await expect(dataTable).toContainText("REQ-446:data-table-structure");
  await expect(dataTable).toContainText("REQ-446:data-table-filter-sort");
  await expect(dataTable).toContainText("REQ-446:target-validation");
});

test("admin audit logs expose REQ-451 accessible loading skeleton evidence", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/audit-logs?auditLogState=loading");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const dataTable = page.getByRole("region", { name: /REQ-446 data table/i });
  await expect(dataTable.getByRole("status", { name: /audit records are loading/i })).toHaveAttribute("aria-busy", "true");
  await expect(dataTable.getByTestId("audit-loading-skeleton")).toBeVisible();
  await expect(dataTable.getByRole("table")).toHaveCount(0);
  const loadingSkeletonEvidence = page.getByRole("region", { name: /REQ-451 loading skeleton trace evidence/i });
  await expect(loadingSkeletonEvidence).toBeVisible();
  await expect(loadingSkeletonEvidence).toContainText("REQ-451:loading-skeleton");
  await expect(loadingSkeletonEvidence).toContainText("REQ-451:accessible-loading-state");
  await expect(loadingSkeletonEvidence).toContainText("REQ-451:target-validation");
  await expect(loadingSkeletonEvidence).toContainText("Target validation passed");
});

test("admin audit logs expose REQ-452 dialog evidence", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/audit-logs");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const auditLogs = page.getByRole("region", { name: /REQ-208 admin audit logs/i });
  await auditLogs.getByRole("button", { name: /view details/i }).first().click();
  const detailsDialog = page.getByRole("dialog", { name: /audit record details/i });
  await expect(detailsDialog).toBeVisible();
  await expect(detailsDialog).toContainText("Review the selected audit event without leaving the admin audit-log workflow.");
  await expect(detailsDialog).toContainText("Correlation ID");
  await expect(detailsDialog).toContainText("Previous state");
  await expect(detailsDialog).toContainText("New state");

  const dialogResults = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(dialogResults.violations).toEqual([]);

  await detailsDialog.getByRole("button", { name: /close audit record details/i }).click();
  const dialogEvidence = auditLogs.getByRole("region", { name: /REQ-452 dialog trace evidence/i });
  await expect(dialogEvidence).toContainText("REQ-452:dialog");
  await expect(dialogEvidence).toContainText("REQ-452:audit-record-dialog-workflow");
  await expect(dialogEvidence).toContainText("REQ-452:target-validation");
  await expect(dialogEvidence).toContainText("Target validation passed");
});

test("admin audit dialogs and sheets trap keyboard focus for REQ-589", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/audit-logs");

  const auditLogs = page.getByRole("region", { name: /REQ-208 admin audit logs/i });
  await auditLogs.getByRole("button", { name: /view details/i }).first().click();

  const detailsDialog = page.getByRole("dialog", { name: /audit record details/i });
  await expect(detailsDialog).toBeVisible();
  await expectTabFocusRemainsWithin(page, detailsDialog, detailsDialog.getByRole("button", { name: /close audit record details/i }));

  const dialogResults = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(dialogResults.violations).toEqual([]);

  await detailsDialog.getByRole("button", { name: /close audit record details/i }).click();
  await expect(detailsDialog).toHaveCount(0);

  await auditLogs.getByRole("button", { name: /open sheet/i }).first().click();
  const workflowSheet = page.getByRole("dialog", { name: /audit workflow sheet/i });
  await expect(workflowSheet).toBeVisible();
  await expectTabFocusRemainsWithin(page, workflowSheet, workflowSheet.getByRole("button", { name: /close audit workflow sheet/i }));

  const sheetResults = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(sheetResults.violations).toEqual([]);

  await workflowSheet.getByRole("button", { name: /close audit workflow sheet/i }).click();
  await expect(workflowSheet).toHaveCount(0);

  const focusTrapValidation = page.getByRole("region", { name: /REQ-589 focus-trap validation trace evidence/i });
  await expect(focusTrapValidation).toContainText("Target validation passed");
  await expect(focusTrapValidation).toContainText("REQ-589:dialog-focus-trap-validation");
  await expect(focusTrapValidation).toContainText("REQ-589:sheet-focus-trap-validation");
  await expect(focusTrapValidation).toContainText("REQ-589:target-validation");
});

test("student dashboard exposes REQ-590 status badge and alert contrast validation evidence", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const contrastValidation = page.getByRole("region", {
    name: /REQ-590 status badge and alert contrast validation trace evidence/i
  });
  await expect(contrastValidation).toContainText("Target validation passed");
  await expect(contrastValidation).toContainText("REQ-590:status-badge-contrast-validation");
  await expect(contrastValidation).toContainText("REQ-590:alert-contrast-validation");
  await expect(contrastValidation).toContainText("REQ-590:target-validation");
});

test("admin audit logs expose REQ-456 toast evidence", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/audit-logs");

  const auditLogs = page.getByRole("region", { name: /REQ-208 admin audit logs/i });
  const toastWorkflow = auditLogs.getByRole("region", { name: /REQ-456 toast$/i });
  await toastWorkflow.getByRole("button", { name: /show audit toast/i }).click();
  await expect(page.getByRole("status", { name: /audit view saved/i })).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const toastEvidence = auditLogs.getByRole("region", { name: /REQ-456 toast trace evidence/i });
  await expect(toastEvidence).toContainText("Target validation passed");
  await expect(toastEvidence).toContainText("REQ-456:toast");
  await expect(toastEvidence).toContainText("REQ-456:accessible-toast");
  await expect(toastEvidence).toContainText("REQ-456:target-validation");
});

test("admin audit logs expose REQ-457 accessible form controls", async ({ page }) => {
  await switchAuthenticatedRole(page, "admin", "/admin/audit-logs");

  const auditLogs = page.getByRole("region", { name: /REQ-208 admin audit logs/i });
  const formControls = auditLogs.getByRole("region", { name: /REQ-457 form controls$/i });
  await expect(formControls.getByRole("textbox", { name: /audit comment/i })).toBeVisible();
  await expect(formControls.getByRole("combobox", { name: /audit reason/i })).toBeVisible();
  await expect(formControls.getByRole("checkbox", { name: /evidence verified/i })).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const formControlEvidence = auditLogs.getByRole("region", { name: /REQ-457 form controls trace evidence/i });
  await expect(formControlEvidence).toContainText("Target validation passed");
  await expect(formControlEvidence).toContainText("REQ-457:form-controls");
  await expect(formControlEvidence).toContainText("REQ-457:accessible-form-control-semantics");
  await expect(formControlEvidence).toContainText("REQ-457:target-validation");
});

test("student dashboard exposes inclusive navigation and reduced-motion controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const skipLink = page.getByRole("link", { name: /skip to content/i });
  await expect(skipLink).toBeAttached();
  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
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

test("student dashboard exposes REQ-215 visible and consistent focus states", async ({ page }) => {
  await page.goto("/");

  const focusEvidence = page.getByRole("region", { name: /REQ-215 focus state trace evidence/i });
  await expect(focusEvidence).toBeVisible();
  await expect(focusEvidence).toContainText("3px amber outline");
  await expect(focusEvidence).toContainText("Links, buttons, inputs, selects, textareas, tabs, and focusable regions");
  await expect(focusEvidence).toContainText("REQ-215:global-focus-token");
  await expect(focusEvidence).toContainText("REQ-215:interactive-focus-coverage");
  await expect(focusEvidence).toContainText("REQ-215:focus-state-validation");

  await page.keyboard.press("Tab");

  const focusTargets = [
    page.getByRole("link", { name: /skip to content/i }),
    page.getByRole("link", { name: "Home", exact: true }).first(),
    page.getByPlaceholder("Search courses, people, policies"),
    page.getByRole("button", { name: /notifications/i })
  ];

  const focusStyles = [];
  for (const target of focusTargets) {
    focusStyles.push(await getVisibleFocusStyle(target));
  }

  for (const style of focusStyles) {
    expect(style.focusVisible).toBe(true);
    expect(style.outlineStyle).toBe("solid");
    expect(style.outlineWidth).toBe("3px");
    expect(style.outlineOffset).toBe("3px");
    expect(style.boxShadow).not.toBe("none");
  }

  const [expectedStyle, ...remainingStyles] = focusStyles;
  for (const style of remainingStyles) {
    expect(style).toMatchObject({
      boxShadow: expectedStyle.boxShadow,
      outlineColor: expectedStyle.outlineColor,
      outlineOffset: expectedStyle.outlineOffset,
      outlineStyle: expectedStyle.outlineStyle,
      outlineWidth: expectedStyle.outlineWidth
    });
  }
});

test("student dashboard exposes REQ-216 accessible primitive evidence", async ({ page }) => {
  await page.goto("/");

  const primitiveEvidence = page.getByRole("region", { name: /REQ-216 accessible primitive trace evidence/i });
  await expect(primitiveEvidence).toBeVisible();
  await expect(primitiveEvidence).toContainText("REQ-216:dialog-primitive");
  await expect(primitiveEvidence).toContainText("REQ-216:dropdown-menu-primitive");
  await expect(primitiveEvidence).toContainText("REQ-216:tabs-primitive");
  await expect(primitiveEvidence).toContainText("REQ-216:popover-primitive");

  await page.getByRole("button", { name: /notifications/i }).click();
  await expect(page.getByRole("menu", { name: /notifications/i })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: /assessment appointment confirmed/i })).toBeVisible();
});

test("student dashboard exposes REQ-427 accessible component defaults evidence", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const componentDefaults = page.getByRole("region", { name: /REQ-427 accessible component defaults trace evidence/i });
  await expect(componentDefaults).toBeVisible();
  await expect(componentDefaults).toContainText("Action buttons");
  await expect(componentDefaults).toContainText("Status and error messaging");
  await expect(componentDefaults).toContainText("Progress indicators");
  await expect(componentDefaults).toContainText("Overlay and tab primitives");
  await expect(componentDefaults).toContainText("Target validation passed");
  await expect(componentDefaults).toContainText("REQ-427:button-defaults");
  await expect(componentDefaults).toContainText("REQ-427:alert-defaults");
  await expect(componentDefaults).toContainText("REQ-427:progress-defaults");
  await expect(componentDefaults).toContainText("REQ-427:primitive-defaults");
  await expect(componentDefaults).toContainText("REQ-427:target-validation");
});

test("student dashboard exposes REQ-454 tabs evidence", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const tabsEvidence = page.getByRole("region", { name: /REQ-454 tabs trace evidence/i });
  await expect(tabsEvidence).toBeVisible();
  await expect(tabsEvidence).toContainText("Target validation passed");
  await expect(tabsEvidence).toContainText("REQ-454:assessment-queue-tabs");
  await expect(tabsEvidence).toContainText("REQ-454:accessible-tabs");
  await expect(tabsEvidence).toContainText("REQ-454:target-validation");
});

test("student dashboard exposes REQ-430 component state evidence", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).withTags(wcagAaTags).analyze();
  expect(results.violations).toEqual([]);

  const componentStates = page.getByRole("region", { name: /REQ-430 component state trace evidence/i });
  await expect(componentStates).toBeVisible();
  await expect(componentStates).toContainText("Loading");
  await expect(componentStates).toContainText("Empty");
  await expect(componentStates).toContainText("Error");
  await expect(componentStates).toContainText("Success");
  await expect(componentStates).toContainText("Target validation passed");
  await expect(componentStates).toContainText("REQ-430:loading-state");
  await expect(componentStates).toContainText("REQ-430:empty-state");
  await expect(componentStates).toContainText("REQ-430:error-state");
  await expect(componentStates).toContainText("REQ-430:success-state");
  await expect(componentStates).toContainText("REQ-430:target-validation");
});

test("components support REQ-428 keyboard navigation", async ({ page }) => {
  await page.goto("/");

  const keyboardNavigation = page.getByRole("region", { name: /REQ-428 REQ-587 keyboard navigation trace evidence/i });
  await expect(keyboardNavigation).toBeVisible();
  await expect(keyboardNavigation).toContainText("Native action and navigation controls");
  await expect(keyboardNavigation).toContainText("Overlay menus and dialogs");
  await expect(keyboardNavigation).toContainText("Tabs and scrollable regions");
  await expect(keyboardNavigation).toContainText("Target validation passed");
  await expect(keyboardNavigation).toContainText("REQ-428:native-control-keyboard-support");
  await expect(keyboardNavigation).toContainText("REQ-428:overlay-keyboard-support");
  await expect(keyboardNavigation).toContainText("REQ-428:tab-and-region-keyboard-support");
  await expect(keyboardNavigation).toContainText("REQ-428:target-validation");
  await expect(keyboardNavigation).toContainText("REQ-587:student-critical-flow-keyboard-navigation");
  await expect(keyboardNavigation).toContainText("REQ-587:staff-admin-critical-flow-keyboard-navigation");
  await expect(keyboardNavigation).toContainText("REQ-587:keyboard-action-and-overlay-validation");
  await expect(keyboardNavigation).toContainText("REQ-587:target-validation");

  const notifications = page.getByRole("button", { name: /notifications/i });
  await notifications.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu", { name: /notifications/i })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: /assessment appointment confirmed/i })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: /assessment result available/i })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(notifications).toBeFocused();

  await page.getByRole("link", { name: /^Assessments$/i }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/student\/assessments$/);

  const readyTab = page.getByRole("tab", { name: /^Ready$/i });
  const submittedTab = page.getByRole("tab", { name: /^Submitted$/i });
  await readyTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(submittedTab).toBeFocused();
  await expect(submittedTab).toHaveAttribute("aria-selected", "true");
});

test("student dashboard exposes REQ-217 form error announcements", async ({ page }) => {
  await page.goto("/");

  const announcementEvidence = page.getByRole("region", { name: /REQ-217 form error announcement trace evidence/i });
  await expect(announcementEvidence).toBeVisible();
  await expect(announcementEvidence).toContainText("REQ-217:mentor-task-error-announcement");
  await expect(announcementEvidence).toContainText("REQ-217:mentor-note-error-announcement");
  await expect(announcementEvidence).toContainText("REQ-217:artifact-upload-error-announcement");

  await switchAuthenticatedRole(page, "mentor", "/mentor/outreach");
  await page.getByRole("link", { name: /^Outreach$/i }).click();
  const tasks = page.getByRole("region", { name: /REQ-135 mentor follow-up tasks/i });
  await tasks.getByLabel(/^task title$/i).fill("");
  await tasks.getByLabel(/^due date$/i).fill("");
  await tasks.getByLabel(/^detail$/i).fill("");
  await tasks.getByRole("button", { name: /create follow-up task/i }).click();

  const taskAlert = tasks.getByRole("alert");
  await expect(taskAlert).toContainText("Task validation");
  await expect(taskAlert).toHaveAttribute("aria-live", "assertive");
  await expect(taskAlert).toHaveAttribute("aria-atomic", "true");
  await expect(tasks.getByLabel(/^task title$/i)).toHaveAttribute("aria-describedby", "mentor-follow-up-task-error");
  await expect(tasks.getByLabel(/^task title$/i)).toHaveAttribute("aria-invalid", "true");
});

test("form validation errors satisfy REQ-591 error-message announcement validation", async ({ page }) => {
  await page.goto("/");

  const validationEvidence = page.getByRole("region", {
    name: /REQ-591 error-message announcement validation trace evidence/i
  });
  await expect(validationEvidence).toContainText("Target validation passed");
  await expect(validationEvidence).toContainText("REQ-591:invalid-field-error-association");
  await expect(validationEvidence).toContainText("REQ-591:assertive-error-message-announcement");
  await expect(validationEvidence).toContainText("REQ-591:target-validation");

  await switchAuthenticatedRole(page, "support", "/support");
  const newCaseForm = page.getByRole("region", { name: /REQ-286 new case form/i });
  const issueSummary = newCaseForm.getByRole("textbox", { name: /^Issue summary$/ });
  await issueSummary.fill("");
  await newCaseForm.getByRole("button", { name: /create support case/i }).click();

  const summaryAlert = newCaseForm.getByRole("alert");
  await expect(summaryAlert).toContainText("Case summary validation");
  await expect(summaryAlert).toHaveAttribute("aria-live", "assertive");
  await expect(summaryAlert).toHaveAttribute("aria-atomic", "true");
  await expect(summaryAlert).toHaveAttribute("id", "new-case-summary-error");
  await expect(issueSummary).toHaveAttribute("aria-describedby", "new-case-summary-error");
  await expect(issueSummary).toHaveAttribute("aria-errormessage", "new-case-summary-error");
  await expect(issueSummary).toHaveAttribute("aria-invalid", "true");
});

test("student dashboard exposes REQ-218 non-color progress state evidence", async ({ page }) => {
  await page.goto("/");

  const progressEvidence = page.getByRole("region", { name: /REQ-218 progress state non-color trace evidence/i });
  await expect(progressEvidence).toBeVisible();
  await expect(progressEvidence).toContainText("Visible state text and percent");
  await expect(progressEvidence).toContainText("ARIA value text");
  await expect(progressEvidence).toContainText("REQ-218:visible-progress-state-text");
  await expect(progressEvidence).toContainText("REQ-218:progress-aria-valuetext");

  await expect(page.getByRole("progressbar", { name: /overall degree progress/i })).toHaveAttribute(
    "aria-valuetext",
    "15% in progress"
  );
  await expect(page.getByText("In progress").first()).toBeVisible();
});

test("assessment center exposes REQ-219 screen-reader and keyboard assessment flow evidence", async ({ page }) => {
  await page.goto("/student/assessments");

  const center = page.getByRole("region", { exact: true, name: "REQ-495 assessment center" });
  const accessibleFlows = center.getByRole("region", { name: /REQ-219 accessible assessment flows/i });
  await expect(accessibleFlows).toBeVisible();
  await expect(accessibleFlows).toContainText("REQ-219:screen-reader-assessment-flow");
  await expect(accessibleFlows).toContainText("REQ-219:keyboard-assessment-flow");
  await expect(accessibleFlows).toContainText("REQ-219:vendor-constraint-accommodations-path");
  await expect(accessibleFlows).toContainText("SecureExam lockdown browser blocks third-party screen-reader extensions");
  await expect(accessibleFlows).toContainText("approved accommodation or alternate proctored modality");

  const scheduling = center.getByRole("region", { name: /REQ-089 objective assessment scheduling/i });
  const linuxSchedulingCard = scheduling.getByLabel("Linux Foundations");
  const scheduleButton = linuxSchedulingCard.getByRole("button", { name: /schedule through secureexam assessment vendor/i });
  await scheduleButton.focus();
  await expect(scheduleButton).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(linuxSchedulingCard.getByRole("button", { name: /appointment scheduled/i })).toBeDisabled();

  const issuesTab = center.getByRole("tab", { name: /issues/i });
  await issuesTab.focus();
  await expect(issuesTab).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(center.getByLabel("Issues", { exact: true }).getByText("Mentor blocker clearance")).toBeVisible();

  await expect(center.getByLabel(/assessment artifacts/i)).toHaveAttribute("aria-describedby", /artifact-upload-help/);
});

test("assessment scheduling and submission expose REQ-588 screen-reader smoke coverage", async ({ page }) => {
  await page.goto("/student/assessments");

  const center = page.getByRole("region", { exact: true, name: "REQ-495 assessment center" });
  await expect(center.getByRole("heading", { name: /assessment center/i })).toBeVisible();

  const scheduling = center.getByRole("region", { name: /REQ-089 objective assessment scheduling/i });
  await expect(scheduling).toBeVisible();
  await expect(scheduling).toContainText("Vendor appointment and proctoring session are confirmed together");
  const linuxSchedulingCard = scheduling.getByLabel("Linux Foundations");
  await expect(linuxSchedulingCard).toContainText("Night Owl Proctoring");
  await expect(linuxSchedulingCard).toContainText("Appointment window");

  const scheduleButton = linuxSchedulingCard.getByRole("button", { name: /schedule through secureexam assessment vendor/i });
  await expect(scheduleButton).toBeEnabled();
  await scheduleButton.focus();
  await expect(scheduleButton).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(linuxSchedulingCard.getByRole("button", { name: /appointment scheduled/i })).toBeDisabled();
  await expect(linuxSchedulingCard).toContainText("Scheduled");

  const uploader = center.getByRole("region", { name: /REQ-458 file uploader/i }).first();
  await expect(uploader).toBeVisible();
  const artifactInput = uploader.getByLabel(/^Assessment artifacts$/);
  await expect(artifactInput).toHaveAttribute("aria-describedby", /-help/);
  await expect(uploader.locator("[id$='-help']")).toContainText("Complete submissions require at least 2 artifacts");
  await expect(uploader.getByRole("button", { name: /^Submit (performance )?artifacts$/ })).toBeDisabled();

  await artifactInput.setInputFiles({
    name: "single-artifact.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("artifact")
  });
  await expect(uploader.getByRole("alert")).toContainText("upload at least 2 artifacts");
  await expect(artifactInput).toHaveAttribute("aria-invalid", "true");
  await expect(artifactInput).toHaveAttribute("aria-describedby", /-error/);

  await artifactInput.setInputFiles([
    {
      name: "implementation-evidence.zip",
      mimeType: "application/zip",
      buffer: Buffer.from("implementation evidence")
    },
    {
      name: "deployment-notes.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("deployment notes")
    }
  ]);
  await expect(uploader).toContainText("Selected: implementation-evidence.zip, deployment-notes.pdf");
  const submitButton = uploader.getByRole("button", { name: /^Submit (performance )?artifacts$/ });
  await expect(submitButton).toBeEnabled();
  await submitButton.focus();
  await expect(submitButton).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(center).toContainText("implementation-evidence.zip");
  await expect(center).toContainText("deployment-notes.pdf");

  const traceEvidence = center.getByRole("region", { name: /REQ-495 assessment center trace evidence/i });
  await expect(traceEvidence).toContainText("REQ-588:assessment-scheduling-screen-reader-smoke");
  await expect(traceEvidence).toContainText("REQ-588:assessment-submission-screen-reader-smoke");
  await expect(traceEvidence).toContainText("REQ-588:target-validation");
});

async function getVisibleFocusStyle(target: Locator) {
  await target.focus();
  await expect(target).toBeFocused();

  return target.evaluate((node) => {
    const style = window.getComputedStyle(node);

    return {
      boxShadow: style.boxShadow,
      focusVisible: node.matches(":focus-visible"),
      outlineColor: style.outlineColor,
      outlineOffset: style.outlineOffset,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth
    };
  });
}
